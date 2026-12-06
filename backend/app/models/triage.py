import uuid
from datetime import datetime
from sqlalchemy import String, DateTime, Text, ForeignKey, Float
from sqlalchemy.orm import Mapped, mapped_column
from app.database import Base

class TriageResult(Base):
    __tablename__ = "triage_results"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    patient_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id"), index=True
    )
    symptoms: Mapped[str] = mapped_column(Text)
    triage_level: Mapped[str] = mapped_column(String(20))     # emergency/urgent/routine
    possible_conditions: Mapped[str] = mapped_column(Text)    # JSON string
    red_flags: Mapped[str] = mapped_column(Text)               # JSON string
    next_steps: Mapped[str] = mapped_column(Text)             # JSON string
    confidence: Mapped[float] = mapped_column(Float, default=0.7)
    disclaimer: Mapped[str] = mapped_column(Text, default="This is not a medical diagnosis.")

    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

        # Doctor review fields
    review_status: Mapped[str] = mapped_column(String(20), default="pending")
    doctor_notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    doctor_final_report: Mapped[str | None] = mapped_column(Text, nullable=True)
    reviewed_by: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("users.id"), nullable=True
    )
    reviewed_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)