from fastapi import APIRouter, Depends, status
from pydantic import BaseModel
import uuid
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.dependencies import get_current_user_id
from app.services.connection_service import ConnectionService

router = APIRouter(prefix="/connections", tags=["connections"])

class MatchRequest(BaseModel):
    emotion_tag: str

class SendMessageRequest(BaseModel):
    connection_id: str
    content: str

class EndSessionRequest(BaseModel):
    connection_id: str

@router.post("/match", status_code=status.HTTP_200_OK)
async def match_peer(
    data: MatchRequest,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    service = ConnectionService(db)
    return await service.match_or_create(user_id, data.emotion_tag)

@router.get("/active")
async def get_active_session(
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    service = ConnectionService(db)
    session = await service.get_active_session(user_id)
    return session or {"status": "none"}

@router.post("/message")
async def send_message(
    data: SendMessageRequest,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    service = ConnectionService(db)
    return await service.send_peer_message(user_id, uuid.UUID(data.connection_id), data.content)

@router.post("/end")
async def end_session(
    data: EndSessionRequest,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    service = ConnectionService(db)
    return await service.end_session(user_id, uuid.UUID(data.connection_id))
