from fastapi import APIRouter, Depends, Query
from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.services.wisdom_service import WisdomService

router = APIRouter(prefix="/wisdom", tags=["wisdom"])

@router.get("/contextual")
async def get_wisdom(emotions: List[str] = Query(default=[]), db: AsyncSession = Depends(get_db)):
    wisdom_service = WisdomService(db)
    return await wisdom_service.get_contextual_wisdom(emotions)