from google import genai
from app.config import settings
from app.database import SessionLocal
from app.models.medical_document import MedicalDocument

client = genai.Client(api_key=settings.GEMINI_API_KEY)

# 5 dummy medical guidelines

documents = [
    {
        "content": "Chest pain radiating to the left arm, jaw, or back, accompanied by sweating or shortness of breath, is a classic red flag for Acute Coronary Syndrome (heart attack). Immediate emergency care is required.",
        "source": "WHO Cardiovascular Guidelines 2023, Page 12"
    },
    {
        "content": "Sudden onset 'thunderclap' headache with neck stiffness and fever is highly suspicious for Meningitis or Subarachnoid Hemorrhage. This is a medical emergency requiring immediate CT scan and lumbar puncture.",
        "source": "ICMR Neurological Emergencies, Page 45"
    },
    {
        "content": "Fever lasting more than 3 days with vomiting and dehydration in adults should be evaluated for Dengue or Typhoid. Monitor platelet count and maintain hydration.",
        "source": "National Health Portal - Fever Management"
    },
    {
        "content": "Mild headache without neurological deficits, lasting less than 24 hours, can often be managed with rest, hydration, and OTC analgesics like paracetamol.",
        "source": "WHO Primary Care Guidelines, Page 78"
    },
    {
        "content": "Shortness of breath with wheezing in a known asthmatic patient indicates an acute asthma exacerbation. Use a rescue inhaler and seek urgent care if symptoms do not improve within 15 minutes.",
        "source": "Global Initiative for Asthma (GINA) 2024"
    },
]

db = SessionLocal()

for doc in documents:
    print(f"Processing: {doc['source']}...")

    # Generate embedding
    response = client.models.embed_content(
        model="gemini-embedding-001",
        contents=doc["content"],
    )
    embedding = response.embeddings[0].values

    # save to DB
    medical_doc = MedicalDocument(
        content = doc["content"],
        source = doc["source"],
        embedding=embedding,
    )
    db.add(medical_doc)

db.commit()
print(f"✅{len(documents)}documents save to database!")
db.close()
