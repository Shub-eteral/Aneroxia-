import uuid
from sqlalchemy import Column, String, Boolean, ForeignKey, DateTime
from sqlalchemy.dialects.postgresql import UUID, JSONB
from app.database import Base, TimestampMixin

class AnonymousSession(Base, TimestampMixin):
    __tablename__ = "anonymous_sessions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=True)
    nickname = Column(String, nullable=False)
    avatar_seed = Column(String, nullable=False)
    emotional_state = Column(JSONB, default=list, nullable=False)
    is_available = Column(Boolean, default=True, nullable=False)
    matched_with = Column(UUID(as_uuid=True), nullable=True)
    expires_at = Column(DateTime(timezone=True), nullable=False)