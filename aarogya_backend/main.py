from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import chat, report, emergency, routine, fitness, community, rag
from routes import fitness_live

app = FastAPI(title="Aarogya.AI Backend")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8081", "http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(chat.router, prefix="/chat", tags=["Chat"])
app.include_router(report.router, prefix="/report", tags=["Report"])
app.include_router(emergency.router, prefix="/emergency", tags=["Emergency"])
app.include_router(routine.router, prefix="/routine", tags=["Routine"])
app.include_router(fitness.router, prefix="/fitness", tags=["Fitness"])
app.include_router(fitness_live.router, prefix="/fitness-live", tags=["FitnessLive"])
app.include_router(community.router, prefix="/community", tags=["Community"])
app.include_router(rag.router, prefix="/rag", tags=["RAG"])


@app.get("/")
def home():
    return {"message": "Aarogya.AI backend is running 🚀"}
