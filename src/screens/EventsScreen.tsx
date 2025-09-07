// Events & Challenges Screen with Backend Integration

import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { LinearGradient } from 'expo-linear-gradient'
import { useEffect, useRef, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Animated,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { ImageLoader } from '../components/ui/ImageLoader'
import { useApp } from '../contexts/AppContext'
import { type Event, eventAPI } from '../services/api'
import { designSystem } from '../styles/designSystem'
import { moderateScale, scale, verticalScale } from '../styles/responsive'

export const EventsScreen = () => {
  const navigation = useNavigation<any>()
  const { state: appState } = useApp()
  const [selectedTab, setSelectedTab] = useState<'upcoming' | 'joined' | 'created'>('upcoming')
  const [events, setEvents] = useState<Event[]>([])
  const [joinedEvents, setJoinedEvents] = useState<Event[]>([])
  const [createdEvents, setCreatedEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [_selectedEvent, setSelectedEvent] = useState<Event | null>(null)

  const _tabAnimation = useRef(new Animated.Value(0)).current
  const fadeAnim = useRef(new Animated.Value(1)).current
  const scrollY = useRef(new Animated.Value(0)).current

  // Check if user can create events (manager or admin)
  const canCreateEvents = appState.user?.role && ['manager', 'admin'].includes(appState.user.role)

  // Animated values for featured event collapse
  const _featuredHeight = scrollY.interpolate({
    inputRange: [0, 80],
    outputRange: [verticalScale(80), verticalScale(40)],
    extrapolate: 'clamp',
  })

  const _featuredOpacity = scrollY.interpolate({
    inputRange: [0, 40],
    outputRange: [1, 0.8],
    extrapolate: 'clamp',
  })

  const _featuredScale = scrollY.interpolate({
    inputRange: [0, 80],
    outputRange: [1, 0.98],
    extrapolate: 'clamp',
  })

  // Fetch events from backend
  const fetchEvents = async () => {
    try {
      setLoading(true)
      const promises = [
        eventAPI.getEvents(),
        appState.user ? eventAPI.getUserEvents() : Promise.resolve({ events: [] }),
      ]
      
      // Add created events fetch for managers/admins
      if (canCreateEvents) {
        promises.push(eventAPI.getMyCreatedEvents())
      }
      
      const results = await Promise.all(promises)
      
      setEvents(results[0].events)
      setJoinedEvents(results[1].events)
      if (canCreateEvents && results[2]) {
        setCreatedEvents(results[2].events)
      }
    } catch (error) {
      console.error('Error fetching events:', error)
      Alert.alert('Error', 'Failed to load events. Please try again.')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchEvents()
  }, [])

  const onRefresh = () => {
    setRefreshing(true)
    fetchEvents()
  }

  const handleJoinEvent = async (event: Event) => {
    if (!appState.user) {
      Alert.alert('Login Required', 'Please login to join events')
      return
    }

    try {
      if (event.is_registered) {
        // Cancel registration
        await eventAPI.cancelRegistration(event.id)
        Alert.alert('Success', 'You have unregistered from this event')
      } else {
        // Register for event
        await eventAPI.registerForEvent(event.id)
        Alert.alert('Success', 'You have successfully registered for this event!')
      }

      // Refresh events
      fetchEvents()
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to process registration')
    }
  }

  const handleCreateEvent = () => {
    navigation.navigate('CreateEvent')
  }

  const switchTab = (tab: 'upcoming' | 'joined' | 'created') => {
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start()

    setSelectedTab(tab)
  }

  const getDifficultyColor = (level: string | undefined) => {
    switch (level) {
      case 'beginner':
        return designSystem.colors.success
      case 'intermediate':
        return designSystem.colors.accentYellow
      case 'advanced':
        return designSystem.colors.error
      default:
        return designSystem.colors.primary
    }
  }

  const formatEventDate = (dateStr: string) => {
    const date = new Date(dateStr)
    const today = new Date()
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    if (date.toDateString() === today.toDateString()) {
      return 'Today'
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow'
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    }
  }

  const formatTime = (timeStr: string) => {
    try {
      const [hours, minutes] = timeStr.split(':')
      const hour = parseInt(hours, 10)
      const ampm = hour >= 12 ? 'PM' : 'AM'
      const displayHour = hour % 12 || 12
      return `${displayHour}:${minutes} ${ampm}`
    } catch {
      return timeStr
    }
  }

  const renderEventCard = ({ item }: { item: Event }) => (
    <TouchableOpacity 
      onPress={() => navigation.navigate('EventDetails', { eventId: item.id })} 
      activeOpacity={0.9}
      style={styles.eventCardTouchable}
    >
      <View style={styles.eventCard}>
        {/* Event Image */}
        {item.image_url ? (
          <ImageLoader
            source={{ uri: item.image_url }}
            style={styles.eventImage}
            placeholderColor={`${designSystem.colors.primary}20`}
          />
        ) : (
          <View style={[styles.eventImage, styles.eventImagePlaceholder]}>
            <Text style={styles.eventEmoji}>
              {item.category === 'salsa' ? '💃' :
               item.category === 'hip-hop' ? '🎤' :
               item.category === 'contemporary' ? '🩰' : '🕺'}
            </Text>
          </View>
        )}
        
        {/* Content Container */}
        <View style={styles.eventContent}>
          {/* Header with Title and Price */}
          <View style={styles.eventHeader}>
            <Text style={styles.eventTitle} numberOfLines={2}>
              {item.title}
            </Text>
            {item.price_usd && item.price_usd > 0 ? (
              <View style={styles.priceTag}>
                <Text style={styles.priceText}>${item.price_usd}</Text>
              </View>
            ) : (
              <View style={[styles.priceTag, styles.freeTag]}>
                <Text style={styles.freeText}>FREE</Text>
              </View>
            )}
          </View>

          {/* Date and Time */}
          <View style={styles.eventDateTime}>
            <View style={styles.dateTimeItem}>
              <Ionicons name="calendar-outline" size={14} color={designSystem.colors.textSecondary} />
              <Text style={styles.dateTimeText}>
                {formatEventDate(item.date)}
              </Text>
            </View>
            {item.start_time && (
              <View style={styles.dateTimeItem}>
                <Ionicons name="time-outline" size={14} color={designSystem.colors.textSecondary} />
                <Text style={styles.dateTimeText}>
                  {formatTime(item.start_time)}
                </Text>
              </View>
            )}
          </View>

          {/* Location */}
          <View style={styles.eventLocation}>
            <Ionicons 
              name={item.is_virtual ? "videocam-outline" : "location-outline"} 
              size={14} 
              color={designSystem.colors.textSecondary} 
            />
            <Text style={styles.locationText} numberOfLines={1}>
              {item.location_name}
            </Text>
          </View>

          {/* Footer with Stats and Action */}
          <View style={styles.eventFooter}>
            <View style={styles.eventStats}>
              {/* Attendees */}
              <View style={styles.statItem}>
                <Ionicons name="people-outline" size={16} color={designSystem.colors.primary} />
                <Text style={styles.statText}>
                  {item.registration_count || 0}
                  {item.max_capacity ? `/${item.max_capacity}` : ''}
                </Text>
              </View>
              
              {/* Skill Level */}
              {item.skill_level && item.skill_level !== 'all' && (
                <View 
                  style={[
                    styles.skillBadge,
                    { backgroundColor: `${getDifficultyColor(item.skill_level)}15` }
                  ]}
                >
                  <Text 
                    style={[
                      styles.skillText,
                      { color: getDifficultyColor(item.skill_level) }
                    ]}
                  >
                    {item.skill_level.charAt(0).toUpperCase() + item.skill_level.slice(1)}
                  </Text>
                </View>
              )}
            </View>

            {/* Join Button */}
            <TouchableOpacity 
              style={styles.joinButton}
              onPress={(e) => {
                e.stopPropagation()
                handleJoinEvent(item)
              }}
            >
              <LinearGradient
                colors={item.is_registered ? ['#4a4a4a', '#3a3a3a'] : designSystem.colors.gradients.primary}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.joinButtonGradient}
              >
                <Text style={styles.joinButtonText}>
                  {item.is_registered ? 'Joined' : 'Join'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  )

  const currentEvents = selectedTab === 'joined' ? joinedEvents : 
                        selectedTab === 'created' ? createdEvents : events

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[designSystem.colors.dark, '#0a0a0a']}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Events</Text>
        {canCreateEvents && (
          <TouchableOpacity style={styles.createButton} onPress={handleCreateEvent}>
            <LinearGradient
              colors={designSystem.colors.gradients.primary}
              style={styles.createButtonGradient}
            >
              <Ionicons name="add" size={20} color="#fff" />
              <Text style={styles.createButtonText}>Create</Text>
            </LinearGradient>
          </TouchableOpacity>
        )}
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'upcoming' && styles.activeTab]}
          onPress={() => switchTab('upcoming')}
        >
          <Text style={[styles.tabText, selectedTab === 'upcoming' && styles.activeTabText]}>
            Upcoming
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'joined' && styles.activeTab]}
          onPress={() => switchTab('joined')}
        >
          <Text style={[styles.tabText, selectedTab === 'joined' && styles.activeTabText]}>
            Joined
          </Text>
        </TouchableOpacity>
        {canCreateEvents && (
          <TouchableOpacity
            style={[styles.tab, selectedTab === 'created' && styles.activeTab]}
            onPress={() => switchTab('created')}
          >
            <Text style={[styles.tabText, selectedTab === 'created' && styles.activeTabText]}>
              Created
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={designSystem.colors.primary} />
        </View>
      ) : (
        <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
          {currentEvents.length === 0 ? (
            <View style={styles.emptyContainer}>
              <MaterialCommunityIcons
                name="calendar-blank"
                size={64}
                color={designSystem.colors.textSecondary}
              />
              <Text style={styles.emptyTitle}>
                {selectedTab === 'joined' ? 'No Events Joined Yet' : 
                 selectedTab === 'created' ? 'No Events Created Yet' : 
                 'No Upcoming Events'}
              </Text>
              <Text style={styles.emptyText}>
                {selectedTab === 'joined'
                  ? 'Join some events to see them here!'
                  : selectedTab === 'created'
                  ? 'Create your first event to get started!'
                  : 'Check back soon for new events'}
              </Text>
            </View>
          ) : (
            <FlatList
              data={currentEvents}
              renderItem={renderEventCard}
              keyExtractor={item => item.id}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  tintColor={designSystem.colors.primary}
                />
              }
              onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
                useNativeDriver: false,
              })}
            />
          )}
        </Animated.View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: designSystem.colors.dark,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scale(20),
    paddingTop: verticalScale(60),
    paddingBottom: verticalScale(20),
  },
  headerTitle: {
    fontSize: moderateScale(32),
    fontWeight: '700',
    color: designSystem.colors.white,
    letterSpacing: -0.5,
  },
  createButton: {
    borderRadius: moderateScale(20),
    overflow: 'hidden',
  },
  createButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(8),
    gap: scale(4),
  },
  createButtonText: {
    color: designSystem.colors.white,
    fontSize: moderateScale(14),
    fontWeight: '600',
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: scale(20),
    marginBottom: verticalScale(20),
    gap: scale(12),
  },
  tab: {
    paddingVertical: verticalScale(8),
    paddingHorizontal: scale(16),
    borderRadius: moderateScale(20),
    backgroundColor: `${designSystem.colors.white}10`,
  },
  activeTab: {
    backgroundColor: designSystem.colors.primary,
  },
  tabText: {
    fontSize: moderateScale(14),
    color: designSystem.colors.textSecondary,
    fontWeight: '500',
  },
  activeTabText: {
    color: designSystem.colors.white,
  },
  listContent: {
    paddingHorizontal: scale(16),
    paddingBottom: verticalScale(100),
    gap: verticalScale(12),
  },
  eventCardTouchable: {
    marginBottom: verticalScale(12),
  },
  eventCard: {
    backgroundColor: designSystem.colors.card,
    borderRadius: moderateScale(16),
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: `${designSystem.colors.white}10`,
  },
  eventImage: {
    width: '100%',
    height: verticalScale(180),
    backgroundColor: `${designSystem.colors.primary}10`,
  },
  eventImagePlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: `${designSystem.colors.primary}15`,
  },
  eventEmoji: {
    fontSize: moderateScale(48),
  },
  eventContent: {
    padding: moderateScale(16),
  },
  eventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: verticalScale(12),
  },
  eventTitle: {
    flex: 1,
    fontSize: moderateScale(18),
    fontWeight: '700',
    color: designSystem.colors.white,
    lineHeight: moderateScale(24),
    marginRight: scale(8),
  },
  priceTag: {
    backgroundColor: designSystem.colors.primary,
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(4),
    borderRadius: moderateScale(12),
  },
  freeTag: {
    backgroundColor: designSystem.colors.success,
  },
  priceText: {
    fontSize: moderateScale(14),
    fontWeight: '700',
    color: designSystem.colors.white,
  },
  freeText: {
    fontSize: moderateScale(12),
    fontWeight: '700',
    color: designSystem.colors.white,
  },
  eventDateTime: {
    flexDirection: 'row',
    gap: scale(16),
    marginBottom: verticalScale(8),
  },
  dateTimeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
  },
  dateTimeText: {
    fontSize: moderateScale(13),
    color: designSystem.colors.textSecondary,
  },
  eventLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
    marginBottom: verticalScale(16),
  },
  locationText: {
    flex: 1,
    fontSize: moderateScale(13),
    color: designSystem.colors.textSecondary,
  },
  eventFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  eventStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(12),
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(4),
  },
  statText: {
    fontSize: moderateScale(13),
    color: designSystem.colors.textSecondary,
    fontWeight: '500',
  },
  skillBadge: {
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(4),
    borderRadius: moderateScale(10),
  },
  skillText: {
    fontSize: moderateScale(11),
    fontWeight: '600',
  },
  joinButton: {
    borderRadius: moderateScale(20),
    overflow: 'hidden',
  },
  joinButtonGradient: {
    paddingHorizontal: scale(20),
    paddingVertical: verticalScale(8),
  },
  joinButtonText: {
    color: designSystem.colors.white,
    fontSize: moderateScale(13),
    fontWeight: '700',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: scale(40),
  },
  emptyTitle: {
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: designSystem.colors.white,
    marginTop: verticalScale(16),
    marginBottom: verticalScale(8),
  },
  emptyText: {
    fontSize: moderateScale(14),
    color: designSystem.colors.textSecondary,
    textAlign: 'center',
  },
})
