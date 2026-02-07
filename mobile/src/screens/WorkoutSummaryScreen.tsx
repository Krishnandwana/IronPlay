/**
 * Workout Summary Screen
 * Displays session results and achievements
 * Inspired by stitch_live_workout_gameplay/workout_summary_score
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../styles/theme';
import { apiService } from '../services/api';

interface WorkoutSummaryProps {
  route: {
    params: {
      sessionId: string;
    };
  };
  navigation: any;
}

export default function WorkoutSummaryScreen({ route, navigation }: WorkoutSummaryProps) {
  const { sessionId } = route.params;
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  const fadeAnim = new Animated.Value(0);
  const scaleAnim = new Animated.Value(0.8);

  useEffect(() => {
    loadSummary();
  }, []);

  const loadSummary = async () => {
    try {
      const result = await apiService.endSession(sessionId);
      setSummary(result);
      
      // Animate entrance
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 8,
          tension: 40,
          useNativeDriver: true,
        }),
      ]).start();
      
      setLoading(false);
    } catch (error) {
      console.error('Error loading summary:', error);
      setLoading(false);
    }
  };

  const getScoreRating = (score: number) => {
    if (score >= 2000) return { label: 'LEGENDARY', color: '#FFD700' };
    if (score >= 1500) return { label: 'EXCELLENT', color: theme.colors.primary };
    if (score >= 1000) return { label: 'GREAT', color: '#00B4D8' };
    if (score >= 500) return { label: 'GOOD', color: '#00B4D8' };
    return { label: 'KEEP GOING', color: theme.colors.accent.warning };
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading results...</Text>
      </View>
    );
  }

  const rating = getScoreRating(summary?.score || 0);
  const scorePercentage = Math.min((summary?.score || 0) / 2000, 1);

  return (
    <View style={styles.container}>
      {/* Background Effects */}
      <View style={styles.backgroundGradient}>
        <LinearGradient
          colors={['rgba(0, 230, 119, 0.1)', 'transparent']}
          style={StyleSheet.absoluteFill}
        />
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.navigate('Home')}
          >
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerLabel}>SESSION COMPLETE</Text>
            <View style={styles.headerUnderline} />
          </View>
          <TouchableOpacity style={styles.shareButton}>
            <Text style={styles.shareIcon}>↗</Text>
          </TouchableOpacity>
        </View>

        {/* Hero Score Circle */}
        <Animated.View 
          style={[
            styles.heroSection,
            { 
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }]
            }
          ]}
        >
          <View style={styles.scoreCircle}>
            {/* Outer decorative ring */}
            <View style={styles.outerRing} />
            
            {/* Progress circle */}
            <View style={styles.progressRing}>
              <View 
                style={[
                  styles.progressFill,
                  { 
                    transform: [
                      { rotate: `${scorePercentage * 360}deg` }
                    ]
                  }
                ]}
              />
            </View>

            {/* Center content */}
            <View style={styles.scoreCenter}>
              <Text style={styles.scoreLabel}>SCORE</Text>
              <Text style={styles.scoreValue}>{summary?.score || 0}</Text>
              <View style={[styles.ratingBadge, { backgroundColor: `${rating.color}33`, borderColor: rating.color }]}>
                <Text style={[styles.ratingText, { color: rating.color }]}>{rating.label}</Text>
              </View>
            </View>
          </View>
        </Animated.View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{summary?.totalReps || 0}</Text>
            <Text style={styles.statLabel}>Total Reps</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{summary?.perfectReps || 0}</Text>
            <Text style={styles.statLabel}>Perfect Form</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{Math.floor((summary?.duration || 0) / 60)}</Text>
            <Text style={styles.statLabel}>Minutes</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {summary?.perfectReps && summary?.totalReps 
                ? Math.round((summary.perfectReps / summary.totalReps) * 100)
                : 0}%
            </Text>
            <Text style={styles.statLabel}>Accuracy</Text>
          </View>
        </View>

        {/* Achievements */}
        {summary?.achievements && summary.achievements.length > 0 && (
          <View style={styles.achievementsSection}>
            <Text style={styles.sectionTitle}>🏆 ACHIEVEMENTS</Text>
            <View style={styles.achievementsList}>
              {summary.achievements.map((achievement: string, index: number) => (
                <View key={index} style={styles.achievementBadge}>
                  <Text style={styles.achievementIcon}>⭐</Text>
                  <Text style={styles.achievementText}>{achievement}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Performance Breakdown */}
        <View style={styles.breakdownSection}>
          <Text style={styles.sectionTitle}>📊 PERFORMANCE</Text>
          
          <View style={styles.breakdownCard}>
            <View style={styles.breakdownRow}>
              <Text style={styles.breakdownLabel}>Form Quality</Text>
              <View style={styles.breakdownBar}>
                <View 
                  style={[
                    styles.breakdownFill,
                    { width: `${((summary?.perfectReps || 0) / (summary?.totalReps || 1)) * 100}%` }
                  ]}
                />
              </View>
              <Text style={styles.breakdownValue}>
                {summary?.perfectReps && summary?.totalReps 
                  ? Math.round((summary.perfectReps / summary.totalReps) * 100)
                  : 0}%
              </Text>
            </View>

            <View style={styles.breakdownRow}>
              <Text style={styles.breakdownLabel}>Endurance</Text>
              <View style={styles.breakdownBar}>
                <View 
                  style={[
                    styles.breakdownFill,
                    { width: `${Math.min((summary?.duration || 0) / 600, 1) * 100}%` }
                  ]}
                />
              </View>
              <Text style={styles.breakdownValue}>
                {Math.floor((summary?.duration || 0) / 60)}min
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Actions */}
      <View style={styles.bottomActions}>
        <TouchableOpacity 
          style={styles.secondaryButton}
          onPress={() => navigation.navigate('Leaderboard')}
        >
          <Text style={styles.secondaryButtonText}>VIEW LEADERBOARD</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.primaryButton}
          onPress={() => navigation.navigate('Home')}
        >
          <LinearGradient
            colors={[theme.colors.primary, '#00c765']}
            style={styles.primaryButtonGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.primaryButtonText}>WORKOUT AGAIN</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.dark,
  },
  backgroundGradient: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 120,
  },
  loadingText: {
    color: theme.colors.text.primary,
    textAlign: 'center',
    marginTop: 100,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.md,
    paddingTop: 50,
    paddingBottom: theme.spacing.md,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(20, 41, 32, 0.5)',
    borderWidth: 1,
    borderColor: theme.colors.primaryVeryDim,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    fontSize: 24,
    color: theme.colors.primary,
  },
  headerCenter: {
    alignItems: 'center',
  },
  headerLabel: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.primaryDim,
    fontWeight: '700',
    letterSpacing: 3,
  },
  headerUnderline: {
    width: 32,
    height: 2,
    backgroundColor: theme.colors.primary,
    marginTop: 4,
  },
  shareButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(20, 41, 32, 0.5)',
    borderWidth: 1,
    borderColor: theme.colors.primaryVeryDim,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareIcon: {
    fontSize: 20,
    color: theme.colors.primary,
  },
  heroSection: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xl,
  },
  scoreCircle: {
    width: 240,
    height: 240,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  outerRing: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 119, 0.1)',
    borderStyle: 'dashed',
  },
  progressRing: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 8,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    overflow: 'hidden',
  },
  progressFill: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 8,
    borderColor: theme.colors.primary,
  },
  scoreCenter: {
    alignItems: 'center',
    gap: 4,
  },
  scoreLabel: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.primaryDim,
    fontWeight: '600',
    letterSpacing: 2,
  },
  scoreValue: {
    fontSize: 56,
    color: theme.colors.text.primary,
    fontWeight: '700',
    letterSpacing: -1,
  },
  ratingBadge: {
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  ratingText: {
    fontSize: theme.fontSizes.xs,
    fontWeight: '700',
    letterSpacing: 1,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: theme.colors.background.cyberPanel,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.primaryVeryDim,
    alignItems: 'center',
  },
  statValue: {
    fontSize: theme.fontSizes.xxxl,
    color: theme.colors.primary,
    fontWeight: '700',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.text.secondary,
    fontWeight: '500',
  },
  achievementsSection: {
    paddingHorizontal: theme.spacing.md,
    marginTop: theme.spacing.xl,
  },
  sectionTitle: {
    fontSize: theme.fontSizes.lg,
    color: theme.colors.text.primary,
    fontWeight: '700',
    marginBottom: theme.spacing.md,
  },
  achievementsList: {
    gap: theme.spacing.sm,
  },
  achievementBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 230, 119, 0.1)',
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.primaryVeryDim,
    gap: theme.spacing.sm,
  },
  achievementIcon: {
    fontSize: 24,
  },
  achievementText: {
    fontSize: theme.fontSizes.md,
    color: theme.colors.text.primary,
    fontWeight: '600',
  },
  breakdownSection: {
    paddingHorizontal: theme.spacing.md,
    marginTop: theme.spacing.xl,
  },
  breakdownCard: {
    backgroundColor: theme.colors.background.cyberPanel,
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.primaryVeryDim,
    gap: theme.spacing.lg,
  },
  breakdownRow: {
    gap: theme.spacing.sm,
  },
  breakdownLabel: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.text.secondary,
    fontWeight: '600',
  },
  breakdownBar: {
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  breakdownFill: {
    height: '100%',
    backgroundColor: theme.colors.primary,
  },
  breakdownValue: {
    fontSize: theme.fontSizes.md,
    color: theme.colors.primary,
    fontWeight: '700',
    alignSelf: 'flex-end',
  },
  bottomActions: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: theme.spacing.md,
    backgroundColor: 'rgba(10, 24, 17, 0.95)',
    borderTopWidth: 1,
    borderTopColor: theme.colors.primaryVeryDim,
    gap: theme.spacing.sm,
  },
  secondaryButton: {
    backgroundColor: 'rgba(0, 230, 119, 0.1)',
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.primaryVeryDim,
    alignItems: 'center',
  },
  secondaryButtonText: {
    fontSize: theme.fontSizes.md,
    color: theme.colors.primary,
    fontWeight: '700',
    letterSpacing: 1,
  },
  primaryButton: {
    borderRadius: theme.borderRadius.md,
    overflow: 'hidden',
  },
  primaryButtonGradient: {
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
  },
  primaryButtonText: {
    fontSize: theme.fontSizes.lg,
    color: theme.colors.background.dark,
    fontWeight: '800',
    letterSpacing: 1,
  },
});
