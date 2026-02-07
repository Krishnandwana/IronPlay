/**
 * WebSocket Service - Real-time communication for pose streaming
 */

import { io, Socket } from 'socket.io-client';
import { PoseFrame, GameSignal } from './api';

const isDev = process.env.NODE_ENV === 'development';
const WS_BASE_URL = isDev
  ? 'ws://localhost:8000'
  : 'wss://api.ironplay.app';

class WebSocketService {
  private socket: Socket | null = null;
  private listeners: Map<string, ((data: any) => void)[]> = new Map();

  connect(sessionId: string) {
    if (this.socket?.connected) {
      console.log('Already connected');
      return;
    }

    this.socket = io(WS_BASE_URL, {
      query: { sessionId },
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    this.socket.on('connect', () => {
      console.log('WebSocket connected');
      this.emit('connected', true);
    });

    this.socket.on('disconnect', () => {
      console.log('WebSocket disconnected');
      this.emit('disconnected', true);
    });

    this.socket.on('game-signal', (data: GameSignal) => {
      this.emit('game-signal', data);
    });

    this.socket.on('rep-counted', (data: { repCount: number; quality: number }) => {
      this.emit('rep-counted', data);
    });

    this.socket.on('exercise-detected', (data: { exercise: string }) => {
      this.emit('exercise-detected', data);
    });

    this.socket.on('feedback', (data: { message: string; type: 'warning' | 'error' | 'success' }) => {
      this.emit('feedback', data);
    });

    this.socket.on('error', (error: any) => {
      console.error('WebSocket error:', error);
      this.emit('error', error);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.listeners.clear();
  }

  /**
   * Send pose frame to backend
   */
  sendPoseFrame(poseFrame: PoseFrame) {
    if (!this.socket?.connected) {
      console.warn('WebSocket not connected');
      return;
    }
    this.socket.emit('pose-frame', poseFrame);
  }

  /**
   * Register event listener
   */
  on(event: string, callback: (data: any) => void) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)?.push(callback);
  }

  /**
   * Unregister event listener
   */
  off(event: string, callback: (data: any) => void) {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      const index = eventListeners.indexOf(callback);
      if (index > -1) {
        eventListeners.splice(index, 1);
      }
    }
  }

  /**
   * Emit event to listeners
   */
  private emit(event: string, data: any) {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      eventListeners.forEach((callback: (data: any) => void) => callback(data));
    }
  }

  /**
   * Check if connected
   */
  isConnected(): boolean {
    return this.socket?.connected ?? false;
  }

  /**
   * Send exercise calibration data
   */
  sendCalibration(exerciseType: string, calibrationData: any) {
    if (!this.socket?.connected) {
      console.warn('WebSocket not connected');
      return;
    }
    this.socket.emit('calibration', { exerciseType, calibrationData });
  }

  /**
   * Request exercise change
   */
  changeExercise(exerciseType: string) {
    if (!this.socket?.connected) {
      console.warn('WebSocket not connected');
      return;
    }
    this.socket.emit('change-exercise', { exerciseType });
  }
}

export const wsService = new WebSocketService();
export default wsService;
