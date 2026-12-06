import json
from google import genai
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.config import settings
from app.database import SessionLocal
from app.models.medical_document import MedicalDocument

_client = genai.Client(api_key=settings.GEMINI_API_KEY)


class _LLMTriageResponse(BaseModel):
    triage_level: str
    possible_conditions: list[str]
    red_flags: list[str]
    next_steps: list[str]
    confidence: float


def _fallback_triage(symptoms: str, severity: str | None) -> dict:
    """Safety net: Agar LLM fail ho jaye to use karo."""
    text = symptoms.lower()
    emergency_keywords = ["chest pain", "shortness of breath", "unconscious", "severe bleeding"]
    if any(kw in text for kw in emergency_keywords) or severity == "severe":
        return {
            "triage_level": "emergency",
            "possible_conditions": ["Requires immediate evaluation"],
            "red_flags": ["Severe symptoms detected"],
            "next_steps": ["Go to nearest Emergency Room immediately"],
            "confidence": 0.5,
            "citations": []
        }
    return {
        "triage_level": "routine",
        "possible_conditions": ["Requires clinical evaluation"],
        "red_flags": [],
        "next_steps": ["Consult a doctor"],
        "confidence": 0.3,
        "citations": []
    }


def analyze_symptoms(
    symptoms: str,
    duration_days: int | None,
    severity: str | None,
) -> dict:
    """
    RAG-powered triage: 
    1. Search guidelines in pgvector
    2. Pass to LLM for structured JSON
    """
    db: Session = SessionLocal()
    citations = []
    context_text = "No specific guidelines found."

    try:
        # 1. RAG Retrieval
        response_embed = _client.models.embed_content(
            model="gemini-embedding-001",
            contents=symptoms,
        )
        query_embedding = response_embed.embeddings[0].values

        # Database se top 1 relevant guideline nikalo
        relevant_doc = (
            db.query(MedicalDocument)
            .order_by(MedicalDocument.embedding.cosine_distance(query_embedding))
            .first()
        )

        if relevant_doc:
            context_text = relevant_doc.content
            citations.append({"source": relevant_doc.source, "snippet": relevant_doc.content[:100] + "..."})

        # 2. LLM Generation with RAG Context
        duration_str = f"{duration_days} days" if duration_days else "unknown duration"
        severity_str = severity or "unknown"
        
        prompt = f"""You are a medical triage assistant. Analyze these symptoms strictly based on the provided medical context.

MEDICAL CONTEXT (Use this to guide your answer):
{context_text}

PATIENT SYMPTOMS:
Symptoms: {symptoms}
Duration: {duration_str}
Severity: {severity_str}

Respond with:
- triage_level: "emergency" | "urgent" | "routine"
- possible_conditions: top 3 possible conditions (based on context)
- red_flags: warning signs
- next_steps: what patient should do
- confidence: 0.0-1.0
"""

        response = _client.models.generate_content(
            model="gemini-3.5-flash",  # Agar 503 de to "gemini-2.5-pro" ya "gemini-3.5-flash-lite" try karna
            contents=prompt,
            config={
                "response_mime_type": "application/json",
                "response_schema": _LLMTriageResponse,
            },
        )
        data = json.loads(response.text)
        parsed = _LLMTriageResponse(**data)

        return {
            "triage_level": parsed.triage_level,
            "possible_conditions": parsed.possible_conditions,
            "red_flags": parsed.red_flags,
            "next_steps": parsed.next_steps,
            "confidence": parsed.confidence,
            "citations": citations,  # <-- Yahan citation jayega
        }
    except Exception as e:
        print(f"[AI TRIAGE] LLM failed, using fallback: {e}")
        return _fallback_triage(symptoms, severity)
    finally:
        db.close()