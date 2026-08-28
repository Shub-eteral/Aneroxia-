from pydantic import ConfigDict
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    model_config = ConfigDict(env_file=".env", extra="ignore")

    NODE_ENV: str = "development"
    APP_NAME: str = "Serenity"
    API_URL: str = "http://localhost:8000"
    
    DATABASE_URL: str = "postgresql+asyncpg://wellness:wellness_secure_pass@localhost:5432/wellness_db"
    DATABASE_POOL_SIZE: int = 20
    DATABASE_MAX_OVERFLOW: int = 40
    
    REDIS_URL: str = "redis://:redis_secure_pass@localhost:6379/0"
    RABBITMQ_URL: str = "amqp://wellness:rabbitmq_secure_pass@localhost:5672/wellness"
    
    JWT_SECRET_KEY: str = "your-super-secret-jwt-key-min-64-chars-change-in-production-please"
    JWT_ALGORITHM: str = "HS256"
    JWT_ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    JWT_REFRESH_TOKEN_EXPIRE_DAYS: int = 30
    
    ENCRYPTION_KEY: str = "your-32-byte-aes-key-base64-encoded"
    ENCRYPTION_SALT: str = "serenity-default-salt-changeme"
    
    OPENAI_API_KEY: str = ""
    OPENAI_MODEL: str = "gpt-4o"
    OPENAI_FAST_MODEL: str = "gpt-4o-mini"
    
    ML_SERVICE_URL: str = "http://localhost:8001"
    ML_SERVICE_API_KEY: str = "your-ml-service-internal-key"
    
    VOICE_SERVICE_URL: str = "http://localhost:8002"
    VOICE_SERVICE_API_KEY: str = "your-voice-service-internal-key"

settings = Settings()