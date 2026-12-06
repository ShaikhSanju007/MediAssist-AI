from google import genai
from app.config import settings
from app.database import SessionLocal
from app.models.medical_document import MedicalDocument

client = genai.Client(api_key=settings.GEMINI_API_KEY)
db = SessionLocal()

# Test querry 
query = "My chest is hurting and I am sweating a lot"

# Query ka embedding banao
response = client.models.embed_content(
    model="gemini-embedding-001",
    contents=query,
)
query_embedding = response.embeddings[0].values

# Database se Cosine Similarity (distance) ke basis par top 2 search karo
# pgvector mein 'cosine_distance' use karte hain (0 = same, 2 = opposite)

results = (
    db.query(MedicalDocument)
    .order_by(MedicalDocument.embedding.cosine_distance(query_embedding))
    .limit(2)
    .all()
)

print(f"Query: {query}\n")
print("=== TOP RETRIEVED GUIDELINES ===")
for i, doc in enumerate(results, 1):
    print(f"{i}. Source: {doc.source}")
    print(f"  Content: {doc.content[:100]}...\n")

db.close()
