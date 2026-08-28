from fastapi import APIRouter, Depends, status
from pydantic import BaseModel, EmailStr
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.services.auth_service import AuthService
from app.dependencies import get_current_user_id
import uuid

router = APIRouter(prefix="/auth", tags=["auth"])

from typing import Optional

class UserRegister(BaseModel):
    email: str
    password: str
    preferred_name: Optional[str] = "Friend"

class UserLogin(BaseModel):
    email: str
    password: str

@router.post("/register", status_code=status.HTTP_201_CREATED)
async def register(data: UserRegister, db: AsyncSession = Depends(get_db)):
    auth_service = AuthService(db)
    clean_email = data.email.strip().lower()
    clean_name = (data.preferred_name or "Friend").strip()
    return await auth_service.register(clean_email, data.password, clean_name)

@router.post("/login")
async def login(data: UserLogin, db: AsyncSession = Depends(get_db)):
    auth_service = AuthService(db)
    clean_email = data.email.strip().lower()
    return await auth_service.login(clean_email, data.password)

@router.post("/login/anonymous")
async def login_anonymous(db: AsyncSession = Depends(get_db)):
    auth_service = AuthService(db)
    return await auth_service.register_anonymous()

@router.get("/me")
async def get_me(
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    auth_service = AuthService(db)
    return await auth_service.get_me(user_id)