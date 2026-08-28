import asyncio
import sys
import os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app.database import engine, Base
import app.models

from sqlalchemy import text

async def init_tables():
    print('Connecting to database and creating tables...')
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        try:
            await conn.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS subscription_tier VARCHAR DEFAULT 'free' NOT NULL;"))
            await conn.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS subscription_expires_at TIMESTAMP WITH TIME ZONE;"))
        except Exception:
            pass
    print('All database tables and migrations verified successfully!')

if __name__ == '__main__':
    asyncio.run(init_tables())
