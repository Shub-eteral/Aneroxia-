"""
Health Router
Lightweight liveness and readiness probes for the voice service.
"""

import platform
import time
from typing import Dict, Any

import psutil
from fastapi import APIRouter, Request

router = APIRouter()

_start_time = time.time()


@router.get("/health", response_model=Dict[str, Any])
async def health_check(request: Request) -> Dict[str, Any]:
    """
    Liveness probe. Returns basic service information.
    Used by Docker health checks and Kubernetes liveness probes.
    """
    uptime_seconds = time.time() - _start_time
    return {
        "status": "healthy",
        "service": "voice-service",
        "version": "1.0.0",
        "uptime_seconds": round(uptime_seconds, 2),
        "python_version": platform.python_version(),
    }


@router.get("/health/ready", response_model=Dict[str, Any])
async def readiness_check(request: Request) -> Dict[str, Any]:
    """
    Readiness probe.  Checks whether underlying services (Whisper model,
    OpenAI client) are initialised and the system has enough resources.
    """
    checks: Dict[str, str] = {}

    # STT model loaded?
    stt_service = getattr(request.app.state, "stt_service", None)
    if stt_service and stt_service.model is not None:
        checks["whisper_model"] = "ready"
    else:
        checks["whisper_model"] = "not_loaded"

    # TTS service initialised?
    tts_service = getattr(request.app.state, "tts_service", None)
    if tts_service:
        checks["tts_service"] = "ready"
    else:
        checks["tts_service"] = "not_initialised"

    # System resources
    memory = psutil.virtual_memory()
    disk = psutil.disk_usage("/")
    checks["memory_available_mb"] = str(round(memory.available / 1024 / 1024))
    checks["disk_free_gb"] = str(round(disk.free / 1024 / 1024 / 1024, 2))

    all_ready = all(
        v in ("ready",) or v.replace(".", "").isdigit()
        for k, v in checks.items()
        if k in ("whisper_model", "tts_service")
    )

    return {
        "status": "ready" if all_ready else "degraded",
        "checks": checks,
    }


@router.get("/health/live", response_model=Dict[str, Any])
async def liveness() -> Dict[str, Any]:
    """Minimal liveness endpoint – just confirm the process is running."""
    return {"alive": True}
