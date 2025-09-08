import { Feather } from '@expo/vector-icons'
import { type RouteProp, useNavigation, useRoute } from '@react-navigation/native'
import type React from 'react'
import { useEffect, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { EventCard } from '../components/events/EventCard'
import { ProfileHeader } from '../components/profile/ProfileHeader'
import { ProfileInfo } from '../components/profile/ProfileInfo'
import { ProfileStats } from '../components/profile/ProfileStats'
import type { DanceBond } from '../contexts/AppContext'
import { type User, useAuth } from '../contexts/AuthContext'
import { useTheme } from '../contexts/ThemeContext'
import { useUserEvents } from '../hooks/queries/useEventQueries'
import { useUser } from '../hooks/queries/useUserQueries'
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
  const [refreshing, setRefreshing] = useState(false)
  
  // Use TanStack Query to fetch user profile
  const { data: userData, isLoading: loading, refetch } = useUser(
    route.params?.userId || '',
    {
      enabled: !!route.params?.userId && !route.params?.user,
    }
  )
  
  // Use provided user or fetched user
  const profileUser = route.params?.user || userData?.user || null

  const isOwnProfile = currentUser?.privy_id === profileUser?.privy_id
  
  // Fetch user's joined events
  const { data: userEventsData, isLoading: eventsLoading } = useUserEvents({
    enabled: isOwnProfile,
  })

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
      return
    }

    if (!route.params?.userId) {
      Alert.alert('Error', 'User ID not provided')
      navigation.goBack()
      return
    }

    // Refetch using TanStack Query
    await refetch()
  }

  useEffect(() => {
    if (!route.params?.user && !route.params?.userId) {
      Alert.alert('Error', 'User information not provided')
      navigation.goBack()
    }
  }, [route.params])

  const handleRefresh = async () => {
    setRefreshing(true)
    await refetch()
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
          onBackPress={handleBack}
        />

          <ProfileStats
            wallet={wallet}
            bonds={danceBonds}
            achievements={[]}
            totalSessions={sessionHistory.length}
          />

          <ProfileInfo user={profileUser} />

          {/* Joined Events Section - Only show for own profile */}
          {isOwnProfile && userEventsData?.events && userEventsData.events.length > 0 && (
            <View style={styles.eventsSection}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Your Events</Text>
                <TouchableOpacity onPress={() => navigation.navigate('Events' as never)}>
                  <Text style={[styles.seeAllText, { color: theme.colors.primary }]}>See All</Text>
                </TouchableOpacity>
              </View>
              <FlatList
                horizontal
                data={userEventsData.events.slice(0, 5)}
                renderItem={({ item }) => (
                  <View style={styles.eventCardWrapper}>
                    <EventCard
                      event={item}
                      onPress={() => navigation.navigate('EventDetails' as never, { eventId: item.id })}
                      isAttending={true}
                    />
                  </View>
                )}
                keyExtractor={item => item.id}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.eventsListContent}
              />
            </View>
          )}

          {!isOwnProfile && (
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
          
          {/* Add some bottom padding for better scrolling */}
          <View style={{ height: 50 }} />
      </ScrollView>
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
    flexGrow: 1,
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
  eventsSection: {
    marginTop: 20,
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '600',
  },
  eventCardWrapper: {
    width: 280,
    marginRight: 12,
  },
  eventsListContent: {
    paddingHorizontal: 20,
  },
})
