// Movement Tracking Screen with Live Dance Detection
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Animated,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import { designSystem } from '../styles/designSystem';
import { GlassCard } from '../components/ui/AnimatedComponents';

const { width, height } = Dimensions.get('window');

export const MovementTrackingScreen = () => {
  const [isTracking, setIsTracking] = useState(false);
  const [bpm, setBpm] = useState(0);
  const [movementScore, setMovementScore] = useState(0);
  const [calories, setCalories] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentSong, setCurrentSong] = useState('Waiting for music...');
  const [flowState, setFlowState] = useState('neutral');
  
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isTracking) {
      // Start animations
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      ).start();

      Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 8000,
          useNativeDriver: true,
        })
      ).start();

      // Simulate tracking data
      const interval = setInterval(() => {
        setBpm(Math.floor(120 + Math.random() * 40));
        setMovementScore(prev => Math.min(100, prev + Math.random() * 5));
        setCalories(prev => prev + Math.random() * 0.5);
        setDuration(prev => prev + 1);
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [isTracking]);

  const toggleTracking = () => {
    setIsTracking(!isTracking);
    if (!isTracking) {
      // Reset values when starting
      setMovementScore(0);
      setCalories(0);
      setDuration(0);
      setCurrentSong('Shape of You - Ed Sheeran');
      
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 3,
        tension: 40,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(scaleAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getFlowStateColor = () => {
    if (movementScore > 80) return designSystem.colors.success;
    if (movementScore > 50) return designSystem.colors.accentYellow;
    return designSystem.colors.primary;
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={designSystem.colors.gradients.dark}
        style={StyleSheet.absoluteFillObject}
      />
      
      {/* Animated Background Circles */}
      <Animated.View
        style={[
          styles.bgCircle1,
          {
            transform: [
              { scale: scaleAnim },
              {
                rotate: rotateAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0deg', '360deg'],
                }),
              },
            ],
          },
        ]}
      />
      <Animated.View
        style={[
          styles.bgCircle2,
          {
            transform: [
              { scale: scaleAnim },
              {
                rotate: rotateAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0deg', '-360deg'],
                }),
              },
            ],
          },
        ]}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={designSystem.colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Movement Tracking</Text>
          <TouchableOpacity style={styles.settingsButton}>
            <Ionicons name="settings-outline" size={24} color={designSystem.colors.text} />
          </TouchableOpacity>
        </View>

        {/* Main Tracking Circle */}
        <View style={styles.trackingContainer}>
          <Animated.View
            style={[
              styles.outerRing,
              {
                transform: [{ scale: pulseAnim }],
                opacity: isTracking ? 1 : 0.3,
              },
            ]}
          >
            <LinearGradient
              colors={designSystem.colors.gradients.primary}
              style={styles.ringGradient}
            />
          </Animated.View>
          
          <TouchableOpacity
            onPress={toggleTracking}
            style={styles.trackingButton}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={isTracking ? designSystem.colors.gradients.fire : designSystem.colors.gradients.primary}
              style={styles.trackingButtonGradient}
            >
              {isTracking ? (
                <View style={styles.trackingContent}>
                  <MaterialCommunityIcons name="pause" size={48} color={designSystem.colors.text} />
                  <Text style={styles.trackingStatus}>Dancing</Text>
                  <Text style={styles.trackingBPM}>{bpm} BPM</Text>
                </View>
              ) : (
                <View style={styles.trackingContent}>
                  <MaterialCommunityIcons name="dance" size={48} color={designSystem.colors.text} />
                  <Text style={styles.trackingStatus}>Start Dancing</Text>
                  <Text style={styles.trackingHint}>Tap to begin</Text>
                </View>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Current Song */}
        {isTracking && (
          <GlassCard style={styles.songCard}>
            <View style={styles.songInfo}>
              <MaterialCommunityIcons name="music-note" size={24} color={designSystem.colors.primary} />
              <View style={styles.songText}>
                <Text style={styles.songTitle}>{currentSong}</Text>
                <Text style={styles.songArtist}>Detected from ambient</Text>
              </View>
            </View>
          </GlassCard>
        )}

        {/* Live Stats */}
        <View style={styles.statsGrid}>
          <GlassCard style={styles.statCard}>
            <View style={styles.statIcon}>
              <MaterialCommunityIcons name="fire" size={24} color={designSystem.colors.accentYellow} />
            </View>
            <Text style={styles.statValue}>{calories.toFixed(1)}</Text>
            <Text style={styles.statLabel}>Calories</Text>
          </GlassCard>
          
          <GlassCard style={styles.statCard}>
            <View style={styles.statIcon}>
              <Ionicons name="time-outline" size={24} color={designSystem.colors.accent} />
            </View>
            <Text style={styles.statValue}>{formatDuration(duration)}</Text>
            <Text style={styles.statLabel}>Duration</Text>
          </GlassCard>
          
          <GlassCard style={styles.statCard}>
            <View style={styles.statIcon}>
              <MaterialCommunityIcons name="chart-line" size={24} color={getFlowStateColor()} />
            </View>
            <Text style={styles.statValue}>{movementScore.toFixed(0)}%</Text>
            <Text style={styles.statLabel}>Flow Score</Text>
          </GlassCard>
        </View>

        {/* Movement Intensity Chart */}
        {isTracking && (
          <GlassCard style={styles.chartCard}>
            <Text style={styles.chartTitle}>Movement Intensity</Text>
            <View style={styles.chart}>
              {[...Array(20)].map((_, i) => (
                <View
                  key={i}
                  style={[
                    styles.chartBar,
                    {
                      height: Math.random() * 60 + 20,
                      backgroundColor: i % 2 === 0 ? designSystem.colors.primary : designSystem.colors.secondary,
                    },
                  ]}
                />
              ))}
            </View>
          </GlassCard>
        )}

        {/* Rewards Preview */}
        {isTracking && (
          <GlassCard style={styles.rewardsCard} gradient>
            <View style={styles.rewardsHeader}>
              <Text style={styles.rewardsTitle}>Estimated Earnings</Text>
              <View style={styles.rewardsAmount}>
                <Text style={styles.rewardsValue}>+{(movementScore * 0.1).toFixed(2)}</Text>
                <Text style={styles.rewardsCurrency}>$DANZ</Text>
              </View>
            </View>
            <View style={styles.rewardsBonus}>
              <MaterialCommunityIcons name="lightning-bolt" size={16} color={designSystem.colors.accentYellow} />
              <Text style={styles.rewardsBonusText}>2x bonus active for 15 min</Text>
            </View>
          </GlassCard>
        )}

        {/* Flow State Indicator */}
        <View style={styles.flowStateContainer}>
          <Text style={styles.flowStateTitle}>Flow State</Text>
          <View style={styles.flowStates}>
            {['Warming Up', 'In Rhythm', 'Peak Flow', 'Transcendent'].map((state, index) => (
              <View
                key={state}
                style={[
                  styles.flowState,
                  {
                    opacity: movementScore > index * 25 ? 1 : 0.3,
                    borderColor: movementScore > index * 25 ? getFlowStateColor() : designSystem.colors.surface,
                  },
                ]}
              >
                <Text style={styles.flowStateText}>{state}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Tips */}
        <GlassCard style={styles.tipsCard}>
          <Text style={styles.tipsTitle}>Pro Tips</Text>
          <View style={styles.tip}>
            <Ionicons name="checkmark-circle" size={20} color={designSystem.colors.success} />
            <Text style={styles.tipText}>Move to the beat for higher scores</Text>
          </View>
          <View style={styles.tip}>
            <Ionicons name="checkmark-circle" size={20} color={designSystem.colors.success} />
            <Text style={styles.tipText}>Sync with others for bonus rewards</Text>
          </View>
          <View style={styles.tip}>
            <Ionicons name="checkmark-circle" size={20} color={designSystem.colors.success} />
            <Text style={styles.tipText}>Longer sessions = multiplier bonuses</Text>
          </View>
        </GlassCard>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: designSystem.colors.background,
  },
  bgCircle1: {
    position: 'absolute',
    width: width * 2,
    height: width * 2,
    borderRadius: width,
    borderWidth: 1,
    borderColor: `${designSystem.colors.primary}20`,
    top: -width * 0.5,
    left: -width * 0.5,
  },
  bgCircle2: {
    position: 'absolute',
    width: width * 1.5,
    height: width * 1.5,
    borderRadius: width * 0.75,
    borderWidth: 1,
    borderColor: `${designSystem.colors.secondary}20`,
    top: -width * 0.25,
    left: -width * 0.25,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: designSystem.layout.contentPadding,
    paddingTop: height * 0.06,
    paddingBottom: designSystem.spacing.lg,
  },
  backButton: {
    padding: designSystem.spacing.sm,
  },
  headerTitle: {
    fontSize: designSystem.typography.fontSize.lg,
    color: designSystem.colors.text,
    fontWeight: 'bold',
  },
  settingsButton: {
    padding: designSystem.spacing.sm,
  },
  trackingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    height: width * 0.7,
    marginVertical: designSystem.spacing.xl,
  },
  outerRing: {
    position: 'absolute',
    width: width * 0.65,
    height: width * 0.65,
    borderRadius: width * 0.325,
  },
  ringGradient: {
    flex: 1,
    borderRadius: width * 0.325,
    opacity: 0.3,
  },
  trackingButton: {
    width: width * 0.55,
    height: width * 0.55,
    borderRadius: width * 0.275,
    overflow: 'hidden',
    ...designSystem.shadows.xl,
  },
  trackingButtonGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trackingContent: {
    alignItems: 'center',
  },
  trackingStatus: {
    fontSize: designSystem.typography.fontSize.xl,
    color: designSystem.colors.text,
    fontWeight: 'bold',
    marginTop: designSystem.spacing.md,
  },
  trackingBPM: {
    fontSize: designSystem.typography.fontSize.lg,
    color: designSystem.colors.textSecondary,
    marginTop: designSystem.spacing.xs,
  },
  trackingHint: {
    fontSize: designSystem.typography.fontSize.sm,
    color: designSystem.colors.textSecondary,
    marginTop: designSystem.spacing.xs,
  },
  songCard: {
    marginHorizontal: designSystem.layout.contentPadding,
    marginBottom: designSystem.spacing.lg,
  },
  songInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  songText: {
    marginLeft: designSystem.spacing.md,
    flex: 1,
  },
  songTitle: {
    fontSize: designSystem.typography.fontSize.md,
    color: designSystem.colors.text,
    fontWeight: '600',
  },
  songArtist: {
    fontSize: designSystem.typography.fontSize.sm,
    color: designSystem.colors.textSecondary,
    marginTop: 2,
  },
  statsGrid: {
    flexDirection: 'row',
    paddingHorizontal: designSystem.layout.contentPadding,
    gap: designSystem.spacing.md,
    marginBottom: designSystem.spacing.lg,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: designSystem.spacing.lg,
  },
  statIcon: {
    marginBottom: designSystem.spacing.sm,
  },
  statValue: {
    fontSize: designSystem.typography.fontSize.xl,
    color: designSystem.colors.text,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: designSystem.typography.fontSize.xs,
    color: designSystem.colors.textSecondary,
    marginTop: 4,
  },
  chartCard: {
    marginHorizontal: designSystem.layout.contentPadding,
    marginBottom: designSystem.spacing.lg,
  },
  chartTitle: {
    fontSize: designSystem.typography.fontSize.md,
    color: designSystem.colors.text,
    fontWeight: '600',
    marginBottom: designSystem.spacing.md,
  },
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 80,
    gap: 4,
  },
  chartBar: {
    flex: 1,
    borderRadius: 2,
  },
  rewardsCard: {
    marginHorizontal: designSystem.layout.contentPadding,
    marginBottom: designSystem.spacing.lg,
  },
  rewardsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: designSystem.spacing.sm,
  },
  rewardsTitle: {
    fontSize: designSystem.typography.fontSize.md,
    color: designSystem.colors.text,
    fontWeight: '600',
  },
  rewardsAmount: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  rewardsValue: {
    fontSize: designSystem.typography.fontSize.xl,
    color: designSystem.colors.success,
    fontWeight: 'bold',
  },
  rewardsCurrency: {
    fontSize: designSystem.typography.fontSize.sm,
    color: designSystem.colors.success,
    marginLeft: designSystem.spacing.xs,
  },
  rewardsBonus: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${designSystem.colors.accentYellow}20`,
    paddingHorizontal: designSystem.spacing.md,
    paddingVertical: designSystem.spacing.sm,
    borderRadius: designSystem.borderRadius.full,
    alignSelf: 'flex-start',
  },
  rewardsBonusText: {
    fontSize: designSystem.typography.fontSize.sm,
    color: designSystem.colors.accentYellow,
    marginLeft: designSystem.spacing.xs,
    fontWeight: '600',
  },
  flowStateContainer: {
    marginHorizontal: designSystem.layout.contentPadding,
    marginBottom: designSystem.spacing.lg,
  },
  flowStateTitle: {
    fontSize: designSystem.typography.fontSize.md,
    color: designSystem.colors.text,
    fontWeight: '600',
    marginBottom: designSystem.spacing.md,
  },
  flowStates: {
    flexDirection: 'row',
    gap: designSystem.spacing.sm,
  },
  flowState: {
    flex: 1,
    paddingVertical: designSystem.spacing.sm,
    borderRadius: designSystem.borderRadius.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  flowStateText: {
    fontSize: designSystem.typography.fontSize.xs,
    color: designSystem.colors.text,
  },
  tipsCard: {
    marginHorizontal: designSystem.layout.contentPadding,
    marginBottom: designSystem.spacing.lg,
  },
  tipsTitle: {
    fontSize: designSystem.typography.fontSize.md,
    color: designSystem.colors.text,
    fontWeight: '600',
    marginBottom: designSystem.spacing.md,
  },
  tip: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: designSystem.spacing.md,
  },
  tipText: {
    fontSize: designSystem.typography.fontSize.sm,
    color: designSystem.colors.textSecondary,
    marginLeft: designSystem.spacing.md,
    flex: 1,
  },
});