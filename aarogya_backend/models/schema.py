from pydantic import BaseModel

class ChatRequest(BaseModel):
    message: str

class ReportRequest(BaseModel):
    patient_name: str
    age: int
    symptoms: list[str]
    medical_history: str | None = None