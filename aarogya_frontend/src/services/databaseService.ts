import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../lib/firebase';

// Types for our application data
export interface FitnessReport {
  id?: string;
  userId: string;
  date: Date;
  exerciseType: string;
  duration: number; // in minutes
  caloriesBurned: number;
  heartRate?: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface YogaSession {
  id?: string;
  userId: string;
  poseName: string;
  duration: number; // in seconds
  accuracy: number; // percentage
  date: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface HealthAlert {
  id?: string;
  userId: string;
  type: 'fall' | 'emergency' | 'health_warning';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  location?: string;
  timestamp: Date;
  resolved: boolean;
  createdAt: Date;
}

export interface CommunityPost {
  id?: string;
  userId: string;
  userName: string;
  userPhoto?: string;
  title: string;
  content: string;
  category: 'fitness' | 'yoga' | 'health' | 'general';
  likes: number;
  comments: number;
  createdAt: Date;
  updatedAt: Date;
}

// Fitness Reports
export const createFitnessReport = async (report: Omit<FitnessReport, 'id' | 'createdAt' | 'updatedAt'>) => {
  try {
    const docRef = await addDoc(collection(db, 'fitness_reports'), {
      ...report,
      date: Timestamp.fromDate(report.date),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return { id: docRef.id, error: null };
  } catch (error: any) {
    return { id: null, error: error.message };
  }
};

export const getFitnessReports = async (userId: string, limitCount: number = 10) => {
  try {
    const q = query(
      collection(db, 'fitness_reports'),
      where('userId', '==', userId),
      orderBy('date', 'desc'),
      limit(limitCount)
    );
    const querySnapshot = await getDocs(q);
    const reports: FitnessReport[] = [];
    
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      reports.push({
        id: doc.id,
        ...data,
        date: data.date.toDate(),
        createdAt: data.createdAt.toDate(),
        updatedAt: data.updatedAt.toDate()
      } as FitnessReport);
    });
    
    return { reports, error: null };
  } catch (error: any) {
    return { reports: [], error: error.message };
  }
};

// Yoga Sessions
export const createYogaSession = async (session: Omit<YogaSession, 'id' | 'createdAt' | 'updatedAt'>) => {
  try {
    const docRef = await addDoc(collection(db, 'yoga_sessions'), {
      ...session,
      date: Timestamp.fromDate(session.date),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return { id: docRef.id, error: null };
  } catch (error: any) {
    return { id: null, error: error.message };
  }
};

export const getYogaSessions = async (userId: string, limitCount: number = 10) => {
  try {
    const q = query(
      collection(db, 'yoga_sessions'),
      where('userId', '==', userId),
      orderBy('date', 'desc'),
      limit(limitCount)
    );
    const querySnapshot = await getDocs(q);
    const sessions: YogaSession[] = [];
    
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      sessions.push({
        id: doc.id,
        ...data,
        date: data.date.toDate(),
        createdAt: data.createdAt.toDate(),
        updatedAt: data.updatedAt.toDate()
      } as YogaSession);
    });
    
    return { sessions, error: null };
  } catch (error: any) {
    return { sessions: [], error: error.message };
  }
};

// Health Alerts
export const createHealthAlert = async (alert: Omit<HealthAlert, 'id' | 'createdAt'>) => {
  try {
    const docRef = await addDoc(collection(db, 'health_alerts'), {
      ...alert,
      timestamp: Timestamp.fromDate(alert.timestamp),
      createdAt: serverTimestamp()
    });
    return { id: docRef.id, error: null };
  } catch (error: any) {
    return { id: null, error: error.message };
  }
};

export const getHealthAlerts = async (userId: string, limitCount: number = 20) => {
  try {
    const q = query(
      collection(db, 'health_alerts'),
      where('userId', '==', userId),
      orderBy('timestamp', 'desc'),
      limit(limitCount)
    );
    const querySnapshot = await getDocs(q);
    const alerts: HealthAlert[] = [];
    
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      alerts.push({
        id: doc.id,
        ...data,
        timestamp: data.timestamp.toDate(),
        createdAt: data.createdAt.toDate()
      } as HealthAlert);
    });
    
    return { alerts, error: null };
  } catch (error: any) {
    return { alerts: [], error: error.message };
  }
};

