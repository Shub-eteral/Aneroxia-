import uuid
import random
from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.user_repository import UserRepository
from app.models.user import User
from app.models.emotional_profile import EmotionalProfile
from app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
    create_refresh_token,
)
from app.core.encryption import encryption_service
from app.exceptions import AuthError

class AuthService:
    def __init__(self, db: AsyncSession):
        self.user_repo = UserRepository(db)

    async def register(self, email: str, password: str, preferred_name: str) -> dict:
        ...
        # Keep your existing register() code unchanged

    async def login(self, email: str, password: str) -> dict:
        ...
        # Keep your existing login() code unchanged

    async def register_anonymous(self) -> dict:
        user = User(is_anonymous=True)
        user = await self.user_repo.create(user)

        adjectives = [
            "Gentle", "Calm", "Serene", "Quiet",
            "Peaceful", "Warm", "Soft"
        ]
        nouns = [
            "River", "Moon", "Cloud", "Forest",
            "Mountain", "Star", "Breeze"
        ]

        nickname = f"{random.choice(adjectives)}{random.choice(nouns)}"

        profile = EmotionalProfile(
            user_id=user.id,
            preferred_name=nickname,
            languages=["en"]
        )
        await self.user_repo.create_profile(profile)

        access_token = create_access_token({"sub": str(user.id)})
        refresh_token = create_refresh_token({"sub": str(user.id)})

        return {
            "access_token": access_token,
            "refresh_token": refresh_token,
            "user_id": str(user.id),
            "preferred_name": nickname,
        }