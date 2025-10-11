from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import chat, report, emergency, routine, fitness, community, rag, auth
from routes import fitness_live
from utils.firebase_auth import initialize_firebase

app = FastAPI(title="Aarogya.AI Backend")

# Initialize Firebase
initialize_firebase()

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for development
    allow_credentials=False,  # Set to False when using allow_origins=["*"]
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/auth", tags=["Authentication"])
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
