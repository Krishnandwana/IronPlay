/**
 * Mode Selection Home Screen
 * Inspired by stitch_live_workout_gameplay/mode_selection_home
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../styles/theme';

interface GameMode {
  id: string;
  name: string;
  description: string;
  exercises: string[];
  icon: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

const GAME_MODES: GameMode[] = [
  {
    id: 'flappy',
    name: 'Flappy Mode',
    description: 'Navigate obstacles with curls & bench press',
    exercises: ['Bicep Curls', 'Bench Press'],
    icon: '🐦',
    difficulty: 'Easy',
  },
  {
    id: 'runner',
    name: 'Runner Mode',
    description: 'Progress forward with perfect deadlifts',
    exercises: ['Deadlift'],
    icon: '🏃',
    difficulty: 'Medium',
  },
  {
    id: 'defense',
    name: 'Defense Mode',
    description: 'Shield up with tricep lockouts',
    exercises: ['Tricep Pushdowns'],
    icon: '🛡️',
    difficulty: 'Medium',
  },
  {
    id: 'endurance',
    name: 'Endurance Mode',
    description: 'AMRAP - As Many Reps As Possible',
    exercises: ['All Exercises'],
    icon: '🔥',
    difficulty: 'Hard',
  },
];

export default function ModeSelectionScreen({ navigation }: any) {
  const [selectedMode, setSelectedMode] = useState<string | null>(null);

  const handleStartWorkout = () => {
    if (selectedMode) {
      navigation.navigate('ExerciseCalibration', { 
        gameMode: selectedMode 
      });
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Background Grid Pattern */}
      <View style={styles.gridPattern} />
      
      {/* Floating Particles */}
      <View style={[styles.particle, styles.particle1]} />
      <View style={[styles.particle, styles.particle2]} />
      <View style={[styles.particle, styles.particle3]} />

      {/* Header HUD */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerLabel}>PLAYER ID</Text>
          <Text style={styles.headerTitle}>CYBER_ATHLETE_01</Text>
        </View>
        <View style={styles.headerRight}>
          <View style={styles.streakBadge}>
            <Text style={styles.streakIcon}>🔥</Text>
            <Text style={styles.streakText}>7 DAYS</Text>
          </View>
          <LinearGradient
            colors={[theme.colors.primary, theme.colors.primaryDim]}
            style={styles.levelBadge}
          >
            <Text style={styles.levelText}>LVL 12</Text>
          </LinearGradient>
        </View>
      </View>

      {/* Quick Stats Bar */}
      <View style={styles.statsBar}>
        <View style={styles.statItem}>
          <View style={styles.statusDot} />
          <Text style={styles.statText}>SYSTEM ONLINE</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statText}>💪 24 WORKOUTS</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statText}>⚡ 3,420 POINTS</Text>
        </View>
      </View>

      {/* Main Content */}
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Title Section */}
        <View style={styles.titleSection}>
          <Text style={styles.subtitle}>SELECT YOUR</Text>
          <Text style={styles.title}>GAME MODE</Text>
          <View style={styles.titleUnderline} />
        </View>

        {/* Mode Cards */}
        <View style={styles.modesGrid}>
          {GAME_MODES.map((mode) => (
            <TouchableOpacity
              key={mode.id}
              style={[
                styles.modeCard,
                selectedMode === mode.id && styles.modeCardSelected,
              ]}
              onPress={() => setSelectedMode(mode.id)}
              activeOpacity={0.8}
            >
              {/* Glow Effect on Selected */}
              {selectedMode === mode.id && (
                <LinearGradient
                  colors={[
                    'rgba(0, 230, 119, 0.3)',
                    'rgba(0, 230, 119, 0.1)',
                    'transparent',
                  ]}
                  style={styles.cardGlow}
                />
              )}

              {/* Card Content */}
              <View style={styles.cardHeader}>
                <Text style={styles.modeIcon}>{mode.icon}</Text>
                <View style={[
                  styles.difficultyBadge,
                  mode.difficulty === 'Hard' && styles.difficultyHard,
                  mode.difficulty === 'Medium' && styles.difficultyMedium,
                ]}>
                  <Text style={styles.difficultyText}>{mode.difficulty}</Text>
                </View>
              </View>

              <Text style={styles.modeName}>{mode.name}</Text>
              <Text style={styles.modeDescription}>{mode.description}</Text>

              {/* Exercise Tags */}
              <View style={styles.exerciseTags}>
                {mode.exercises.map((exercise, index) => (
                  <View key={index} style={styles.exerciseTag}>
                    <Text style={styles.exerciseTagText}>{exercise}</Text>
                  </View>
                ))}
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Bottom Action Bar */}
      {selectedMode && (
        <View style={styles.bottomBar}>
          <TouchableOpacity 
            style={styles.startButton}
            onPress={handleStartWorkout}
            activeOpacity={0.9}
          >
            <LinearGradient
              colors={[theme.colors.primary, '#00c765']}
              style={styles.startButtonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.startButtonText}>START WORKOUT</Text>
              <Text style={styles.startButtonIcon}>→</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.dark,
  },
  gridPattern: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.2,
    // Grid pattern would be implemented with SVG or Canvas
  },
  particle: {
    position: 'absolute',
    width: 4,
    height: 4,
    backgroundColor: theme.colors.primary,
    borderRadius: 2,
    opacity: 0.3,
  },
  particle1: {
    top: '10%',
    left: '20%',
  },
  particle2: {
    top: '30%',
    right: '15%',
  },
  particle3: {
    bottom: '40%',
    left: '10%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
    paddingTop: 50,
    paddingBottom: theme.spacing.md,
    backgroundColor: 'rgba(10, 24, 17, 0.9)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  headerLeft: {
    gap: 4,
  },
  headerLabel: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.primary,
    fontWeight: '700',
    letterSpacing: 2,
  },
  headerTitle: {
    fontSize: theme.fontSizes.lg,
    color: theme.colors.text.primary,
    fontWeight: '700',
    letterSpacing: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background.cardDark,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 119, 0.2)',
    gap: 4,
  },
  streakIcon: {
    fontSize: 12,
  },
  streakText: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.text.primary,
    fontWeight: '700',
  },
  levelBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  levelText: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.background.dark,
    fontWeight: '800',
  },
  statsBar: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    backgroundColor: 'rgba(10, 24, 17, 0.5)',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: theme.colors.primary,
  },
  statText: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.text.secondary,
    fontWeight: '500',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.xl,
    paddingBottom: 100,
  },
  titleSection: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  subtitle: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.primaryDim,
    fontWeight: '700',
    letterSpacing: 3,
    marginBottom: 4,
  },
  title: {
    fontSize: theme.fontSizes.xxxl,
    color: theme.colors.text.primary,
    fontWeight: '700',
    letterSpacing: 2,
  },
  titleUnderline: {
    width: 60,
    height: 3,
    backgroundColor: theme.colors.primary,
    marginTop: theme.spacing.sm,
    borderRadius: 2,
  },
  modesGrid: {
    gap: theme.spacing.md,
  },
  modeCard: {
    backgroundColor: theme.colors.background.cardDark,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    position: 'relative',
    overflow: 'hidden',
  },
  modeCardSelected: {
    borderColor: theme.colors.primary,
    ...theme.shadows.neon,
  },
  cardGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  modeIcon: {
    fontSize: 40,
  },
  difficultyBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: theme.colors.accent.success,
  },
  difficultyMedium: {
    backgroundColor: theme.colors.accent.warning,
  },
  difficultyHard: {
    backgroundColor: theme.colors.accent.error,
  },
  difficultyText: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.background.dark,
    fontWeight: '700',
  },
  modeName: {
    fontSize: theme.fontSizes.xl,
    color: theme.colors.text.primary,
    fontWeight: '700',
    marginBottom: theme.spacing.xs,
  },
  modeDescription: {
    fontSize: theme.fontSizes.md,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing.md,
    lineHeight: 20,
  },
  exerciseTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.xs,
  },
  exerciseTag: {
    backgroundColor: 'rgba(0, 230, 119, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 119, 0.3)',
  },
  exerciseTagText: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.primary,
    fontWeight: '600',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: theme.spacing.md,
    backgroundColor: 'rgba(10, 24, 17, 0.95)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 230, 119, 0.2)',
  },
  startButton: {
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    ...theme.shadows.neonIntense,
  },
  startButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  startButtonText: {
    fontSize: theme.fontSizes.lg,
    color: theme.colors.background.dark,
    fontWeight: '800',
    letterSpacing: 1,
  },
  startButtonIcon: {
    fontSize: theme.fontSizes.xl,
    color: theme.colors.background.dark,
    fontWeight: '700',
  },
});
