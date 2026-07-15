import uuid
from fastapi import Depends, Header
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.core.security import decode_token
from app.repositories.user_repository import UserRepository
from app.models.user import User
from app.exceptions import AuthError

async def get_current_user_id(authorization: str = Header(..., description="Bearer JWT Token")) -> uuid.UUID:
    if not authorization.startswith("Bearer "):
        raise AuthError("Invalid authorization header format")
    token = authorization.split(" ")[1]
    payload = decode_token(token)
    user_id_str = payload.get("sub")
    if not user_id_str:
        raise AuthError("Token invalid")
    return uuid.UUID(user_id_str)

async def get_current_user(user_id: uuid.UUID = Depends(get_current_user_id), db: AsyncSession = Depends(get_db)) -> User:
    user_repo = UserRepository(db)
    user = await user_repo.get_by_id(user_id)
    if not user:
        raise AuthError("User not found")
    return user