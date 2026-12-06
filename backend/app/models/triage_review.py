import uuid
from datetime import datetime
from sqlalchemy import String, DateTime, Text, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column
from app.database import Base


class TriageReview(Base):
    """Har doctor review ka audit record — koi bhi delete/edit nahi hoga."""
    __tablename__ = "triage_reviews"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    triage_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("triage_results.id"), index=True
    )
    doctor_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id"), index=True
    )
    action: Mapped[str] = mapped_column(String(30))        # approve/edit/better_suggestion/reject_escalate
    notes: Mapped[str] = mapped_column(Text)
    changes: Mapped[str | None] = mapped_column(Text, nullable=True)   # JSON of what changed
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)