import uuid
from sqlalchemy import Column, String
from sqlalchemy.dialects.postgresql import UUID, JSONB
from pgvector.sqlalchemy import Vector
from app.database import Base

class WisdomEntry(Base):
    __tablename__ = "wisdom_entries"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    text = Column(String, nullable=False)
    source = Column(String, nullable=False) # zen, stoicism, bible, gita, etc.
    author = Column(String, nullable=True)
    tags = Column(JSONB, default=list, nullable=False)
    emotional_context = Column(JSONB, default=list, nullable=False)
    embedding = Column(Vector(1536), nullable=True)
    language = Column(String, default="en", nullable=False)