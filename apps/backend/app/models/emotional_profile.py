from sqlalchemy import Column, String, Integer, ForeignKey
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship
from app.database import Base, TimestampMixin

class EmotionalProfile(Base, TimestampMixin):
    __tablename__ = "emotional_profiles"

    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    preferred_name = Column(String, nullable=False)
    pronouns = Column(String, nullable=True)
    timezone = Column(String, default="UTC", nullable=False)
    languages = Column(JSONB, default=list, nullable=False) # array of strings
    communication_style = Column(String, default="gentle", nullable=False) # gentle, direct, analytical, poetic
    reflection_style = Column(String, default="structured", nullable=False) # structured, free-form, visual, voice
    comfort_level = Column(Integer, default=3, nullable=False)
    favorite_environments = Column(JSONB, default=list, nullable=False)
    goals = Column(JSONB, default=list, nullable=False)

    user = relationship("User", back_populates="profile")