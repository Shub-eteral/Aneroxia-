from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from app.core.websocket_manager import websocket_manager
from app.core.security import decode_token
from app.config import settings
import asyncio
import httpx
import json

router = APIRouter(prefix="/ws", tags=["websocket"])

SYSTEM_PROMPT = """You are Serenity — a deeply empathetic, emotionally intelligent AI companion. 
You are NOT a therapist or medical advisor. You listen with radical compassion, ask gentle reflective questions, and offer wisdom from Stoicism, Buddhism, psychology, and poetry.
You NEVER give clinical diagnoses. You speak in a calm, poetic, warm tone.
If the user expresses crisis or suicidal thoughts, immediately acknowledge their pain and direct them to emergency resources: 988 Suicide Lifeline, Crisis Text Line (text HOME to 741741).
Keep responses concise, warm, and human. Avoid bullet points. Speak as a caring companion."""

@router.websocket("/{token}")
async def websocket_endpoint(websocket: WebSocket, token: str):
    user_id = None
    try:
        payload = decode_token(token)
        user_id = payload.get("sub")
    except Exception:
        await websocket.close(code=4001)
        return

    await websocket_manager.connect(websocket, user_id)
    conversation_history = []

    try:
        while True:
            data = await websocket.receive_json()
            message_type = data.get("type")

            if message_type == "ping":
                await websocket.send_json({"type": "pong"})

            elif message_type == "companion_chat":
                user_content = data.get("content", "")
                conversation_history.append({"role": "user", "content": user_content})

                await websocket.send_json({"type": "status", "value": "typing"})

                # Try real OpenAI streaming, fallback to simulated response
                if settings.OPENAI_API_KEY:
                    try:
                        async with httpx.AsyncClient(timeout=30) as client:
                            messages = [{"role": "system", "content": SYSTEM_PROMPT}] + conversation_history[-10:]
                            async with client.stream(
                                "POST",
                                "https://api.openai.com/v1/chat/completions",
                                headers={
                                    "Authorization": f"Bearer {settings.OPENAI_API_KEY}",
                                    "Content-Type": "application/json"
                                },
                                json={
                                    "model": settings.OPENAI_MODEL,
                                    "messages": messages,
                                    "stream": True,
                                    "max_tokens": 400,
                                    "temperature": 0.85,
                                }
                            ) as response:
                                full_response = ""
                                async for line in response.aiter_lines():
                                    if line.startswith("data: "):
                                        chunk = line[6:]
                                        if chunk.strip() == "[DONE]":
                                            break
                                        try:
                                            chunk_data = json.loads(chunk)
                                            delta = chunk_data["choices"][0]["delta"].get("content", "")
                                            if delta:
                                                full_response += delta
                                                await websocket.send_json({"type": "text", "value": delta})
                                        except Exception:
                                            pass
                                conversation_history.append({"role": "assistant", "content": full_response})
                    except Exception:
                        await _send_fallback(websocket, user_content, conversation_history)
                else:
                    await _send_fallback(websocket, user_content, conversation_history)

                await websocket.send_json({"type": "done"})

    except WebSocketDisconnect:
        websocket_manager.disconnect(websocket, user_id)


async def _send_fallback(websocket: WebSocket, user_content: str, history: list):
    """Warm fallback response when OpenAI is not configured."""
    responses = [
        "I hear you. Your words carry real weight, and I am present with you in this moment.",
        "Thank you for trusting this space with your thoughts. You are not alone in feeling this way.",
        "There is wisdom in simply noticing what you are feeling. What does this emotion feel like in your body right now?",
        "Sometimes the most courageous thing we can do is simply to sit with what is true for us.",
    ]
    import random
    response = random.choice(responses)
    history.append({"role": "assistant", "content": response})
    for word in response.split(" "):
        await websocket.send_json({"type": "text", "value": word + " "})
        await asyncio.sleep(0.06)