from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from utils.detect_fall import process_video, process_webcam
from utils.alerts_storage import log_fall_event, list_alerts, load_alert
from utils.alerting import send_telegram_alert
import shutil

router = APIRouter()

@router.post("/")
async def trigger_emergency(
    user_id: str = Form(...),
    location: str = Form("Unknown"),
    event: str = Form(...),
    video: UploadFile = File(None)
):
    fall_detected = False
    video_path = None

    if video:
        video_path = f"temp_{video.filename}"
        with open(video_path, "wb") as f:
            shutil.copyfileobj(video.file, f)
        fall_detected = process_video(video_path)

    if fall_detected or event.lower() == "fall":
        log_fall_event(user_id, event, location, video_path)
        send_telegram_alert(f"⚠️ Fall detected for {user_id} at {location}!")

    return {
        "status": "alert_sent" if fall_detected else "no_alert",
        "user_id": user_id,
        "location": location,
        "event": event,
        "fall_detected": fall_detected
    }

@router.get("/fall-detection")
async def fall_detection(user_id: str = Form(...), location: str = Form("Unknown")):
    fall = process_webcam(gui=False, debug=False)
    if fall:
        log_fall_event(user_id, "fall", location)
        send_telegram_alert(f"⚠️ Live fall detected for {user_id} at {location}!")
    return {"fall_detected": fall}

@router.get("/history/{user_id}")
async def alerts_history(user_id: str):
    return list_alerts(user_id)

@router.get("/alert/{filename}")
async def get_alert(filename: str):
    data = load_alert(filename)
    if data is None:
        raise HTTPException(status_code=404, detail="Alert not found")
    return data
