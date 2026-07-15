import uuid
from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.mood_repository import MoodRepository
from app.models.mood_log import MoodLog
from typing import List

class MoodService:
    def __init__(self, db: AsyncSession):
        self.mood_repo = MoodRepository(db)

    async def log_mood(self, user_id: uuid.UUID, mood: int, emotions: List[str], note: str = None) -> MoodLog:
        from app.core.encryption import encryption_service
        encrypted_note = encryption_service.encrypt(note) if note else None
        
        log = MoodLog(
            user_id=user_id,
            mood=mood,
            emotions=emotions,
            note_encrypted=encrypted_note
        )
        return await self.mood_repo.create(log)

    async def get_user_moods(self, user_id: uuid.UUID) -> List[dict]:
        logs = await self.mood_repo.get_by_user(user_id)
        from app.core.encryption import encryption_service
        
        return [{
            "id": str(l.id),
            "mood": l.mood,
            "emotions": l.emotions,
            "note": encryption_service.decrypt(l.note_encrypted) if l.note_encrypted else None,
            "logged_at": l.logged_at.isoformat()
        } for l in logs]