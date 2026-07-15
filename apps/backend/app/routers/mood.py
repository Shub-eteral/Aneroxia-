from fastapi import APIRouter, Depends, status
from pydantic import BaseModel
from typing import List, Optional
import uuid
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.dependencies import get_current_user_id
from app.services.mood_service import MoodService

router = APIRouter(prefix="/mood", tags=["mood"])

class MoodLogCreate(BaseModel):
    mood: int
    emotions: List[str]
    note: Optional[str] = None

@router.post("", status_code=status.HTTP_201_CREATED)
async def log_mood(data: MoodLogCreate, user_id: uuid.UUID = Depends(get_current_user_id), db: AsyncSession = Depends(get_db)):
    mood_service = MoodService(db)
    log = await mood_service.log_mood(user_id, data.mood, data.emotions, data.note)
    return {"status": "success", "id": str(log.id)}

@router.get("")
async def get_moods(user_id: uuid.UUID = Depends(get_current_user_id), db: AsyncSession = Depends(get_db)):
    mood_service = MoodService(db)
    return await mood_service.get_user_moods(user_id)