/**
 * Live Workout Gameplay Screen
 * Main screen with camera, pose tracking, and game rendering
 * Inspired by stitch_live_workout_gameplay/live_workout_gameplay
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { Camera, CameraType } from 'expo-camera';
import { theme } from '../styles/theme';
import { wsService } from '../services/websocket';
import { GameSignal } from '../services/api';
import PoseOverlay from '../components/PoseOverlay';
import GameCanvas from '../game/GameCanvas';
import HUDDisplay from '../components/HUDDisplay';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface LiveWorkoutGameplayProps {
  route: {
    params: {
      gameMode: string;
      exerciseType: string;
      sessionId: string;
    };
  };
  navigation: any;
}

export default function LiveWorkoutGameplayScreen({ 
  route, 
  navigation 
}: LiveWorkoutGameplayProps) {
  const { gameMode, exerciseType, sessionId } = route.params;

  // State
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [gameSignal, setGameSignal] = useState<GameSignal | null>(null);
  const [repCount, setRepCount] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<string[]>([]);
  const [isPaused, setIsPaused] = useState(false);

  // Refs
  const cameraRef = useRef<Camera>(null);
  const frameCount = useRef(0);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Request camera permission
  useEffect(() => {
    (async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');
    })();
  }, []);

  // Connect WebSocket
  useEffect(() => {
    wsService.connect(sessionId);

    // Listen for game signals
    wsService.on('game-signal', (signal: GameSignal) => {
      setGameSignal(signal);
      setRepCount(signal.repCount);
      setScore(signal.score);
      setFeedback(signal.feedback);
    });

    // Listen for rep counted events
    wsService.on('rep-counted', (data: { repCount: number; quality: number }) => {
      setRepCount(data.repCount);
      triggerRepAnimation();
    });

    // Listen for feedback
    wsService.on('feedback', (data: { message: string; type: string }) => {
      setFeedback((prev: string[]) => [...prev.slice(-2), data.message]);
    });

    return () => {
      wsService.disconnect();
    };
  }, [sessionId]);

  // Pulse animation for rep counted
  const triggerRepAnimation = () => {
    Animated.sequence([
      Animated.timing(pulseAnim, {
        toValue: 1.3,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(pulseAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();
  };

  // Process camera frames
  const handleCameraFrame = async () => {
    if (isProcessing || isPaused || !cameraRef.current) return;

    frameCount.current += 1;

    // Process every 3rd frame (approx 10 FPS)
    if (frameCount.current % 3 !== 0) return;

    try {
      setIsProcessing(true);

      // Capture frame (simplified - in production, use actual pose estimation)
      // const photo = await cameraRef.current.takePictureAsync({
      //   quality: 0.5,
      //   base64: true,
      //   skipProcessing: true,
      // });

      // For now, send mock pose data
      const mockPoseFrame = {
        keypoints: generateMockKeypoints(),
        timestamp: Date.now(),
        exercise: exerciseType,
      };

      wsService.sendPoseFrame(mockPoseFrame);
    } catch (error) {
      console.error('Error processing frame:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  // Generate mock keypoints (replace with actual MediaPipe/TensorFlow Lite)
  const generateMockKeypoints = () => {
    const keypointNames = [
      'leftShoulder', 'rightShoulder',
      'leftElbow', 'rightElbow',
      'leftWrist', 'rightWrist',
      'leftHip', 'rightHip',
      'leftKnee', 'rightKnee',
      'leftAnkle', 'rightAnkle',
    ];

    return keypointNames.map(name => ({
      name,
      x: Math.random(),
      y: Math.random(),
      z: Math.random(),
      confidence: Math.random() * 0.3 + 0.7, // 0.7 - 1.0
    }));
  };

  // Handle pause/resume
  const togglePause = () => {
    setIsPaused(!isPaused);
  };

  // Handle end workout
  const handleEndWorkout = () => {
    wsService.disconnect();
    navigation.navigate('WorkoutSummary', { sessionId });
  };

  if (hasPermission === null) {
    return <View style={styles.container}><Text>Requesting camera permission...</Text></View>;
  }

  if (hasPermission === false) {
    return <View style={styles.container}><Text>No access to camera</Text></View>;
  }

  return (
    <View style={styles.container}>
      {/* Camera Feed */}
      <Camera
        ref={cameraRef}
        style={styles.camera}
        type={CameraType.front}
        onCameraReady={() => {
          // Start processing frames
          const interval = setInterval(handleCameraFrame, 100); // 10 FPS
          return () => clearInterval(interval);
        }}
      >
        {/* Dark Overlay */}
        <View style={styles.overlay} />

        {/* Pose Overlay */}
        {gameSignal && gameSignal.exercise && (
          <PoseOverlay 
            keypoints={gameSignal.exercise ? [] : []} 
            exerciseType={exerciseType}
          />
        )}

        {/* Game Canvas Overlay */}
        <GameCanvas 
          gameMode={gameMode}
          gameSignal={gameSignal}
          isPaused={isPaused}
        />

        {/* HUD Display */}
        <HUDDisplay
          repCount={repCount}
          score={score}
          feedback={feedback}
          exerciseType={exerciseType}
          gameMode={gameMode}
          isPaused={isPaused}
          onPause={togglePause}
          onEndWorkout={handleEndWorkout}
          pulseAnim={pulseAnim}
        />

        {/* Processing Indicator */}
        {isProcessing && (
          <View style={styles.processingIndicator}>
            <View style={styles.processingDot} />
            <Text style={styles.processingText}>ANALYZING</Text>
          </View>
        )}
      </Camera>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.dark,
  },
  camera: {
    flex: 1,
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 35, 25, 0.3)',
  },
  processingIndicator: {
    position: 'absolute',
    top: 60,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(10, 24, 17, 0.8)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
  processingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.primary,
  },
  processingText: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.primary,
    fontWeight: '700',
    letterSpacing: 1,
  },
});
