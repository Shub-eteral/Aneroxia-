from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.wisdom_repository import WisdomRepository
from typing import List

class WisdomService:
    def __init__(self, db: AsyncSession):
        self.wisdom_repo = WisdomRepository(db)

    async def get_contextual_wisdom(self, emotions: List[str]) -> List[dict]:
        entries = []
        for emotion in emotions:
            matches = await self.wisdom_repo.get_by_emotional_context(emotion)
            entries.extend(matches)
        
        # If no custom matches found, supply default curated passages
        if not entries:
            random_entry = await self.wisdom_repo.get_random()
            if random_entry:
                entries.append(random_entry)

        return [{
            "id": str(e.id),
            "text": e.text,
            "source": e.source,
            "author": e.author,
            "tags": e.tags
        } for e in entries]