import asyncio
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from app.config import settings
from app.models.wisdom_entry import WisdomEntry
from app.database import Base

engine = create_async_engine(settings.DATABASE_URL)
AsyncSessionLocal = async_sessionmaker(bind=engine, class_=AsyncSession, expire_on_commit=False)

WISDOM_PASSAGES = [
    {
        "text": "The happiness of your life depends upon the quality of your thoughts.",
        "source": "stoicism",
        "author": "Marcus Aurelius",
        "tags": ["thoughts", "happiness", "control"],
        "emotional_context": ["anxious", "restless", "angry"]
    },
    {
        "text": "He who has a why to live for can bear almost any how.",
        "source": "viktor-frankl",
        "author": "Viktor Frankl",
        "tags": ["purpose", "resilience", "survival"],
        "emotional_context": ["sad", "lonely", "numb"]
    },
    {
        "text": "The only way to make sense out of change is to plunge into it, move with it, and join the dance.",
        "source": "alan-watts",
        "author": "Alan Watts",
        "tags": ["change", "acceptance", "nature"],
        "emotional_context": ["anxious", "confused", "restless"]
    },
    {
        "text": "Let go or be dragged.",
        "source": "zen",
        "author": "Zen Proverb",
        "tags": ["acceptance", "attachment", "letting-go"],
        "emotional_context": ["angry", "anxious", "restless"]
    },
    {
        "text": "Even a happy life cannot be without a measure of darkness, and the word happy would lose its meaning if it were not balanced by sadness.",
        "source": "carl-jung",
        "author": "Carl Jung",
        "tags": ["balance", "sadness", "wholeness"],
        "emotional_context": ["sad", "exhausted", "lonely"]
    },
    {
        "text": "Do not seek for things to happen the way you want them to; rather, wish that what happens happens the way it happens: then you will be happy.",
        "source": "stoicism",
        "author": "Epictetus",
        "tags": ["acceptance", "expectations", "peace"],
        "emotional_context": ["angry", "anxious", "confused"]
    },
    {
        "text": "With every difficulty, there is relief.",
        "source": "quran",
        "author": "Quran 94:5",
        "tags": ["hope", "relief", "faith"],
        "emotional_context": ["sad", "exhausted", "numb", "lonely"]
    },
    {
        "text": "Be still, and know that I am God.",
        "source": "bible",
        "author": "Psalm 46:10",
        "tags": ["stillness", "peace", "faith"],
        "emotional_context": ["anxious", "restless", "fearful"]
    },
    {
        "text": "Quiet the mind and the soul will speak.",
        "source": "buddhism",
        "author": "Buddha",
        "tags": ["stillness", "meditation", "mindfulness"],
        "emotional_context": ["restless", "anxious", "confused"]
    }
]

async def seed():
    # Attempt to create tables first if migrations haven't run
    async with engine.begin() as conn:
        # Enable pgvector extension
        await conn.execute("CREATE EXTENSION IF NOT EXISTS vector;")
        await conn.run_sync(Base.metadata.create_all)
        print("Database tables ensured.")

    async with AsyncSessionLocal() as session:
        for p in WISDOM_PASSAGES:
            entry = WisdomEntry(
                text=p["text"],
                source=p["source"],
                author=p["author"],
                tags=p["tags"],
                emotional_context=p["emotional_context"]
            )
            session.add(entry)
        await session.commit()
        print("Wisdom database seeded successfully.")

if __name__ == "__main__":
    asyncio.run(seed())