import { FontAwesome5, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { BlurView } from 'expo-blur'
import * as Haptics from 'expo-haptics'
import { LinearGradient } from 'expo-linear-gradient'
import type React from 'react'
import { useEffect, useRef, useState } from 'react'
import { Animated, Dimensions, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { useTheme } from '../contexts/ThemeContext'
import { useGlobalStyles } from '../hooks/useGlobalStyles'

const { width: screenWidth, height: screenHeight } = Dimensions.get('window')

interface DanzNowPopupProps {
  visible: boolean
  onClose: () => void
}

export const DanzNowPopup: React.FC<DanzNowPopupProps> = ({ visible, onClose }) => {
  const { theme } = useTheme()
  const { styles: globalStyles } = useGlobalStyles()
  const navigation = useNavigation()

  // Animations
  const scaleAnim = useRef(new Animated.Value(0)).current
  const rotateAnim = useRef(new Animated.Value(0)).current
  const pulseAnim = useRef(new Animated.Value(1)).current
  const glowAnim = useRef(new Animated.Value(0)).current
  const [sparklePositions, setSparklePositions] = useState<Array<{ x: number; y: number }>>([])

  useEffect(() => {
    if (visible) {
      // Generate random sparkle positions
      const positions = Array.from({ length: 12 }, () => ({
        x: Math.random() * screenWidth,
        y: Math.random() * screenHeight,
      }))
      setSparklePositions(positions)

      // Entrance animation
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 5,
          useNativeDriver: true,
        }),
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ]).start()

      // Continuous pulse animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.1,
            duration: 1500,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: true,
          }),
        ]),
      ).start()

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
        ]),
      ).start()
    } else {
      // Reset animations
      scaleAnim.setValue(0)
      rotateAnim.setValue(0)
      pulseAnim.setValue(1)
      glowAnim.setValue(0)
    }
  }, [visible, glowAnim, pulseAnim, rotateAnim, scaleAnim])

  const handleStartDancing = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
    onClose()
    navigation.navigate('DanceScreen' as never)
  }

  const handleFindDance = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    onClose()
    navigation.navigate('Discover' as never)
  }

  const handleConnectDevice = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    // Mock device connection flow
    onClose()
    // In the future, this would open device pairing screen
    setTimeout(() => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    }, 500)
  }

  const handleClose = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    Animated.timing(scaleAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      onClose()
    })
  }

  const renderSparkles = () => (
    <>
      {sparklePositions.map((pos, index) => (
        <Animated.View
          key={index}
          style={[
            styles.sparkle,
            {
              left: pos.x,
              top: pos.y,
              opacity: glowAnim.interpolate({
                inputRange: [0, 0.5, 1],
                outputRange: [0, 1, 0],
              }),
              transform: [
                {
                  scale: glowAnim.interpolate({
                    inputRange: [0, 0.5, 1],
                    outputRange: [0.5, 1.5, 0.5],
                  }),
                },
                {
                  rotate: glowAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0deg', '180deg'],
                  }),
                },
              ],
            },
          ]}
        >
          <Text style={styles.sparkleText}>✨</Text>
        </Animated.View>
      ))}
    </>
  )

  return (
    <Modal visible={visible} transparent animationType="none" statusBarTranslucent>
      <BlurView intensity={80} style={styles.container}>
        {renderSparkles()}

        <Animated.View
          style={[
            styles.popupContainer,
            {
              transform: [
                { scale: scaleAnim },
                {
                  rotate: rotateAnim.interpolate({
                    inputRange: [0, 0.5, 1],
                    outputRange: ['0deg', '5deg', '0deg'],
                  }),
                },
              ],
            },
          ]}
        >
          <LinearGradient
            colors={[`${theme.colors.primary}FF`, `${theme.colors.secondary}FF`]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.gradientBorder}
          >
            <View
              style={[styles.popupContent, { backgroundColor: `${theme.colors.background}F5` }]}
            >
              {/* Header with animated title */}
              <View style={styles.header}>
                <Animated.View
                  style={{
                    transform: [{ scale: pulseAnim }],
                  }}
                >
                  <LinearGradient
                    colors={[theme.colors.primary, theme.colors.secondary]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.titleContainer}
                  >
                    <Text style={styles.titleText}>DANZ NOW!</Text>
                  </LinearGradient>
                </Animated.View>

                <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
                  Your movement journey starts here
                </Text>
              </View>

              {/* Action Cards */}
              <View style={styles.cardsContainer}>
                {/* Start Dancing Card */}
                <TouchableOpacity
                  style={styles.actionCard}
                  onPress={handleStartDancing}
                  activeOpacity={0.9}
                >
                  <LinearGradient
                    colors={['rgba(255, 110, 199, 0.2)', 'rgba(185, 103, 255, 0.2)']}
                    style={styles.cardGradient}
                  >
                    <Animated.View
                      style={[
                        styles.cardIcon,
                        {
                          backgroundColor: `${theme.colors.primary}30`,
                          transform: [
                            {
                              scale: pulseAnim.interpolate({
                                inputRange: [1, 1.1],
                                outputRange: [1, 1.2],
                              }),
                            },
                          ],
                        },
                      ]}
                    >
                      <MaterialCommunityIcons
                        name="music-note"
                        size={32}
                        color={theme.colors.primary}
                      />
                    </Animated.View>
                    <View style={styles.cardContent}>
                      <Text style={[styles.cardTitle, { color: theme.colors.text }]}>
                        Start Dancing
                      </Text>
                      <Text style={[styles.cardDescription, { color: theme.colors.textSecondary }]}>
                        Jump into a solo session & earn $DANZ
                      </Text>
                      <View style={styles.cardReward}>
                        <Text style={[styles.rewardText, { color: theme.colors.success }]}>
                          +50 $DANZ/min
                        </Text>
                        <Ionicons name="arrow-forward" size={16} color={theme.colors.primary} />
                      </View>
                    </View>
                  </LinearGradient>
                </TouchableOpacity>

                {/* Find Closest Dance Card */}
                <TouchableOpacity
                  style={styles.actionCard}
                  onPress={handleFindDance}
                  activeOpacity={0.9}
                >
                  <LinearGradient
                    colors={['rgba(1, 255, 247, 0.2)', 'rgba(185, 103, 255, 0.2)']}
                    style={styles.cardGradient}
                  >
                    <View
                      style={[styles.cardIcon, { backgroundColor: `${theme.colors.accent}30` }]}
                    >
                      <Ionicons name="location" size={32} color={theme.colors.accent} />
                    </View>
                    <View style={styles.cardContent}>
                      <Text style={[styles.cardTitle, { color: theme.colors.text }]}>
                        Find Closest Dance
                      </Text>
                      <Text style={[styles.cardDescription, { color: theme.colors.textSecondary }]}>
                        Join nearby events & meet dancers
                      </Text>
                      <View style={styles.cardReward}>
                        <Text style={[styles.rewardText, { color: theme.colors.accent }]}>
                          3 events near you
                        </Text>
                        <Ionicons name="arrow-forward" size={16} color={theme.colors.accent} />
                      </View>
                    </View>
                  </LinearGradient>
                </TouchableOpacity>

                {/* Connect FlowBond Device Card */}
                <TouchableOpacity
                  style={styles.actionCard}
                  onPress={handleConnectDevice}
                  activeOpacity={0.9}
                >
                  <LinearGradient
                    colors={['rgba(255, 184, 0, 0.2)', 'rgba(255, 110, 199, 0.2)']}
                    style={styles.cardGradient}
                  >
                    <View
                      style={[styles.cardIcon, { backgroundColor: `${theme.colors.secondary}30` }]}
                    >
                      <FontAwesome5 name="bluetooth-b" size={28} color={theme.colors.secondary} />
                    </View>
                    <View style={styles.cardContent}>
                      <Text style={[styles.cardTitle, { color: theme.colors.text }]}>
                        Connect FlowBond
                      </Text>
                      <Text style={[styles.cardDescription, { color: theme.colors.textSecondary }]}>
                        Pair your wearable for enhanced tracking
                      </Text>
                      <View style={styles.cardReward}>
                        <View style={styles.deviceStatus}>
                          <View
                            style={[styles.statusDot, { backgroundColor: theme.colors.error }]}
                          />
                          <Text style={[styles.statusText, { color: theme.colors.textSecondary }]}>
                            Not connected
                          </Text>
                        </View>
                        <Ionicons name="arrow-forward" size={16} color={theme.colors.secondary} />
                      </View>
                    </View>
                  </LinearGradient>
                </TouchableOpacity>
              </View>

              {/* Bottom Section */}
              <View style={styles.bottomSection}>
                <TouchableOpacity style={styles.skipButton} onPress={handleClose}>
                  <Text style={[styles.skipText, { color: theme.colors.textSecondary }]}>
                    Maybe later
                  </Text>
                </TouchableOpacity>

                <View style={styles.motivationContainer}>
                  <Text style={[styles.motivationText, { color: theme.colors.primary }]}>
                    🔥 Your streak is waiting! 🔥
                  </Text>
                </View>
              </View>

              {/* Close button */}
              <TouchableOpacity
                style={[styles.closeButton, { backgroundColor: theme.colors.background }]}
                onPress={handleClose}
              >
                <Ionicons name="close" size={24} color={theme.colors.textSecondary} />
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </Animated.View>
      </BlurView>
    </Modal>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sparkle: {
    position: 'absolute',
    zIndex: 1,
  },
  sparkleText: {
    fontSize: 20,
  },
  popupContainer: {
    width: screenWidth * 0.9,
    maxWidth: 400,
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.5,
    shadowRadius: 20,
  },
  gradientBorder: {
    padding: 2,
    borderRadius: 24,
  },
  popupContent: {
    borderRadius: 22,
    padding: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  titleContainer: {
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 20,
  },
  titleText: {
    fontSize: 32,
    fontWeight: '900',
    color: 'white',
    letterSpacing: 2,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subtitle: {
    fontSize: 14,
    marginTop: 8,
    fontWeight: '500',
  },
  cardsContainer: {
    gap: 16,
    marginBottom: 24,
  },
  actionCard: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  cardGradient: {
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  cardIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  cardDescription: {
    fontSize: 13,
    marginBottom: 8,
  },
  cardReward: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rewardText: {
    fontSize: 14,
    fontWeight: '600',
  },
  deviceStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 12,
  },
  bottomSection: {
    alignItems: 'center',
    gap: 12,
  },
  skipButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  skipText: {
    fontSize: 14,
    fontWeight: '500',
  },
  motivationContainer: {
    paddingVertical: 8,
  },
  motivationText: {
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
})
