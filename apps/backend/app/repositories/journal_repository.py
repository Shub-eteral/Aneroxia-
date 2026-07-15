from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.repositories.base import BaseRepository
from app.models.journal_entry import JournalEntry
from typing import List
import uuid

class JournalRepository(BaseRepository[JournalEntry]):
    def __init__(self, db: AsyncSession):
        super().__init__(JournalEntry, db)

    async def get_by_user(self, user_id: uuid.UUID, limit: int = 20, skip: int = 0) -> List[JournalEntry]:
        result = await self.db.execute(
            select(JournalEntry)
            .filter(JournalEntry.user_id == user_id)
            .order_by(JournalEntry.created_at.desc())
            .offset(skip)
            .limit(limit)
        )
        return list(result.scalars().all())