from fastapi import APIRouter
from models.schema import ReportRequest
from utils.ollama_api import generate_health_report

router = APIRouter()

@router.post("/")
async def generate_report(request: ReportRequest):
    """
    Generate a structured health report using MedLLaMA2.
    """
    report = generate_health_report(request.symptoms, request.medical_history or "")
    return {
        "patient_name": request.patient_name,
        "age": request.age,
        "report": report
    }
