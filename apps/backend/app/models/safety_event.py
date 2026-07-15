import uuid
from sqlalchemy import Column, String, DateTime, func, ForeignKey
from sqlalchemy.dialects.postgresql import UUID, JSONB
from app.database import Base

class SafetyEvent(Base):
    __tablename__ = "safety_events"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=True, index=True)
    trigger_text_hash = Column(String, nullable=False) # hashed for privacy
    risk_level = Column(String, nullable=False) # low, medium, high, critical
    response_given = Column(String, nullable=False)
    resources_shown = Column(JSONB, default=list, nullable=False)
    timestamp = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)