const API_BASE_URL = 'http://localhost:8000';

export interface FitnessAnalysis {
  filename: string;
  total_frames: number;
  frames_analyzed: number;
  bad_frames: number;
  bad_percentage: number;
  suggestions: string[];
}

export interface SessionData {
  user_id: string;
  session_name?: string;
  aggregated: {
    total_frames: number;
    frames_analyzed: number;
    bad_frames: number;
    bad_percentage: number;
    suggestions: string[];
  };
}

export interface SessionHistory {
  id: string;
  user_id: string;
  session_name: string;
  aggregated: {
    total_frames: number;
    frames_analyzed: number;
    bad_frames: number;
    bad_percentage: number;
    suggestions: string[];
  };
  created_at: string;
}

class FitnessApiService {
  /**
   * Test backend connection
   */
  async testConnection(): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/`, {
        method: 'GET',
        timeout: 5000,
      });
      return response.ok;
    } catch (error) {
      console.error('Backend connection test failed:', error);
      return false;
    }
  }

  /**
   * Upload and analyze a video file
   */
  async uploadVideo(videoFile: File, userId?: string): Promise<FitnessAnalysis> {
    const formData = new FormData();
    formData.append('video', videoFile);
    if (userId) {
      formData.append('user_id', userId);
    }

    const response = await fetch(`${API_BASE_URL}/fitness/upload`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Upload failed: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Get session history for a user
   */
  async getSessionHistory(userId: string): Promise<SessionHistory[]> {
    const response = await fetch(`${API_BASE_URL}/fitness/history/${userId}`);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch session history: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Save a live session
   */
  async saveLiveSession(sessionData: SessionData): Promise<{ saved: string }> {
    const response = await fetch(`${API_BASE_URL}/fitness-live/save`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(sessionData),
    });

    if (!response.ok) {
      throw new Error(`Failed to save session: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Get live session history
   */
  async getLiveSessionHistory(userId: string): Promise<SessionHistory[]> {
    const response = await fetch(`${API_BASE_URL}/fitness-live/history/${userId}`);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch live session history: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Get a specific session by filename
   */
  async getSession(filename: string): Promise<SessionHistory> {
    const response = await fetch(`${API_BASE_URL}/fitness-live/session/${filename}`);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch session: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Upload video for live analysis
   */
  async uploadVideoForLiveAnalysis(videoFile: File, sampleRate: number = 5): Promise<FitnessAnalysis> {
    const formData = new FormData();
    formData.append('video', videoFile);
    formData.append('sample_rate', sampleRate.toString());

    const response = await fetch(`${API_BASE_URL}/fitness-live/upload`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Upload failed: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Create WebSocket connection for live monitoring
   */
  createWebSocketConnection(): WebSocket {
    return new WebSocket(`ws://localhost:8000/fitness-live/ws`);
  }
}

export const fitnessApiService = new FitnessApiService();
