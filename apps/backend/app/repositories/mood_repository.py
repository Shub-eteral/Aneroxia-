from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.repositories.base import BaseRepository
from app.models.mood_log import MoodLog
from typing import List
import uuid

class MoodRepository(BaseRepository[MoodLog]):
    def __init__(self, db: AsyncSession):
        super().__init__(MoodLog, db)

    async def get_by_user(self, user_id: uuid.UUID, limit: int = 30) -> List[MoodLog]:
        result = await self.db.execute(
            select(MoodLog)
            .filter(MoodLog.user_id == user_id)
            .order_by(MoodLog.logged_at.desc())
            .limit(limit)
        )
        return list(result.scalars().all())