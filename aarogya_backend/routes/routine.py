# routes/routine.py
from fastapi import APIRouter
from pydantic import BaseModel
from utils.gemini_api import chat_with_gemini
import json
import re

router = APIRouter()

class RoutineRequest(BaseModel):
    user_id: str
    goal: str  # e.g., "weight loss", "muscle gain"
    preferences: str = ""  # diet/exercise preferences

@router.post("/")
async def generate_routine(request: RoutineRequest):
    """
    Generate a personalized daily/weekly routine using AI.
    """
    prompt = f"""
Create a personalized health routine for user with goal: {request.goal}.
Preferences: {request.preferences}
Output should include:
- Morning routine
- Exercise schedule
- Diet suggestions
- Wellness tips
Format the output strictly as valid JSON.
"""
    try:
        response = chat_with_gemini(prompt)

        # Remove ```json or ``` code blocks if present
        response_clean = re.sub(r"```json|```", "", response).strip()

        # Try to parse JSON
        try:
            routine_json = json.loads(response_clean)
        except json.JSONDecodeError:
            # fallback: return text in a key
            routine_json = {"text_response": response_clean}

        return {
            "user_id": request.user_id,
            "routine": routine_json
        }

    except Exception as e:
        return {"error": str(e)}
