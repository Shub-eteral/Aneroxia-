from fastapi import APIRouter, Depends, status, HTTPException
from pydantic import BaseModel
import uuid
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.dependencies import get_current_user_id
from app.services.memory_service import MemoryService

router = APIRouter(prefix="/memory", tags=["memory"])

class MemoryCreateRequest(BaseModel):
    content: str
    memory_type: Optional[str] = "semantic"
    importance_score: Optional[float] = 0.5

@router.get("")
async def get_memories(
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    service = MemoryService(db)
    return await service.get_user_memories(user_id)

@router.post("", status_code=status.HTTP_201_CREATED)
async def create_memory(
    data: MemoryCreateRequest,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    service = MemoryService(db)
    return await service.add_memory(user_id, data.content, data.memory_type, data.importance_score)

@router.delete("/{memory_id}")
async def delete_memory(
    memory_id: uuid.UUID,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    service = MemoryService(db)
    success = await service.delete_memory(user_id, memory_id)
    if not success:
        raise HTTPException(status_code=404, detail="Memory not found")
    return {"status": "success", "deleted_id": str(memory_id)}

@router.post("/purge")
async def purge_all_memories(
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    service = MemoryService(db)
    deleted_count = await service.purge_all_memories(user_id)
    return {"status": "purged", "deleted_count": deleted_count}
