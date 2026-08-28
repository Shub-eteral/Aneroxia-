from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_, and_
from app.repositories.base import BaseRepository
from app.models.anonymous_connection import AnonymousConnection
from app.models.chat_message import ChatMessage
from typing import Optional, List
import uuid

class ConnectionRepository(BaseRepository[AnonymousConnection]):
    def __init__(self, db: AsyncSession):
        super().__init__(AnonymousConnection, db)

    async def get_waiting_connection(self, emotion_tag: str, exclude_user_id: uuid.UUID) -> Optional[AnonymousConnection]:
        result = await self.db.execute(
            select(AnonymousConnection)
            .filter(
                and_(
                    AnonymousConnection.status == "waiting",
                    AnonymousConnection.emotion_tag == emotion_tag,
                    AnonymousConnection.user_a_id != exclude_user_id
                )
            )
            .order_by(AnonymousConnection.created_at.asc())
        )
        return result.scalars().first()

    async def get_active_user_connection(self, user_id: uuid.UUID) -> Optional[AnonymousConnection]:
        result = await self.db.execute(
            select(AnonymousConnection)
            .filter(
                and_(
                    or_(
                        AnonymousConnection.status == "waiting",
                        AnonymousConnection.status == "connected"
                    ),
                    or_(
                        AnonymousConnection.user_a_id == user_id,
                        AnonymousConnection.user_b_id == user_id
                    )
                )
            )
            .order_by(AnonymousConnection.created_at.desc())
        )
        return result.scalars().first()

    async def add_message(self, message: ChatMessage) -> ChatMessage:
        self.db.add(message)
        await self.db.flush()
        return message

    async def get_messages(self, connection_id: uuid.UUID, limit: int = 50) -> List[ChatMessage]:
        result = await self.db.execute(
            select(ChatMessage)
            .filter(ChatMessage.connection_id == connection_id)
            .order_by(ChatMessage.created_at.asc())
            .limit(limit)
        )
        return list(result.scalars().all())

    async def count_user_connections_since(self, user_id: uuid.UUID, since_datetime) -> int:
        from sqlalchemy import func
        result = await self.db.execute(
            select(func.count(AnonymousConnection.id))
            .filter(
                and_(
                    or_(
                        AnonymousConnection.user_a_id == user_id,
                        AnonymousConnection.user_b_id == user_id
                    ),
                    AnonymousConnection.created_at >= since_datetime
                )
            )
        )
        return result.scalar() or 0

