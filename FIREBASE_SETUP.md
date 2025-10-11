# Firebase Setup Guide for AAROGYA AI

This guide will help you set up Firebase Authentication and Firestore Database for the AAROGYA AI application.

## Prerequisites

- A Google account
- Node.js and npm installed
- Python and pip installed

## Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project" or "Add project"
3. Enter project name: `aarogya-ai` (or your preferred name)
4. Enable Google Analytics (optional)
5. Click "Create project"

## Step 2: Enable Authentication

1. In Firebase Console, go to "Authentication" in the left sidebar
2. Click "Get started"
3. Go to "Sign-in method" tab
4. Enable the following providers:
   - **Email/Password**: Enable this provider
   - **Google**: Enable this provider and configure OAuth consent screen

## Step 3: Set up Firestore Database

1. In Firebase Console, go to "Firestore Database"
2. Click "Create database"
3. Choose "Start in test mode" (for development)
4. Select a location for your database
5. Click "Done"

## Step 4: Configure Frontend

1. In Firebase Console, go to "Project Settings" (gear icon)
2. Scroll down to "Your apps" section
3. Click "Add app" and select Web (</>) icon
4. Register your app with a nickname (e.g., "AAROGYA Frontend")
5. Copy the Firebase configuration object

6. In your frontend project:
   ```bash
   cd aarogya_frontend
   ```

7. Update `src/lib/firebase.ts` with your actual Firebase config:
   ```typescript
   const firebaseConfig = {
     apiKey: "your-actual-api-key",
     authDomain: "your-project-id.firebaseapp.com",
     projectId: "your-project-id",
     storageBucket: "your-project-id.appspot.com",
     messagingSenderId: "your-sender-id",
     appId: "your-actual-app-id"
   };
   ```

## Step 5: Configure Backend

1. In Firebase Console, go to "Project Settings" > "Service accounts"
2. Click "Generate new private key"
3. Download the JSON file and save it as `serviceAccountKey.json`
4. Place this file in your backend directory: `aarogya_backend/`

5. Update the backend configuration in `utils/firebase_auth.py`:
   ```python
   cred_path = os.getenv('FIREBASE_CREDENTIALS_PATH', 'serviceAccountKey.json')
   ```

## Step 6: Set up Environment Variables (Optional but Recommended)

Create a `.env` file in your backend directory:

```bash
# Backend .env
FIREBASE_CREDENTIALS_PATH=serviceAccountKey.json
```

## Step 7: Install Dependencies

### Frontend Dependencies
```bash
cd aarogya_frontend
npm install firebase
```

### Backend Dependencies
```bash
cd aarogya_backend
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install firebase-admin
```

## Step 8: Test the Setup

### Start the Backend
```bash
cd aarogya_backend
source venv/bin/activate
uvicorn main:app --reload
```

### Start the Frontend
```bash
cd aarogya_frontend
npm run dev
```

### Test Authentication
1. Navigate to `http://localhost:5173/login`
2. Try creating a new account
3. Try logging in with Google
4. Check if you can access protected routes

## Step 9: Configure Firestore Security Rules

In Firebase Console, go to "Firestore Database" > "Rules" and update with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Fitness reports - users can only access their own
    match /fitness_reports/{reportId} {
      allow read, write: if request.auth != null && 
        resource.data.userId == request.auth.uid;
    }
    
    // Yoga sessions - users can only access their own
    match /yoga_sessions/{sessionId} {
      allow read, write: if request.auth != null && 
        resource.data.userId == request.auth.uid;
    }
    
    // Health alerts - users can only access their own
    match /health_alerts/{alertId} {
      allow read, write: if request.auth != null && 
        resource.data.userId == request.auth.uid;
    }
    
    // Community posts - anyone can read, authenticated users can write
    match /community_posts/{postId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

## Step 10: Production Considerations

1. **Security Rules**: Update Firestore rules for production
2. **Environment Variables**: Use environment variables for sensitive data
3. **CORS**: Configure CORS for your production domain
4. **Firebase Hosting**: Consider using Firebase Hosting for frontend deployment

## Troubleshooting

### Common Issues:

1. **CORS Errors**: Make sure your frontend URL is added to CORS origins in backend
2. **Authentication Errors**: Check if Firebase config is correct
3. **Permission Denied**: Verify Firestore security rules
4. **Module Not Found**: Ensure all dependencies are installed

### Useful Commands:

```bash
# Check Firebase CLI
firebase --version

# Login to Firebase
firebase login

# Initialize Firebase in your project
firebase init
```

## Additional Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firebase Auth Documentation](https://firebase.google.com/docs/auth)
- [Firestore Documentation](https://firebase.google.com/docs/firestore)
- [FastAPI Documentation](https://fastapi.tiangolo.com/)

## Support

If you encounter any issues, check:
1. Firebase Console for error logs
2. Browser console for frontend errors
3. Backend terminal for server errors
4. Firestore rules for permission issues
