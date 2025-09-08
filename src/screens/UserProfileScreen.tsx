import { Feather } from '@expo/vector-icons'
import { type RouteProp, useNavigation, useRoute } from '@react-navigation/native'
import type React from 'react'
import { useEffect, useState } from 'react'
import {
  ActivityIndicator,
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
import type { DanceBond } from '../contexts/AppContext'
import { type User, useAuth } from '../contexts/AuthContext'
import { useTheme } from '../contexts/ThemeContext'
import { userAPI } from '../services/api/userAPI'
import { LinearGradientCompat as LinearGradient } from '../utils/platformUtils'

type RootStackParamList = {
  UserProfile: { userId?: string; user?: User }
}

type UserProfileRouteProp = RouteProp<RootStackParamList, 'UserProfile'>

export const UserProfileScreen: React.FC = () => {
  const navigation = useNavigation()
  const route = useRoute<UserProfileRouteProp>()
  const { theme } = useTheme()
  const { user: currentUser } = useAuth()
  const [profileUser, setProfileUser] = useState<User | null>(route.params?.user || null)
  const [loading, setLoading] = useState(!route.params?.user)
  const [refreshing, setRefreshing] = useState(false)

  const isOwnProfile = currentUser?.privy_id === profileUser?.privy_id

  // Placeholder values - integrate with your app's data management
  const wallet = {
    balance: 0,
    streak: 0,
    todayEarnings: 0,
    weeklyEarnings: 0,
    totalEarnings: 0,
    bestStreak: 0,
    lastActiveDate: new Date().toISOString(),
  }
  const danceBonds: DanceBond[] | undefined = []
  const sessionHistory = []

  const fetchUserProfile = async () => {
    if (route.params?.user) {
      setProfileUser(route.params.user)
      return
    }

    if (!route.params?.userId) {
      Alert.alert('Error', 'User ID not provided')
      navigation.goBack()
      return
    }

    try {
      setLoading(true)
      const response = await userAPI.getUserById(route.params.userId)
      if (response.user) {
        setProfileUser(response.user)
      } else {
        Alert.alert('Error', 'User not found')
        navigation.goBack()
      }
    } catch {
      Alert.alert('Error', 'Failed to load user profile')
      navigation.goBack()
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUserProfile()
  }, [route.params?.userId])

  const handleRefresh = async () => {
    setRefreshing(true)
    await fetchUserProfile()
    setRefreshing(false)
  }

  const handleEditProfile = () => {
    navigation.navigate('EditProfile' as never)
  }

  const handleSettings = () => {
    Alert.alert('Settings', 'Settings screen coming soon!')
  }

  const handleWallet = () => {
    navigation.navigate('Wallet' as never)
  }

  const handleSignOut = async () => {
    // This is only shown for own profile
    Alert.alert('Sign Out', 'Sign out functionality')
  }

  const handleFollowToggle = () => {
    // TODO: Implement follow/unfollow functionality
    Alert.alert('Follow', 'Follow functionality coming soon!')
  }

  const handleMessage = () => {
    // TODO: Navigate to message screen
    Alert.alert('Message', 'Messaging functionality coming soon!')
  }

  const handleBack = () => {
    navigation.goBack()
  }

  if (loading) {
    return (
      <LinearGradient
        colors={[theme.colors.background, theme.colors.surface]}
        style={styles.container}
      >
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>
              Loading profile...
            </Text>
          </View>
        </SafeAreaView>
      </LinearGradient>
    )
  }

  if (!profileUser) {
    return (
      <LinearGradient
        colors={[theme.colors.background, theme.colors.surface]}
        style={styles.container}
      >
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
              User profile not found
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
        {/* Header with back button */}
        <View style={[styles.header, { backgroundColor: theme.colors.surface }]}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <Feather name="arrow-left" size={24} color={theme.colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
            {profileUser.display_name || profileUser.username || 'Profile'}
          </Text>
          <View style={styles.headerSpacer} />
        </View>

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
          <ProfileHeader
            user={profileUser}
            isOwnProfile={isOwnProfile}
            onEditProfilePress={handleEditProfile}
          />

          <ProfileStats
            wallet={wallet}
            bonds={danceBonds}
            achievements={[]}
            totalSessions={sessionHistory.length}
          />

          <ProfileInfo user={profileUser} />

          {isOwnProfile ? (
            <ProfileActions
              isOwnProfile={true}
              onEditProfile={handleEditProfile}
              onSettings={handleSettings}
              onWallet={handleWallet}
              onSignOut={handleSignOut}
            />
          ) : (
            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={[styles.followButton, { backgroundColor: theme.colors.primary }]}
                onPress={handleFollowToggle}
              >
                <Text style={styles.followButtonText}>Follow</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.messageButton, { borderColor: theme.colors.primary }]}
                onPress={handleMessage}
              >
                <Feather name="message-circle" size={20} color={theme.colors.primary} />
                <Text style={[styles.messageButtonText, { color: theme.colors.primary }]}>
                  Message
                </Text>
              </TouchableOpacity>
            </View>
          )}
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  headerSpacer: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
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
  actionButtons: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
  },
  followButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  followButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  messageButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 25,
    borderWidth: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  messageButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
})
