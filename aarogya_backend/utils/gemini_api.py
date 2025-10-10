import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if not GEMINI_API_KEY:
    raise ValueError("⚠️ GEMINI_API_KEY not found in .env")

genai.configure(api_key=GEMINI_API_KEY)

chat_model = genai.GenerativeModel("models/gemini-2.5-pro")

def chat_with_gemini(prompt: str) -> str:
    try:
        response = chat_model.generate_content(prompt)
        return response.text
    except Exception as e:
        return f"Error from Gemini: {str(e)}"
