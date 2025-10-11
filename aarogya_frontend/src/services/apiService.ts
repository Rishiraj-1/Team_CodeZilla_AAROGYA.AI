import { auth } from '../lib/firebase';

const API_BASE_URL = 'http://localhost:8000'; // Update this to your backend URL

// Get the current user's ID token for authentication
const getAuthToken = async (): Promise<string | null> => {
  try {
    const user = auth.currentUser;
    if (user) {
      return await user.getIdToken();
    }
    return null;
  } catch (error) {
    console.error('Error getting auth token:', error);
    return null;
  }
};

// Generic API request function with authentication
const apiRequest = async (
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> => {
  const token = await getAuthToken();
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    throw new Error(`API request failed: ${response.statusText}`);
  }

  return response;
};

// API service functions
export const apiService = {
  // Authentication endpoints
  async getCurrentUser() {
    const response = await apiRequest('/auth/me');
    return response.json();
  },

  async getUserProfile() {
    const response = await apiRequest('/auth/profile');
    return response.json();
  },

  // Chat endpoints
  async sendMessage(message: string) {
    const response = await apiRequest('/chat', {
      method: 'POST',
      body: JSON.stringify({ message }),
    });
    return response.json();
  },

  // Report endpoints
  async uploadReport(file: File, reportType: string) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('report_type', reportType);

    const token = await getAuthToken();
    const response = await fetch(`${API_BASE_URL}/report/upload`, {
      method: 'POST',
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Report upload failed: ${response.statusText}`);
    }

    return response.json();
  },

  async getReports() {
    const response = await apiRequest('/report');
    return response.json();
  },

  // Fitness endpoints
  async getFitnessData() {
    const response = await apiRequest('/fitness');
    return response.json();
  },

  async startFitnessSession() {
    const response = await apiRequest('/fitness/start', {
      method: 'POST',
    });
    return response.json();
  },

  async stopFitnessSession() {
    const response = await apiRequest('/fitness/stop', {
      method: 'POST',
    });
    return response.json();
  },

  // Emergency endpoints
  async triggerEmergency(userId: string, location: string, event: string) {
    const formData = new FormData();
    formData.append('user_id', userId);
    formData.append('location', location);
    formData.append('event', event);

    const response = await fetch(`${API_BASE_URL}/emergency`, {
      method: 'POST',
      headers: {
        ...(await getAuthToken() && { Authorization: `Bearer ${await getAuthToken()}` }),
      },
      body: formData,
    });
    return response.json();
  },

  async testEmergencyAlert(userId: string, location: string) {
    const response = await apiRequest(`/emergency/test-alert/${userId}?location=${encodeURIComponent(location)}`, {
      method: 'POST',
    });
    return response.json();
  },

  async getEmergencyHistory(userId: string) {
    const response = await apiRequest(`/emergency/history/${userId}`);
    return response.json();
  },

  async getUserEmergencyInfo(userId: string) {
    const response = await apiRequest(`/emergency/user-info/${userId}`);
    return response.json();
  },

  async updateUserEmergencyInfo(userId: string, userInfo: any) {
    const response = await apiRequest(`/emergency/user-info/${userId}`, {
      method: 'POST',
      body: JSON.stringify(userInfo),
    });
    return response.json();
  },

  async getEmergencyContacts(userId: string) {
    const response = await apiRequest(`/emergency/contacts/${userId}`);
    return response.json();
  },

  async addEmergencyContact(userId: string, contact: any) {
    const response = await apiRequest(`/emergency/contacts/${userId}`, {
      method: 'POST',
      body: JSON.stringify(contact),
    });
    return response.json();
  },

  async deleteEmergencyContact(userId: string, contactIndex: number) {
    const response = await apiRequest(`/emergency/contacts/${userId}/${contactIndex}`, {
      method: 'DELETE',
    });
    return response.json();
  },

  async continuousFallDetection(userId: string, location: string, videoFrame: string) {
    const formData = new FormData();
    formData.append('user_id', userId);
    formData.append('location', location);
    formData.append('video_frame', videoFrame);

    const response = await fetch(`${API_BASE_URL}/emergency/continuous-detection/${userId}`, {
      method: 'POST',
      headers: {
        ...(await getAuthToken() && { Authorization: `Bearer ${await getAuthToken()}` }),
      },
      body: formData,
    });
    return response.json();
  },

  // Community endpoints
  async getCommunityPosts() {
    const response = await apiRequest('/community/list');
    return response.json();
  },

  async createCommunityPost(title: string, content: string, category: string) {
    const token = await getAuthToken();
    const user = auth.currentUser;
    
    if (!user) throw new Error('User not authenticated');
    
    const response = await apiRequest('/community/create', {
      method: 'POST',
      body: JSON.stringify({ 
        user_id: user.uid,
        title, 
        content 
      }),
    });
    
    return response.json();
  },

  async getPost(postId: string) {
    const response = await apiRequest(`/community/${postId}`);
    return response.json();
  },

  async replyToPost(postId: string, content: string) {
    console.log('Replying to post:', { postId, content });
    
    const token = await getAuthToken();
    const user = auth.currentUser;
    
    console.log('Auth state for reply:', { token: !!token, user: !!user, uid: user?.uid });
    
    if (!user) throw new Error('User not authenticated');
    
    const requestBody = { 
      user_id: user.uid,
      content 
    };
    
    console.log('Reply request body:', requestBody);
    
    const response = await apiRequest(`/community/${postId}/reply`, {
      method: 'POST',
      body: JSON.stringify(requestBody),
    });
    
    const result = await response.json();
    console.log('Reply API response:', result);
    return result;
  },

  // RAG endpoints
  async askQuestion(question: string) {
    const response = await apiRequest('/rag/ask', {
      method: 'POST',
      body: JSON.stringify({ question }),
    });
    return response.json();
  },

  // Routine endpoints
  async getRoutine() {
    const response = await apiRequest('/routine');
    return response.json();
  },

  async generateRoutine(preferences: any) {
    const response = await apiRequest('/routine/generate', {
      method: 'POST',
      body: JSON.stringify(preferences),
    });
    return response.json();
  },
};

export default apiService;
