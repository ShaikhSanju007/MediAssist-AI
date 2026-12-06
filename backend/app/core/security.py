from datetime import datetime, timedelta, timezone
from passlib.context import CryptContext
from jose import jwt, JWTError
from app.config import settings

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_password(password: str) -> str:
    """Plain password ko bcrypt hash mein convert karta hai."""
    return pwd_context.hash(password)

def verify_password(plain: str, hashed: str) -> bool:
    """Login ke waqt plain password ko stored hash se compare karta hai."""
    return pwd_context.verify(plain, hashed)


def create_access_token(user_id: str) -> str:
    """JWT token banata hai — user_id payload mein."""
    expire = datetime.now(timezone.utc) + timedelta (
        minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
    )
    payload = {"sub": user_id, "exp": expire}
    return jwt.encode(
        payload, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM
    )

def decode_access_token(token: str) -> str | None:
    """Token verify karta hai, valid ho to user_id return, warna None."""
    try:
        payload = jwt.decode(
            token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM]
        )
        return payload.get("sub")
    except JWTError:
        return None