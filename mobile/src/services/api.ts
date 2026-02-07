/**
 * API Service - Handles all communication with FastAPI backend
 */

import axios from 'axios';

// Configure based on environment
const isDev = process.env.NODE_ENV === 'development';
const API_BASE_URL = isDev
  ? 'http://localhost:8000/api'
  : 'https://api.ironplay.app/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Types
export interface PoseFrame {
  keypoints: Keypoint[];
  timestamp: number;
  exercise?: string;
}

export interface Keypoint {
  name: string;
  x: number;
  y: number;
  z?: number;
  confidence: number;
}

export interface GameSignal {
  exercise: string;
  state: 'up' | 'down' | 'lockout' | 'hinge' | 'neutral';
  angle?: number;
  quality: number;
  feedback: string[];
  repCount: number;
  score: number;
}

export interface SessionData {
  userId: string;
  exerciseType: string;
  gameMode: string;
  startTime: number;
}

export interface SessionResult {
  sessionId: string;
  totalReps: number;
  perfectReps: number;
  score: number;
  duration: number;
  achievements: string[];
}

// API Methods
export const apiService = {
  /**
   * Stream pose data to backend
   */
  async streamPose(poseFrame: PoseFrame): Promise<GameSignal> {
    try {
      const response = await api.post<GameSignal>('/pose-stream', poseFrame);
      return response.data;
    } catch (error) {
      console.error('Error streaming pose:', error);
      throw error;
    }
  },

  /**
   * Detect exercise type from pose sequence
   */
  async detectExercise(keypointSequence: Keypoint[][]): Promise<string> {
    try {
      const response = await api.post<{ exercise: string }>('/exercise-detect', {
        sequence: keypointSequence,
      });
      return response.data.exercise;
    } catch (error) {
      console.error('Error detecting exercise:', error);
      throw error;
    }
  },

  /**
   * Get current rep count
   */
  async getRepCount(sessionId: string): Promise<number> {
    try {
      const response = await api.get<{ repCount: number }>(`/rep-count/${sessionId}`);
      return response.data.repCount;
    } catch (error) {
      console.error('Error getting rep count:', error);
      throw error;
    }
  },

  /**
   * Submit score and get session result
   */
  async submitScore(sessionId: string, finalScore: number): Promise<SessionResult> {
    try {
      const response = await api.post<SessionResult>('/score', {
        sessionId,
        score: finalScore,
      });
      return response.data;
    } catch (error) {
      console.error('Error submitting score:', error);
      throw error;
    }
  },

  /**
   * Start new session
   */
  async startSession(sessionData: SessionData): Promise<{ sessionId: string }> {
    try {
      const response = await api.post<{ sessionId: string }>('/session/start', sessionData);
      return response.data;
    } catch (error) {
      console.error('Error starting session:', error);
      throw error;
    }
  },

  /**
   * End session
   */
  async endSession(sessionId: string): Promise<SessionResult> {
    try {
      const response = await api.post<SessionResult>(`/session/end/${sessionId}`);
      return response.data;
    } catch (error) {
      console.error('Error ending session:', error);
      throw error;
    }
  },

  /**
   * Get user stats
   */
  async getUserStats(userId: string) {
    try {
      const response = await api.get(`/user/${userId}/stats`);
      return response.data;
    } catch (error) {
      console.error('Error fetching user stats:', error);
      throw error;
    }
  },

  /**
   * Get leaderboard
   */
  async getLeaderboard(exerciseType?: string) {
    try {
      const params = exerciseType ? { exercise: exerciseType } : {};
      const response = await api.get('/leaderboard', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
      throw error;
    }
  },
};

export default apiService;
