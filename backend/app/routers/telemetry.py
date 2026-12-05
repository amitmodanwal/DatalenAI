from typing import Optional, Dict, Any
from fastapi import APIRouter, Depends, Request
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.services.telemetry_service import TelemetryService

router = APIRouter(prefix="/telemetry", tags=["Telemetry & User Analytics"])

class TrackEventRequest(BaseModel):
    visitor_id: str
    session_id: str
    event_type: str
    path: Optional[str] = "/"
    file_type: Optional[str] = None
    file_name: Optional[str] = None
    file_size_bytes: Optional[int] = 0
    row_count: Optional[int] = 0
    duration_seconds: Optional[int] = 0
    metadata: Optional[Dict[str, Any]] = None
    device_type: Optional[str] = "Desktop"
    browser: Optional[str] = "Chrome"
    os: Optional[str] = "macOS"
    is_new_session: Optional[bool] = False

class HeartbeatRequest(BaseModel):
    visitor_id: str
    session_id: str
    active_seconds: int = 25
    path: Optional[str] = "/"

@router.post("/track")
def track_event(payload: TrackEventRequest, db: Session = Depends(get_db)):
    event = TelemetryService.record_event(
        db=db,
        visitor_id=payload.visitor_id,
        session_id=payload.session_id,
        event_type=payload.event_type,
        path=payload.path,
        file_type=payload.file_type,
        file_name=payload.file_name,
        file_size_bytes=payload.file_size_bytes or 0,
        row_count=payload.row_count or 0,
        duration_seconds=payload.duration_seconds or 0,
        metadata=payload.metadata,
        device_type=payload.device_type,
        browser=payload.browser,
        os_name=payload.os,
        is_new_session=payload.is_new_session or False
    )
    return {"status": "ok", "event_id": event.id}

@router.post("/heartbeat")
def track_heartbeat(payload: HeartbeatRequest, db: Session = Depends(get_db)):
    TelemetryService.record_heartbeat(
        db=db,
        visitor_id=payload.visitor_id,
        session_id=payload.session_id,
        active_seconds=payload.active_seconds,
        path=payload.path
    )
    return {"status": "ok"}

@router.get("/overview")
def get_telemetry_overview(days: int = 14, db: Session = Depends(get_db)):
    return TelemetryService.get_dashboard_analytics(db=db, days=days)
