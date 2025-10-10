
from fastapi import APIRouter, HTTPException
from models.schema import ChatRequest
from utils.gemini_api import chat_with_gemini
router = APIRouter(
    prefix="/chat",
    tags=["Chat Assistant"]
)

@router.post("/", summary="Chat with Aarogya.AI Assistant", description="Send a message to the AI assistant and get a health-related response.")
async def chat_with_ai(request: ChatRequest):
    """
    Endpoint for chatting with the Gemini AI-powered Aarogya Assistant.
    Expects a JSON body with a 'message' field.
    Returns the AI-generated reply as text.
    """
    user_input = request.message.strip()

    if not user_input:
        raise HTTPException(status_code=400, detail="Message field cannot be empty.")

    response = chat_with_gemini(user_input)

    if "Error from Gemini" in response:
        raise HTTPException(status_code=500, detail=response)

    return {"response": response}
