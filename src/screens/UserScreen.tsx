import { useNavigation } from '@react-navigation/native'
import { useQueryClient } from '@tanstack/react-query'
import type React from 'react'
import type { RootStackNavigationProp } from '../types/navigation'
import { useState } from 'react'
import {
  Alert,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { ProfileActions } from '../components/profile/ProfileActions'
import { ProfileHeader } from '../components/profile/ProfileHeader'
import { ProfileInfo } from '../components/profile/ProfileInfo'
import { ProfileStats } from '../components/profile/ProfileStats'
import type { DanceBond, WalletData } from '../contexts/AppContext'
import { useAuth } from '../contexts/AuthContext'
import { useTheme } from '../contexts/ThemeContext'
import { queryKeys } from '../lib/queryKeys'
import { LinearGradientCompat as LinearGradient } from '../utils/platformUtils'

export const UserScreen: React.FC = () => {
  const navigation = useNavigation<RootStackNavigationProp<'TabNavigator'>>()
  const { theme } = useTheme()
  const { user, logout, refreshUser } = useAuth()
  const queryClient = useQueryClient()
  const [refreshing, setRefreshing] = useState(false)

  // Placeholder values - integrate with your app's data management
  const wallet: WalletData = {
    balance: 0,
    streak: 0,
    todayEarnings: 0,
    weeklyEarnings: 0,
    totalEarnings: 0,
    bestStreak: 0,
    lastActiveDate: new Date().toISOString(),
  }
  const danceBonds: DanceBond[] = []
  const sessionHistory: any[] = []

  const handleRefresh = async () => {
    setRefreshing(true)
    try {
      // Refresh user profile
      await refreshUser()
      // Invalidate related queries
      await queryClient.invalidateQueries({ queryKey: queryKeys.userProfile() })
      await queryClient.invalidateQueries({ queryKey: queryKeys.events() })
      await queryClient.invalidateQueries({ queryKey: queryKeys.feedPosts() })
    } catch (error) {
      console.error('Error refreshing data:', error)
    } finally {
      setRefreshing(false)
    }
  }

  const handleEditProfile = () => {
    navigation.navigate('EditProfile')
  }

  const handleSettings = () => {
    // Navigate to settings screen
    Alert.alert('Settings', 'Settings screen coming soon!')
  }

  const handleWallet = () => {
    navigation.navigate('Wallet')
  }

  const handleSignOut = async () => {
    try {
      await logout()
    } catch {
      Alert.alert('Error', 'Failed to sign out. Please try again.')
    }
  }

  const handleViewProfile = () => {
    if (user) {
      navigation.navigate('UserProfile', { userId: user.privy_id, user })
    }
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
            achievements={user.achievements || []}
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
