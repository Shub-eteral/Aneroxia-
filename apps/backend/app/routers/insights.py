from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.database import get_db
from app.dependencies import get_current_user_id
from app.models.mood_log import MoodLog
from app.models.journal_entry import JournalEntry
from app.models.breathing_session import BreathingSession
import uuid
from datetime import datetime, timedelta, timezone

router = APIRouter(prefix="/insights", tags=["insights"])

@router.get("/summary")
async def get_summary(
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    now = datetime.now(timezone.utc)
    week_ago = now - timedelta(days=7)
    month_ago = now - timedelta(days=30)

    # Mood stats
    all_moods_result = await db.execute(
        select(MoodLog.mood, MoodLog.logged_at)
        .filter(MoodLog.user_id == user_id)
        .order_by(MoodLog.logged_at.desc())
        .limit(30)
    )
    all_moods = all_moods_result.all()

    week_moods = [m.mood for m in all_moods if m.logged_at.replace(tzinfo=timezone.utc) >= week_ago]
    avg_mood_week = round(sum(week_moods) / len(week_moods), 1) if week_moods else None

    # Journal count
    journal_count_result = await db.execute(
        select(func.count(JournalEntry.id)).filter(
            JournalEntry.user_id == user_id,
            JournalEntry.created_at >= month_ago
        )
    )
    journal_count_month = journal_count_result.scalar() or 0

    # Streak: count consecutive days with mood logs
    logged_dates = sorted(set(
        m.logged_at.date() if hasattr(m.logged_at, 'date') else m.logged_at
        for m in all_moods
    ), reverse=True)
    streak = 0
    today = now.date()
    for i, d in enumerate(logged_dates):
        expected = today - timedelta(days=i)
        if d == expected:
            streak += 1
        else:
            break

    # Most common emotions in last 30 days
    mood_rows_result = await db.execute(
        select(MoodLog.emotions).filter(
            MoodLog.user_id == user_id,
            MoodLog.logged_at >= month_ago
        )
    )
    all_emotion_lists = [row[0] for row in mood_rows_result.all() if row[0]]
    emotion_counter: dict = {}
    for elist in all_emotion_lists:
        for e in elist:
            emotion_counter[e] = emotion_counter.get(e, 0) + 1
    top_emotions = sorted(emotion_counter.items(), key=lambda x: x[1], reverse=True)[:5]

    return {
        "avg_mood_this_week": avg_mood_week,
        "mood_trend": [
            {"date": m.logged_at.strftime("%b %d"), "mood": m.mood}
            for m in reversed(all_moods)
        ],
        "journal_entries_this_month": journal_count_month,
        "daily_streak_days": streak,
        "top_emotions": [{"emotion": k, "count": v} for k, v in top_emotions],
        "reflection_note": _generate_reflection(avg_mood_week, streak),
    }

def _generate_reflection(avg_mood: float | None, streak: int) -> str:
    if avg_mood is None:
        return "Start logging your mood to unlock personalized emotional insights."
    if avg_mood >= 7:
        msg = "Your emotional landscape this week shows real brightness."
    elif avg_mood >= 5:
        msg = "You are navigating steadily through your emotional journey."
    else:
        msg = "This week has carried some weight. That is valid and real."
    if streak >= 3:
        msg += f" {streak}-day reflection streak shows beautiful consistency."
    return msg
