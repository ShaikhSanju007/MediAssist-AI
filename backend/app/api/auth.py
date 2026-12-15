import random
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.schemas.auth import RegisterInput, LoginInput, AuthResponse, UserOut
from app.core.security import hash_password, verify_password, create_access_token
from app.api.deps import get_current_user


router = APIRouter(prefix="/api/v1/auth", tags=["auth"])

@router.post("/register", response_model=AuthResponse, status_code=201)
def register(data: RegisterInput, db: Session = Depends(get_db)):
    """Naya user banata hai aur token deta hai."""
    existing = db.query(User).filter(User.email == data.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registerd",
        )
    
    # 👇 YAHAN YE LINE ADD KARO (user = User(...) ke theek pehle)
    health_id = str(random.randint(100000, 999999)) if data.role == "patient" else None

    user = User(
        email=data.email,
        password_hash = hash_password(data.password),
        full_name = data.full_name,
        role = data.role,
        health_id=health_id,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token(user.id)
    return AuthResponse(access_token=token, user=UserOut.model_validate(user))


@router.post("/login", response_model=AuthResponse)
def login(data: LoginInput, db: Session = Depends(get_db)):
    """Email + password verify karke token deta hai."""
    user = db.query(User).filter(User.email == data.email).first()
    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail = "Invalid email or password",
    
        )
    
    token = create_access_token(user.id)
    return AuthResponse(access_token=token, user=UserOut.model_validate(user))

@router.get("/me", response_model=UserOut)
def me(cureent_user: User = Depends(get_current_user)):
    """Current logged-in user return karta hai."""
    return cureent_user