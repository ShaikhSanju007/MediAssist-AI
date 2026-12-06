import json
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.triage import TriageResult
from app.models.user import User
from app.schemas.triage import TriageInput, TriageResultOut
from app.services.ai_triage import analyze_symptoms
from app.api.deps import get_current_user

router = APIRouter(prefix="/api/v1/triage", tags=["triage"])

DISCLAIMER = "This is not a medical diagnosis. Please consult a qualified doctor."


@router.post("", response_model=TriageResultOut, status_code=201)
def create_triage(
    data: TriageInput,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Symptoms analyze karke triage result save + return."""
    result = analyze_symptoms(data.symptoms, data.duration_days, data.severity)

    triage = TriageResult(
        patient_id=current_user.id,
        symptoms=data.symptoms,
        triage_level=result["triage_level"],
        possible_conditions=json.dumps(result["possible_conditions"]),
        red_flags=json.dumps(result["red_flags"]),
        next_steps=json.dumps(result["next_steps"]),
        confidence=result["confidence"],
        disclaimer=DISCLAIMER,
    )
    db.add(triage)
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


@router.get("/my", response_model=List[TriageResultOut])
def get_my_triage_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Logged-in patient ki apni triage history return karta hai."""
    results = (
        db.query(TriageResult)
        .filter(TriageResult.patient_id == current_user.id)
        .order_by(TriageResult.created_at.desc())
        .all()
    )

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


@router.get("/{triage_id}", response_model=TriageResultOut)
def get_triage_by_id(
    triage_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Specific triage result fetch karta hai (sirf owner ya doctor)."""
    triage = db.query(TriageResult).filter(TriageResult.id == triage_id).first()

    if not triage:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Triage result not found",
        )

    if current_user.role == "patient" and triage.patient_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only view your own triage results",
        )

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