from fastapi import APIRouter, Depends, status
from pydantic import BaseModel
from typing import List, Optional
import uuid
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.dependencies import get_current_user_id
from app.services.journal_service import JournalService

router = APIRouter(prefix="/journal", tags=["journal"])

class JournalCreate(BaseModel):
    content: str
    mood: Optional[int] = None
    emotions: Optional[List[str]] = None

@router.post("", status_code=status.HTTP_201_CREATED)
async def create_entry(data: JournalCreate, user_id: uuid.UUID = Depends(get_current_user_id), db: AsyncSession = Depends(get_db)):
    journal_service = JournalService(db)
    entry = await journal_service.create_entry(user_id, data.content, data.mood, data.emotions)
    return {"status": "success", "id": str(entry.id)}

@router.get("")
async def get_entries(user_id: uuid.UUID = Depends(get_current_user_id), db: AsyncSession = Depends(get_db)):
    journal_service = JournalService(db)
    return await journal_service.get_user_entries(user_id)