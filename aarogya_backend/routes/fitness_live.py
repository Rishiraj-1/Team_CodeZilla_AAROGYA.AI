from fastapi import APIRouter, WebSocket, WebSocketDisconnect, UploadFile, File, HTTPException
from utils.pose_estimator import analyze_frame, process_video
from utils.storage import save_session, list_sessions, load_session
import numpy as np
import cv2
import json
from pydantic import BaseModel

router = APIRouter()

class SaveSessionRequest(BaseModel):
    user_id: str
    session_name: str | None = None
    aggregated: dict

@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    session_frames = []
    try:
        while True:
            data = await websocket.receive_bytes()
            arr = np.frombuffer(data, dtype=np.uint8)
            frame = cv2.imdecode(arr, cv2.IMREAD_COLOR)
            if frame is None:
                await websocket.send_text(json.dumps({"error":"invalid_image"}))
                continue
            res = analyze_frame(frame)
            session_frames.append(res)
            await websocket.send_text(json.dumps({"analysis": res}))
    except WebSocketDisconnect:
        return

@router.post("/save")
async def save_session_endpoint(payload: SaveSessionRequest):
    if not payload.user_id or not payload.aggregated:
        raise HTTPException(status_code=400, detail="user_id and aggregated required")
    fn = save_session(payload.user_id, {"user_id": payload.user_id, "session_name": payload.session_name or "", "aggregated": payload.aggregated})
    return {"saved": fn}

@router.get("/history/{user_id}")
async def history(user_id: str):
    return list_sessions(user_id)

@router.get("/session/{filename}")
async def get_session(filename: str):
    data = load_session(filename)
    if data is None:
        raise HTTPException(status_code=404, detail="not found")
    return data

@router.post("/upload")
async def upload_video(video: UploadFile = File(...), sample_rate: int = 5):
    if not video.filename.endswith((".mp4", ".avi", ".mov")):
        raise HTTPException(status_code=400, detail="Invalid video format")
    temp_path = f"temp_{video.filename}"
    with open(temp_path, "wb") as f:
        f.write(await video.read())
    aggregated = process_video(temp_path, sample_rate=sample_rate)
    return {"filename": video.filename, **aggregated}
