import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  SafeAreaView,
  StatusBar,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons, MaterialCommunityIcons, FontAwesome5, Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Stop, G } from 'react-native-svg';
import { useApp } from '../contexts/AppContext';
import { useTheme } from '../contexts/ThemeContext';
import { useGlobalStyles } from '../hooks/useGlobalStyles';
import { useNavigation } from '@react-navigation/native';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Progress ring dimensions
const RING_SIZE = screenWidth * 0.65;
const STROKE_WIDTH = 18;
const RADIUS = (RING_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export const DashboardScreen: React.FC = () => {
  const { state, startDancing } = useApp();
  const { theme } = useTheme();
  const { styles: globalStyles } = useGlobalStyles();
  const navigation = useNavigation();
  
  // Animation values
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  
  // Calculate progress (example: based on today's earnings vs daily goal)
  const dailyGoal = 500;
  const progress = Math.min((state.wallet.todayEarnings / dailyGoal) * 100, 100);
  const strokeDashoffset = CIRCUMFERENCE * (1 - progress / 100);
  
  // Week days with different states
  const weekDays = [
    { day: 'M', status: 'completed', value: 450 },
    { day: 'T', status: 'completed', value: 520 },
    { day: 'W', status: 'completed', value: 380 },
    { day: 'T', status: 'current', value: state.wallet.todayEarnings },
    { day: 'F', status: 'upcoming', value: 0 },
    { day: 'S', status: 'missed', value: 0 },
    { day: 'S', status: 'upcoming', value: 0 },
  ];

  useEffect(() => {
    // Fade in animation
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();

    // Pulse animation for the button
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Glow animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Rotate animation for active elements
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 30000,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  const handleStartDancing = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    startDancing();
    navigation.navigate('DanceScreen' as never);
  };

  const renderTopBar = () => (
    <View style={styles.topBar}>
      {/* Avatar */}
      <TouchableOpacity style={styles.avatarContainer}>
        <LinearGradient
          colors={['#FF6B6B', '#FF8E53']}
          style={styles.avatarGradient}
        >
          <Text style={styles.avatarText}>
            {state.user?.name?.charAt(0).toUpperCase() || 'D'}
          </Text>
        </LinearGradient>
      </TouchableOpacity>

      {/* Stats */}
      <View style={styles.topStats}>
        {/* Streak */}
        <View style={styles.statItem}>
          <MaterialCommunityIcons name="fire" size={20} color="#FF6B6B" />
          <Text style={styles.statValue}>{state.wallet.streak}</Text>
        </View>

        {/* Coins */}
        <View style={styles.statItem}>
          <MaterialCommunityIcons name="currency-usd" size={20} color="#FFD700" />
          <Text style={styles.statValue}>{state.wallet.balance}</Text>
        </View>
      </View>
    </View>
  );

  const renderProgressRing = () => (
    <View style={styles.progressContainer}>
      {/* Glow effect behind ring */}
      <Animated.View
        style={[
          styles.glowEffect,
          {
            opacity: glowAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [0.3, 0.8],
            }),
            transform: [
              {
                scale: glowAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [1, 1.1],
                }),
              },
            ],
          },
        ]}
      >
        <LinearGradient
          colors={['#FF6B6B', '#FF8E53', '#B967FF', 'transparent']}
          style={styles.glowGradient}
        />
      </Animated.View>

      {/* SVG Progress Ring */}
      <Svg width={RING_SIZE} height={RING_SIZE} style={styles.progressRing}>
        <Defs>
          <SvgGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#FF6B6B" />
            <Stop offset="50%" stopColor="#FF1493" />
            <Stop offset="100%" stopColor="#B967FF" />
          </SvgGradient>
        </Defs>

        {/* Background ring */}
        <Circle
          cx={RING_SIZE / 2}
          cy={RING_SIZE / 2}
          r={RADIUS}
          stroke="rgba(255,255,255,0.05)"
          strokeWidth={STROKE_WIDTH}
          fill="none"
        />

        {/* Progress ring */}
        <Circle
          cx={RING_SIZE / 2}
          cy={RING_SIZE / 2}
          r={RADIUS}
          stroke="url(#progressGradient)"
          strokeWidth={STROKE_WIDTH}
          fill="none"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          transform={`rotate(-90 ${RING_SIZE / 2} ${RING_SIZE / 2})`}
        />
      </Svg>

      {/* Center content */}
      <View style={styles.ringCenter}>
        <Text style={styles.progressValue}>{state.wallet.todayEarnings}</Text>
        <Text style={styles.progressLabel}>$DANZ TODAY</Text>
        <Text style={styles.progressGoal}>Goal: {dailyGoal}</Text>
      </View>

      {/* Lightning button */}
      <Animated.View
        style={[
          styles.lightningButton,
          {
            transform: [{ scale: pulseAnim }],
          },
        ]}
      >
        <TouchableOpacity
          style={styles.lightningTouchable}
          onPress={handleStartDancing}
          activeOpacity={0.9}
        >
          <LinearGradient
            colors={['#FF6B6B', '#FF1493', '#B967FF']}
            style={styles.lightningGradient}
          >
            <Feather name="zap" size={32} color="white" />
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );

  const renderDayIndicators = () => (
    <View style={styles.weekContainer}>
      {weekDays.map((day, index) => (
        <View key={index} style={styles.dayWrapper}>
          <View
            style={[
              styles.dayIndicator,
              day.status === 'completed' && styles.dayCompleted,
              day.status === 'current' && styles.dayCurrent,
              day.status === 'missed' && styles.dayMissed,
            ]}
          >
            {day.status === 'completed' && (
              <Ionicons name="checkmark" size={16} color="white" />
            )}
            {day.status === 'current' && (
              <View style={styles.currentDot} />
            )}
            {day.status === 'missed' && (
              <Ionicons name="close" size={16} color="#FF4444" />
            )}
          </View>
          <Text style={styles.dayLabel}>{day.day}</Text>
        </View>
      ))}
    </View>
  );

  const renderPromoBanner = () => (
    <TouchableOpacity
      style={styles.promoBanner}
      onPress={() => navigation.navigate('Discover' as never)}
      activeOpacity={0.9}
    >
      <LinearGradient
        colors={['rgba(255,107,107,0.15)', 'rgba(185,103,255,0.15)']}
        style={styles.promoGradient}
      >
        <View style={styles.promoContent}>
          <MaterialCommunityIcons name="party-popper" size={24} color="#FF6B6B" />
          <View style={styles.promoText}>
            <Text style={styles.promoTitle}>Weekend Dance Party</Text>
            <Text style={styles.promoSubtitle}>2x rewards • Starting in 2 days</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.5)" />
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );

  const renderActionButtons = () => (
    <View style={styles.actionButtons}>
      <TouchableOpacity
        style={styles.actionButton}
        onPress={() => navigation.navigate('Discover' as never)}
        activeOpacity={0.9}
      >
        <View style={[styles.buttonInner, styles.neumorphicShadow]}>
          <Ionicons name="compass" size={24} color="#B967FF" />
          <Text style={styles.buttonText}>Explore</Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.actionButton}
        onPress={() => navigation.navigate('Feed' as never)}
        activeOpacity={0.9}
      >
        <View style={[styles.buttonInner, styles.neumorphicShadow]}>
          <MaterialCommunityIcons name="heart" size={24} color="#FF1493" />
          <Text style={styles.buttonText}>Social</Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.actionButton}
        onPress={() => navigation.navigate('Profile' as never)}
        activeOpacity={0.9}
      >
        <View style={[styles.buttonInner, styles.neumorphicShadow]}>
          <Ionicons name="stats-chart" size={24} color="#FFD700" />
          <Text style={styles.buttonText}>Stats</Text>
        </View>
      </TouchableOpacity>
    </View>
  );

  return (
    <LinearGradient
      colors={['#1A0033', '#2D1B69', '#0A0033']}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" />
        
        <Animated.View style={{ opacity: fadeAnim, flex: 1 }}>
          {renderTopBar()}
          
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {renderProgressRing()}
            {renderDayIndicators()}
            {renderPromoBanner()}
            {renderActionButtons()}
          </ScrollView>
        </Animated.View>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  avatarContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
  },
  avatarGradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  topStats: {
    flexDirection: 'row',
    gap: 20,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.05)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '700',
    color: 'white',
  },
  progressContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 40,
    marginBottom: 60,
    position: 'relative',
  },
  glowEffect: {
    position: 'absolute',
    width: RING_SIZE * 1.2,
    height: RING_SIZE * 1.2,
    borderRadius: RING_SIZE * 0.6,
    overflow: 'hidden',
  },
  glowGradient: {
    width: '100%',
    height: '100%',
  },
  progressRing: {
    position: 'relative',
  },
  ringCenter: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [
      { translateX: -RING_SIZE / 2 },
      { translateY: -RING_SIZE / 2 },
    ],
    width: RING_SIZE,
    height: RING_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressValue: {
    fontSize: 56,
    fontWeight: '900',
    color: 'white',
    textShadowColor: 'rgba(255,255,255,0.3)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  progressLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.6)',
    letterSpacing: 2,
    marginTop: 4,
  },
  progressGoal: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.4)',
    marginTop: 8,
  },
  lightningButton: {
    position: 'absolute',
    bottom: -30,
    alignSelf: 'center',
  },
  lightningTouchable: {
    width: 72,
    height: 72,
    borderRadius: 36,
    overflow: 'hidden',
    elevation: 10,
    shadowColor: '#FF1493',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 15,
  },
  lightningGradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  weekContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 40,
  },
  dayWrapper: {
    alignItems: 'center',
    gap: 8,
  },
  dayIndicator: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayCompleted: {
    backgroundColor: '#FF6B6B',
    borderColor: '#FF6B6B',
  },
  dayCurrent: {
    borderColor: '#FF6B6B',
    borderWidth: 2,
  },
  currentDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF6B6B',
  },
  dayMissed: {
    borderColor: 'rgba(255,68,68,0.3)',
  },
  dayLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.4)',
    fontWeight: '600',
  },
  promoBanner: {
    marginHorizontal: 24,
    marginBottom: 24,
    borderRadius: 20,
    overflow: 'hidden',
  },
  promoGradient: {
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  promoContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  promoText: {
    flex: 1,
  },
  promoTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: 'white',
    marginBottom: 4,
  },
  promoSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.6)',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 24,
    gap: 12,
  },
  actionButton: {
    flex: 1,
  },
  buttonInner: {
    alignItems: 'center',
    paddingVertical: 20,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.03)',
    gap: 8,
  },
  neumorphicShadow: {
    shadowColor: '#000',
    shadowOffset: {
      width: -5,
      height: -5,
    },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  buttonText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
    letterSpacing: 0.5,
  },
});