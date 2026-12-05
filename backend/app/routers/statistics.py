import os
import json
import math
import numpy as np
import pandas as pd
from typing import Dict, Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models import AnalysisSession
from app.schemas import SummaryStatsResponse, ChartDataRequest
from app.services.data_engine import DataEngine

router = APIRouter(prefix="/statistics", tags=["Statistics & Charts"])

def safe_json_value(val: Any) -> Any:
    """Sanitizes Pandas/NumPy values for strictly valid JSON serialization."""
    if val is None or pd.isna(val):
        return None
    if isinstance(val, (np.floating, float)):
        if math.isnan(val) or math.isinf(val):
            return None
        return float(val)
    if isinstance(val, (np.integer, int)):
        return int(val)
    if isinstance(val, (np.bool_, bool)):
        return bool(val)
    s = str(val).strip()
    if s.lower() in ("nan", "none", "<na>", "nat"):
        return None
    return s

@router.get("/{session_id}", response_model=SummaryStatsResponse)
def get_session_statistics(session_id: str, db: Session = Depends(get_db)):
    session = db.query(AnalysisSession).filter(AnalysisSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    if session.summary_stats:
        try:
            parsed = json.loads(session.summary_stats)
            return SummaryStatsResponse(**parsed)
        except Exception:
            pass

    target_path = session.cleaned_file_path if (session.cleaned_file_path and os.path.exists(session.cleaned_file_path)) else session.file_path
    if not os.path.exists(target_path):
        raise HTTPException(status_code=404, detail="Dataset file not found")

    df = DataEngine.load_dataset(target_path)
    stats = DataEngine.get_summary_statistics(df)
    
    session.summary_stats = json.dumps(stats)
    db.commit()

    return SummaryStatsResponse(**stats)

@router.post("/chart-data")
def get_chart_data(payload: ChartDataRequest, db: Session = Depends(get_db)):
    session = db.query(AnalysisSession).filter(AnalysisSession.id == payload.session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    target_path = session.cleaned_file_path if (session.cleaned_file_path and os.path.exists(session.cleaned_file_path)) else session.file_path
    if not os.path.exists(target_path):
        raise HTTPException(status_code=404, detail="Dataset file not found")

    df = DataEngine.load_dataset(target_path)
    try:
        chart_result = DataEngine.generate_chart_data(
            df=df,
            chart_type=payload.chart_type,
            x_column=payload.x_column,
            y_column=payload.y_column,
            aggregation=payload.aggregation or "sum",
            limit=payload.limit or 50
        )
        # Sanitize chart data rows for JSON safety
        sanitized_data = []
        for item in chart_result.get("data", []):
            sanitized_data.append({str(k): safe_json_value(v) for k, v in item.items()})
        chart_result["data"] = sanitized_data
        return chart_result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/preview-data/{session_id}")
def get_dataset_preview(session_id: str, limit: int = 50, db: Session = Depends(get_db)):
    session = db.query(AnalysisSession).filter(AnalysisSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    target_path = session.cleaned_file_path if (session.cleaned_file_path and os.path.exists(session.cleaned_file_path)) else session.file_path
    if not os.path.exists(target_path):
        raise HTTPException(status_code=404, detail="Dataset file not found")

    df = DataEngine.load_dataset(target_path)
    columns = [str(c) for c in df.columns]
    
    records = []
    for _, row in df.head(limit).iterrows():
        records.append({str(c): safe_json_value(row[c]) for c in columns})

    return {
        "columns": columns,
        "total_records": len(df),
        "preview_records": records
    }
