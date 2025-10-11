import os
import json
from datetime import datetime
from uuid import uuid4

BASE_DIR = "reports"
os.makedirs(BASE_DIR, exist_ok=True)

def save_report(user_id: str, report_data: dict) -> str:
    report_id = str(uuid4())
    ts = datetime.utcnow().isoformat()
    report = {
        "report_id": report_id,
        "user_id": user_id,
        "timestamp": ts,
        "data": report_data
    }
    path = os.path.join(BASE_DIR, f"{report_id}.json")
    with open(path, "w", encoding="utf-8") as f:
        json.dump(report, f, ensure_ascii=False, indent=2)
    return report_id

def list_reports(user_id: str) -> list:
    reports = []
    for fn in os.listdir(BASE_DIR):
        if fn.endswith(".json"):
            path = os.path.join(BASE_DIR, fn)
            try:
                with open(path, "r", encoding="utf-8") as f:
                    data = json.load(f)
                if data.get("user_id") == user_id:
                    reports.append(data)
            except:
                continue
    reports.sort(key=lambda x: x["timestamp"], reverse=True)
    return reports

def load_report(report_id: str) -> dict | None:
    path = os.path.join(BASE_DIR, f"{report_id}.json")
    if not os.path.exists(path):
        return None
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)
