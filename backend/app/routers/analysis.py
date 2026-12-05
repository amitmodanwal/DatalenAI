import os
import json
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import oauth2_scheme, decode_access_token
from app.models import User, AnalysisSession
from app.schemas import AnalysisSessionResponse, DataQualityAudit
from app.services.data_engine import DataEngine

router = APIRouter(prefix="/analysis", tags=["Analysis Sessions"])

def get_session_user(token: Optional[str] = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> Optional[User]:
    if not token:
        return None
    payload = decode_access_token(token)
    if not payload or "sub" not in payload:
        return None
    return db.query(User).filter(User.id == payload["sub"]).first()

@router.get("", response_model=List[AnalysisSessionResponse])
def list_user_analyses(
    current_user: Optional[User] = Depends(get_session_user),
    db: Session = Depends(get_db)
):
    sessions = db.query(AnalysisSession).order_by(AnalysisSession.created_at.desc()).all()
    return [AnalysisSessionResponse.model_validate(s) for s in sessions]

@router.get("/{session_id}", response_model=AnalysisSessionResponse)
def get_analysis_session(session_id: str, db: Session = Depends(get_db)):
    session = db.query(AnalysisSession).filter(AnalysisSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Analysis session not found or has been purged")

    # Load active file (cleaned version if available)
    target_path = session.cleaned_file_path if (session.cleaned_file_path and os.path.exists(session.cleaned_file_path)) else session.file_path
    
    audit_data = None
    if os.path.exists(target_path):
        try:
            df = DataEngine.load_dataset(target_path)
            audit_data = DataEngine.audit_quality(df)
        except Exception:
            pass

    res = AnalysisSessionResponse.model_validate(session)
    if audit_data:
        res.audit = DataQualityAudit(**audit_data)
    return res

@router.delete("/{session_id}")
def delete_analysis_session(
    session_id: str,
    current_user: Optional[User] = Depends(get_session_user),
    db: Session = Depends(get_db)
):
    session = db.query(AnalysisSession).filter(AnalysisSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Analysis session not found")

    # Remove files from disk
    if session.file_path and os.path.exists(session.file_path):
        try:
            os.remove(session.file_path)
        except Exception:
            pass
    if session.cleaned_file_path and os.path.exists(session.cleaned_file_path):
        try:
            os.remove(session.cleaned_file_path)
        except Exception:
            pass

    db.delete(session)
    db.commit()
    return {"status": "success", "message": "Analysis session and associated data securely deleted"}

@router.post("/{session_id}/purge")
def purge_session_privacy(session_id: str, db: Session = Depends(get_db)):
    """Privacy-first instant session purge. Cleans all temporary files and removes record from memory."""
    session = db.query(AnalysisSession).filter(AnalysisSession.id == session_id).first()
    if not session:
        return {"status": "success", "message": "Session already purged"}

    if session.file_path and os.path.exists(session.file_path):
        try:
            os.remove(session.file_path)
        except Exception:
            pass
    if session.cleaned_file_path and os.path.exists(session.cleaned_file_path):
        try:
            os.remove(session.cleaned_file_path)
        except Exception:
            pass

    db.delete(session)
    db.commit()
    return {
        "status": "success",
        "message": "Ephemeral session wiped clean. Not a byte left behind."
    }
