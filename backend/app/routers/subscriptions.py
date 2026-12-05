import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import oauth2_scheme, decode_access_token
from app.models import User, Subscription
from app.schemas import (
    CreateOrderRequest, CreateOrderResponse,
    VerifyPaymentRequest, SubscriptionStatusResponse
)
from app.services.razorpay_service import RazorpayService, PLANS

router = APIRouter(prefix="/subscriptions", tags=["Subscriptions & Payments"])

def get_required_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> User:
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Authentication required")
    payload = decode_access_token(token)
    if not payload or "sub" not in payload:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
    user = db.query(User).filter(User.id == payload["sub"]).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
    return user

@router.get("/plans")
def get_subscription_plans():
    return list(PLANS.values())

@router.get("/current", response_model=SubscriptionStatusResponse)
def get_current_subscription(current_user: User = Depends(get_required_user)):
    plan_info = PLANS.get(current_user.plan, PLANS["free"])
    max_allowed = plan_info["max_uploads_per_month"]
    can_upload = current_user.analyses_count < max_allowed

    return SubscriptionStatusResponse(
        current_plan=current_user.plan,
        is_active=True,
        expires_at=None,
        analyses_count=current_user.analyses_count,
        max_allowed=max_allowed,
        can_upload=can_upload
    )

@router.post("/create-order", response_model=CreateOrderResponse)
def create_payment_order(payload: CreateOrderRequest, current_user: User = Depends(get_required_user)):
    try:
        order_info = RazorpayService.create_order(payload.plan_id, current_user.id)
        return CreateOrderResponse(**order_info)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/verify-payment")
def verify_payment_signature(
    payload: VerifyPaymentRequest,
    current_user: User = Depends(get_required_user),
    db: Session = Depends(get_db)
):
    # Verify cryptographic signature on the backend
    is_valid = RazorpayService.verify_signature(
        order_id=payload.order_id,
        payment_id=payload.payment_id,
        signature=payload.signature
    )

    if not is_valid:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Payment signature verification failed. Invalid or fraudulent signature."
        )

    target_plan = payload.plan_id.lower()
    if target_plan not in ["student", "pro"]:
        raise HTTPException(status_code=400, detail="Invalid target plan")

    plan_meta = PLANS[target_plan]

    # Create subscription record
    subscription = Subscription(
        user_id=current_user.id,
        plan_name=target_plan,
        order_id=payload.order_id,
        payment_id=payload.payment_id,
        signature=payload.signature,
        status="active",
        amount_inr=plan_meta["price_inr"],
        billing_cycle="monthly",
        expires_at=datetime.datetime.utcnow() + datetime.timedelta(days=30)
    )
    db.add(subscription)

    # Upgrade user plan
    current_user.plan = target_plan
    db.commit()

    return {
        "status": "success",
        "message": f"Payment verified! Upgraded successfully to {plan_meta['name']}.",
        "plan": target_plan
    }

@router.post("/test-signature")
def get_test_signature(order_id: str, payment_id: str):
    """Generates backend cryptographic signature for test environments."""
    sig = RazorpayService.compute_signature(order_id, payment_id)
    return {"signature": sig}
