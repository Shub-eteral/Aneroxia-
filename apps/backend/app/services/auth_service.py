import uuid
from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.user_repository import UserRepository
from app.models.user import User
from app.models.emotional_profile import EmotionalProfile
from app.core.security import hash_password, verify_password, create_access_token, create_refresh_token
from app.core.encryption import encryption_service
from app.exceptions import AuthError, NotFoundError

class AuthService:
    def __init__(self, db: AsyncSession):
        self.user_repo = UserRepository(db)

    async def register(self, email: str, password: str, preferred_name: str) -> dict:
        email_hash = encryption_service.hash_sensitive(email)
        existing = await self.user_repo.get_by_email_hash(email_hash)
        if existing:
            raise AuthError("Email already registered")

        user = User(
            email_hash=email_hash,
            email_encrypted=encryption_service.encrypt(email),
            password_hash=hash_password(password),
            is_anonymous=False
        )
        user = await self.user_repo.create(user)

        profile = EmotionalProfile(
            user_id=user.id,
            preferred_name=preferred_name,
            languages=["en"]
        )
        await self.user_repo.create_profile(profile)

        access_token = create_access_token({"sub": str(user.id)})
        refresh_token = create_refresh_token({"sub": str(user.id)})

        return {
            "access_token": access_token,
            "refresh_token": refresh_token,
            "user_id": str(user.id),
            "preferred_name": preferred_name
        }

    async def login(self, email: str, password: str) -> dict:
        email_hash = encryption_service.hash_sensitive(email)
        user = await self.user_repo.get_by_email_hash(email_hash)
        if not user or not user.password_hash or not verify_password(password, user.password_hash):
            raise AuthError("Invalid email or password")

        profile = await self.user_repo.get_profile(user.id)
        preferred_name = profile.preferred_name if profile else "Friend"

        access_token = create_access_token({"sub": str(user.id)})
        refresh_token = create_refresh_token({"sub": str(user.id)})

        return {
            "access_token": access_token,
            "refresh_token": refresh_token,
            "user_id": str(user.id),
            "preferred_name": preferred_name
        }

    async def register_anonymous(self) -> dict:
        user = User(is_anonymous=True)
        user = await self.user_repo.create(user)

        from packages.shared_utils.src import generateAnonymousNickname
        # We can simulate or import nickname generation locally
        nickname = "SereneTraveller"
        try:
            from random import choice
            adjectives = ["Gentle", "Calm", "Serene", "Quiet", "Peaceful"]
            nouns = ["River", "Moon", "Cloud", "Forest", "Mountain"]
            nickname = f"{choice(adjectives)}{choice(nouns)}"
        except Exception:
            pass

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
            "preferred_name": nickname
        }