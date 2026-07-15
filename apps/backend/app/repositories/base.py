from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete
from typing import TypeVar, Type, Generic, List, Optional
import uuid

T = TypeVar('T')

class BaseRepository(Generic[T]):
    def __init__(self, model: Type[T], db: AsyncSession):
        self.model = model
        self.db = db

    async def get_by_id(self, id: uuid.UUID) -> Optional[T]:
        result = await self.db.execute(select(self.model).filter(self.model.id == id))
        return result.scalars().first()

    async def create(self, entity: T) -> T:
        self.db.add(entity)
        await self.db.flush()
        return entity

    async def delete(self, id: uuid.UUID) -> bool:
        entity = await self.get_by_id(id)
        if entity:
            await self.db.delete(entity)
            await self.db.flush()
            return True
        return False