import React, { useState, useEffect, useRef, useCallback } from 'react';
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
  Modal,
  NativeModules,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons, MaterialCommunityIcons, FontAwesome5, Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import motionService, { MotionData } from '../services/motionService';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useApp } from '../contexts/AppContext';
import { useTheme } from '../contexts/ThemeContext';
import { useGlobalStyles } from '../hooks/useGlobalStyles';
import { designSystem } from '../styles/designSystem';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface WavePoint {
  x: number;
  y: number;
  intensity: number;
  timestamp: number;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  earned: boolean;
}

export const DanceSessionScreen: React.FC = () => {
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
  const [motionQuality, setMotionQuality] = useState(1); // 0-1 quality score
  const [useRealMotion, setUseRealMotion] = useState(true); // Toggle between real and simulated
  
  // Enhanced features
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [energyLevel, setEnergyLevel] = useState(100);
  const [currentSong, setCurrentSong] = useState('Dance Mix #1');
  const [showAchievement, setShowAchievement] = useState(false);
  const [achievementText, setAchievementText] = useState('');
  const [danceStyle, setDanceStyle] = useState('Freestyle');
  const [showMusicModal, setShowMusicModal] = useState(false);
  
  // Wavelength visualization
  const [wavePoints, setWavePoints] = useState<WavePoint[]>([]);
  
  // Animations - use useRef to avoid render-time side effects
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const backgroundAnim = useRef(new Animated.Value(0)).current;
  const comboAnim = useRef(new Animated.Value(1)).current;
  const achievementAnim = useRef(new Animated.Value(0)).current;
  const energyAnim = useRef(new Animated.Value(1)).current;
  const waveAnim = useRef(new Animated.Value(0)).current;
  
  // Accelerometer subscription - DISABLED to prevent errors
  // const subscriptionRef = useRef<any>(null);
  // const [accelerometerData, setAccelerometerData] = useState({ x: 0, y: 0, z: 0 });
  
  // Timers and refs
  const sessionTimer = useRef<NodeJS.Timeout | null>(null);
  const movementTimer = useRef<NodeJS.Timeout | null>(null);
  const movementHistory = useRef<number[]>([]);
  const lastHighMovement = useRef<number>(Date.now());
  const updateEnergyRef = useRef<any>(null);

  // Define all animation functions first
  const startPulseAnimation = useCallback(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.3,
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
  }, [pulseAnim]);

  const startBackgroundAnimation = useCallback(() => {
    // Disabled background animation as it may cause useInsertionEffect warnings
    // due to using theme colors with useNativeDriver: false
    // Animated.loop(
    //   Animated.timing(backgroundAnim, {
    //     toValue: 1,
    //     duration: 10000,
    //     useNativeDriver: false,
    //   })
    // ).start();
  }, []);

  const startWaveAnimation = useCallback(() => {
    Animated.loop(
      Animated.timing(waveAnim, {
        toValue: 1,
        duration: 3000,
        useNativeDriver: true,
      })
    ).start();
  }, [waveAnim]);

  const animateCombo = useCallback(() => {
    Animated.sequence([
      Animated.timing(comboAnim, {
        toValue: 1.5,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.spring(comboAnim, {
        toValue: 1,
        friction: 3,
        useNativeDriver: true,
      }),
    ]).start();
  }, [comboAnim]);

  const triggerAchievement = useCallback((text: string) => {
    // Defer state updates and animations to next tick
    setTimeout(() => {
      setAchievementText(text);
      setShowAchievement(true);
      
      Animated.sequence([
        Animated.timing(achievementAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.delay(2000),
        Animated.timing(achievementAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start(() => setShowAchievement(false));
      
      // Removed haptic feedback during dancing
    }, 0);
  }, [achievementAnim]);

  const updateEnergyFunc = useCallback(() => {
    setEnergyLevel(prev => {
      if (isPaused) return Math.min(prev + 2, 100);
      if (movementIntensity > 0.7) return Math.max(prev - 1, 0);
      if (movementIntensity < 0.3) return Math.min(prev + 1, 100);
      return prev;
    });
  }, [isPaused, movementIntensity]);

  // Store in ref for use in intervals
  updateEnergyRef.current = updateEnergyFunc;
  const updateEnergy = () => {
    if (updateEnergyRef.current) {
      updateEnergyRef.current();
    }
  };

  const calculateBPM = useCallback(() => {
    const peaks = movementHistory.current.filter(m => m > 0.6).length;
    const estimatedBPM = Math.round(peaks * 4);
    setBpm(Math.min(estimatedBPM, 180));
  }, []);

  const detectDanceStyle = useCallback((intensity: number, data: { x: number; y: number; z: number }) => {
    if (Math.abs(data.y) > 1.5) {
      setDanceStyle('Jumping Jack');
    } else if (Math.abs(data.x) > 1.2) {
      setDanceStyle('Hip Hop');
    } else if (intensity > 0.7 && intensity < 0.9) {
      setDanceStyle('Smooth Groove');
    } else if (intensity > 0.9) {
      setDanceStyle('Wild Style');
    } else if (intensity < 0.3) {
      setDanceStyle('Chill Vibes');
    } else {
      setDanceStyle('Freestyle');
    }
  }, []);

  // Handle real motion data from sensors
  const handleRealMotion = useCallback((motionData: MotionData) => {
    if (isPaused) return;

    const { intensity, bpm: detectedBPM, isValidMotion } = motionData;
    
    // Update motion quality based on validity
    setMotionQuality(isValidMotion ? 1 : 0.5);
    
    // Update intensity
    setMovementIntensity(intensity);
    
    // Update BPM if detected
    if (detectedBPM) {
      setBpm(detectedBPM);
    }
    
    // Update combo based on motion quality and intensity
    if (intensity > 0.5 && isValidMotion) {
      const now = Date.now();
      if (now - lastHighMovement.current < 2000) {
        setCombo(prev => {
          const newCombo = prev + 1;
          if (newCombo > maxCombo) {
            setMaxCombo(newCombo);
          }
          if (newCombo % 10 === 0) {
            setTimeout(() => {
              triggerAchievement(`${newCombo}x Combo! 🔥`);
            }, 0);
            animateCombo();
          }
          return newCombo;
        });
      } else {
        setCombo(1);
      }
      lastHighMovement.current = now;
    } else if (intensity < 0.2 || !isValidMotion) {
      const now = Date.now();
      if (now - lastHighMovement.current > 3000) {
        setCombo(0);
      }
    }
    
    // Calculate earnings with quality multiplier
    const qualityMultiplier = isValidMotion ? 1 : 0.3; // Reduce earnings for invalid motion
    const comboMultiplier = 1 + (combo * 0.1);
    const danzRate = intensity * 0.5 * comboMultiplier * qualityMultiplier;
    setEarnedDANZ(prev => prev + danzRate);
    
    // Update total movement and calories
    setTotalMovement(prev => prev + intensity * 0.1);
    const calorieRate = intensity * 0.025 * (1 + combo * 0.05) * qualityMultiplier;
    setCaloriesBurned(prev => prev + calorieRate);
    
    // Update dance style based on intensity
    if (intensity > 0.7) {
      setDanceStyle('Wild Style');
    } else if (intensity > 0.5) {
      setDanceStyle('Smooth Groove');
    } else if (intensity > 0.3) {
      setDanceStyle('Freestyle');
    } else {
      setDanceStyle('Chill Vibes');
    }
    
    // Add wave visualization point
    const now = Date.now();
    const newPoint: WavePoint = {
      x: (now % 3000) / 3000 * screenWidth,
      y: screenHeight * 0.5 + ((motionData.accelerometer.y || 0) * 150),
      intensity,
      timestamp: now,
    };
    
    setWavePoints(prev => {
      const updated = [...prev, newPoint];
      if (updated.length > 100) {
        updated.shift();
      }
      return updated;
    });
  }, [isPaused, combo, maxCombo, triggerAchievement, animateCombo]);

  // Simplified movement simulation without accelerometer
  const simulateMovement = useCallback(() => {
    // Movement simulation runs when called by timer
    
    // Generate random movement intensity to simulate dancing
    const normalizedMagnitude = 0.3 + Math.random() * 0.5; // Random between 0.3 and 0.8
    
    setMovementIntensity(normalizedMagnitude);
    
    // Update combo system
    if (normalizedMagnitude > 0.5) {
      const now = Date.now();
      if (now - lastHighMovement.current < 2000) {
        setCombo(prev => {
          const newCombo = prev + 1;
          if (newCombo > maxCombo) {
            setMaxCombo(newCombo);
          }
          if (newCombo % 10 === 0) {
            // Defer achievement trigger to avoid scheduling updates during movement processing
            setTimeout(() => {
              triggerAchievement(`${newCombo}x Combo! 🔥`);
            }, 0);
            animateCombo();
          }
          return newCombo;
        });
      } else {
        setCombo(1);
      }
      lastHighMovement.current = now;
    } else if (normalizedMagnitude < 0.2) {
      // Reset combo if movement is too low for too long
      const now = Date.now();
      if (now - lastHighMovement.current > 3000) {
        setCombo(0);
      }
    }
    
    // Calculate earnings with combo multiplier
    const comboMultiplier = 1 + (combo * 0.1);
    const danzRate = normalizedMagnitude * 0.5 * comboMultiplier;
    setEarnedDANZ(prev => prev + danzRate);
    
    // Update total movement and calories
    setTotalMovement(prev => prev + normalizedMagnitude * 0.1);
    const calorieRate = normalizedMagnitude * 0.025 * (1 + combo * 0.05);
    setCaloriesBurned(prev => prev + calorieRate);
    
    // Update BPM estimation
    movementHistory.current.push(normalizedMagnitude);
    if (movementHistory.current.length > 30) {
      movementHistory.current.shift();
      calculateBPM();
    }
    
    // Simplified dance style detection
    if (normalizedMagnitude > 0.7) {
      setDanceStyle('Wild Style');
    } else if (normalizedMagnitude > 0.5) {
      setDanceStyle('Smooth Groove');
    } else {
      setDanceStyle('Freestyle');
    }
    
    // Add enhanced wave point with simulated movement
    const now = Date.now();
    const newPoint: WavePoint = {
      x: (now % 3000) / 3000 * screenWidth,
      y: screenHeight * 0.5 + ((Math.random() - 0.5) * 150),
      intensity: normalizedMagnitude,
      timestamp: now,
    };
    
    setWavePoints(prev => {
      const updated = [...prev, newPoint];
      if (updated.length > 100) {
        updated.shift();
      }
      return updated;
    });
  }, [combo, maxCombo, triggerAchievement, animateCombo, calculateBPM]);

  const startDanceSession = useCallback(async () => {
    try {
      // Check if already active to prevent double initialization
      if (isActive) return;
      
      setIsActive(true);
      
      // Keep screen awake during dance session
      await activateKeepAwakeAsync();
      
      // Start session timer
      sessionTimer.current = setInterval(() => {
        setSessionTime(prev => prev + 1);
        if (updateEnergyRef.current) {
          updateEnergyRef.current();
        }
      }, 1000);
      
      // Try to use real motion tracking
      if (useRealMotion) {
        const sensors = await motionService.initialize();
        if (sensors.accelerometer) {
          // Start real motion tracking
          motionService.startMotionTracking(
            handleRealMotion,
            (beatConfidence) => {
              // Optional: Provide haptic feedback on beat match
              if (beatConfidence > 0.7 && !isPaused) {
                // Removed haptic during dance as requested
                // Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }
            }
          );
        } else {
          // Fallback to simulation if sensors not available
          console.log('Motion sensors not available, using simulation');
          setUseRealMotion(false);
          movementTimer.current = setInterval(() => {
            simulateMovement();
          }, 500);
        }
      } else {
        // Use simulation
        movementTimer.current = setInterval(() => {
          simulateMovement();
        }, 500);
      }
      
      startPulseAnimation();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (error) {
      console.error('Error starting dance session:', error);
      Alert.alert('Error', 'Unable to start dance session.');
    }
  }, [isActive, isPaused, useRealMotion, startPulseAnimation, simulateMovement, handleRealMotion]);

  // Use useFocusEffect to start session when screen is focused
  useFocusEffect(
    useCallback(() => {
      let isScreenActive = true;
      
      // Disable shake gesture for dev menu when in dance mode
      if (__DEV__ && NativeModules.DevSettings) {
        NativeModules.DevSettings.setIsShakeToShowDevMenuEnabled(false);
      }
      
      // Reset state when screen gains focus to prevent stale state issues
      setIsActive(false);
      setIsPaused(false);
      setSessionTime(0);
      setMovementIntensity(0);
      setTotalMovement(0);
      setEarnedDANZ(0);
      setCaloriesBurned(0);
      setBpm(0);
      setCombo(0);
      setEnergyLevel(100);
      movementHistory.current = [];
      
      // Start session and animations immediately when screen gains focus
      if (isScreenActive && !isActive) {
        startDanceSession();
        startBackgroundAnimation();
        startWaveAnimation();
      }
      
      // Cleanup when screen loses focus
      return () => {
        isScreenActive = false;
        
        // Stop all animations
        pulseAnim.stopAnimation();
        waveAnim.stopAnimation();
        comboAnim.stopAnimation();
        achievementAnim.stopAnimation();
        energyAnim.stopAnimation();
        
        // Re-enable shake gesture when leaving dance mode
        if (__DEV__ && NativeModules.DevSettings) {
          NativeModules.DevSettings.setIsShakeToShowDevMenuEnabled(true);
        }
        
        // Stop motion tracking
        motionService.stopMotionTracking();
        
        // Deactivate keep awake
        deactivateKeepAwake();
        
        // Clean up timers
        if (sessionTimer.current) {
          clearInterval(sessionTimer.current);
          sessionTimer.current = null;
        }
        if (movementTimer.current) {
          clearInterval(movementTimer.current);
          movementTimer.current = null;
        }
        
        // Reset active state
        setIsActive(false);
        setIsPaused(false);
      };
    }, [startDanceSession, startBackgroundAnimation, startWaveAnimation, isActive])
  );

  const handlePauseResume = useCallback(() => {
    if (isPaused) {
      // Resume - switching from paused to active
      setIsPaused(false);
      
      // Restart session timer
      sessionTimer.current = setInterval(() => {
        setSessionTime(prev => prev + 1);
        if (updateEnergyRef.current) {
          updateEnergyRef.current();
        }
      }, 1000);
      
      // Restart movement timer
      movementTimer.current = setInterval(() => {
        simulateMovement();
      }, 500);
    } else {
      // Pause - switching from active to paused
      setIsPaused(true);
      
      // Stop both timers
      if (sessionTimer.current) {
        clearInterval(sessionTimer.current);
        sessionTimer.current = null;
      }
      if (movementTimer.current) {
        clearInterval(movementTimer.current);
        movementTimer.current = null;
      }
    }
    
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, [isPaused, simulateMovement]);

  const handleEndSession = useCallback(() => {
    Alert.alert(
      'End Dance Session?',
      `Amazing session! You've earned ${earnedDANZ.toFixed(2)} $DANZ with a ${maxCombo}x max combo!`,
      [
        { text: 'Keep Dancing', style: 'cancel' },
        {
          text: 'End Session',
          style: 'default',
          onPress: () => {
            // Clean up all timers
            if (sessionTimer.current) {
              clearInterval(sessionTimer.current);
            }
            if (movementTimer.current) {
              clearInterval(movementTimer.current);
            }
            endDancing();
            navigation.goBack();
          },
        },
      ]
    );
  }, [earnedDANZ, maxCombo, endDancing, navigation]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getIntensityColor = () => {
    if (combo > 20) return theme.colors.accent;
    if (movementIntensity < 0.3) return theme.colors.success;
    if (movementIntensity < 0.6) return theme.colors.warning;
    return theme.colors.primary;
  };

  const renderWaveform = () => {
    return (
      <View style={styles.waveformContainer}>
        {wavePoints.map((point, index) => {
          const height = 20 + (point.intensity * 60);
          const opacity = 0.3 + (point.intensity * 0.7);
          
          return (
            <Animated.View
              key={index}
              style={[
                styles.waveLine,
                {
                  left: point.x,
                  bottom: '45%',
                  height,
                  backgroundColor: getIntensityColor(),
                  opacity,
                  transform: [{
                    scaleY: waveAnim.interpolate({
                      inputRange: [0, 0.5, 1],
                      outputRange: [1, 1.2, 1],
                    })
                  }]
                },
              ]}
            />
          );
        })}
      </View>
    );
  };

  const renderMusicModal = () => (
    <Modal
      visible={showMusicModal}
      transparent
      animationType="slide"
    >
      <BlurView intensity={90} style={styles.modalContainer}>
        <View style={styles.musicModalContent}>
          <View style={styles.modalHeader}>
            <Text style={[globalStyles.h3, { color: theme.colors.text }]}>Select Music</Text>
            <TouchableOpacity onPress={() => setShowMusicModal(false)}>
              <Ionicons name="close" size={24} color={theme.colors.text} />
            </TouchableOpacity>
          </View>
          
          {['Dance Mix #1', 'Electronic Vibes', 'Hip Hop Beats', 'Latin Fusion', 'Pop Hits'].map((song) => (
            <TouchableOpacity
              key={song}
              style={[styles.songItem, currentSong === song && styles.selectedSong]}
              onPress={() => {
                setCurrentSong(song);
                setShowMusicModal(false);
                // Defer achievement trigger to avoid scheduling updates during render
                setTimeout(() => {
                  triggerAchievement(`Now playing: ${song} 🎵`);
                }, 100);
              }}
            >
              <MaterialCommunityIcons 
                name="music-note" 
                size={20} 
                color={currentSong === song ? theme.colors.primary : theme.colors.text} 
              />
              <Text style={[globalStyles.text, { color: theme.colors.text, marginLeft: 12 }]}>
                {song}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </BlurView>
    </Modal>
  );

  // Removed animated background to prevent useInsertionEffect warnings
  // const interpolatedBackground = backgroundAnim.interpolate({
  //   inputRange: [0, 0.5, 1],
  //   outputRange: [theme.colors.primary, theme.colors.secondary, theme.colors.accent],
  // });

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor={theme.colors.background} />
      
      {/* Static gradient background instead of animated */}
      <LinearGradient
        colors={[theme.colors.primary + '1A', theme.colors.secondary + '1A']}
        style={StyleSheet.absoluteFillObject}
      />
      
      <View style={styles.innerContainer}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleEndSession} style={styles.headerButton}>
            <Ionicons name="close" size={24} color={theme.colors.text} />
          </TouchableOpacity>
          
          <View style={styles.headerCenter}>
            <Text style={[globalStyles.caption, { color: theme.colors.textSecondary }]}>
              {danceStyle}
            </Text>
            <Text style={[globalStyles.text, { color: theme.colors.text }]}>
              Dance Session
            </Text>
          </View>
          
          <TouchableOpacity onPress={handlePauseResume} style={styles.headerButton}>
            <Ionicons 
              name={isPaused ? 'play' : 'pause'} 
              size={24} 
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
          <View style={styles.mainStats}>
            <View style={styles.timerSection}>
              <Text style={styles.timer}>
                {formatTime(sessionTime)}
              </Text>
              <View style={styles.earningsRow}>
                <LinearGradient
                  colors={theme.gradients.primary}
                  style={styles.earningsBadge}
                >
                  <Text style={styles.earningsText}>
                    +{earnedDANZ.toFixed(1)} $DANZ
                  </Text>
                </LinearGradient>
              </View>
              {/* Motion tracking indicator */}
              <View style={styles.motionIndicator}>
                <MaterialCommunityIcons 
                  name={useRealMotion ? "motion-sensor" : "robot"} 
                  size={16} 
                  color={useRealMotion ? theme.colors.success : theme.colors.warning} 
                />
                <Text style={[globalStyles.micro, { 
                  color: useRealMotion ? theme.colors.success : theme.colors.warning,
                  marginLeft: 4 
                }]}>
                  {useRealMotion ? 'Real Motion' : 'Simulated'}
                </Text>
                {useRealMotion && motionQuality < 1 && (
                  <Text style={[globalStyles.micro, { color: theme.colors.error, marginLeft: 8 }]}>
                    Invalid Pattern!
                  </Text>
                )}
              </View>
            </View>
          </View>

          {/* Energy Meter */}
          <View style={styles.energyContainer}>
            <View style={styles.energyHeader}>
              <Text style={[globalStyles.caption, { color: theme.colors.textSecondary }]}>
                Energy
              </Text>
              <Text style={[globalStyles.caption, { color: theme.colors.textSecondary }]}>
                {energyLevel}%
              </Text>
            </View>
            <View style={styles.energyBar}>
              <Animated.View 
                style={[
                  styles.energyFill,
                  {
                    width: `${energyLevel}%`,
                    backgroundColor: energyLevel > 50 ? theme.colors.success : 
                                   energyLevel > 20 ? theme.colors.warning : 
                                   theme.colors.error,
                  }
                ]}
              />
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
                  opacity: 0.2 + (movementIntensity * 0.6),
                  shadowColor: getIntensityColor(),
                  shadowOpacity: movementIntensity,
                  shadowRadius: 20 * movementIntensity,
                },
              ]}
            />
            
            {renderWaveform()}
            
            <View style={styles.intensityIndicator}>
              <Text style={[globalStyles.h4, { color: getIntensityColor() }]}>
                {movementIntensity > 0.7 ? '🔥 ON FIRE!' :
                 movementIntensity > 0.4 ? '✨ GROOVING' :
                 movementIntensity > 0.1 ? '💃 MOVING' :
                 isPaused ? '⏸️ PAUSED' : '🎵 FEEL THE BEAT'}
              </Text>
            </View>
          </View>

          {/* Live Stats Grid */}
          <View style={styles.statsGrid}>
            <View style={[styles.statCard, { backgroundColor: theme.colors.card }]}>
              <View style={styles.statIcon}>
                <MaterialCommunityIcons name="fire" size={20} color={theme.colors.accent} />
              </View>
              <Text style={[globalStyles.h4, { color: theme.colors.text }]}>
                {caloriesBurned.toFixed(0)}
              </Text>
              <Text style={[globalStyles.micro, { color: theme.colors.textSecondary }]}>
                CAL
              </Text>
            </View>
            
            <View style={[styles.statCard, { backgroundColor: theme.colors.card }]}>
              <View style={styles.statIcon}>
                <MaterialCommunityIcons name="heart-pulse" size={20} color={theme.colors.error} />
              </View>
              <Text style={[globalStyles.h4, { color: theme.colors.text }]}>
                {bpm}
              </Text>
              <Text style={[globalStyles.micro, { color: theme.colors.textSecondary }]}>
                BPM
              </Text>
            </View>
            
            <View style={[styles.statCard, { backgroundColor: theme.colors.card }]}>
              <View style={styles.statIcon}>
                <MaterialCommunityIcons name="lightning-bolt" size={20} color={theme.colors.warning} />
              </View>
              <Text style={[globalStyles.h4, { color: theme.colors.text }]}>
                {totalMovement.toFixed(0)}
              </Text>
              <Text style={[globalStyles.micro, { color: theme.colors.textSecondary }]}>
                MOVES
              </Text>
            </View>
            
            <View style={[styles.statCard, { backgroundColor: theme.colors.card }]}>
              <View style={styles.statIcon}>
                <MaterialCommunityIcons name="trophy" size={20} color={theme.colors.primary} />
              </View>
              <Text style={[globalStyles.h4, { color: theme.colors.text }]}>
                {combo > 0 ? `${combo}x` : maxCombo}
              </Text>
              <Text style={[globalStyles.micro, { color: theme.colors.textSecondary }]}>
                {combo > 0 ? 'COMBO' : 'MAX'}
              </Text>
            </View>
          </View>

          {/* Music Player with Visual Indicator */}
          <TouchableOpacity 
            style={styles.musicPlayer}
            onPress={() => setShowMusicModal(true)}
          >
            <LinearGradient
              colors={['rgba(255,255,255,0.05)', 'rgba(255,255,255,0.02)']}
              style={styles.musicPlayerGradient}
            >
              <Animated.View style={{
                transform: [{
                  scale: pulseAnim.interpolate({
                    inputRange: [1, 1.3],
                    outputRange: [1, 1.2],
                  })
                }]
              }}>
                <MaterialCommunityIcons name="music" size={20} color={theme.colors.primary} />
              </Animated.View>
              
              <View style={styles.musicInfo}>
                <Text style={[globalStyles.caption, { color: theme.colors.textSecondary }]}>
                  Now Playing
                </Text>
                <View style={styles.musicTitleRow}>
                  <Text style={[globalStyles.text, { color: theme.colors.text }]}>
                    {currentSong}
                  </Text>
                  {/* Music visualization bars */}
                  <View style={styles.musicBars}>
                    <Animated.View style={[
                      styles.musicBar,
                      {
                        backgroundColor: theme.colors.primary,
                        transform: [{
                          scaleY: pulseAnim.interpolate({
                            inputRange: [1, 1.3],
                            outputRange: [0.8, 1.6],
                          })
                        }]
                      }
                    ]} />
                    <Animated.View style={[
                      styles.musicBar,
                      {
                        backgroundColor: theme.colors.secondary,
                        transform: [{
                          scaleY: pulseAnim.interpolate({
                            inputRange: [1, 1.3],
                            outputRange: [1.2, 2.0],
                          })
                        }]
                      }
                    ]} />
                    <Animated.View style={[
                      styles.musicBar,
                      {
                        backgroundColor: theme.colors.accent,
                        transform: [{
                          scaleY: pulseAnim.interpolate({
                            inputRange: [1, 1.3],
                            outputRange: [0.6, 1.4],
                          })
                        }]
                      }
                    ]} />
                  </View>
                </View>
              </View>
              <Feather name="chevron-right" size={20} color={theme.colors.textSecondary} />
            </LinearGradient>
          </TouchableOpacity>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity 
              style={[styles.actionButton, { backgroundColor: theme.colors.card }]}
              onPress={() => {
                // Removed haptic feedback during dancing
                // Defer achievement trigger
                setTimeout(() => {
                  triggerAchievement('Snapshot saved! 📸');
                }, 50);
              }}
            >
              <Ionicons name="camera" size={24} color={theme.colors.primary} />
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
                // Removed haptic feedback during dancing
                // Defer achievement trigger
                setTimeout(() => {
                  triggerAchievement('Shared to feed! 🎉');
                }, 50);
              }}
            >
              <Ionicons name="share-social" size={24} color={theme.colors.primary} />
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>

      {/* Achievement Notification */}
      {showAchievement && (
        <Animated.View 
          style={[
            styles.achievementNotification,
            {
              transform: [{
                translateY: achievementAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-100, 0],
                })
              }],
              opacity: achievementAnim,
            }
          ]}
        >
          <BlurView intensity={90} style={styles.achievementBlur}>
            <Text style={styles.achievementText}>{achievementText}</Text>
          </BlurView>
        </Animated.View>
      )}

      {renderMusicModal()}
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
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    height: 56,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  headerButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: {
    alignItems: 'center',
  },
  mainStats: {
    alignItems: 'center',
    paddingTop: 30,
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  timerSection: {
    alignItems: 'center',
  },
  timer: {
    fontSize: 48,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    includeFontPadding: false,
    marginBottom: 16,
  },
  earningsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  earningsBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  earningsText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  motionIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    justifyContent: 'center',
  },
  energyContainer: {
    marginHorizontal: 24,
    marginBottom: 24,
  },
  energyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  energyBar: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  energyFill: {
    height: '100%',
    borderRadius: 3,
  },
  visualizationContainer: {
    height: 200,
    marginHorizontal: 24,
    marginBottom: 24,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  centralOrb: {
    width: 100,
    height: 100,
    borderRadius: 50,
    position: 'absolute',
  },
  waveformContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  waveLine: {
    position: 'absolute',
    width: 3,
    borderRadius: 2,
  },
  intensityIndicator: {
    position: 'absolute',
    bottom: 10,
    alignSelf: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    marginBottom: 20,
    gap: 8,
  },
  statCard: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    gap: 4,
  },
  statIcon: {
    marginBottom: 4,
  },
  musicPlayer: {
    marginHorizontal: 24,
    marginBottom: 30,
    borderRadius: 16,
    overflow: 'hidden',
  },
  musicPlayerGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  musicInfo: {
    flex: 1,
  },
  musicTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  musicBars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
    marginLeft: 8,
  },
  musicBar: {
    width: 3,
    height: 10,
    borderRadius: 2,
  },
  actionButtons: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    gap: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  actionButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryActionButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    overflow: 'hidden',
  },
  actionButtonGradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  achievementNotification: {
    position: 'absolute',
    top: 100,
    left: 20,
    right: 20,
    borderRadius: 16,
    overflow: 'hidden',
  },
  achievementBlur: {
    padding: 16,
    alignItems: 'center',
  },
  achievementText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  musicModalContent: {
    backgroundColor: 'rgba(30, 30, 40, 0.95)',
    borderRadius: 20,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  songItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
  },
  selectedSong: {
    backgroundColor: 'rgba(255, 110, 199, 0.1)',
  },
});