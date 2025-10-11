# utils/alerts_storage.py
import os
import json
from datetime import datetime

BASE_DIR = "alerts_logs"
os.makedirs(BASE_DIR, exist_ok=True)

def log_fall_event(user_id: str, event: str, location: str, video_path: str | None = None) -> str:
    ts = datetime.utcnow().strftime("%Y%m%dT%H%M%SZ")
    filename = f"{user_id}_{ts}.json"
    path = os.path.join(BASE_DIR, filename)
    data = {
        "user_id": user_id,
        "event": event,
        "location": location,
        "video_path": video_path,
        "timestamp": ts
    }
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    return filename

def list_alerts(user_id: str) -> list:
    files = []
    for fn in os.listdir(BASE_DIR):
        if fn.startswith(user_id + "_") and fn.endswith(".json"):
            try:
                with open(os.path.join(BASE_DIR, fn), "r", encoding="utf-8") as f:
                    files.append(json.load(f))
            except:
                continue
    files.sort(key=lambda x: x["timestamp"], reverse=True)
    return files

def load_alert(filename: str) -> dict | None:
    path = os.path.join(BASE_DIR, filename)
    if not os.path.exists(path):
        return None
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)
