#!/bin/bash

echo "🚀 Starting AAROGYA.AI RAG System"
echo "================================="

# Check if we're in the right directory
if [ ! -d "aarogya_backend" ] || [ ! -d "aarogya_frontend" ]; then
    echo "❌ Please run this script from the project root directory"
    exit 1
fi

echo "📦 Starting Backend..."
cd aarogya_backend
source venv/bin/activate
echo "✅ Backend dependencies loaded"
echo "🔧 Starting FastAPI server on http://localhost:8000"
echo "📚 API docs available at http://localhost:8000/docs"
echo ""
echo "⚠️  Note: Make sure Ollama is running for AI functionality:"
echo "   1. Install Ollama: curl -fsSL https://ollama.ai/install.sh | sh"
echo "   2. Start Ollama: ollama serve"
echo "   3. Pull models: ollama pull medllama2"
echo ""
echo "Starting backend server..."
uvicorn main:app --reload --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!

# Wait a moment for backend to start
sleep 3

echo ""
echo "🌐 Starting Frontend..."
cd ../aarogya_frontend
echo "✅ Frontend dependencies loaded"
echo "🎨 Starting React dev server on http://localhost:8081"
echo "🤖 RAG interface available at http://localhost:8081/rag"
echo ""
echo "Starting frontend server..."
npm run dev &
FRONTEND_PID=$!

echo ""
echo "🎉 AAROGYA.AI RAG System is starting up!"
echo "========================================"
echo "📱 Frontend: http://localhost:8081"
echo "🔧 Backend:  http://localhost:8000"
echo "📚 API Docs: http://localhost:8000/docs"
echo "🤖 RAG Page: http://localhost:8081/rag"
echo ""
echo "Press Ctrl+C to stop both servers"

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Stopping servers..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    echo "✅ Servers stopped"
    exit 0
}

# Set trap to cleanup on script exit
trap cleanup SIGINT SIGTERM

# Wait for both processes
wait
