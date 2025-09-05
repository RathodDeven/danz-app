import React, { useState } from 'react'
import { View, StyleSheet, SafeAreaView, Text, Image, Animated } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { LinearGradientCompat as LinearGradient } from '../utils/platformUtils'
import { useTheme } from '../contexts/ThemeContext'
import { useApp } from '../contexts/AppContext'
import { ProfileForm } from '../components/profile/ProfileForm'
import { userAPI } from '../services/api'

export const OnboardingScreen: React.FC = () => {
  const navigation = useNavigation()
  const { theme } = useTheme()
  const { state, updateProfile, completeOnboarding } = useApp()
  const [currentStep, setCurrentStep] = useState(0)
  const fadeAnim = React.useRef(new Animated.Value(1)).current

  const handleComplete = async (userData: any) => {
    try {
      // Update profile with backend
      await updateProfile(userData)
      
      // Mark onboarding as complete
      await completeOnboarding(userData)
      
      // Animate transition
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        // Navigate to main app
        navigation.reset({
          index: 0,
          routes: [{ name: 'TabNavigator' as never }],
        })
      })
    } catch (error) {
      console.error('Failed to complete onboarding:', error)
      throw error
    }
  }

  const getWelcomeMessage = () => {
    switch (currentStep) {
      case 0:
        return "Welcome to DANZ! Let's set up your profile"
      case 1:
        return "Show your best moves to the community"
      case 2:
        return "Tell us your story"
      case 3:
        return "What's your dance style?"
      case 4:
        return "Connect with the community"
      default:
        return "Welcome to DANZ!"
    }
  }

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <LinearGradient
        colors={['#1a0033', '#2d1b69', '#1a0033']}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.header}>
            <Image
              source={require('../../assets/DANZ LOGO.png')}
              style={styles.logo}
              resizeMode="contain"
            />
            <Text style={[styles.welcomeText, { color: theme.colors.text }]}>
              {getWelcomeMessage()}
            </Text>
          </View>

          <View style={styles.formContainer}>
            <ProfileForm
              initialData={state.user || {}}
              onComplete={handleComplete}
              isOnboarding={true}
              currentStep={0}
              onStepChange={setCurrentStep}
            />
          </View>
        </SafeAreaView>
      </LinearGradient>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    paddingTop: 20,
    paddingHorizontal: 20,
  },
  logo: {
    width: 80,
    height: 80,
    marginBottom: 16,
  },
  welcomeText: {
    fontSize: 18,
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 8,
  },
  formContainer: {
    flex: 1,
  },
})