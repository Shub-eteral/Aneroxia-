from fastapi import APIRouter, Depends
from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.services.wisdom_service import WisdomService

router = APIRouter(prefix="/wisdom", tags=["wisdom"])

@router.get("/contextual")
async def get_wisdom(emotions: List[str] = Depends(lambda emotions: emotions), db: AsyncSession = Depends(get_db)):
    # Standard format: emotions parameters query
    wisdom_service = WisdomService(db)
    return await wisdom_service.get_contextual_wisdom(emotions)