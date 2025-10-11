from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel
from utils.pose_estimator import process_video
from utils.storage import save_session, list_sessions
import os, uuid, json

router = APIRouter()

class FitnessUploadResponse(BaseModel):
    filename: str
    total_frames: int
    frames_analyzed: int
    bad_frames: int
    bad_percentage: float
    suggestions: list[str]

@router.post("/upload", response_model=FitnessUploadResponse)
async def upload_and_analyze(video: UploadFile = File(...), user_id: str | None = None):
    ext = os.path.splitext(video.filename)[1].lower()
    if ext not in [".mp4", ".mov", ".avi", ".mkv"]:
        raise HTTPException(status_code=400, detail="Unsupported video format")
    temp_name = f"tmp_{uuid.uuid4().hex}{ext}"
    with open(temp_name, "wb") as f:
        content = await video.read()
        f.write(content)
    try:
        result = process_video(temp_name)
    finally:
        try:
            os.remove(temp_name)
        except:
            pass
    aggregated = {
        "total_frames": result.get("total_frames",0),
        "frames_analyzed": result.get("frames_analyzed",0),
        "bad_frames": result.get("bad_frames",0),
        "bad_percentage": result.get("bad_percentage",0.0),
        "suggestions": result.get("suggestions",[])
    }
    if user_id:
        save_session(user_id, {"user_id": user_id, "aggregated": aggregated})
    return {
        "filename": video.filename,
        "total_frames": aggregated["total_frames"],
        "frames_analyzed": aggregated["frames_analyzed"],
        "bad_frames": aggregated["bad_frames"],
        "bad_percentage": aggregated["bad_percentage"],
        "suggestions": aggregated["suggestions"]
    }

@router.get("/history/{user_id}")
async def history(user_id: str):
    return list_sessions(user_id)
