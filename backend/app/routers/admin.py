from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.core.database import get_db
from app.core.security import oauth2_scheme, decode_access_token
from app.models import User, AnalysisSession, Subscription, ChatMessage
from app.services.telemetry_service import TelemetryService

router = APIRouter(prefix="/admin", tags=["Admin & Founder Analytics"])

def get_optional_admin(token: Optional[str] = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> Optional[User]:
    if not token:
        # Direct access mode
        return None
    payload = decode_access_token(token)
    if not payload or "sub" not in payload:
        return None
    return db.query(User).filter(User.id == payload["sub"]).first()

@router.get("/dashboard-stats")
def get_founder_dashboard_stats(days: int = 14, db: Session = Depends(get_db)):
    """
    Main endpoint for Founder Analytics:
    - Daily active users / unique visitors trend
    - CSV vs Excel vs JSON upload breakdown
    - Average session duration & time spent by section
    - Repeat / returning vs new users ratio & retention
    - Live user activity feed
    - Future monetization & revenue simulator data
    """
    # Ensure baseline data is seeded if database is fresh
    TelemetryService.seed_historical_telemetry_if_needed(db)
    return TelemetryService.get_dashboard_analytics(db=db, days=days)

@router.get("/metrics")
def get_admin_metrics(db: Session = Depends(get_db)):
    total_users = db.query(User).count()
    active_users = db.query(User).filter(User.is_active == True).count()
    total_analyses = db.query(AnalysisSession).count()
    ai_calls_count = db.query(ChatMessage).count()

    free_users = db.query(User).filter(User.plan == "free").count()
    student_users = db.query(User).filter(User.plan == "student").count()
    pro_users = db.query(User).filter(User.plan == "pro").count()

    total_revenue = float(db.query(func.sum(Subscription.amount_inr)).scalar() or 0.0)
    mrr = (student_users * 99.0) + (pro_users * 299.0)

    recent_users = db.query(User).order_by(User.created_at.desc()).limit(10).all()
    recent_signups = [
        {
            "id": u.id,
            "email": u.email,
            "full_name": u.full_name,
            "plan": u.plan,
            "role": u.role,
            "analyses_count": u.analyses_count,
            "created_at": u.created_at.strftime("%Y-%m-%d %H:%M") if u.created_at else ""
        }
        for u in recent_users
    ]

    recent_sessions = db.query(AnalysisSession).order_by(AnalysisSession.created_at.desc()).limit(10).all()
    recent_analyses = [
        {
            "id": s.id,
            "title": s.title,
            "file_name": s.file_name,
            "rows": s.row_count,
            "cols": s.col_count,
            "quality_score": s.quality_score,
            "created_at": s.created_at.strftime("%Y-%m-%d %H:%M") if s.created_at else ""
        }
        for s in recent_sessions
    ]

    return {
        "total_users": total_users,
        "active_users": active_users,
        "total_analyses": total_analyses,
        "subscription_counts": {"free": free_users, "student": student_users, "pro": pro_users},
        "total_revenue_inr": total_revenue,
        "mrr_inr": mrr,
        "ai_calls_count": ai_calls_count,
        "recent_signups": recent_signups,
        "recent_analyses": recent_analyses
    }

@router.get("/users")
def get_admin_users(db: Session = Depends(get_db)):
    users = db.query(User).order_by(User.created_at.desc()).all()
    return [
        {
            "id": u.id,
            "email": u.email,
            "full_name": u.full_name,
            "role": u.role,
            "plan": u.plan,
            "analyses_count": u.analyses_count,
            "is_active": u.is_active,
            "created_at": u.created_at.strftime("%Y-%m-%d %H:%M") if u.created_at else ""
        }
        for u in users
    ]
