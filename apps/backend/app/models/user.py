import uuid
from sqlalchemy import Column, String, Boolean, DateTime, Integer
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.database import Base, TimestampMixin

class User(Base, TimestampMixin):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email_hash = Column(String, unique=True, index=True, nullable=True) # for quick lookups of encrypted email
    email_encrypted = Column(String, nullable=True)
    password_hash = Column(String, nullable=True)
    anonymous_id = Column(UUID(as_uuid=True), unique=True, default=uuid.uuid4)
    is_anonymous = Column(Boolean, default=False, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    is_verified = Column(Boolean, default=False, nullable=False)
    is_admin = Column(Boolean, default=False, nullable=False)
    
    two_factor_enabled = Column(Boolean, default=False, nullable=False)
    two_factor_secret_encrypted = Column(String, nullable=True)
    
    google_id = Column(String, unique=True, index=True, nullable=True)
    apple_id = Column(String, unique=True, index=True, nullable=True)
    
    last_login_at = Column(DateTime(timezone=True), nullable=True)
    
    # Monetization & Subscription
    subscription_tier = Column(String, default="free", nullable=False) # 'free' | 'pro'
    subscription_expires_at = Column(DateTime(timezone=True), nullable=True)

    profile = relationship("EmotionalProfile", back_populates="user", uselist=False)
    journals = relationship("JournalEntry", back_populates="user")
    moods = relationship("MoodLog", back_populates="user")