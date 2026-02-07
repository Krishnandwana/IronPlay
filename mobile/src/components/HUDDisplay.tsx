/**
 * HUD Display Component
 * Shows rep count, score, feedback, and controls
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../styles/theme';

interface HUDDisplayProps {
  repCount: number;
  score: number;
  feedback: string[];
  exerciseType: string;
  gameMode: string;
  isPaused: boolean;
  onPause: () => void;
  onEndWorkout: () => void;
  pulseAnim: Animated.Value;
}

export default function HUDDisplay({
  repCount,
  score,
  feedback,
  exerciseType,
  gameMode,
  isPaused,
  onPause,
  onEndWorkout,
  pulseAnim,
}: HUDDisplayProps) {
  return (
    <>
      {/* Top HUD */}
      <View style={styles.topHUD}>
        {/* Rep Counter */}
        <Animated.View 
          style={[
            styles.repCounter,
            { transform: [{ scale: pulseAnim }] }
          ]}
        >
          <Text style={styles.repLabel}>REPS</Text>
          <Text style={styles.repCount}>{repCount}</Text>
        </Animated.View>

        {/* Score */}
        <View style={styles.scoreContainer}>
          <Text style={styles.scoreLabel}>SCORE</Text>
          <Text style={styles.scoreValue}>{score}</Text>
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          <TouchableOpacity 
            style={styles.controlButton}
            onPress={onPause}
            activeOpacity={0.8}
          >
            <Text style={styles.controlIcon}>{isPaused ? '▶' : '❚❚'}</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.controlButton}
            onPress={onEndWorkout}
            activeOpacity={0.8}
          >
            <Text style={styles.controlIcon}>✕</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Exercise Info */}
      <View style={styles.exerciseInfo}>
        <View style={styles.exerciseIconContainer}>
          <Text style={styles.exerciseIcon}>
            {getExerciseIcon(exerciseType)}
          </Text>
        </View>
        <View>
          <Text style={styles.exerciseName}>{exerciseType}</Text>
          <Text style={styles.gameModeName}>{gameMode} Mode</Text>
        </View>
      </View>

      {/* Feedback Messages */}
      {feedback.length > 0 && (
        <View style={styles.feedbackContainer}>
          {feedback.map((msg, index) => (
            <View 
              key={index} 
              style={[
                styles.feedbackMessage,
                getFeedbackStyle(msg)
              ]}
            >
              <Text style={styles.feedbackText}>{msg}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Pause Overlay */}
      {isPaused && (
        <View style={styles.pauseOverlay}>
          <LinearGradient
            colors={['rgba(15, 35, 25, 0.95)', 'rgba(15, 35, 25, 0.98)']}
            style={styles.pauseGradient}
          >
            <Text style={styles.pauseTitle}>PAUSED</Text>
            <Text style={styles.pauseSubtitle}>Tap play to resume</Text>
            
            <View style={styles.pauseStats}>
              <View style={styles.pauseStat}>
                <Text style={styles.pauseStatValue}>{repCount}</Text>
                <Text style={styles.pauseStatLabel}>Reps</Text>
              </View>
              <View style={styles.pauseStatDivider} />
              <View style={styles.pauseStat}>
                <Text style={styles.pauseStatValue}>{score}</Text>
                <Text style={styles.pauseStatLabel}>Score</Text>
              </View>
            </View>
          </LinearGradient>
        </View>
      )}
    </>
  );
}

function getExerciseIcon(exerciseType: string): string {
  const icons: { [key: string]: string } = {
    'Bicep Curls': '💪',
    'Tricep Pushdowns': '🔽',
    'Deadlift': '🏋️',
    'Bench Press': '🛏️',
  };
  return icons[exerciseType] || '🏋️';
}

function getFeedbackStyle(message: string) {
  if (message.toLowerCase().includes('good') || message.toLowerCase().includes('perfect')) {
    return { backgroundColor: 'rgba(0, 230, 119, 0.2)', borderColor: theme.colors.primary };
  }
  if (message.toLowerCase().includes('warning') || message.toLowerCase().includes('careful')) {
    return { backgroundColor: 'rgba(255, 170, 0, 0.2)', borderColor: theme.colors.accent.warning };
  }
  if (message.toLowerCase().includes('error') || message.toLowerCase().includes('stop')) {
    return { backgroundColor: 'rgba(255, 68, 68, 0.2)', borderColor: theme.colors.accent.error };
  }
  return { backgroundColor: 'rgba(0, 230, 119, 0.1)', borderColor: theme.colors.primaryDim };
}

const styles = StyleSheet.create({
  topHUD: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: theme.spacing.md,
    zIndex: 100,
  },
  repCounter: {
    backgroundColor: 'rgba(10, 24, 17, 0.85)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: theme.borderRadius.md,
    borderWidth: 2,
    borderColor: theme.colors.primary,
    alignItems: 'center',
    minWidth: 80,
  },
  repLabel: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.primary,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 4,
  },
  repCount: {
    fontSize: theme.fontSizes.xxxl,
    color: theme.colors.text.primary,
    fontWeight: '700',
    textShadowColor: theme.colors.primary,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  scoreContainer: {
    backgroundColor: 'rgba(10, 24, 17, 0.85)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 119, 0.3)',
    alignItems: 'center',
  },
  scoreLabel: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.primaryDim,
    fontWeight: '600',
    letterSpacing: 1,
  },
  scoreValue: {
    fontSize: theme.fontSizes.xl,
    color: theme.colors.primary,
    fontWeight: '700',
    marginTop: 2,
  },
  controls: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  controlButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(10, 24, 17, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 119, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlIcon: {
    fontSize: 18,
    color: theme.colors.primary,
  },
  exerciseInfo: {
    position: 'absolute',
    top: 130,
    left: theme.spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    backgroundColor: 'rgba(10, 24, 17, 0.7)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 119, 0.2)',
  },
  exerciseIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exerciseIcon: {
    fontSize: 20,
  },
  exerciseName: {
    fontSize: theme.fontSizes.md,
    color: theme.colors.text.primary,
    fontWeight: '700',
  },
  gameModeName: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.text.secondary,
    fontWeight: '500',
  },
  feedbackContainer: {
    position: 'absolute',
    left: theme.spacing.md,
    right: theme.spacing.md,
    top: 200,
    gap: theme.spacing.xs,
    zIndex: 50,
  },
  feedbackMessage: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.sm,
    borderWidth: 1,
  },
  feedbackText: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.text.primary,
    fontWeight: '600',
    textAlign: 'center',
  },
  pauseOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 200,
  },
  pauseGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.md,
  },
  pauseTitle: {
    fontSize: theme.fontSizes.display,
    color: theme.colors.primary,
    fontWeight: '700',
    letterSpacing: 4,
    textShadowColor: theme.colors.primary,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  pauseSubtitle: {
    fontSize: theme.fontSizes.lg,
    color: theme.colors.text.secondary,
    fontWeight: '500',
  },
  pauseStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xl,
    marginTop: theme.spacing.xl,
  },
  pauseStat: {
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  pauseStatValue: {
    fontSize: theme.fontSizes.xxxl,
    color: theme.colors.text.primary,
    fontWeight: '700',
  },
  pauseStatLabel: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.text.secondary,
    fontWeight: '600',
    letterSpacing: 1,
  },
  pauseStatDivider: {
    width: 2,
    height: 50,
    backgroundColor: 'rgba(0, 230, 119, 0.3)',
  },
});
