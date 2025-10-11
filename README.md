# Aarogya.AI - AI-Driven Preventive Health Ecosystem

A comprehensive health monitoring and AI assistance platform built with React, FastAPI, and Firebase.

## 🚀 Features

- **AI Health Advisor**: Chat with Gemini-powered AI for health guidance
- **Smart Health Scheduler**: AI-powered task scheduling and diet planning
- **Yoga Training**: Real-time pose detection and correction
- **Medical RAG**: Document analysis and health consultation
- **Emergency Detection**: Fall detection and emergency alerts
- **Community**: Health-focused community features

## 🛠️ Tech Stack

### Frontend
- React 18 with TypeScript
- Vite for build tooling
- Tailwind CSS for styling
- Framer Motion for animations
- Firebase for authentication

### Backend
- FastAPI (Python)
- Firebase Admin SDK
- Google Gemini AI
- TensorFlow for pose detection
- OpenCV for computer vision

## 📋 Prerequisites

- Node.js 18+ and npm
- Python 3.8+
- Firebase project
- Google Cloud Service Account
- Gemini API key

## 🔧 Setup Instructions

### 1. Clone the Repository
```bash
git clone https://github.com/Sujal-Sule/Team_CodeZilla_AAROGYA.AI.git
cd Team_CodeZilla_AAROGYA.AI
```

### 2. Backend Setup

#### Install Dependencies
```bash
cd aarogya_backend
pip install -r requirements.txt
```

#### Environment Configuration
Create a `.env` file in the `aarogya_backend` directory:

```env
# Firebase Configuration
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY_ID=your-private-key-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour-Private-Key-Here\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=your-service-account@your-project-id.iam.gserviceaccount.com
FIREBASE_CLIENT_ID=your-client-id
FIREBASE_AUTH_URI=https://accounts.google.com/o/oauth2/auth
FIREBASE_TOKEN_URI=https://oauth2.googleapis.com/token
FIREBASE_AUTH_PROVIDER_X509_CERT_URL=https://www.googleapis.com/oauth2/v1/certs
FIREBASE_CLIENT_X509_CERT_URL=https://www.googleapis.com/robot/v1/metadata/x509/your-service-account%40your-project-id.iam.gserviceaccount.com

# Gemini AI API
GEMINI_API_KEY=your-gemini-api-key
```

#### Firebase Setup
1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
2. Enable Authentication and Firestore
3. Generate a service account key and add the credentials to your `.env` file
4. Download the service account key as `serviceAccountKey.json` (this file is gitignored for security)

#### Start the Backend
```bash
cd aarogya_backend
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### 3. Frontend Setup

#### Install Dependencies
```bash
cd aarogya_frontend
npm install
```

#### Firebase Configuration
Create a `firebase.ts` file in `src/lib/` with your Firebase config:

```typescript
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "your-sender-id",
  appId: "your-app-id"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
```

#### Start the Frontend
```bash
cd aarogya_frontend
npm run dev
```

## 🔐 Security Notes

- **Never commit sensitive files**: The `.gitignore` file excludes `serviceAccountKey.json` and other sensitive files
- **Environment variables**: Use `.env` files for configuration (never commit them)
- **API Keys**: Store all API keys in environment variables

## 📁 Project Structure

```
Team_CodeZilla_AAROGYA.AI/
├── aarogya_backend/          # FastAPI backend
│   ├── routes/              # API routes
│   ├── utils/               # Utility functions
│   ├── models/              # Data models
│   └── main.py             # FastAPI app
├── aarogya_frontend/        # React frontend
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/          # Page components
│   │   ├── services/       # API services
│   │   └── utils/          # Utility functions
│   └── public/             # Static assets
└── README.md
```

## 🚀 Deployment

### Backend Deployment
- Deploy to services like Railway, Heroku, or Google Cloud Run
- Set environment variables in your deployment platform
- Ensure Firebase credentials are properly configured

### Frontend Deployment
- Deploy to Vercel, Netlify, or similar platforms
- Update API endpoints to point to your deployed backend
- Configure Firebase for production

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions, please open an issue in the GitHub repository.