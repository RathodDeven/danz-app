import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  SafeAreaView,
  StatusBar,
  Animated,
  Alert,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Accelerometer } from 'expo-sensors';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../contexts/AppContext';
import { useTheme } from '../contexts/ThemeContext';
import { useGlobalStyles } from '../hooks/useGlobalStyles';
import { designSystem } from '../styles/designSystem';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface WavePoint {
  x: number;
  y: number;
  timestamp: number;
}

export const DanceScreen: React.FC = () => {
  const navigation = useNavigation();
  const { state, updateDanceSession, endDancing } = useApp();
  const { theme } = useTheme();
  const { styles: globalStyles } = useGlobalStyles();
  
  // Dance session state
  const [isActive, setIsActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [sessionTime, setSessionTime] = useState(0);
  const [movementIntensity, setMovementIntensity] = useState(0);
  const [totalMovement, setTotalMovement] = useState(0);
  const [earnedDANZ, setEarnedDANZ] = useState(0);
  const [caloriesBurned, setCaloriesBurned] = useState(0);
  const [bpm, setBpm] = useState(0);
  
  // Wavelength visualization
  const [wavePoints, setWavePoints] = useState<WavePoint[]>([]);
  const animatedValue = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  
  // Accelerometer subscription
  const [subscription, setSubscription] = useState<any>(null);
  const [accelerometerData, setAccelerometerData] = useState({ x: 0, y: 0, z: 0 });
  
  // Timers
  const sessionTimer = useRef<NodeJS.Timeout | null>(null);
  const movementHistory = useRef<number[]>([]);

  useEffect(() => {
    // Start the session when screen loads
    startDanceSession();
    
    return () => {
      // Cleanup on unmount
      if (subscription) {
        subscription.remove();
      }
      if (sessionTimer.current) {
        clearInterval(sessionTimer.current);
      }
    };
  }, []);

  const startDanceSession = async () => {
    // Request accelerometer permissions and start tracking
    try {
      await Accelerometer.isAvailableAsync();
      Accelerometer.setUpdateInterval(100); // Update every 100ms
      
      const sub = Accelerometer.addListener(accelerometerData => {
        setAccelerometerData(accelerometerData);
        processMovement(accelerometerData);
      });
      
      setSubscription(sub);
      setIsActive(true);
      
      // Start session timer
      sessionTimer.current = setInterval(() => {
        setSessionTime(prev => prev + 1);
      }, 1000);
      
      // Start pulse animation
      startPulseAnimation();
      
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (error) {
      Alert.alert('Error', 'Unable to access motion sensors. Please check your permissions.');
    }
  };

  const processMovement = (data: { x: number; y: number; z: number }) => {
    // Calculate movement intensity from accelerometer data
    const magnitude = Math.sqrt(data.x ** 2 + data.y ** 2 + data.z ** 2);
    const normalizedMagnitude = Math.min(magnitude / 2, 1); // Normalize to 0-1
    
    setMovementIntensity(normalizedMagnitude);
    
    // Update total movement (cumulative)
    setTotalMovement(prev => prev + normalizedMagnitude * 0.1);
    
    // Calculate earned DANZ based on movement
    const danzRate = normalizedMagnitude * 0.5; // Earn up to 0.5 DANZ per update
    setEarnedDANZ(prev => prev + danzRate);
    
    // Calculate calories (rough estimate)
    const calorieRate = normalizedMagnitude * 0.02;
    setCaloriesBurned(prev => prev + calorieRate);
    
    // Estimate BPM from movement pattern
    movementHistory.current.push(normalizedMagnitude);
    if (movementHistory.current.length > 30) {
      movementHistory.current.shift();
      calculateBPM();
    }
    
    // Add wave point for visualization
    const now = Date.now();
    const newPoint: WavePoint = {
      x: (now % 5000) / 5000 * screenWidth,
      y: screenHeight * 0.5 + (data.y * 100),
      timestamp: now,
    };
    
    setWavePoints(prev => {
      const updated = [...prev, newPoint];
      // Keep only last 50 points
      if (updated.length > 50) {
        updated.shift();
      }
      return updated;
    });
  };

  const calculateBPM = () => {
    // Simple BPM estimation from movement peaks
    const peaks = movementHistory.current.filter(m => m > 0.6).length;
    const estimatedBPM = Math.round(peaks * 4); // Peaks in 30 frames * 4 for per minute
    setBpm(Math.min(estimatedBPM, 180)); // Cap at 180 BPM
  };

  const startPulseAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const handlePauseResume = () => {
    if (isPaused) {
      // Resume
      setIsPaused(false);
      sessionTimer.current = setInterval(() => {
        setSessionTime(prev => prev + 1);
      }, 1000);
      
      if (subscription) {
        subscription.remove();
      }
      
      const sub = Accelerometer.addListener(accelerometerData => {
        setAccelerometerData(accelerometerData);
        processMovement(accelerometerData);
      });
      
      setSubscription(sub);
    } else {
      // Pause
      setIsPaused(true);
      if (sessionTimer.current) {
        clearInterval(sessionTimer.current);
      }
      if (subscription) {
        subscription.remove();
      }
    }
    
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleEndSession = () => {
    Alert.alert(
      'End Dance Session?',
      `You've earned ${earnedDANZ.toFixed(2)} $DANZ!`,
      [
        { text: 'Keep Dancing', style: 'cancel' },
        {
          text: 'End Session',
          style: 'destructive',
          onPress: () => {
            // Clean up and navigate back
            if (subscription) {
              subscription.remove();
            }
            if (sessionTimer.current) {
              clearInterval(sessionTimer.current);
            }
            
            // Update app state with session results
            endDancing();
            
            navigation.goBack();
          },
        },
      ]
    );
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const renderWaveform = () => {
    if (wavePoints.length < 2) return null;
    
    const pathData = wavePoints.reduce((path, point, index) => {
      if (index === 0) {
        return `M ${point.x} ${point.y}`;
      }
      return `${path} L ${point.x} ${point.y}`;
    }, '');
    
    return (
      <View style={styles.waveformContainer}>
        <View style={styles.waveformBackground}>
          {/* Render wavelength lines */}
          {wavePoints.map((point, index) => (
            <View
              key={index}
              style={[
                styles.waveLine,
                {
                  left: point.x,
                  height: Math.abs(point.y - screenHeight * 0.5),
                  top: Math.min(point.y, screenHeight * 0.5),
                  backgroundColor: theme.colors.primary,
                  opacity: 0.3 + (movementIntensity * 0.7),
                },
              ]}
            />
          ))}
        </View>
      </View>
    );
  };

  const getIntensityColor = () => {
    if (movementIntensity < 0.3) return theme.colors.success;
    if (movementIntensity < 0.6) return theme.colors.warning;
    return theme.colors.accent;
  };

  const getIntensityLabel = () => {
    if (movementIntensity < 0.3) return 'Light';
    if (movementIntensity < 0.6) return 'Moderate';
    return 'Intense';
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor={theme.colors.background} />
      
      <View style={styles.innerContainer}>
        {/* Header */}
        <View style={styles.header}>
        <TouchableOpacity onPress={handleEndSession} style={styles.closeButton}>
          <Ionicons name="close" size={28} color={theme.colors.text} />
        </TouchableOpacity>
        <Text style={[globalStyles.h3, { color: theme.colors.text }]}>Dance Session</Text>
        <TouchableOpacity onPress={handlePauseResume} style={styles.pauseButton}>
          <Ionicons 
            name={isPaused ? 'play' : 'pause'} 
            size={28} 
            color={theme.colors.text} 
          />
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Timer and Earnings */}
        <View style={styles.statsTop}>
        <View style={styles.timerContainer}>
          <Text style={{ 
            color: theme.colors.text, 
            fontSize: 32, 
            fontWeight: 'bold', 
            lineHeight: 40,
            textAlign: 'center',
            includeFontPadding: false,
          }}>
            {formatTime(sessionTime)}
          </Text>
          <Text style={[globalStyles.caption, { color: theme.colors.textSecondary }]}>
            Session Time
          </Text>
        </View>
        
        <View style={styles.earningsContainer}>
          <LinearGradient
            colors={theme.gradients.primary}
            style={styles.earningsGradient}
          >
            <Text style={[globalStyles.h2, { color: 'white' }]}>
              +{earnedDANZ.toFixed(2)}
            </Text>
            <Text style={[globalStyles.caption, { color: 'white' }]}>$DANZ Earned</Text>
          </LinearGradient>
        </View>
      </View>

      {/* Movement Visualization */}
      <View style={styles.visualizationContainer}>
        <Animated.View 
          style={[
            styles.centralOrb,
            {
              transform: [{ scale: pulseAnim }],
              backgroundColor: getIntensityColor(),
              opacity: 0.3 + (movementIntensity * 0.7),
            },
          ]}
        />
        
        <View style={styles.intensityMeter}>
          <Text style={[globalStyles.h4, { color: getIntensityColor() }]}>
            {getIntensityLabel()} Movement
          </Text>
          <View style={styles.intensityBar}>
            <View 
              style={[
                styles.intensityFill,
                {
                  width: `${movementIntensity * 100}%`,
                  backgroundColor: getIntensityColor(),
                },
              ]}
            />
          </View>
        </View>

        {/* Waveform Visualization */}
        {renderWaveform()}
      </View>

      {/* Live Stats Grid */}
      <View style={styles.statsGrid}>
        <View style={[styles.statCard, { backgroundColor: theme.colors.card }]}>
          <MaterialCommunityIcons name="fire" size={24} color={theme.colors.accent} />
          <Text style={[globalStyles.h3, { color: theme.colors.text }]}>
            {caloriesBurned.toFixed(0)}
          </Text>
          <Text style={[globalStyles.caption, { color: theme.colors.textSecondary }]}>
            Calories
          </Text>
        </View>
        
        <View style={[styles.statCard, { backgroundColor: theme.colors.card }]}>
          <MaterialCommunityIcons name="heart-pulse" size={24} color={theme.colors.error} />
          <Text style={[globalStyles.h3, { color: theme.colors.text }]}>
            {bpm}
          </Text>
          <Text style={[globalStyles.caption, { color: theme.colors.textSecondary }]}>
            BPM
          </Text>
        </View>
        
        <View style={[styles.statCard, { backgroundColor: theme.colors.card }]}>
          <MaterialCommunityIcons name="lightning-bolt" size={24} color={theme.colors.warning} />
          <Text style={[globalStyles.h3, { color: theme.colors.text }]}>
            {totalMovement.toFixed(0)}
          </Text>
          <Text style={[globalStyles.caption, { color: theme.colors.textSecondary }]}>
            Moves
          </Text>
        </View>
      </View>

      {/* Motivational Text */}
      <View style={styles.motivationContainer}>
        <Text style={[globalStyles.h4, { color: theme.colors.primary, textAlign: 'center' }]}>
          {movementIntensity > 0.6 ? '🔥 Keep it up! You\'re on fire!' :
           movementIntensity > 0.3 ? '✨ Great rhythm! Feel the beat!' :
           isPaused ? '⏸️ Session Paused' :
           '💃 Move to the music!'}
        </Text>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity 
          style={[styles.actionButton, { backgroundColor: theme.colors.card }]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            // Add music selection functionality
          }}
        >
          <MaterialCommunityIcons name="music" size={24} color={theme.colors.primary} />
          <Text style={[globalStyles.buttonTextSmall, { color: theme.colors.primary }]}>
            Music
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.actionButton, styles.primaryActionButton]}
          onPress={handlePauseResume}
        >
          <LinearGradient
            colors={theme.gradients.primary}
            style={styles.actionButtonGradient}
          >
            <Ionicons 
              name={isPaused ? 'play' : 'pause'} 
              size={32} 
              color="white" 
            />
          </LinearGradient>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.actionButton, { backgroundColor: theme.colors.card }]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            // Add share functionality
          }}
        >
          <Ionicons name="share-social" size={24} color={theme.colors.primary} />
          <Text style={[globalStyles.buttonTextSmall, { color: theme.colors.primary }]}>
            Share
          </Text>
        </TouchableOpacity>
      </View>
      </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  innerContainer: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingTop: 10,
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 10,
    height: 50,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  closeButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pauseButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsTop: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 30,
    marginBottom: 24,
  },
  timerContainer: {
    alignItems: 'center',
    marginBottom: 16,
    minHeight: 80,
    justifyContent: 'center',
  },
  earningsContainer: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  earningsGradient: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    alignItems: 'center',
  },
  visualizationContainer: {
    height: 200,
    marginHorizontal: 24,
    marginBottom: 24,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  centralOrb: {
    width: 120,
    height: 120,
    borderRadius: 60,
    position: 'absolute',
  },
  intensityMeter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  intensityBar: {
    width: '100%',
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 2,
    marginTop: 8,
    overflow: 'hidden',
  },
  intensityFill: {
    height: '100%',
    borderRadius: 2,
  },
  waveformContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  waveformBackground: {
    flex: 1,
    position: 'relative',
  },
  waveLine: {
    position: 'absolute',
    width: 2,
    borderRadius: 1,
  },
  statsGrid: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    marginBottom: 24,
    gap: 12,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    gap: 8,
  },
  motivationContainer: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  actionButtons: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    gap: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
  },
  primaryActionButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    overflow: 'hidden',
  },
  actionButtonGradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
});