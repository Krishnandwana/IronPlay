/**
 * Game Canvas Component
 * Renders the actual game based on game mode
 */

import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Dimensions, Animated } from 'react-native';
import { GameSignal } from '../services/api';
import { theme } from '../styles/theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface GameCanvasProps {
  gameMode: string;
  gameSignal: GameSignal | null;
  isPaused: boolean;
}

export default function GameCanvas({ gameMode, gameSignal, isPaused }: GameCanvasProps) {
  // Animation values
  const birdY = useRef(new Animated.Value(SCREEN_HEIGHT / 2)).current;
  const runnerX = useRef(new Animated.Value(50)).current;
  const shieldScale = useRef(new Animated.Value(0)).current;

  // Update game state based on signals
  useEffect(() => {
    if (isPaused || !gameSignal) return;

    switch (gameMode) {
      case 'flappy':
        handleFlappyMode(gameSignal);
        break;
      case 'runner':
        handleRunnerMode(gameSignal);
        break;
      case 'defense':
        handleDefenseMode(gameSignal);
        break;
      case 'endurance':
        // Endurance mode doesn't have specific game mechanics
        break;
    }
  }, [gameSignal, isPaused]);

  // Flappy Mode: Bird moves up/down with curls
  const handleFlappyMode = (signal: GameSignal) => {
    if (signal.state === 'up') {
      // Curl up -> bird goes up
      Animated.timing(birdY, {
        toValue: Math.max(50, birdY._value - 30),
        duration: 200,
        useNativeDriver: true,
      }).start();
    } else if (signal.state === 'down') {
      // Curl down -> bird goes down
      Animated.timing(birdY, {
        toValue: Math.min(SCREEN_HEIGHT - 100, birdY._value + 30),
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  };

  // Runner Mode: Character moves forward with deadlifts
  const handleRunnerMode = (signal: GameSignal) => {
    if (signal.state === 'lockout') {
      // Successful lockout -> move forward
      Animated.timing(runnerX, {
        toValue: Math.min(SCREEN_WIDTH - 100, runnerX._value + 50),
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  };

  // Defense Mode: Shield activates on lockout
  const handleDefenseMode = (signal: GameSignal) => {
    if (signal.state === 'lockout') {
      // Full lockout -> activate shield
      Animated.sequence([
        Animated.timing(shieldScale, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.delay(500),
        Animated.timing(shieldScale, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  };

  // Render game based on mode
  const renderGame = () => {
    switch (gameMode) {
      case 'flappy':
        return (
          <Animated.View
            style={[
              styles.bird,
              { transform: [{ translateY: birdY }] },
            ]}
          >
            <View style={styles.birdBody}>
              <View style={styles.birdEye} />
            </View>
          </Animated.View>
        );

      case 'runner':
        return (
          <>
            {/* Ground */}
            <View style={styles.ground} />
            {/* Runner Character */}
            <Animated.View
              style={[
                styles.runner,
                { transform: [{ translateX: runnerX }] },
              ]}
            >
              <View style={styles.runnerBody} />
            </Animated.View>
          </>
        );

      case 'defense':
        return (
          <View style={styles.defenseCenterstage}>
            {/* Character */}
            <View style={styles.defenseCharacter} />
            {/* Shield */}
            <Animated.View
              style={[
                styles.shield,
                { transform: [{ scale: shieldScale }] },
              ]}
            />
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <View style={styles.container} pointerEvents="none">
      {renderGame()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 20,
  },
  // Flappy Mode Styles
  bird: {
    position: 'absolute',
    right: 60,
    width: 50,
    height: 50,
  },
  birdBody: {
    width: 50,
    height: 50,
    backgroundColor: theme.colors.primary,
    borderRadius: 25,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 15,
    elevation: 10,
  },
  birdEye: {
    position: 'absolute',
    top: 12,
    left: 30,
    width: 8,
    height: 8,
    backgroundColor: '#000',
    borderRadius: 4,
  },
  // Runner Mode Styles
  ground: {
    position: 'absolute',
    bottom: 100,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: theme.colors.primary,
    opacity: 0.5,
  },
  runner: {
    position: 'absolute',
    bottom: 103,
    width: 40,
    height: 60,
  },
  runnerBody: {
    width: 40,
    height: 60,
    backgroundColor: theme.colors.primary,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  // Defense Mode Styles
  defenseCenterstage: {
    position: 'absolute',
    bottom: SCREEN_HEIGHT / 3,
    left: SCREEN_WIDTH / 2 - 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  defenseCharacter: {
    width: 60,
    height: 80,
    backgroundColor: theme.colors.primary,
    borderRadius: 30,
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  shield: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: theme.colors.primary,
    backgroundColor: 'rgba(0, 230, 119, 0.2)',
  },
});
