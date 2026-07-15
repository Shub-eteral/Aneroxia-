"""
Synthesis Router
Text-to-speech endpoints using OpenAI TTS API.
Supports single synthesis and streaming for low-latency playback.
"""

import logging
from typing import Optional

from fastapi import APIRouter, Request, HTTPException, status
from fastapi.responses import Response, StreamingResponse
from pydantic import BaseModel, Field, field_validator

from app.config import settings
from app.services.tts_service import TTSService

logger = logging.getLogger(__name__)

router = APIRouter()


# ---------------------------------------------------------------------------
# Request / Response schemas
# ---------------------------------------------------------------------------
class SynthesizeRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=4096, description="Text to synthesize")
    voice: str = Field(default="calm", description="Voice preset: calm | gentle | clear")
    speed: float = Field(default=0.9, ge=0.25, le=4.0, description="Speech speed multiplier")
    format: str = Field(default="mp3", description="Output format: mp3 | opus | aac | flac")
    hd: bool = Field(default=False, description="Use HD model (higher quality, slower)")

    @field_validator("voice")
    @classmethod
    def validate_voice(cls, v: str) -> str:
        valid_presets = {"calm", "gentle", "clear"}
        valid_openai = {"alloy", "echo", "fable", "onyx", "nova", "shimmer"}
        if v not in valid_presets and v not in valid_openai:
            raise ValueError(
                f"Invalid voice '{v}'. Choose from presets: {valid_presets} "
                f"or OpenAI voices: {valid_openai}"
            )
        return v

    @field_validator("format")
    @classmethod
    def validate_format(cls, v: str) -> str:
        valid = {"mp3", "opus", "aac", "flac"}
        if v not in valid:
            raise ValueError(f"Invalid format '{v}'. Choose from: {valid}")
        return v


class SynthesizeStreamRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=4096)
    voice: str = Field(default="calm")
    speed: float = Field(default=0.9, ge=0.25, le=4.0)


# ---------------------------------------------------------------------------
# Content-type mapping
# ---------------------------------------------------------------------------
CONTENT_TYPE_MAP = {
    "mp3": "audio/mpeg",
    "opus": "audio/opus",
    "aac": "audio/aac",
    "flac": "audio/flac",
}


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------
@router.post("", status_code=status.HTTP_200_OK)
async def synthesize_speech(
    body: SynthesizeRequest,
    request: Request,
) -> Response:
    """
    Convert text to speech and return the full audio file.

    The response Content-Type is set according to the requested format.
    Cache-Control is set to allow caching of identical synthesis requests.
    """
    tts_service: TTSService = request.app.state.tts_service

    logger.info(
        "Synthesize request | voice=%s | speed=%.2f | format=%s | text_length=%d",
        body.voice,
        body.speed,
        body.format,
        len(body.text),
    )

    try:
        audio_bytes = await tts_service.synthesize(
            text=body.text,
            voice=body.voice,
            speed=body.speed,
            output_format=body.format,
            use_hd=body.hd,
        )
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc
    except RuntimeError as exc:
        logger.error("TTS synthesis failed: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Text-to-speech service is currently unavailable.",
        ) from exc

    content_type = CONTENT_TYPE_MAP.get(body.format, "audio/mpeg")
    return Response(
        content=audio_bytes,
        media_type=content_type,
        headers={
            "Content-Disposition": f'attachment; filename="speech.{body.format}"',
            "Cache-Control": "public, max-age=3600",
            "X-Audio-Length-Bytes": str(len(audio_bytes)),
        },
    )


@router.post("/stream", status_code=status.HTTP_200_OK)
async def synthesize_stream(
    body: SynthesizeStreamRequest,
    request: Request,
) -> StreamingResponse:
    """
    Stream synthesized speech in chunks for low-latency playback.
    The response is chunked transfer-encoded MP3 audio.
    """
    tts_service: TTSService = request.app.state.tts_service

    logger.info(
        "Synthesize stream request | voice=%s | text_length=%d",
        body.voice,
        len(body.text),
    )

    try:
        audio_generator = tts_service.synthesize_stream(
            text=body.text,
            voice=body.voice,
            speed=body.speed,
        )
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc

    return StreamingResponse(
        content=audio_generator,
        media_type="audio/mpeg",
        headers={
            "Transfer-Encoding": "chunked",
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff",
        },
    )


@router.get("/voices", status_code=status.HTTP_200_OK)
async def list_voices() -> dict:
    """List all available voice presets and their underlying OpenAI voices."""
    return {
        "presets": TTSService.VOICES,
        "openai_voices": ["alloy", "echo", "fable", "onyx", "nova", "shimmer"],
        "default_voice": "calm",
        "description": {
            "calm": "Warm, steady voice for general wellness conversations",
            "gentle": "Soft, reassuring voice for crisis or high-distress moments",
            "clear": "Clear, measured voice for guided exercises and instructions",
        },
    }
