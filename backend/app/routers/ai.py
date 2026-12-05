import os
import json
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import oauth2_scheme, decode_access_token
from app.models import User, AnalysisSession, ChatMessage
from app.schemas import AIInsightsResponse, AIChatRequest, AIChatResponse
from app.services.data_engine import DataEngine
from app.services.gemini_service import GeminiService
from app.services.razorpay_service import RazorpayService

router = APIRouter(prefix="/ai", tags=["AI Insights & Assistant"])

def get_optional_user(token: Optional[str] = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> Optional[User]:
    if not token:
        return None
    payload = decode_access_token(token)
    if not payload or "sub" not in payload:
        return None
    return db.query(User).filter(User.id == payload["sub"]).first()

@router.get("/insights/{session_id}", response_model=AIInsightsResponse)
def get_insights(
    session_id: str,
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db)
):
    session = db.query(AnalysisSession).filter(AnalysisSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Analysis session not found")

    target_path = session.cleaned_file_path if (session.cleaned_file_path and os.path.exists(session.cleaned_file_path)) else session.file_path
    if not os.path.exists(target_path):
        raise HTTPException(status_code=404, detail="Dataset file not found")

    # If cached and available, return
    if session.ai_insights:
        try:
            cached = json.loads(session.ai_insights)
            cached["session_id"] = session.id
            return AIInsightsResponse(**cached)
        except Exception:
            pass

    df = DataEngine.load_dataset(target_path)
    audit = DataEngine.audit_quality(df)
    stats = DataEngine.get_summary_statistics(df)

    insights = GeminiService.generate_dataset_insights(session.title, audit, stats)
    session.ai_insights = json.dumps(insights)
    db.commit()

    insights["session_id"] = session.id
    return AIInsightsResponse(**insights)

@router.post("/chat", response_model=AIChatResponse)
def chat_with_dataset(
    payload: AIChatRequest,
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db)
):
    session = db.query(AnalysisSession).filter(AnalysisSession.id == payload.session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Analysis session not found")

    target_path = session.cleaned_file_path if (session.cleaned_file_path and os.path.exists(session.cleaned_file_path)) else session.file_path
    if not os.path.exists(target_path):
        raise HTTPException(status_code=404, detail="Dataset file not found")

    # Save user message
    user_msg = ChatMessage(
        session_id=session.id,
        user_id=current_user.id if current_user else None,
        role="user",
        content=payload.message
    )
    db.add(user_msg)

    # Process query with dataset context
    df = DataEngine.load_dataset(target_path)
    audit = DataEngine.audit_quality(df)
    stats = DataEngine.get_summary_statistics(df)

    response_dict = GeminiService.answer_dataset_question(payload.message, df, audit, stats)

    # Save assistant message
    bot_msg = ChatMessage(
        session_id=session.id,
        user_id=current_user.id if current_user else None,
        role="assistant",
        content=response_dict["reply"]
    )
    db.add(bot_msg)
    db.commit()

    return AIChatResponse(**response_dict)

@router.get("/chat/history/{session_id}")
def get_chat_history(session_id: str, db: Session = Depends(get_db)):
    messages = db.query(ChatMessage).filter(
        ChatMessage.session_id == session_id
    ).order_by(ChatMessage.created_at.asc()).all()

    return [
        {
            "id": m.id,
            "role": m.role,
            "content": m.content,
            "timestamp": m.created_at.isoformat()
        }
        for m in messages
    ]
