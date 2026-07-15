from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from app.core.websocket_manager import websocket_manager
from app.core.security import decode_token
import asyncio

router = APIRouter(prefix="/ws", tags=["websocket"])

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
    try:
        while True:
            # Handle incoming client messages
            data = await websocket.receive_json()
            message_type = data.get("type")
            
            if message_type == "ping":
                await websocket.send_json({"type": "pong"})
            elif message_type == "companion_chat":
                # Simulated stream response from companion
                chat_content = data.get("content", "")
                await websocket.send_json({"type": "status", "value": "typing"})
                await asyncio.sleep(0.5)
                
                response = f"I hear you. Thank you for sharing '{chat_content}'. Remember, you are not alone."
                # Stream the response word by word
                for word in response.split(" "):
                    await websocket.send_json({"type": "text", "value": word + " "})
                    await asyncio.sleep(0.1)
                
                await websocket.send_json({"type": "done"})
    except WebSocketDisconnect:
        websocket_manager.disconnect(websocket, user_id)