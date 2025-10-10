import firebase_admin
from firebase_admin import credentials, firestore

cred = credentials.Certificate("path/to/serviceAccountKey.json")
firebase_admin.initialize_app(cred)
db = firestore.client()

def log_fall_event(user_id: str, event_type: str, location: str, video_path: str = None):
    doc_ref = db.collection("fall_events").document()
    doc_ref.set({
        "user_id": user_id,
        "event_type": event_type,
        "location": location,
        "video_path": video_path,
        "timestamp": firestore.SERVER_TIMESTAMP
    })
