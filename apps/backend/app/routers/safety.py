from fastapi import APIRouter, Depends, status
from pydantic import BaseModel
import uuid
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.dependencies import get_current_user_id
from app.services.safety_service import SafetyService

router = APIRouter(prefix="/safety", tags=["safety"])

class EvaluateRequest(BaseModel):
    text: str

@router.post("/evaluate")
async def evaluate_text(
    data: EvaluateRequest,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    service = SafetyService(db)
    result = service.evaluate_text_risk(data.text)
    if result["is_crisis"]:
        await service.log_safety_event(user_id, data.text, result["risk_level"], result["message"])
    return result

@router.get("/resources")
def get_resources(db: AsyncSession = Depends(get_db)):
    service = SafetyService(db)
    return service.get_emergency_resources()
