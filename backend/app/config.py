from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    """Environment variables ko type-safe way se load karta hai."""
    DATABASE_URL: str
    JWT_SECRET: str
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440
    GEMINI_API_KEY: str

    model_config = SettingsConfigDict(env_file=".env",extra="ignore")

settings = Settings()
