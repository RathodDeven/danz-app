import { useNavigation } from '@react-navigation/native'
import type React from 'react'
import { useState } from 'react'
import {
  Alert,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { ProfileActions } from '../components/profile/ProfileActions'
import { ProfileHeader } from '../components/profile/ProfileHeader'
import { ProfileInfo } from '../components/profile/ProfileInfo'
import { ProfileStats } from '../components/profile/ProfileStats'
import { useAuth } from '../contexts/AuthContext'
import { useTheme } from '../contexts/ThemeContext'
import { LinearGradientCompat as LinearGradient } from '../utils/platformUtils'

export const UserScreen: React.FC = () => {
  const navigation = useNavigation()
  const { theme } = useTheme()
  const { user, logout } = useAuth()
  const [refreshing, setRefreshing] = useState(false)

  // Placeholder values - integrate with your app's data management
  const wallet = { balance: 0, streak: 0 }
  const danceBonds = []
  const sessionHistory = []

  const handleRefresh = async () => {
    setRefreshing(true)
    // Here you could refresh user data from the backend
    setTimeout(() => setRefreshing(false), 1000)
  }

  const handleEditProfile = () => {
    navigation.navigate('EditProfile' as never)
  }

  const handleSettings = () => {
    // Navigate to settings screen
    Alert.alert('Settings', 'Settings screen coming soon!')
  }

  const handleWallet = () => {
    navigation.navigate('Wallet' as never)
  }

  const handleSignOut = async () => {
    try {
      await logout()
    } catch {
      Alert.alert('Error', 'Failed to sign out. Please try again.')
    }
  }
  
  const handleViewProfile = () => {
    navigation.navigate('UserProfile' as never, { userId: user?.privy_id, user })
  }

  if (!user) {
    return (
      <LinearGradient
        colors={[theme.colors.background, theme.colors.surface]}
        style={styles.container}
      >
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
              Please sign in to view your profile
            </Text>
          </View>
        </SafeAreaView>
      </LinearGradient>
    )
  }

  return (
    <LinearGradient
      colors={[theme.colors.background, theme.colors.surface]}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={theme.colors.primary}
            />
          }
        >
          <ProfileHeader user={user} isOwnProfile={true} onEditProfilePress={handleEditProfile} />

          <ProfileStats
            wallet={wallet}
            bonds={danceBonds}
            achievements={user.achievements}
            totalSessions={sessionHistory.length}
          />

          <ProfileInfo user={user} />

          <ProfileActions
            isOwnProfile={true}
            onViewProfile={handleViewProfile}
            onEditProfile={handleEditProfile}
            onSettings={handleSettings}
            onWallet={handleWallet}
            onSignOut={handleSignOut}
          />
        </ScrollView>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 100,
    left: 0,
    right: 0,
    zIndex: 1000,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 20,
    borderRadius: 12,
    marginHorizontal: 40,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 14,
  },
})
