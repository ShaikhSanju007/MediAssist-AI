from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase
from app.config import settings

engine = create_engine(settings.DATABASE_URL, pool_pre_ping=True)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

class Base(DeclarativeBase):
    """Sab models isse inherit karenge."""
    pass

def get_db():
    """FastAPI dependency — request ke saath DB session deta hai aur close karta hai."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()