import { useNavigation, useFocusEffect } from '@react-navigation/native'
import { LinearGradient } from 'expo-linear-gradient'
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Animated,
  FlatList,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native'
import { EventCard } from '../components/events/EventCard'
import { EventEmptyState } from '../components/events/EventEmptyState'
import { EventsHeader } from '../components/events/EventsHeader'
import { EventTabs, type EventTabType } from '../components/events/EventTabs'
import { useApp } from '../contexts/AppContext'
import { type Event, eventAPI } from '../services/api'
import { designSystem } from '../styles/designSystem'
import { verticalScale } from '../styles/responsive'

export const EventsScreen = () => {
  const navigation = useNavigation<any>()
  const { state: appState } = useApp()
  
  // State
  const [selectedTab, setSelectedTab] = useState<EventTabType>('upcoming')
  const [events, setEvents] = useState<Event[]>([])
  const [joinedEvents, setJoinedEvents] = useState<Event[]>([])
  const [createdEvents, setCreatedEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  
  // Animations
  const fadeAnim = useRef(new Animated.Value(1)).current
  const scrollY = useRef(new Animated.Value(0)).current

  // Check if user can create events (manager or admin)
  const canCreateEvents = appState.user?.role && ['manager', 'admin'].includes(appState.user.role)

  // Fetch events from backend
  const fetchEvents = useCallback(async () => {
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
  }, [appState.user, canCreateEvents])

  useEffect(() => {
    fetchEvents()
  }, [fetchEvents])

  // Refresh events when screen comes into focus (e.g., after creating an event)
  useFocusEffect(
    useCallback(() => {
      // Only refresh if we're coming back from another screen
      // and not on initial mount
      if (!loading) {
        fetchEvents()
      }
    }, [loading, fetchEvents])
  )

  const onRefresh = () => {
    setRefreshing(true)
    fetchEvents()
  }

  const handleJoinEvent = async (event: Event) => {
    console.log("Join/Cancel event:", event)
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
      console.log("Error joining/canceling event:", error)
      Alert.alert('Error', error.message || 'Failed to process registration')
    }
  }

  const handleCreateEvent = () => {
    navigation.navigate('CreateEvent')
  }

  const handleEventPress = (event: Event) => {
    navigation.navigate('EventDetails', { eventId: event.id })
  }

  const switchTab = (tab: EventTabType) => {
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

  const renderEventCard = ({ item }: { item: Event }) => (
    <EventCard
      event={item}
      onPress={() => handleEventPress(item)}
      onJoinPress={handleJoinEvent}
    />
  )

  const currentEvents = selectedTab === 'joined' ? joinedEvents : 
                        selectedTab === 'created' ? createdEvents : events

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[designSystem.colors.dark, '#0a0a0a']}
        style={StyleSheet.absoluteFillObject}
      />

      <EventsHeader 
        canCreateEvents={!!canCreateEvents}
        onCreatePress={handleCreateEvent}
      />

      <EventTabs
        selectedTab={selectedTab}
        onTabChange={switchTab}
        showCreatedTab={canCreateEvents}
      />

      {/* Content */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={designSystem.colors.primary} />
        </View>
      ) : (
        <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
          {currentEvents.length === 0 ? (
            <EventEmptyState tabType={selectedTab} />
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
              scrollEventThrottle={16}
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: verticalScale(100),
    gap: verticalScale(12),
  },
})