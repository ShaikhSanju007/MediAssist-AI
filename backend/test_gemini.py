import time
from google import genai
from app.config import settings

client = genai.Client(api_key=settings.GEMINI_API_KEY)

def call_gemini_with_retry(prompt: str, max_retries: int = 3):
    """Gemini call karo, 503 (high demand) pe retry karo."""
    for attempt in range(max_retries):
        try:
            response = client.models.generate_content(
                model="gemini-3.5-flash",
                contents=prompt,
            )
            return response.text
        except Exception as e:
            if attempt < max_retries - 1:
                wait = 2 ** attempt  # exponential backoff: 1s, 2s, 4s
                print(f"Attempt {attempt + 1} failed ({e.__class__.__name__}). Retrying in {wait}s...")
                time.sleep(wait)
            else:
                raise

response = call_gemini_with_retry(
    "You are a helpful medical assistant. In 2 lines, what are the red flags of chest pain?"
)
print("=== GEMINI RESPONSE ===")
print(response)