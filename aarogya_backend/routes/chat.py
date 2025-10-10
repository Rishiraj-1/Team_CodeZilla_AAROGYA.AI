from fastapi import APIRouter

router = APIRouter()

@router.post("/")
async def chat_with_ai(query: dict):
    return {"response": "Gemini placeholder response"}
