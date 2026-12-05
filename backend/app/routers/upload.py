import os
import uuid
import json
import shutil
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from app.core.config import settings
from app.core.database import get_db
from app.core.security import decode_access_token, oauth2_scheme
from app.models import User, AnalysisSession
from app.schemas import AnalysisSessionResponse, DataQualityAudit
from app.services.data_engine import DataEngine
from app.services.razorpay_service import RazorpayService

router = APIRouter(prefix="/upload", tags=["Upload & Analysis"])

def get_optional_user(token: Optional[str] = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> Optional[User]:
    if not token:
        return None
    payload = decode_access_token(token)
    if not payload or "sub" not in payload:
        return None
    return db.query(User).filter(User.id == payload["sub"]).first()

@router.post("", response_model=AnalysisSessionResponse)
async def upload_file(
    file: UploadFile = File(...),
    title: Optional[str] = Form(None),
    is_ephemeral: bool = Form(False),
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db)
):
    # Unlimited usage: 500MB max file size, zero payment checks
    max_mb = 500
    if not current_user:
        current_user = db.query(User).filter(User.email == "admin@datalens.ai").first()

    # Validate file extension
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in settings.ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported format '{ext}'. Supported formats: {', '.join(settings.ALLOWED_EXTENSIONS)}"
        )

    # Save to disk
    file_id = str(uuid.uuid4())
    saved_filename = f"{file_id}_{file.filename}"
    file_path = os.path.join(settings.UPLOAD_DIR, saved_filename)

    file_size = 0
    try:
        with open(file_path, "wb") as buffer:
            while chunk := await file.read(1024 * 1024): # 1MB chunks
                file_size += len(chunk)
                if file_size > max_mb * 1024 * 1024:
                    buffer.close()
                    if os.path.exists(file_path):
                        os.remove(file_path)
                    raise HTTPException(
                        status_code=400,
                        detail=f"File exceeds maximum allowed size of {max_mb} MB for your current plan."
                    )
                buffer.write(chunk)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save uploaded file: {str(e)}")

    # Parse dataset with Pandas
    try:
        df = DataEngine.load_dataset(file_path)
    except Exception as e:
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(status_code=400, detail=f"Failed to parse dataset: {str(e)}")

    # Perform Quality Audit
    audit = DataEngine.audit_quality(df)
    stats = DataEngine.get_summary_statistics(df)

    session_title = title if title and title.strip() else file.filename.replace(ext, "").replace("_", " ").title()

    # Create Database record
    session_obj = AnalysisSession(
        id=file_id,
        user_id=current_user.id if current_user else None,
        title=session_title,
        file_name=file.filename,
        file_type=ext.replace(".", ""),
        file_size_bytes=file_size,
        file_path=file_path,
        row_count=audit["total_records"],
        col_count=audit["total_columns"],
        quality_score=audit["quality_score"],
        summary_stats=json.dumps(stats),
        is_ephemeral=is_ephemeral
    )

    if current_user:
        current_user.analyses_count += 1

    db.add(session_obj)
    db.commit()
    db.refresh(session_obj)

    res = AnalysisSessionResponse.model_validate(session_obj)
    res.audit = DataQualityAudit(**audit)
    return res

@router.post("/sample/{sample_name}", response_model=AnalysisSessionResponse)
def load_sample_dataset(
    sample_name: str,
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db)
):
    sample_files = {
        "student": ("student_exam_performance.csv", "Student Exam Performance"),
        "retail": ("retail_sales_performance.csv", "Retail Sales Performance")
    }

    if sample_name not in sample_files:
        raise HTTPException(status_code=404, detail="Sample dataset not found")

    file_name, display_title = sample_files[sample_name]
    sample_path = os.path.abspath(os.path.join(os.path.dirname(__file__), f"../../sample_data/{file_name}"))
    
    if not os.path.exists(sample_path):
        raise HTTPException(status_code=404, detail="Sample dataset file missing on server")

    # Copy to uploads
    file_id = str(uuid.uuid4())
    dest_path = os.path.join(settings.UPLOAD_DIR, f"{file_id}_{file_name}")
    shutil.copyfile(sample_path, dest_path)
    file_size = os.path.getsize(dest_path)

    df = DataEngine.load_dataset(dest_path)
    audit = DataEngine.audit_quality(df)
    stats = DataEngine.get_summary_statistics(df)

    session_obj = AnalysisSession(
        id=file_id,
        user_id=current_user.id if current_user else None,
        title=display_title,
        file_name=file_name,
        file_type="csv",
        file_size_bytes=file_size,
        file_path=dest_path,
        row_count=audit["total_records"],
        col_count=audit["total_columns"],
        quality_score=audit["quality_score"],
        summary_stats=json.dumps(stats),
        is_ephemeral=False
    )

    if current_user:
        current_user.analyses_count += 1

    db.add(session_obj)
    db.commit()
    db.refresh(session_obj)

    res = AnalysisSessionResponse.model_validate(session_obj)
    res.audit = DataQualityAudit(**audit)
    return res
