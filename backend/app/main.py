from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.models.triage import TriageResult  # noqa: F401

from app.database import Base, engine
from app.models.user import User  # noqa: F401 — registers table
from app.api.auth import router as auth_router
from app.api.triage import router as triage_router
from app.api.doctor import router as doctor_router
from app.models.triage_review import TriageReview  # noqa: F401
from app.models.medical_document import MedicalDocument  # noqa: F401
from app.models.medical_report import MedicalReport  # noqa: F401
from app.api.reports import router as reports_router

# App start hote hi tables create (dev-only, prod mein Alembic)
Base.metadata.create_all(bind=engine)

app = FastAPI(title="MediAssist AI", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(triage_router)
app.include_router(doctor_router)
app.include_router(reports_router)


@app.get("/api/v1/health")
def health():
    return {"status": "healthy"}