export const updateHealthAlert = async (alertId: string, updates: Partial<HealthAlert>) => {
  try {
    const alertRef = doc(db, 'health_alerts', alertId);
    await updateDoc(alertRef, {
      ...updates,
      updatedAt: serverTimestamp()
    });
    return { error: null };
  } catch (error: any) {
    return { error: error.message };
  }
};

// Community Posts
export const createCommunityPost = async (post: Omit<CommunityPost, 'id' | 'createdAt' | 'updatedAt' | 'likes' | 'comments'>) => {
  try {
    const docRef = await addDoc(collection(db, 'community_posts'), {
      ...post,
      likes: 0,
      comments: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return { id: docRef.id, error: null };
  } catch (error: any) {
    return { id: null, error: error.message };
  }
};

export const getCommunityPosts = async (category?: string, limitCount: number = 20) => {
  try {
    let q;
    if (category) {
      q = query(
        collection(db, 'community_posts'),
        where('category', '==', category),
        orderBy('createdAt', 'desc'),
        limit(limitCount)
      );
    } else {
      q = query(
        collection(db, 'community_posts'),
        orderBy('createdAt', 'desc'),
        limit(limitCount)
      );
    }
    
    const querySnapshot = await getDocs(q);
    const posts: CommunityPost[] = [];
    
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      posts.push({
        id: doc.id,
        ...data,
        createdAt: data.createdAt.toDate(),
        updatedAt: data.updatedAt.toDate()
      } as CommunityPost);
    });
    
    return { posts, error: null };
  } catch (error: any) {
    return { posts: [], error: error.message };
  }
};

export const likeCommunityPost = async (postId: string) => {
  try {
    const postRef = doc(db, 'community_posts', postId);
    const postDoc = await getDoc(postRef);
    
    if (postDoc.exists()) {
      const currentLikes = postDoc.data().likes || 0;
      await updateDoc(postRef, {
        likes: currentLikes + 1,
        updatedAt: serverTimestamp()
      });
      return { error: null };
    } else {
      return { error: 'Post not found' };
    }
  } catch (error: any) {
    return { error: error.message };
  }
};

// User Statistics
export const getUserStats = async (userId: string) => {
  try {
    // Get fitness reports count
    const fitnessQuery = query(
      collection(db, 'fitness_reports'),
      where('userId', '==', userId)
    );
    const fitnessSnapshot = await getDocs(fitnessQuery);
    
    // Get yoga sessions count
    const yogaQuery = query(
      collection(db, 'yoga_sessions'),
      where('userId', '==', userId)
    );
    const yogaSnapshot = await getDocs(yogaQuery);
    
    // Get health alerts count
    const alertsQuery = query(
      collection(db, 'health_alerts'),
      where('userId', '==', userId)
    );
    const alertsSnapshot = await getDocs(alertsQuery);
    
    // Calculate total calories and duration
    let totalCalories = 0;
    let totalDuration = 0;
    
    fitnessSnapshot.forEach((doc) => {
      const data = doc.data();
      totalCalories += data.caloriesBurned || 0;
      totalDuration += data.duration || 0;
    });
    
    return {
      stats: {
        totalFitnessReports: fitnessSnapshot.size,
        totalYogaSessions: yogaSnapshot.size,
        totalHealthAlerts: alertsSnapshot.size,
        totalCaloriesBurned: totalCalories,
        totalExerciseMinutes: totalDuration
      },
      error: null
    };
  } catch (error: any) {
    return { stats: null, error: error.message };
  }
};
