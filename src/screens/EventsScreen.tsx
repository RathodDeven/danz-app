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
import { useAuth } from '../contexts/AuthContext'
import { type Event, eventAPI } from '../services/api'
import { designSystem } from '../styles/designSystem'
import { verticalScale } from '../styles/responsive'

export const EventsScreen = () => {
  const navigation = useNavigation<any>()
  const { user } = useAuth()
  
  // State
  const [selectedTab, setSelectedTab] = useState<EventTabType>('upcoming')
  const [events, setEvents] = useState<Event[]>([])
  const [joinedEvents, setJoinedEvents] = useState<Event[]>([])
  const [pastEvents, setPastEvents] = useState<Event[]>([])
  const [createdEvents, setCreatedEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  
  // Animations
  const fadeAnim = useRef(new Animated.Value(1)).current
  const scrollY = useRef(new Animated.Value(0)).current

  // Check if user can create events (manager or admin)
  const canCreateEvents = user?.role && ['manager', 'admin'].includes(user.role)

  // Fetch events from backend
  const fetchEvents = useCallback(async (isRefresh = false) => {
    try {
      if (!isRefresh) {
        setLoading(true)
      }
      const promises = [
        eventAPI.getEvents(),
        user ? eventAPI.getUserEvents() : Promise.resolve({ events: [] }),
        eventAPI.getPastEvents(),
      ]
      
      // Add created events fetch for managers/admins
      if (canCreateEvents) {
        promises.push(eventAPI.getMyCreatedEvents())
      }
      
      const results = await Promise.all(promises)
      
      setEvents(results[0].events)
      setJoinedEvents(results[1].events)
      setPastEvents(results[2].events)
      if (canCreateEvents && results[3]) {
        setCreatedEvents(results[3].events)
      }
    } catch (error) {
      console.error('Error fetching events:', error)
      Alert.alert('Error', 'Failed to load events. Please try again.')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [user?.privy_id, canCreateEvents])

  // Initial load
  useEffect(() => {
    fetchEvents()
  }, [])

  // Refresh events when screen comes into focus (e.g., after creating an event)
  useFocusEffect(
    useCallback(() => {
      // Only refresh if we're coming back from another screen
      // and not on initial mount
      const unsubscribe = navigation.addListener('focus', () => {
        if (!loading) {
          fetchEvents(true)
        }
      })
      
      return unsubscribe
    }, [navigation])
  )

  const onRefresh = () => {
    setRefreshing(true)
    fetchEvents(true)
  }


  const handleCreateEvent = () => {
    navigation.navigate('CreateEvent')
  }

  const handleEventPress = (event: Event) => {
    // Pass both eventId and full event data
    navigation.navigate('EventDetails', { eventId: event.id, eventData: event })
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
    />
  )

  const currentEvents = selectedTab === 'joined' ? joinedEvents : 
                        selectedTab === 'past' ? pastEvents :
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