"""
Voice Service Configuration
All settings are loaded from environment variables with sensible defaults.
"""

import os
from functools import lru_cache
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application-wide settings for the voice service."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
    )

    # ------------------------------------------------------------------
    # Service identity
    # ------------------------------------------------------------------
    ENVIRONMENT: str = "production"
    SERVICE_NAME: str = "voice-service"
    PORT: int = 8003

    # ------------------------------------------------------------------
    # Security
    # ------------------------------------------------------------------
    INTERNAL_API_KEY: str = os.environ.get("INTERNAL_API_KEY", "change-me-in-prod")

    # ------------------------------------------------------------------
    # CORS (restrict to backend API service only)
    # ------------------------------------------------------------------
    ALLOWED_ORIGINS: List[str] = [
        "http://api-service:8000",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
    ]

    # ------------------------------------------------------------------
    # OpenAI
    # ------------------------------------------------------------------
    OPENAI_API_KEY: str = os.environ.get("OPENAI_API_KEY", "")
    OPENAI_TTS_MODEL: str = "tts-1"           # tts-1 | tts-1-hd
    OPENAI_TTS_HD_MODEL: str = "tts-1-hd"

    # ------------------------------------------------------------------
    # Whisper
    # ------------------------------------------------------------------
    WHISPER_MODEL_SIZE: str = "base"          # tiny | base | small | medium | large
    WHISPER_DEVICE: str = "cpu"               # cpu | cuda
    WHISPER_COMPUTE_TYPE: str = "int8"

    # ------------------------------------------------------------------
    # Audio processing
    # ------------------------------------------------------------------
    MAX_AUDIO_SIZE_MB: int = 50
    MAX_AUDIO_DURATION_SECONDS: int = 300     # 5 minutes
    AUDIO_SAMPLE_RATE: int = 16000            # Whisper expects 16 kHz
    AUDIO_CHANNELS: int = 1                   # Mono
    TMP_AUDIO_DIR: str = "/tmp/voice-service"

    # ------------------------------------------------------------------
    # Streaming
    # ------------------------------------------------------------------
    TTS_CHUNK_SIZE_BYTES: int = 4096

    # ------------------------------------------------------------------
    # Rate limiting (requests / minute per client IP)
    # ------------------------------------------------------------------
    TRANSCRIBE_RATE_LIMIT: int = 20
    SYNTHESIZE_RATE_LIMIT: int = 60


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()


settings: Settings = get_settings()
