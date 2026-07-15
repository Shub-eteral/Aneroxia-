"""
Transcription Router
Accepts audio file uploads and returns Whisper transcriptions.
Also runs voice emotion analysis on the transcription result.
"""

import logging
from typing import Optional

from fastapi import APIRouter, Request, UploadFile, File, Form, HTTPException, status
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from app.config import settings

logger = logging.getLogger(__name__)

router = APIRouter()


# ---------------------------------------------------------------------------
# Response schemas
# ---------------------------------------------------------------------------
class SegmentOut(BaseModel):
    id: int
    start: float
    end: float
    text: str
    confidence: Optional[float] = None


class EmotionSignalsOut(BaseModel):
    speaking_rate: float = Field(description="Words per minute")
    pause_ratio: float = Field(description="Ratio of paused time to total speech time")
    emotional_tone: str = Field(description="Detected emotional tone from prosody")
    energy_estimate: float = Field(description="Normalised energy [0, 1]")
    primary_emotion: str = Field(description="Primary emotion label")


class TranscriptionResponse(BaseModel):
    text: str
    language: str
    duration: float
    confidence: float
    segments: list[SegmentOut]
    emotion_signals: Optional[EmotionSignalsOut] = None
    word_count: int


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
def _validate_audio_size(file_size: int) -> None:
    max_bytes = settings.MAX_AUDIO_SIZE_MB * 1024 * 1024
    if file_size > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"Audio file exceeds maximum size of {settings.MAX_AUDIO_SIZE_MB} MB.",
        )


SUPPORTED_FORMATS = {"wav", "mp3", "webm", "ogg", "flac", "m4a", "opus"}


def _detect_format(filename: str, content_type: str) -> str:
    """Determine audio format from filename extension or content type."""
    ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    if ext in SUPPORTED_FORMATS:
        return ext
    content_map = {
        "audio/wav": "wav",
        "audio/x-wav": "wav",
        "audio/mpeg": "mp3",
        "audio/mp3": "mp3",
        "audio/webm": "webm",
        "audio/ogg": "ogg",
        "audio/flac": "flac",
        "audio/x-m4a": "m4a",
        "audio/opus": "opus",
    }
    fmt = content_map.get(content_type, "wav")
    return fmt


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------
@router.post("", response_model=TranscriptionResponse, status_code=status.HTTP_200_OK)
async def transcribe_audio(
    request: Request,
    audio: UploadFile = File(..., description="Audio file to transcribe"),
    language: Optional[str] = Form(
        default=None,
        description="ISO 639-1 language code, e.g. 'en'. Omit for auto-detect.",
    ),
    include_emotion: bool = Form(
        default=True,
        description="Whether to run voice emotion analysis.",
    ),
) -> TranscriptionResponse:
    """
    Transcribe an uploaded audio file using OpenAI Whisper.

    - Supports wav, mp3, webm, ogg, flac, m4a, opus
    - Audio is preprocessed (converted to 16 kHz mono WAV) before transcription
    - Optionally includes voice emotion analysis derived from prosodic features
    """
    # Read file
    audio_bytes = await audio.read()
    _validate_audio_size(len(audio_bytes))

    if not audio_bytes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded audio file is empty.",
        )

    audio_format = _detect_format(audio.filename or "", audio.content_type or "")
    logger.info(
        "Transcribe request | format=%s | size=%d bytes | language=%s",
        audio_format,
        len(audio_bytes),
        language or "auto",
    )

    # Retrieve services from app state
    audio_processor = request.app.state.audio_processor
    stt_service = request.app.state.stt_service
    voice_emotion = request.app.state.voice_emotion

    try:
        # Preprocess → 16 kHz mono WAV
        processed_audio = await audio_processor.process(
            audio_bytes, source_format=audio_format
        )

        # Transcribe
        result = await stt_service.transcribe(
            audio_file=processed_audio,
            audio_format="wav",
            language=language or "auto",
        )
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc
    except RuntimeError as exc:
        logger.error("Transcription failed: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Transcription service unavailable.",
        ) from exc

    # Emotion analysis
    emotion_signals = None
    if include_emotion and result.segments:
        try:
            emotion_signals_raw = await voice_emotion.analyze(
                transcription_result=result,
                audio_bytes=processed_audio,
            )
            emotion_signals = EmotionSignalsOut(
                speaking_rate=emotion_signals_raw.speaking_rate,
                pause_ratio=emotion_signals_raw.pause_ratio,
                emotional_tone=emotion_signals_raw.emotional_tone,
                energy_estimate=emotion_signals_raw.energy_estimate,
                primary_emotion=emotion_signals_raw.primary_emotion,
            )
        except Exception as exc:
            logger.warning("Emotion analysis failed (non-fatal): %s", exc)

    segments_out = [
        SegmentOut(
            id=seg.id,
            start=seg.start,
            end=seg.end,
            text=seg.text,
            confidence=seg.confidence,
        )
        for seg in result.segments
    ]

    return TranscriptionResponse(
        text=result.text,
        language=result.language,
        duration=result.duration,
        confidence=result.confidence,
        segments=segments_out,
        emotion_signals=emotion_signals,
        word_count=len(result.text.split()),
    )


@router.post("/batch", status_code=status.HTTP_200_OK)
async def transcribe_batch(
    request: Request,
    files: list[UploadFile] = File(..., description="Multiple audio files"),
    language: Optional[str] = Form(default=None),
) -> JSONResponse:
    """
    Transcribe multiple audio files in a single request.
    Maximum 10 files per batch.
    """
    if len(files) > 10:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Maximum 10 files per batch request.",
        )

    results = []
    audio_processor = request.app.state.audio_processor
    stt_service = request.app.state.stt_service

    for audio_file in files:
        audio_bytes = await audio_file.read()
        _validate_audio_size(len(audio_bytes))
        audio_format = _detect_format(audio_file.filename or "", audio_file.content_type or "")

        try:
            processed = await audio_processor.process(audio_bytes, source_format=audio_format)
            result = await stt_service.transcribe(
                audio_file=processed,
                audio_format="wav",
                language=language or "auto",
            )
            results.append(
                {
                    "filename": audio_file.filename,
                    "text": result.text,
                    "language": result.language,
                    "duration": result.duration,
                    "confidence": result.confidence,
                    "word_count": len(result.text.split()),
                    "error": None,
                }
            )
        except Exception as exc:
            results.append(
                {
                    "filename": audio_file.filename,
                    "text": None,
                    "error": str(exc),
                }
            )

    return JSONResponse(content={"results": results, "total": len(results)})
