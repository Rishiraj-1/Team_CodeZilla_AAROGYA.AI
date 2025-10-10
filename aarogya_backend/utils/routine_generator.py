# utils/routine_generator.py
from utils.gemini_api import chat_with_gemini

def generate_daily_routine(user_input: str):
    """
    Generate a personalized health routine based on user input.
    Example input: "I want a healthy diet and exercise plan for today."
    """
    prompt = f"""
    You are a personal health AI assistant.
    User request: {user_input}

    Generate a detailed daily routine including:
    - Morning routine
    - Breakfast, lunch, dinner suggestions
    - Exercise or yoga schedule
    - Hydration reminders
    - Any preventive care tips

    Format the response as structured JSON:
    {{
        "morning_routine": "",
        "meals": {{
            "breakfast": "",
            "lunch": "",
            "dinner": ""
        }},
        "exercise": "",
        "hydration": "",
        "preventive_care": ""
    }}
    """
    response = chat_with_gemini(prompt)
    return response
