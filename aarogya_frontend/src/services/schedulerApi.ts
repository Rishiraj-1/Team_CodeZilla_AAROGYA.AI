const API_BASE_URL = 'http://localhost:8000';

export interface RoutineRequest {
  user_id: string;
  goal: string;
  preferences: string;
}

export interface RoutineResponse {
  user_id: string;
  routine: any;
  error?: string;
}

export interface ChatRequest {
  message: string;
}

export interface ChatResponse {
  response: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  type: 'exercise' | 'diet' | 'wellness' | 'medical' | 'other';
  scheduledTime: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  category: string;
}

export interface DietPlan {
  id: string;
  name: string;
  description: string;
  meals: {
    breakfast: string[];
    lunch: string[];
    dinner: string[];
    snacks: string[];
  };
  calories: number;
  duration: number; // days
  created_at: string;
}

class SchedulerApiService {
  /**
   * Test backend connection
   */
  async testConnection(): Promise<boolean> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await fetch(`${API_BASE_URL}/`, {
        method: 'GET',
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      return response.ok;
    } catch (error) {
      console.error('Backend connection test failed:', error);
      return false;
    }
  }

  /**
   * Generate personalized routine
   */
  async generateRoutine(request: RoutineRequest): Promise<RoutineResponse> {
    const response = await fetch(`${API_BASE_URL}/routine/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error(`Routine generation failed: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Chat with AI assistant
   */
  async chatWithAI(request: ChatRequest): Promise<ChatResponse> {
    const response = await fetch(`${API_BASE_URL}/chat/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error(`Chat failed: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Generate diet plan using AI
   */
  async generateDietPlan(userId: string, preferences: string, goal: string): Promise<DietPlan> {
    const chatRequest: ChatRequest = {
      message: `Create a personalized diet plan for me. My goal is: ${goal}. My preferences are: ${preferences}. Please provide a detailed meal plan with breakfast, lunch, dinner, and snacks. Include calorie count and duration.`
    };

    const response = await this.chatWithAI(chatRequest);
    
    // Parse the AI response and create a structured diet plan
    const dietPlan: DietPlan = {
      id: `diet-${Date.now()}`,
      name: `Diet Plan for ${goal}`,
      description: response.response,
      meals: {
        breakfast: [],
        lunch: [],
        dinner: [],
        snacks: []
      },
      calories: 2000, // Default, could be parsed from AI response
      duration: 7, // Default 7 days
      created_at: new Date().toISOString()
    };

    return dietPlan;
  }

  /**
   * Generate exercise plan using AI
   */
  async generateExercisePlan(userId: string, preferences: string, goal: string): Promise<any> {
    const chatRequest: ChatRequest = {
      message: `Create a personalized exercise plan for me. My goal is: ${goal}. My preferences are: ${preferences}. Please provide a detailed workout schedule with exercises, sets, reps, and rest days.`
    };

    const response = await this.chatWithAI(chatRequest);
    return {
      id: `exercise-${Date.now()}`,
      name: `Exercise Plan for ${goal}`,
      description: response.response,
      created_at: new Date().toISOString()
    };
  }

  /**
   * Generate wellness tips using AI
   */
  async generateWellnessTips(userId: string, context: string): Promise<any> {
    const chatRequest: ChatRequest = {
      message: `Provide personalized wellness tips and advice for: ${context}. Include mental health, sleep, stress management, and general wellness recommendations.`
    };

    const response = await this.chatWithAI(chatRequest);
    return {
      id: `wellness-${Date.now()}`,
      name: `Wellness Tips`,
      description: response.response,
      created_at: new Date().toISOString()
    };
  }
}

export const schedulerApiService = new SchedulerApiService();
