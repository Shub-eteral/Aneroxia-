import asyncio

from app.database import engine, Base

# Import all models so SQLAlchemy registers them
from app.models import *

async def main():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    print("✅ Tables created!")

asyncio.run(main())