# Fitness Monitoring Feature

## Overview
The Fitness Monitoring feature provides AI-powered pose analysis and wellness tracking for the AAROGYA.AI platform. It connects the backend fitness analysis capabilities with a modern, responsive frontend interface.

## Backend Integration

### Available Endpoints
- **POST** `/fitness/upload` - Upload and analyze video files
- **GET** `/fitness/history/{user_id}` - Get user's fitness session history
- **POST** `/fitness-live/save` - Save live session data
- **GET** `/fitness-live/history/{user_id}` - Get live session history
- **GET** `/fitness-live/session/{filename}` - Get specific session data
- **POST** `/fitness-live/upload` - Upload video for live analysis
- **WebSocket** `/fitness-live/ws` - Real-time pose analysis

### API Service
The `fitnessApiService` provides a clean interface for all backend interactions:
- Video upload and analysis
- Session history management
- Live monitoring capabilities
- WebSocket connections for real-time analysis

## Frontend Features

### Main Components
1. **Fitness Page** (`/fitness`) - Main monitoring interface
2. **API Service** - Backend communication layer
3. **Routing Integration** - Seamless navigation

### Key Features
- **Live Pose Analysis**: Real-time camera monitoring with AI feedback
- **Video Upload**: Upload recorded videos for analysis
- **Session History**: Track and view past fitness sessions
- **AI Insights**: Get personalized suggestions for improvement
- **Progress Tracking**: Monitor accuracy and wellness scores

### UI/UX Design
- **Medical Theme**: Consistent with AAROGYA.AI branding
- **Glassmorphism**: Modern glass-card design with backdrop blur
- **Responsive Layout**: Works on desktop and mobile devices
- **Smooth Animations**: Framer Motion for engaging interactions
- **Color Coding**: Visual indicators for accuracy and status

## Usage

### Navigation
- Access via main navigation: "Fitness Monitoring" button
- Direct link from Dashboard
- Feature card on homepage with "Try Fitness AI" button

### Workflow
1. **Start Session**: Choose between live recording or video upload
2. **Analysis**: AI processes the video and provides insights
3. **Review Results**: View accuracy scores and improvement suggestions
4. **Track Progress**: Monitor session history and wellness trends

## Technical Implementation

### State Management
- React hooks for local state management
- API service for backend communication
- Error handling and loading states

### Styling
- Tailwind CSS with custom medical theme
- Consistent color palette (medical teal, blue, mint)
- Glassmorphism effects for modern appearance
- Responsive grid layouts

### Performance
- Lazy loading for session history
- Optimized API calls
- Efficient state updates
- Smooth animations with Framer Motion

## Future Enhancements
- Real-time WebSocket integration for live monitoring
- Advanced pose detection with multiple exercise types
- Integration with wearable devices
- Social features for community challenges
- Advanced analytics and reporting

## Development Notes
- Backend runs on `http://localhost:8000`
- Frontend runs on `http://localhost:5173`
- CORS configured for cross-origin requests
- WebSocket support for real-time features
- File upload support for video formats (mp4, mov, avi, mkv)
