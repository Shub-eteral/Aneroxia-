from fastapi import FastAPI, HTTPException, Header
from pydantic import BaseModel
from typing import List, Dict

app = FastAPI(title="Serenity ML Emotion Service", version="1.0.0")

class TextPayload(BaseModel):
    text: str

class EmotionScore(BaseModel):
    label: str
    score: float

API_KEY = "your-ml-service-internal-key"

def verify_token(api_key: str = Header(...)):
    if api_key != API_KEY:
        raise HTTPException(status_code=401, detail="Unauthorized")

@app.post("/emotion/classify", response_model=List[EmotionScore])
def classify_emotion(payload: TextPayload, api_key: str = Header(...)):
    verify_token(api_key)
    # Simple simulated NLP outputs for demo purposes, mapping text features to basic emotions
    txt = payload.text.lower()
    scores = {
        "calm": 0.1, "anxious": 0.1, "sad": 0.1, "hopeful": 0.1, "angry": 0.1, "lonely": 0.1
    }
    
    if "sad" in txt or "cry" in txt or "lonely" in txt:
        scores["sad"] = 0.8
        scores["lonely"] = 0.6
    elif "anxious" in txt or "worry" in txt or "stress" in txt:
        scores["anxious"] = 0.9
        scores["calm"] = 0.05
    elif "angry" in txt or "mad" in txt or "hate" in txt:
        scores["angry"] = 0.85
    elif "calm" in txt or "peace" in txt or "still" in txt:
        scores["calm"] = 0.9
        scores["hopeful"] = 0.7
    else:
        scores["hopeful"] = 0.5
        scores["calm"] = 0.5
        
    return [{"label": k, "score": v} for k, v in scores.items()]

@app.get("/health")
def health():
    return {"status": "healthy"}