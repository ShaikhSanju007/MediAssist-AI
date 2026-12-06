from pydantic import BaseModel, EmailStr, Field
from typing import Literal
from datetime import datetime


class RegisterInput(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=12)
    full_name: str = Field(min_length=2, max_length=50)
    role: Literal["patient", "doctor", "admin"] = "patient"


class LoginInput(BaseModel):
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: str
    email: str
    full_name: str
    role: str
    created_at: datetime

    model_config = {"from_attributes": True}


class AuthResponse(BaseModel):
    access_token: str
    token_type: Literal["bearer"] = "bearer"
    user: UserOut