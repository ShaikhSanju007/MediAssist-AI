from pydantic import BaseModel, Field
from typing import Literal
from datetime import datetime

class TriageInput(BaseModel):
    symptoms: str = Field(min_length=5, max_length=2000)
    duration_days: int | None = None
    severity: Literal["mild", "moderate", "severe"] | None = None

class TriageResultOut(BaseModel):
    id: str
    patient_id: str
    symptoms: str
    triage_level: Literal["emergency", "urgent", "routine"]
    possible_conditions: list[str]
    red_flags: list[str]
    next_steps: list[str]
    confidence: float
    disclaimer: str
    created_at: datetime
    # Review fields
    review_status: str
    doctor_notes: str | None = None
    doctor_final_report: dict | None = None
    reviewed_by: str | None = None
    reviewed_at: datetime | None = None

class DoctorReviewInput(BaseModel):
    action: Literal["approve", "edit", "better_suggestion", "reject_escalate"]
    doctor_notes: str = Field(min_length=5, max_length=2000)
    # Only for edit/better_suggestion:
    updated_triage_level: Literal["emergency", "urgent", "routine"] | None = None
    updated_conditions: list[str] | None = None
    updated_next_steps: list[str] | None = None
