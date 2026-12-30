import uuid
from datetime import datetime
from sqlalchemy import String, DateTime, Text, ForeignKey, Integer
from sqlalchemy.orm import Mapped, mapped_column
from app.database import Base

class MedicalReport(Base):
    """Patient ke uploaded medical reports."""
    __tablename__ = "medical_reports"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    patient_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id"), index=True
    )
    name: Mapped[str] = mapped_column(String(256))
    file_path: Mapped[str] = mapped_column(String(500))
    file_type: Mapped[str] = mapped_column(String(100)) # image/jpeg, application/pdf
    file_size: Mapped[int] = mapped_column(Integer)  # bytes
    status: Mapped[str] = mapped_column(String(20), default="Normal")  # Normal/Abnormal
    uploaded: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)