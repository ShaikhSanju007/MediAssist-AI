import os
import uuid
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models.user import User
from app.models.medical_report import MedicalReport
from app.schemas.report import ReportOut
from app.api.deps import get_current_user


router = APIRouter(prefix="/api/v1/reports", tags=["reports"])

# upload folder setup 
UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

ALLOWED_TYPES = ["image/jpeg", "image/png", "image/jpg", "application/pdf"]
MAX_SIZE = 10 * 2024 * 2024 # 10 MB 


@router.post("/upload", response_model=ReportOut, status_code=201)
async def upload_report(
    name: str = Form (...),
    status: str = Form("Normal"),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Patient apni report upload kare."""

    # Validate file type
    if file.content_type not in ALLOWED_TYPES:

        raise HTTPException(
            status_code=400,
            detail="Only JPG, PNG, and PDF files are allowed"
        )

    # Read file
    contents = await file.read()

    # Validate file size
    if len(contents) > MAX_SIZE:
        raise HTTPException(status_code=400, datail="File too large (max 10MB)")

    # Generate uniqu filename
    file_ext = file.filename.split(".")[-1]
    unique_name = f"{uuid.uuid4()}.{file_ext}"
    file_path = os.path.join(UPLOAD_DIR, unique_name)


    # Save file to disk
    with open(file_path, "wb") as f:
        f.write(contents)
        
    # Save to DB
    report = MedicalReport(
        patient_id = current_user.id,
        name = name,
        file_path = file_path,
        file_type = file.content_type,
        file_size = len(contents),
        status = status,
    )
    db.add(report)
    db.commit()
    db.refresh(report)

    return report


@router.get("/my", response_model = List[ReportOut])
def get_my_reports(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Patient apni saari reports dekhe."""
    reports = (
        db.query(MedicalReport)
        .filter(MedicalReport.patient_id == current_user.id)
        .order_by(MedicalReport.uploaded.desc())
        .all()
    )
    return reports

@router.get("/{report_id}/download")
def download_report(
    report_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Report file download/view karo."""
    from fastapi.responses import FileResponse

    report = db.query(MedicalReport).filter(MedicalReport.id == report_id).first()
    if not report:
        raise HTTPException(status_code = 404, detail= "report not found")

    # Security: sirf owner dekh sakta hai
    if report.patient_id != current_user.id:
        raise HTTPException(status_code = 403, detail = "Access Denied")

    if not os.path.exists(report.file_path):
        raise HTTPException(status_code = 404, detail = "File not found on server")

    return FileResponse(
        report.file_path,
        media_type = report.file_type,
        filename = f"{report.name}.{report.file_path.split('.')[-1]}"
    )