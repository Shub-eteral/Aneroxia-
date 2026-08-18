import uuid
from typing import List, Dict, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete
from app.models.ai_memory import AIMemory
from app.core.encryption import encryption_service

class MemoryService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_user_memories(self, user_id: uuid.UUID) -> List[Dict]:
        result = await self.db.execute(
            select(AIMemory)
            .filter(AIMemory.user_id == user_id)
            .order_by(AIMemory.importance_score.desc())
        )
        memories = result.scalars().all()
        return [
            {
                "id": str(m.id),
                "memory_type": m.memory_type,
                "content": encryption_service.decrypt(m.content_encrypted),
                "importance_score": m.importance_score,
                "last_accessed_at": m.last_accessed_at.isoformat()
            }
            for m in memories
        ]

    async def add_memory(self, user_id: uuid.UUID, content: str, memory_type: str = "semantic", importance_score: float = 0.5) -> Dict:
        encrypted_content = encryption_service.encrypt(content)
        memory = AIMemory(
            user_id=user_id,
            memory_type=memory_type,
            content_encrypted=encrypted_content,
            importance_score=importance_score
        )
        self.db.add(memory)
        await self.db.flush()
        return {
            "id": str(memory.id),
            "memory_type": memory.memory_type,
            "content": content,
            "importance_score": memory.importance_score
        }

    async def delete_memory(self, user_id: uuid.UUID, memory_id: uuid.UUID) -> bool:
        result = await self.db.execute(
            select(AIMemory).filter(AIMemory.id == memory_id, AIMemory.user_id == user_id)
        )
        mem = result.scalars().first()
        if mem:
            await self.db.delete(mem)
            await self.db.flush()
            return True
        return False

    async def purge_all_memories(self, user_id: uuid.UUID) -> int:
        result = await self.db.execute(
            delete(AIMemory).filter(AIMemory.user_id == user_id)
        )
        await self.db.flush()
        return result.rowcount
