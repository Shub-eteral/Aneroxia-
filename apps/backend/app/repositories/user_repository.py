from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.repositories.base import BaseRepository
from app.models.user import User
from app.models.emotional_profile import EmotionalProfile
from typing import Optional
import uuid

class UserRepository(BaseRepository[User]):
    def __init__(self, db: AsyncSession):
        super().__init__(User, db)

    async def get_by_email_hash(self, email_hash: str) -> Optional[User]:
        result = await self.db.execute(select(User).filter(User.email_hash == email_hash))
        return result.scalars().first()

    async def get_profile(self, user_id: uuid.UUID) -> Optional[EmotionalProfile]:
        result = await self.db.execute(select(EmotionalProfile).filter(EmotionalProfile.user_id == user_id))
        return result.scalars().first()

    async def create_profile(self, profile: EmotionalProfile) -> EmotionalProfile:
        self.db.add(profile)
        await self.db.flush()
        return profile