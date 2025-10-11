from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from pydantic import BaseModel
from typing import Optional, List
import os
import base64
import tempfile
import PyPDF2
from langchain_ollama import OllamaLLM
import json

router = APIRouter()

# Simple in-memory chat history
chat_history = []

class ChatRequest(BaseModel):
    question: str
    model_selected: str = "medllama2"
    pdf_base64: Optional[str] = None

class ChatResponse(BaseModel):
    text: str
    success: bool = True

class ModelOption(BaseModel):
    id: str
    name: str

# Model options for medical AI
MODEL_OPTIONS = [
    {"id": "medllama2", "name": "Medical Expert"},
    {"id": "llama3.2", "name": "LLaMA 3.2"},
    {"id": "deepseek-r1:8b", "name": "DeepSeek R1:8B"},
    {"id": "deepseek-r1:1.5b", "name": "DeepSeek R1:1.5B"},
]

@router.get("/models", response_model=List[ModelOption])
async def get_models():
    """Get available AI models for medical consultation"""
    return MODEL_OPTIONS

@router.get("/test")
async def test_connection():
    """Test endpoint to verify RAG connection"""
    return {"message": "RAG endpoint is working!", "status": "success"}

@router.options("/chat")
async def options_chat():
    """Handle CORS preflight requests"""
    return {"message": "OK"}

@router.post("/chat", response_model=ChatResponse)
async def chat_with_rag(request: ChatRequest):
    """Chat with RAG-powered medical AI"""
    try:
        print(f"Received chat request: question='{request.question}', model='{request.model_selected}', has_pdf={bool(request.pdf_base64)}")
        pdf_text = ""
        
        # Process PDF if provided
        if request.pdf_base64:
            try:
                # Decode base64 PDF
                pdf_data = base64.b64decode(request.pdf_base64)
                
                # Save to temporary file
                with tempfile.NamedTemporaryFile(delete=False, suffix='.pdf') as temp_file:
                    temp_file.write(pdf_data)
                    temp_file_path = temp_file.name
                
                # Extract text from PDF using PyPDF2
                with open(temp_file_path, 'rb') as file:
                    pdf_reader = PyPDF2.PdfReader(file)
                    pdf_text = ""
                    for page in pdf_reader.pages:
                        pdf_text += page.extract_text() + "\n"
                
                # Clean up temporary file
                os.unlink(temp_file_path)
                
            except Exception as e:
                print(f"Error processing PDF: {e}")
                pdf_text = ""
        
        # System message for medical consultation
        system_message = """You are a Professional Doctor who is tasked to give medical advice to a patient in a coherent, concise, and clear manner. 
        Provide the patient with the necessary information to help them make an informed decision.
        Always remind patients to consult with healthcare professionals for serious medical concerns."""
        
        # Initialize Ollama model
        model = OllamaLLM(
            model=request.model_selected,
            base_url="http://localhost:11434",
        )
        
        # Combine extracted text with the user's question
        combined_text = f"{pdf_text}\n\nUser Question: {request.question}" if pdf_text else request.question
        
        # Add the user's question to history
        chat_history.append({"role": "user", "content": request.question})
        
        # Generate response
        complete_prompt = f"{system_message}\n\n{combined_text}\n\nAI: "
        full_response = await model.ainvoke(complete_prompt)
        
        # Add AI response to history
        chat_history.append({"role": "ai", "content": full_response})
        
        # Clean response
        def extract_message(response):
            return response.replace("<think>.*?</think>", "").strip()
        
        cleaned_response = extract_message(full_response)
        
        return ChatResponse(text=cleaned_response, success=True)
        
    except Exception as e:
        print(f"Error in RAG chat: {e}")
        raise HTTPException(status_code=500, detail=f"Error processing request: {str(e)}")

@router.post("/upload-pdf")
async def upload_pdf(file: UploadFile = File(...)):
    """Upload and process PDF for RAG"""
    try:
        if not file.filename.endswith('.pdf'):
            raise HTTPException(status_code=400, detail="Only PDF files are allowed")
        
        # Read file content
        content = await file.read()
        
        # Convert to base64
        pdf_base64 = base64.b64encode(content).decode('utf-8')
        
        return {
            "success": True,
            "filename": file.filename,
            "pdf_base64": pdf_base64,
            "message": "PDF uploaded successfully"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error uploading PDF: {str(e)}")

@router.get("/chat-history")
async def get_chat_history():
    """Get current chat history"""
    try:
        return {"messages": chat_history}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving chat history: {str(e)}")

@router.delete("/chat-history")
async def clear_chat_history():
    """Clear chat history"""
    try:
        global chat_history
        chat_history = []
        return {"success": True, "message": "Chat history cleared"}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error clearing chat history: {str(e)}")
