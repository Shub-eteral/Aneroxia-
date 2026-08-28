import uuid
from typing import Optional, List, Dict
from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.connection_repository import ConnectionRepository
from app.models.anonymous_connection import AnonymousConnection
from app.models.chat_message import ChatMessage
from app.core.encryption import encryption_service
from app.exceptions import AppError

from datetime import datetime, timedelta, timezone
from app.models.user import User

class ConnectionService:
    def __init__(self, db: AsyncSession):
        self.repo = ConnectionRepository(db)
        self.db = db

    async def get_user_subscription_status(self, user_id: uuid.UUID) -> dict:
        from app.repositories.user_repository import UserRepository
        user_repo = UserRepository(self.db)
        user = await user_repo.get_by_id(user_id)
        
        now = datetime.now(timezone.utc)
        seven_days_ago = now - timedelta(days=7)
        used_this_week = await self.repo.count_user_connections_since(user_id, seven_days_ago)

        is_pro = False
        if user and user.subscription_tier == "pro":
            if not user.subscription_expires_at or user.subscription_expires_at.replace(tzinfo=timezone.utc) > now:
                is_pro = True

        limit = 3
        remaining = 9999 if is_pro else max(0, limit - used_this_week)

        return {
            "tier": "pro" if is_pro else "free",
            "is_unlimited": is_pro,
            "weekly_limit": limit if not is_pro else None,
            "used_this_week": used_this_week,
            "remaining_this_week": remaining,
            "expires_at": user.subscription_expires_at.isoformat() if user and user.subscription_expires_at else None
        }

    async def match_or_create(self, user_id: uuid.UUID, emotion_tag: str) -> dict:
        # Check if user already has an active connection/waiting session
        existing = await self.repo.get_active_user_connection(user_id)
        if existing:
            return {
                "connection_id": str(existing.id),
                "status": existing.status,
                "emotion_tag": existing.emotion_tag,
                "is_initiator": existing.user_a_id == user_id
            }

        # Check quota for non-pro users
        sub_status = await self.get_user_subscription_status(user_id)
        if not sub_status["is_unlimited"] and sub_status["remaining_this_week"] <= 0:
            raise AppError(
                "You have reached your 3 free peer interactions for this week. Upgrade to Serenity Pro ($4/month) for unlimited connections.",
                status_code=402
            )

        # Try to find a waiting peer with matching emotion_tag
        waiting_conn = await self.repo.get_waiting_connection(emotion_tag, user_id)
        if waiting_conn:
            waiting_conn.user_b_id = user_id
            waiting_conn.status = "connected"
            await self.repo.db.flush()
            return {
                "connection_id": str(waiting_conn.id),
                "status": "connected",
                "emotion_tag": waiting_conn.emotion_tag,
                "is_initiator": False
            }

        # No match found yet, create waiting session
        new_conn = AnonymousConnection(
            user_a_id=user_id,
            status="waiting",
            emotion_tag=emotion_tag
        )
        created = await self.repo.create(new_conn)
        return {
            "connection_id": str(created.id),
            "status": "waiting",
            "emotion_tag": emotion_tag,
            "is_initiator": True
        }

    async def get_active_session(self, user_id: uuid.UUID) -> Optional[dict]:
        conn = await self.repo.get_active_user_connection(user_id)
        if not conn:
            return None

        raw_msgs = await self.repo.get_messages(conn.id)
        messages = [
            {
                "id": str(m.id),
                "sender_id": str(m.sender_id),
                "content": encryption_service.decrypt(m.content_encrypted),
                "created_at": m.created_at.isoformat()
            }
            for m in raw_msgs
        ]

        peer_id = str(conn.user_b_id) if conn.user_a_id == user_id else str(conn.user_a_id)

        return {
            "connection_id": str(conn.id),
            "status": conn.status,
            "emotion_tag": conn.emotion_tag,
            "peer_id": peer_id if conn.user_b_id else None,
            "messages": messages
        }

    async def send_peer_message(self, user_id: uuid.UUID, connection_id: uuid.UUID, content: str) -> dict:
        conn = await self.repo.get_by_id(connection_id)
        if not conn or conn.status != "connected":
            raise AppError("No active peer connection found", status_code=400)

        if user_id not in (conn.user_a_id, conn.user_b_id):
            raise AppError("Unauthorized peer chat message", status_code=403)

        encrypted_content = encryption_service.encrypt(content)
        msg = ChatMessage(
            connection_id=conn.id,
            sender_id=user_id,
            content_encrypted=encrypted_content
        )
        saved = await self.repo.add_message(msg)

        recipient_id = str(conn.user_b_id) if conn.user_a_id == user_id else str(conn.user_a_id)

        return {
            "id": str(saved.id),
            "connection_id": str(conn.id),
            "sender_id": str(user_id),
            "recipient_id": recipient_id,
            "content": content,
            "created_at": saved.created_at.isoformat()
        }

    async def end_session(self, user_id: uuid.UUID, connection_id: uuid.UUID) -> dict:
        conn = await self.repo.get_by_id(connection_id)
        if not conn:
            raise AppError("Connection not found", status_code=404)

        if user_id not in (conn.user_a_id, conn.user_b_id):
            raise AppError("Unauthorized action", status_code=403)

        conn.status = "ended"
        await self.repo.db.flush()
        return {"status": "ended", "connection_id": str(conn.id)}
