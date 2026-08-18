import uuid
import hashlib
from typing import List, Dict
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.safety_event import SafetyEvent
from app.database import Base

CRISIS_KEYWORDS = [
    "suicide", "end my life", "want to die", "kill myself",
    "self harm", "cut myself", "overdose", "no reason to live"
]

EMERGENCY_RESOURCES = [
    {
        "name": "988 Suicide & Crisis Lifeline",
        "contact": "Call or Text 988",
        "description": "Free, confidential 24/7 support in the US & Canada.",
        "url": "https://988lifeline.org"
    },
    {
        "name": "Crisis Text Line",
        "contact": "Text HOME to 741741",
        "description": "Free 24/7 crisis counseling via text.",
        "url": "https://www.crisistextline.org"
    },
    {
        "name": "Befrienders Worldwide (International)",
        "contact": "Find local helpline",
        "description": "Global network of emotional support centers across 32 countries.",
        "url": "https://www.befrienders.org"
    },
    {
        "name": "International Association for Suicide Prevention (IASP)",
        "contact": "Global Resources",
        "description": "Crisis centers and official emergency helplines worldwide.",
        "url": "https://www.iasp.info/resources/Crisis_Centres"
    }
]

class SafetyService:
    def __init__(self, db: AsyncSession):
        self.db = db

    def evaluate_text_risk(self, text: str) -> dict:
        lower_text = text.lower()
        matched = [kw for kw in CRISIS_KEYWORDS if kw in lower_text]
        
        if matched:
            return {
                "is_crisis": True,
                "risk_level": "critical",
                "message": "It sounds like you are carrying heavy emotional pain right now. Please know that your life has dignity and you do not have to carry this alone. Please reach out to emergency support immediately.",
                "resources": EMERGENCY_RESOURCES
            }
            
        return {
            "is_crisis": False,
            "risk_level": "low",
            "message": "Content evaluated as safe.",
            "resources": []
        }

    async def log_safety_event(self, user_id: uuid.UUID, text: str, risk_level: str, response_given: str) -> SafetyEvent:
        text_hash = hashlib.sha256(text.encode()).hexdigest()
        event = SafetyEvent(
            user_id=user_id,
            trigger_text_hash=text_hash,
            risk_level=risk_level,
            response_given=response_given,
            resources_shown=[r["name"] for r in EMERGENCY_RESOURCES] if risk_level == "critical" else []
        )
        self.db.add(event)
        await self.db.flush()
        return event

    def get_emergency_resources(self) -> List[Dict]:
        return EMERGENCY_RESOURCES

