import json
from typing import List, Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.triage import TriageResult
from app.models.triage_review import TriageReview
from app.schemas.triage import TriageResultOut, DoctorReviewInput
from app.api.deps import get_current_user


router = APIRouter(prefix="/api/v1/doctor", tags=["doctor"])


def require_doctor(current_user: User = Depends(get_current_user)) -> User:
    """Sirf doctor role ko allow karta hai."""
    if current_user.role != "doctor":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only doctor can access this",
        )
    return current_user


@router.get("/triages", response_model=List[TriageResultOut])
def list_all_triage(
    level: Optional[str] = None,
    db: Session = Depends(get_db),
    doctor: User = Depends(require_doctor),
):
    """Doctor sab patients ke triage dekh sakta hai, optional filter by level."""
    query = db.query(TriageResult)
    if level in ("emergency", "urgent", "routine"):
        query = query.filter(TriageResult.triage_level == level)
    results = query.order_by(TriageResult.created_at.desc()).all()

    return [
        TriageResultOut(
            id=r.id,
            patient_id=r.patient_id,
            symptoms=r.symptoms,
            triage_level=r.triage_level,
            possible_conditions=json.loads(r.possible_conditions),
            red_flags=json.loads(r.red_flags),
            next_steps=json.loads(r.next_steps),
            confidence=r.confidence,
            disclaimer=r.disclaimer,
            created_at=r.created_at,
            review_status=r.review_status,
            doctor_notes=r.doctor_notes,
            doctor_final_report=json.loads(r.doctor_final_report) if r.doctor_final_report else None,
            reviewed_by=r.reviewed_by,
            reviewed_at=r.reviewed_at,
        )
        for r in results
    ]


@router.get("/stats")
def dashboard_stats(
    db: Session = Depends(get_db),
    doctor: User = Depends(require_doctor),
):
    """Doctor ke dashboard ke liye counts."""
    total = db.query(TriageResult).count()
    emergency = db.query(TriageResult).filter(TriageResult.triage_level == "emergency").count()
    urgent = db.query(TriageResult).filter(TriageResult.triage_level == "urgent").count()
    routine = db.query(TriageResult).filter(TriageResult.triage_level == "routine").count()
    return {
        "total": total,
        "emergency": emergency,
        "urgent": urgent,
        "routine": routine,
    }


@router.post("/review/{triage_id}", response_model=TriageResultOut)
def review_triage(
    triage_id: str,
    data: DoctorReviewInput,
    db: Session = Depends(get_db),
    doctor: User = Depends(require_doctor),
):
    """Doctor review karta hai - multiple times allowed."""
    triage = db.query(TriageResult).filter(TriageResult.id == triage_id).first()
    if not triage:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Triage not found",
        )

    changes = {}

    if data.action == "approve":
        triage.review_status = "approved"
        triage.doctor_final_report = json.dumps({
            "triage_level": triage.triage_level,
            "conditions": json.loads(triage.possible_conditions),
            "next_steps": json.loads(triage.next_steps),
        })

    elif data.action == "edit":
        triage.review_status = "edited"
        if data.updated_triage_level:
            changes["triage_level"] = {
                "old": triage.triage_level, "new": data.updated_triage_level
            }
            triage.triage_level = data.updated_triage_level
        if data.updated_conditions:
            changes["conditions"] = {
                "old": json.loads(triage.possible_conditions),
                "new": data.updated_conditions,
            }
            triage.possible_conditions = json.dumps(data.updated_conditions)
        if data.updated_next_steps:
            changes["next_steps"] = {
                "old": json.loads(triage.next_steps),
                "new": data.updated_next_steps,
            }
            triage.next_steps = json.dumps(data.updated_next_steps)
        triage.doctor_final_report = json.dumps({
            "triage_level": triage.triage_level,
            "conditions": json.loads(triage.possible_conditions),
            "next_steps": json.loads(triage.next_steps),
        })

    elif data.action == "better_suggestion":
        triage.review_status = "better_suggestion"
        if data.updated_triage_level:
            changes["triage_level"] = {
                "old": triage.triage_level, "new": data.updated_triage_level
            }
            triage.triage_level = data.updated_triage_level
        final = {
            "triage_level": data.updated_triage_level or triage.triage_level,
            "conditions": data.updated_conditions or json.loads(triage.possible_conditions),
            "next_steps": data.updated_next_steps or json.loads(triage.next_steps),
        }
        triage.doctor_final_report = json.dumps(final)
        changes["final_report"] = final

    elif data.action == "reject_escalate":
        triage.review_status = "escalated"
        triage.doctor_final_report = json.dumps(
            {"escalated": True, "reason": data.doctor_notes}
        )

    # Common — sab actions ke liye (elif ke bahar)
    triage.doctor_notes = data.doctor_notes
    triage.reviewed_by = doctor.id
    triage.reviewed_at = datetime.utcnow()

    audit = TriageReview(
        triage_id=triage.id,
        doctor_id=doctor.id,
        action=data.action,
        notes=data.doctor_notes,
        changes=json.dumps(changes) if changes else None,
    )
    db.add(audit)
    db.commit()
    db.refresh(triage)

    return TriageResultOut(
        id=triage.id,
        patient_id=triage.patient_id,
        symptoms=triage.symptoms,
        triage_level=triage.triage_level,
        possible_conditions=json.loads(triage.possible_conditions),
        red_flags=json.loads(triage.red_flags),
        next_steps=json.loads(triage.next_steps),
        confidence=triage.confidence,
        disclaimer=triage.disclaimer,
        created_at=triage.created_at,
        review_status=triage.review_status,
        doctor_notes=triage.doctor_notes,
        doctor_final_report=json.loads(triage.doctor_final_report) if triage.doctor_final_report else None,
        reviewed_by=triage.reviewed_by,
        reviewed_at=triage.reviewed_at,
    )

@router.get("/patient/{patient_id}/triages")
def get_patient_triages_doctor(
    patient_id: str,
    db: Session = Depends(get_db),
    doctor: User = Depends(require_doctor),
):
    """Doctor kisi bhi patient ki triage history dekh sakta hai."""

    # Check karo patient exist karta hai ya nahi
    patient = db.query(User).filter(User.id == patient_id, User.role == "patient").first()
    if not patient:
        raise HTTPException(status_code=404, detail="patient not found")

    result = db.query(TriageResult).filter(TriageResult.patient_id == patient_id).order_by(TriageResult.created_at.desc()).all()

    # Response format karo
    
    return [
        TriageResultOut(
            id=r.id,
            patient_id=r.patient_id,
            symptoms=r.symptoms,
            triage_level=r.triage_level,
            possible_conditions=json.loads(r.possible_conditions),
            red_flags=json.loads(r.red_flags),
            next_steps=json.loads(r.next_steps),
            confidence=r.confidence,
            disclaimer=r.disclaimer,
            created_at=r.created_at,
            review_status=r.review_status,
            doctor_notes=r.doctor_notes,
            doctor_final_report=json.load(r.doctor_final_report) if r.doctor_final_report else None,

            reviewed_by=r.reviewed_by,
            reviewed_at=r.reviewed_at,


        )
        for r in result
    ]