import uuid
from sqlalchemy import Column, String, Integer, ForeignKey, DateTime, func
from sqlalchemy.dialects.postgresql import UUID
from app.database import Base

class BreathingSession(Base):
    __tablename__ = "breathing_sessions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    technique = Column(String, nullable=False) # 4-7-8, box-breathing, etc.
    duration_seconds = Column(Integer, nullable=False)
    completed_cycles = Column(Integer, default=0, nullable=False)
    environment = Column(String, nullable=True)
    completed_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)