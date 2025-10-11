from fastapi import APIRouter
from models.schema import ReportRequest
from utils.ollama_api import generate_health_report
from utils.report_storage import save_report, list_reports, load_report

router = APIRouter()

def generate_offline_summary(data: dict) -> dict:
    summary = {
        "patient_name": data.get("patient_name"),
        "age": data.get("age"),
        "symptoms_summary": ", ".join(data.get("symptoms", [])),
        "recommendations": [],
    }
    if data.get("medical_history"):
        summary["recommendations"].append("Review past medical history.")
    if len(data.get("symptoms", [])) > 3:
        summary["recommendations"].append("Suggest comprehensive check-up.")
    else:
        summary["recommendations"].append("Monitor symptoms for a few days.")
    return summary

@router.post("/")
async def generate_report(request: ReportRequest, offline: bool = False):
    """
    Generate a structured health report.
    - offline=True → use local fallback summary
    - offline=False → use MedLLaMA2 (Ollama API)
    """
    if offline:
        report_data = generate_offline_summary(request.dict())
    else:
        report_data = generate_health_report(request.symptoms, request.medical_history or "")

    report_id = save_report(request.patient_name, report_data)
    return {
        "patient_name": request.patient_name,
        "age": request.age,
        "report_id": report_id,
        "report": report_data
    }

@router.get("/list/{user_id}")
async def get_reports(user_id: str):
    reports = list_reports(user_id)
    return {"reports": reports}

@router.get("/{report_id}")
async def get_report(report_id: str):
    report = load_report(report_id)
    if not report:
        return {"error": "Report not found"}
    return report
