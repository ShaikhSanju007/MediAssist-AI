from google import genai
from app.config import settings
from pydantic import BaseModel

client = genai.Client(api_key = settings.GEMINI_API_KEY)


class TriageResponse(BaseModel):
    """LLM se ye exact shape expect karte hain."""
    triage_level: str  #emergency/urgent/routine
    possible_condition: list[str]
    red_flags: list[str]
    next_steps: list[str]
    confidence: float


prompt = """You are a medical triage assistant. Analyze these symptoms:

Symptoms: chest pain, Sweating, shortness of breath
Duration: 1 day
Severity: sever

Response in JSON with triage_level(emergency/urgent/routine), possible_condition, red_flags, next_steps,
confidense (0,1-1.0).
"""

response = client.models.generate_content(
    model="gemini-3.5-flash",
    contents=prompt,
    config={
        "response_mime_type": "application/json",
        "response_schema": TriageResponse,
    },
)


print("=== RAW RESPONSE ===")
print(response.text)
print()


# Parse into pydantic object
import json
data = json.loads(response.text)
triage = TriageResponse(**data)

print("=== PASSED ===")
print(f"Triage Level: {triage.triage_level}")
print(f"Conditions: {triage.possible_condition}")
print(f"Red Flags: {triage.red_flags}")
print(f"Next Steps: {triage.next_steps}")
print(f"Confidence: {triage.confidence}")