from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from pydantic import BaseModel
from utils.detect_fall import process_video, process_webcam
from utils.alerts_storage import log_fall_event, list_alerts, load_alert
from utils.emergency_service import emergency_service
import shutil

router = APIRouter()

# Pydantic models for request/response
class EmergencyContactRequest(BaseModel):
    contact_name: str
    contact_email: str
    contact_phone: str
    relationship: str

class UserInfoRequest(BaseModel):
    user_name: str
    user_email: str
    user_phone: str = ""
    address: str = ""

@router.post("/")
async def trigger_emergency(
    user_id: str = Form(...),
    location: str = Form("Unknown"),
    event: str = Form(...),
    video: UploadFile = File(None)
):
    """
    Trigger comprehensive emergency alert system
    """
    fall_detected = False
    video_path = None

    if video:
        video_path = f"temp_{video.filename}"
        with open(video_path, "wb") as f:
            shutil.copyfileobj(video.file, f)
        fall_detected = process_video(video_path)

    if fall_detected or event.lower() == "fall":
        # Use the comprehensive emergency service
        result = emergency_service.trigger_emergency_alert(
            user_id, event, location, 
            additional_info="Fall detected via video analysis" if fall_detected else "",
            video_path=video_path
        )
        return result
    else:
        return {
            "status": "no_alert",
            "user_id": user_id,
            "location": location,
            "event": event,
            "fall_detected": fall_detected,
            "message": "No emergency detected"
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

# Emergency contact management routes
@router.post("/contacts/{user_id}")
async def add_emergency_contact(user_id: str, contact: EmergencyContactRequest):
    """
    Add an emergency contact for a user
    """
    success = emergency_service.add_emergency_contact(
        user_id, contact.contact_name, contact.contact_email, 
        contact.contact_phone, contact.relationship
    )
    if success:
        return {"status": "success", "message": "Emergency contact added successfully"}
    else:
        raise HTTPException(status_code=500, detail="Failed to add emergency contact")

@router.get("/contacts/{user_id}")
async def get_emergency_contacts(user_id: str):
    """
    Get all emergency contacts for a user
    """
    contacts = emergency_service.get_emergency_contacts(user_id)
    return {"contacts": contacts}

@router.delete("/contacts/{user_id}/{contact_index}")
async def delete_emergency_contact(user_id: str, contact_index: int):
    """
    Delete an emergency contact by index
    """
    success = emergency_service.delete_emergency_contact(user_id, contact_index)
    if success:
        return {"status": "success", "message": "Emergency contact deleted successfully"}
    else:
        raise HTTPException(status_code=404, detail="Emergency contact not found")

@router.post("/user-info/{user_id}")
async def update_user_info(user_id: str, user_info: UserInfoRequest):
    """
    Update user's basic information
    """
    success = emergency_service.update_user_info(
        user_id, user_info.user_name, user_info.user_email, 
        user_info.user_phone, user_info.address
    )
    if success:
        return {"status": "success", "message": "User information updated successfully"}
    else:
        raise HTTPException(status_code=500, detail="Failed to update user information")

@router.get("/user-info/{user_id}")
async def get_user_info(user_id: str):
    """
    Get user's emergency information
    """
    user_info = emergency_service.get_user_emergency_info(user_id)
    if user_info:
        return user_info
    else:
        raise HTTPException(status_code=404, detail="User information not found")

@router.post("/test-alert/{user_id}")
async def test_emergency_alert(user_id: str, location: str = "Test Location"):
    """
    Test emergency alert system (for testing purposes)
    """
    result = emergency_service.trigger_emergency_alert(
        user_id, "Test Emergency", location, 
        additional_info="This is a test emergency alert"
    )
    return result

@router.post("/continuous-detection/{user_id}")
async def continuous_fall_detection(
    user_id: str,
    location: str = Form("Unknown"),
    video_frame: str = Form(...)
):
    """
    Continuous fall detection endpoint for real-time monitoring
    """
    try:
        # In a real implementation, you would process the video frame here
        # For now, we'll simulate fall detection
        fall_detected = False
        
        # Simple simulation - in real implementation, use AI model
        if "fall" in video_frame.lower() or "motion" in video_frame.lower():
            fall_detected = True
        
        if fall_detected:
            # Trigger emergency alert
            result = emergency_service.trigger_emergency_alert(
                user_id, "Fall Detected (Continuous)", location,
                additional_info="Fall detected via continuous monitoring"
            )
            return {
                "fall_detected": True,
                "alert_triggered": True,
                "result": result
            }
        else:
            return {
                "fall_detected": False,
                "alert_triggered": False,
                "message": "No fall detected"
            }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error in fall detection: {str(e)}")
