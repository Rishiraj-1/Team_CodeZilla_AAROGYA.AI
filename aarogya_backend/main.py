# aarogya_backend/main.py
from fastapi import FastAPI
from routes import chat, report, emergency, routine

app = FastAPI(title="Aarogya.AI Backend")

# Include route modules
app.include_router(chat.router, prefix="/chat", tags=["Chat"])
app.include_router(report.router, prefix="/report", tags=["Report"])
app.include_router(emergency.router, prefix="/emergency", tags=["Emergency"])
app.include_router(routine.router, prefix="/routine", tags=["Routine"])

@app.get("/")
def home():
    return {"message": "Aarogya.AI backend is running 🚀"}
