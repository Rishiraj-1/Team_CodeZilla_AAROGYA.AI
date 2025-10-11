import os
import json
from datetime import datetime

BASE_DIR = "fitness_reports"
os.makedirs(BASE_DIR, exist_ok=True)

def save_session(user_id: str, session: dict) -> str:
    ts = datetime.utcnow().strftime("%Y%m%dT%H%M%SZ")
    filename = f"{user_id}_{ts}.json"
    path = os.path.join(BASE_DIR, filename)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(session, f, ensure_ascii=False, indent=2)
    return filename

def list_sessions(user_id: str) -> list:
    files = []
    for fn in os.listdir(BASE_DIR):
        if fn.startswith(user_id + "_") and fn.endswith(".json"):
            path = os.path.join(BASE_DIR, fn)
            try:
                with open(path, "r", encoding="utf-8") as f:
                    data = json.load(f)
                files.append({"filename": fn, "data": data})
            except:
                continue
    files.sort(key=lambda x: x["filename"], reverse=True)
    return files

def load_session(filename: str) -> dict | None:
    path = os.path.join(BASE_DIR, filename)
    if not os.path.exists(path):
        return None
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)
