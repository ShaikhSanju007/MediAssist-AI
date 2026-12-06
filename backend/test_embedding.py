from google import genai
from app.config import settings

client = genai.Client(api_key=settings.GEMINI_API_KEY)

# 3 texts - similar,1 diffrent
texts = [
    "chest pain and sweating",
    "myocardial infarction symptoms",    # same matlab, alag words
    "I have a mild headache",           # totally different
]
# har text ka embedding generate karo 
embeddings = []
for text in texts:
    response = client.models.embed_content(
        model="gemini-embedding-2",
        contents = text,
    )
    embeddings.append(response.embeddings[0].values)
    print(f"'{text}' → {len(response.embeddings[0].values)} dimensions")

# Similarity calculate karo (cosine similarity)
def cosine_similarity(a, b):
    dot = sum(x * y for x, y in zip(a,b))
    norm_a = sum(x * x for x in a) ** 0.5
    norm_b = sum(y * y for y in b) ** 0.5
    return dot / (norm_a * norm_b)

print("\n=== SIMILARITY ===")
print(f"chest pain ↔ heart attack: {cosine_similarity(embeddings[0], embeddings[1]):.4f}")
print(f"chest pain ↔ headache:     {cosine_similarity(embeddings[0], embeddings[2]):.4f}")
print(f"heart attack ↔ headache:   {cosine_similarity(embeddings[1], embeddings[2]):.4f}")
