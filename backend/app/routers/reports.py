import os
import json
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import Response
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models import AnalysisSession
from app.services.data_engine import DataEngine
from app.services.gemini_service import GeminiService
from app.services.pdf_service import PDFReportService

router = APIRouter(prefix="/reports", tags=["Reports"])

@router.get("/download-pdf/{session_id}")
def download_pdf_report(session_id: str, db: Session = Depends(get_db)):
    session = db.query(AnalysisSession).filter(AnalysisSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Analysis session not found")

    target_path = session.cleaned_file_path if (session.cleaned_file_path and os.path.exists(session.cleaned_file_path)) else session.file_path
    if not os.path.exists(target_path):
        raise HTTPException(status_code=404, detail="Dataset file not found")

    df = DataEngine.load_dataset(target_path)
    audit = DataEngine.audit_quality(df)
    stats = DataEngine.get_summary_statistics(df)

    # Fetch or generate insights
    if session.ai_insights:
        try:
            insights = json.loads(session.ai_insights)
        except Exception:
            insights = GeminiService.generate_dataset_insights(session.title, audit, stats)
    else:
        insights = GeminiService.generate_dataset_insights(session.title, audit, stats)
        session.ai_insights = json.dumps(insights)
        db.commit()

    pdf_buffer = PDFReportService.generate_pdf(
        session_title=session.title,
        file_name=session.file_name,
        audit=audit,
        stats=stats,
        insights=insights
    )

    pdf_bytes = pdf_buffer.getvalue()
    safe_title = "".join(c for c in session.title if c.isalnum() or c in (' ', '_', '-')).rstrip()
    filename = f"DataLens_Report_{safe_title.replace(' ', '_')}.pdf"

    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"'
        }
    )
