from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.repositories.base import BaseRepository
from app.models.wisdom_entry import WisdomEntry
from typing import List, Optional

class WisdomRepository(BaseRepository[WisdomEntry]):
    def __init__(self, db: AsyncSession):
        super().__init__(WisdomEntry, db)

    async def get_by_emotional_context(self, emotion: str, limit: int = 5) -> List[WisdomEntry]:
        try:
            result = await self.db.execute(
                select(WisdomEntry)
                .filter(WisdomEntry.emotional_context.contains([emotion]))
                .limit(limit)
            )
            return list(result.scalars().all())
        except Exception:
            return []


    async def get_random(self) -> Optional[WisdomEntry]:
        result = await self.db.execute(select(WisdomEntry).order_by(func.random()).limit(1))
        return result.scalars().first()