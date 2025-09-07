import { Ionicons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import type React from 'react'
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { ProfileForm } from '../components/profile/ProfileForm'
import { useApp } from '../contexts/AppContext'
import { useTheme } from '../contexts/ThemeContext'
import { LinearGradientCompat as LinearGradient } from '../utils/platformUtils'

export const EditProfileScreen: React.FC = () => {
  const navigation = useNavigation()
  const { theme } = useTheme()
  const { state, updateProfile } = useApp()
  const { user } = state

  const handleSave = async (userData: any) => {
    try {
      // Update profile will now properly update the AppContext state
      await updateProfile(userData)

      // Navigate back after successful update
      navigation.goBack()
    } catch (error) {
      console.error('Failed to update profile:', error)
      throw error
    }
  }

  return (
    <LinearGradient
      colors={[theme.colors.background, theme.colors.surface]}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.colors.text }]}>Edit Profile</Text>
          <View style={styles.placeholder} />
        </View>

        <ProfileForm initialData={user || {}} onComplete={handleSave} isOnboarding={false} />
      </SafeAreaView>
    </LinearGradient>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  placeholder: {
    width: 40,
  },
})
