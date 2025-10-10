from fastapi import APIRouter

router = APIRouter()

@router.post("/")
async def generate_report(data: dict):
    return {"report": "Ollama MedLLaMA2 placeholder report"}
