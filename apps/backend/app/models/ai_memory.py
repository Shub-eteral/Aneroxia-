import uuid
from sqlalchemy import Column, String, ForeignKey, Float, DateTime, func
from sqlalchemy.dialects.postgresql import UUID, JSONB
from pgvector.sqlalchemy import Vector
from app.database import Base, TimestampMixin

class AIMemory(Base, TimestampMixin):
    __tablename__ = "ai_memories"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    memory_type = Column(String, default="semantic", nullable=False) # semantic, episodic, preference
    content_encrypted = Column(String, nullable=False)
    embedding = Column(Vector(1536), nullable=True)
    importance_score = Column(Float, default=0.5, nullable=False)
    last_accessed_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)