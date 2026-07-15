from fastapi import FastAPI, HTTPException, Header, UploadFile, File
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
import io

app = FastAPI(title="Serenity Voice Service", version="1.0.0")

API_KEY = "your-voice-service-internal-key"

def verify_token(api_key: str = Header(...)):
    if api_key != API_KEY:
        raise HTTPException(status_code=401, detail="Unauthorized")

@app.post("/voice/transcribe")
async def transcribe(file: UploadFile = File(...), api_key: str = Header(...)):
    verify_token(api_key)
    # Mock Whisper speech-to-text transcription
    filename = file.filename.lower()
    return {
        "text": "Hello, I am seeking some peace and tranquility today.",
        "confidence": 0.98,
        "language": "en"
    }

class TTSPayload(BaseModel):
    text: str
    voice: str = "nova"

@app.post("/voice/synthesize")
def synthesize(payload: TTSPayload, api_key: str = Header(...)):
    verify_token(api_key)
    # Return mock audio file bytes (empty mp3 payload placeholder)
    mock_audio = b"\x00" * 100
    return StreamingResponse(io.BytesIO(mock_audio), media_type="audio/mpeg")

@app.get("/health")
def health():
    return {"status": "healthy"}