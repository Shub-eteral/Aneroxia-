import uuid
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete
from app.repositories.journal_repository import JournalRepository
from app.models.journal_entry import JournalEntry
from app.core.encryption import encryption_service
from typing import List, Optional

class JournalService:
    def __init__(self, db: AsyncSession):
        self.journal_repo = JournalRepository(db)

    async def create_entry(
        self,
        user_id: uuid.UUID,
        content: str,
        mood: Optional[int] = None,
        emotions: Optional[List[str]] = None
    ) -> JournalEntry:
        encrypted_content = encryption_service.encrypt(content)
        word_count = len(content.split())
        emotion_list = emotions or []
        ai_reflection = f"Thank you for sharing. Your words carry feelings of {', '.join(emotion_list) if emotion_list else 'deep reflection'}. That takes courage."
        encrypted_reflection = encryption_service.encrypt(ai_reflection)

        entry = JournalEntry(
            user_id=user_id,
            content_encrypted=encrypted_content,
            mood=mood,
            emotions=emotion_list,
            ai_reflection_encrypted=encrypted_reflection,
            word_count=word_count
        )
        return await self.journal_repo.create(entry)

    async def get_user_entries(self, user_id: uuid.UUID) -> List[dict]:
        entries = await self.journal_repo.get_by_user(user_id)
        decrypted_entries = []
        for e in entries:
            decrypted_entries.append({
                "id": str(e.id),
                "content": encryption_service.decrypt(e.content_encrypted),
                "mood": e.mood,
                "emotions": e.emotions,
                "word_count": e.word_count,
                "ai_reflection": encryption_service.decrypt(e.ai_reflection_encrypted) if e.ai_reflection_encrypted else None,
                "created_at": e.created_at.isoformat()
            })
        return decrypted_entries

    async def delete_entry(self, user_id: uuid.UUID, entry_id: uuid.UUID) -> bool:
        entry = await self.journal_repo.get_by_id(entry_id)
        if not entry or entry.user_id != user_id:
            return False
        await self.journal_repo.delete(entry_id)
        return True