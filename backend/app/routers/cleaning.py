import os
import json
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from app.core.config import settings
from app.core.database import get_db
from app.models import AnalysisSession
from app.schemas import (
    CleaningPreviewRequest, CleaningPreviewResponse,
    ApplyCleaningRequest, AnalysisSessionResponse, DataQualityAudit
)
from app.services.data_engine import DataEngine
from app.routers.statistics import safe_json_value

router = APIRouter(prefix="/cleaning", tags=["Data Cleaning"])

@router.post("/preview", response_model=CleaningPreviewResponse)
def preview_cleaning(payload: CleaningPreviewRequest, db: Session = Depends(get_db)):
    session = db.query(AnalysisSession).filter(AnalysisSession.id == payload.session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    target_path = session.cleaned_file_path if (session.cleaned_file_path and os.path.exists(session.cleaned_file_path)) else session.file_path
    if not os.path.exists(target_path):
        raise HTTPException(status_code=404, detail="Dataset file not found")

    df = DataEngine.load_dataset(target_path)
    orig_rows = len(df)
    orig_cols = len(df.columns)
    orig_missing = int(df.isna().sum().sum())

    action = payload.action
    transformed_df, diff_summary = DataEngine.apply_cleaning_action(df, action.action_type, action.params)

    new_rows = len(transformed_df)
    new_cols = len(transformed_df.columns)
    new_missing = int(transformed_df.isna().sum().sum())

    # Preview head (up to 8 records)
    preview_head = []
    for _, row in transformed_df.head(8).iterrows():
        preview_head.append({str(c): safe_json_value(row[c]) for c in transformed_df.columns})

    return CleaningPreviewResponse(
        original_rows=orig_rows,
        new_rows=new_rows,
        original_cols=orig_cols,
        new_cols=new_cols,
        original_missing=orig_missing,
        new_missing=new_missing,
        diff_summary=diff_summary,
        preview_head=preview_head
    )

@router.post("/apply", response_model=AnalysisSessionResponse)
def apply_cleaning(payload: ApplyCleaningRequest, db: Session = Depends(get_db)):
    session = db.query(AnalysisSession).filter(AnalysisSession.id == payload.session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    source_path = session.file_path
    if not os.path.exists(source_path):
        raise HTTPException(status_code=404, detail="Original dataset file not found")

    df = DataEngine.load_dataset(source_path)
    applied_summaries = []

    for action in payload.actions:
        df, summary = DataEngine.apply_cleaning_action(df, action.action_type, action.params)
        applied_summaries.append(summary)

    # Save to cleaned file path
    cleaned_filename = f"cleaned_{session.id}.csv"
    cleaned_path = os.path.join(settings.UPLOAD_DIR, cleaned_filename)
    df.to_csv(cleaned_path, index=False)

    # Recalculate audit and stats
    audit = DataEngine.audit_quality(df)
    stats = DataEngine.get_summary_statistics(df)

    session.cleaned_file_path = cleaned_path
    session.row_count = audit["total_records"]
    session.col_count = audit["total_columns"]
    session.quality_score = audit["quality_score"]
    session.summary_stats = json.dumps(stats)
    session.cleaning_history = json.dumps(applied_summaries)

    db.commit()
    db.refresh(session)

    res = AnalysisSessionResponse.model_validate(session)
    res.audit = DataQualityAudit(**audit)
    return res

@router.get("/download-cleaned/{session_id}")
def download_cleaned(session_id: str, db: Session = Depends(get_db)):
    session = db.query(AnalysisSession).filter(AnalysisSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    target_path = session.cleaned_file_path if (session.cleaned_file_path and os.path.exists(session.cleaned_file_path)) else session.file_path
    if not os.path.exists(target_path):
        raise HTTPException(status_code=404, detail="Dataset file not found")

    download_name = f"DataLens_Cleaned_{session.file_name.rsplit('.', 1)[0]}.csv"
    return FileResponse(
        path=target_path,
        filename=download_name,
        media_type="text/csv"
    )
