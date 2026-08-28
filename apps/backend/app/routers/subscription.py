from fastapi import APIRouter, Depends, status, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.dependencies import get_current_user_id
from app.repositories.user_repository import UserRepository
from app.services.connection_service import ConnectionService
from datetime import datetime, timedelta, timezone
import uuid

router = APIRouter(prefix="/subscription", tags=["subscription"])

@router.get("/status")
async def get_subscription_status(
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    service = ConnectionService(db)
    return await service.get_user_subscription_status(user_id)

@router.post("/upgrade")
async def upgrade_to_pro(
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    user_repo = UserRepository(db)
    user = await user_repo.get_by_id(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Activate Pro tier for 30 days
    user.subscription_tier = "pro"
    user.subscription_expires_at = datetime.now(timezone.utc) + timedelta(days=30)
    await db.flush()

    return {
        "status": "success",
        "message": "Upgraded to Serenity Pro ($4/month). Unlimited peer sanctuary connections unlocked.",
        "tier": "pro",
        "expires_at": user.subscription_expires_at.isoformat()
    }

@router.post("/cancel")
async def cancel_subscription(
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    user_repo = UserRepository(db)
    user = await user_repo.get_by_id(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user.subscription_tier = "free"
    user.subscription_expires_at = None
    await db.flush()

    return {
        "status": "success",
        "message": "Subscription returned to Free Tier (3 connections/week).",
        "tier": "free"
    }
