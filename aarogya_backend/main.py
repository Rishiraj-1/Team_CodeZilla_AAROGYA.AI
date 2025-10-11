from fastapi import FastAPI
from routes import chat, report, emergency, routine, fitness, community
from routes import fitness_live
app = FastAPI(title="Aarogya.AI Backend")

app.include_router(chat.router, prefix="/chat", tags=["Chat"])
app.include_router(report.router, prefix="/report", tags=["Report"])
app.include_router(emergency.router, prefix="/emergency", tags=["Emergency"])
app.include_router(routine.router, prefix="/routine", tags=["Routine"])
app.include_router(fitness.router, prefix="/fitness", tags=["Fitness"])
app.include_router(fitness_live.router, prefix="/fitness-live", tags=["FitnessLive"])
app.include_router(community.router, prefix="/community", tags=["Community"])


@app.get("/")
def home():
    return {"message": "Aarogya.AI backend is running 🚀"}
