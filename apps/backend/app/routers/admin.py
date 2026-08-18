from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.database import get_db
from app.dependencies import get_current_user
from app.models.user import User
from app.models.journal_entry import JournalEntry
from app.models.mood_log import MoodLog
from app.models.anonymous_connection import AnonymousConnection
from app.models.safety_event import SafetyEvent
import psutil

router = APIRouter(prefix="/admin", tags=["admin"])

@router.get("/metrics")
async def get_admin_metrics(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Admin access required")

    users_count = (await db.execute(select(func.count(User.id)))).scalar() or 0
    anonymous_count = (await db.execute(select(func.count(User.id)).filter(User.is_anonymous == True))).scalar() or 0
    journals_count = (await db.execute(select(func.count(JournalEntry.id)))).scalar() or 0
    moods_count = (await db.execute(select(func.count(MoodLog.id)))).scalar() or 0
    active_peer_rooms = (await db.execute(select(func.count(AnonymousConnection.id)).filter(AnonymousConnection.status == "connected"))).scalar() or 0
    safety_events_count = (await db.execute(select(func.count(SafetyEvent.id)))).scalar() or 0

    cpu_usage = psutil.cpu_percent(interval=None)
    memory_usage = psutil.virtual_memory().percent

    return {
        "users_total": users_count,
        "anonymous_users": anonymous_count,
        "registered_users": users_count - anonymous_count,
        "journal_entries_encrypted": journals_count,
        "mood_logs_total": moods_count,
        "active_peer_rooms": active_peer_rooms,
        "safety_crisis_events": safety_events_count,
        "system_health": {
            "status": "healthy",
            "cpu_percent": cpu_usage,
            "memory_percent": memory_usage,
            "database_connection": "connected"
        }
    }
