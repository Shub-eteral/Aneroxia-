import uuid
from sqlalchemy import Column, String, Integer, ForeignKey, Boolean
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship
from pgvector.sqlalchemy import Vector
from app.database import Base, TimestampMixin

class JournalEntry(Base, TimestampMixin):
    __tablename__ = "journal_entries"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title_encrypted = Column(String, nullable=True)
    content_encrypted = Column(String, nullable=False)
    content_embedding = Column(Vector(1536), nullable=True) # pgvector for semantic search
    mood = Column(Integer, nullable=True)
    emotions = Column(JSONB, default=list, nullable=True)
    environment = Column(String, nullable=True)
    tags = Column(JSONB, default=list, nullable=True)
    is_voice = Column(Boolean, default=False, nullable=False)
    voice_url_encrypted = Column(String, nullable=True)
    ai_reflection_encrypted = Column(String, nullable=True)
    word_count = Column(Integer, default=0, nullable=False)

    user = relationship("User", back_populates="journals")