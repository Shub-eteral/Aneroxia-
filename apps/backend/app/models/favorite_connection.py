import uuid
from sqlalchemy import Column, String, ForeignKey, DateTime, func, Boolean
from sqlalchemy.dialects.postgresql import UUID
from app.database import Base

class FavoriteConnection(Base):
    __tablename__ = "favorite_connections"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    connection_anonymous_id = Column(UUID(as_uuid=True), nullable=False)
    nickname = Column(String, nullable=False)
    avatar_seed = Column(String, nullable=False)
    established_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    last_interaction_at = Column(DateTime(timezone=True), nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)