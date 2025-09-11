import { Feather, Ionicons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import type React from 'react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { EventCard } from '../components/events/EventCard'
import { MapViewCompat, MarkerCompat } from '../components/MapViewCompat'
import { useEventsNearLocation } from '../hooks/queries/useEventQueries'
import { useThemedStyles } from '../hooks/useThemedStyles'
import { moderateScale, scale, verticalScale } from '../styles/responsive'
import { type Coordinates, formatDistance, getCurrentLocation } from '../utils/locationUtils'

type ViewMode = 'list' | 'map'

interface EventWithDistance {
  event: any
  distance: number
}

export const FindEventsNearYouScreen: React.FC = () => {
  const navigation = useNavigation<any>()
  const { styles: themedStyles, colors } = useThemedStyles()

  const [viewMode, setViewMode] = useState<ViewMode>('list')
  const [userLocation, setUserLocation] = useState<Coordinates | null>(null)
  const [locationLoading, setLocationLoading] = useState(true)
  const [maxDistance, setMaxDistance] = useState(10) // Default 10km radius
  const [refreshing, setRefreshing] = useState(false)

  const {
    data: eventsData,
    isLoading: eventsLoading,
    refetch,
  } = useEventsNearLocation(userLocation?.latitude, userLocation?.longitude, maxDistance)

  const events = eventsData?.events

  // Get user location on mount
  useEffect(() => {
    loadUserLocation()
  }, [])

  const loadUserLocation = async () => {
    setLocationLoading(true)
    const location = await getCurrentLocation()
    if (location) {
      setUserLocation(location)
    } else {
      Alert.alert(
        'Location Required',
        'We need your location to show events near you. Please enable location services.',
        [
          { text: 'Cancel', onPress: () => navigation.goBack() },
          { text: 'Try Again', onPress: loadUserLocation },
        ],
      )
    }
    setLocationLoading(false)
  }

  // Events are already filtered and sorted by distance from the backend
  const eventsWithDistance = useMemo(() => {
    if (!events) return []

    return events.map(event => ({
      event,
      distance: event.distance || 0,
    }))
  }, [events])

  const handleRefresh = useCallback(async () => {
    setRefreshing(true)
    await Promise.all([refetch(), loadUserLocation()])
    setRefreshing(false)
  }, [refetch])

  const renderEventCard = ({ item }: { item: EventWithDistance }) => (
    <View style={styles.cardWrapper}>
      <EventCard
        event={item.event}
        onPress={() => navigation.navigate('EventDetails', { eventId: item.event.id })}
      />
      <View style={styles.distanceBadge}>
        <Feather name="navigation" size={scale(12)} color="#FFFFFF" />
        <Text style={styles.distanceText}>{formatDistance(item.distance)}</Text>
      </View>
    </View>
  )

  const renderDistanceFilter = () => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.filterContainer}
      contentContainerStyle={styles.filterContent}
    >
      {[5, 10, 25, 50, 100, 0].map(distance => (
        <TouchableOpacity
          key={distance}
          onPress={() => setMaxDistance(distance)}
          style={[styles.filterChip, maxDistance === distance && styles.filterChipActive]}
        >
          <Text
            style={[styles.filterChipText, maxDistance === distance && styles.filterChipTextActive]}
          >
            {distance === 0 ? 'All' : `${distance}km`}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  )

  const renderMapView = () => {
    if (!userLocation) return null

    const mapRegion = {
      latitude: userLocation.latitude,
      longitude: userLocation.longitude,
      latitudeDelta: maxDistance * 0.02,
      longitudeDelta: maxDistance * 0.02,
    }

    return (
      <MapViewCompat
        style={styles.map}
        initialRegion={mapRegion}
        showsUserLocation
        showsMyLocationButton
      >
        {eventsWithDistance.map(({ event, distance }) => {
          // Only render markers for events with valid coordinates
          if (!event.location_latitude || !event.location_longitude) return null
          
          return (
            <MarkerCompat
              key={event.id}
              coordinate={{
                latitude: Number(event.location_latitude),
                longitude: Number(event.location_longitude),
              }}
              title={event.title}
              description={`${formatDistance(distance)} away`}
              onCalloutPress={() => navigation.navigate('EventDetails', { eventId: event.id })}
            />
          )
        })}
      </MapViewCompat>
    )
  }

  const renderListView = () => (
    <FlatList
      data={eventsWithDistance}
      renderItem={renderEventCard}
      keyExtractor={item => item.event.id}
      contentContainerStyle={styles.listContent}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          tintColor={colors.primary}
        />
      }
      ListEmptyComponent={
        <View style={styles.emptyState}>
          <Ionicons name="location-outline" size={scale(48)} color={colors.textSecondary} />
          <Text style={[themedStyles.text, styles.emptyTitle]}>No events nearby</Text>
          <Text style={[themedStyles.textSecondary, styles.emptyText]}>
            Try increasing the search radius or check back later
          </Text>
        </View>
      }
    />
  )

  if (locationLoading || eventsLoading) {
    return (
      <View style={styles.container}>
        <View style={[styles.header]}>
          <View style={styles.headerTop}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Feather name="arrow-left" size={scale(24)} color={colors.text} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Events Near You</Text>
            <View style={{ width: scale(32) }} />
          </View>
        </View>
        <View style={[styles.centerContent, { flex: 1 }]}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[themedStyles.text, styles.loadingText]}>
            {locationLoading ? 'Getting your location...' : 'Loading events...'}
          </Text>
        </View>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <View style={[styles.header]}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Feather name="arrow-left" size={scale(24)} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Events Near You</Text>
          <View style={styles.viewToggle}>
            <TouchableOpacity
              onPress={() => setViewMode('list')}
              style={[styles.toggleButton, viewMode === 'list' && styles.toggleButtonActive]}
            >
              <Feather name="list" size={scale(18)} color="#FFFFFF" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setViewMode('map')}
              style={[styles.toggleButton, viewMode === 'map' && styles.toggleButtonActive]}
            >
              <Feather name="map" size={scale(18)} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        {renderDistanceFilter()}

        <View style={styles.statsBar}>
          <View style={styles.stat}>
            <Feather name="map-pin" size={scale(14)} color={colors.primary} />
            <Text style={styles.statText}>
              {eventsWithDistance.length} events {maxDistance === 0 ? 'sorted by distance' : `within ${maxDistance}km`}
            </Text>
          </View>
        </View>
      </View>

      {viewMode === 'map' ? renderMapView() : renderListView()}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: '#000000',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(12),
  },
  backButton: {
    padding: scale(4),
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: moderateScale(20),
    fontWeight: '600',
    color: '#FFFFFF',
  },
  viewToggle: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: scale(8),
    padding: scale(2),
  },
  toggleButton: {
    padding: scale(6),
    borderRadius: scale(6),
  },
  toggleButtonActive: {
    backgroundColor: 'rgba(182, 103, 255, 0.3)',
  },
  filterContainer: {
    maxHeight: verticalScale(50),
  },
  filterContent: {
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(8),
  },
  filterChip: {
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(8),
    borderRadius: scale(20),
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginRight: scale(8),
  },
  filterChipActive: {
    backgroundColor: '#B967FF',
  },
  filterChipText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: moderateScale(14),
    fontWeight: '500',
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  statsBar: {
    flexDirection: 'row',
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(8),
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: moderateScale(13),
    marginLeft: scale(6),
  },
  map: {
    flex: 1,
  },
  listContent: {
    paddingVertical: verticalScale(16),
    backgroundColor: '#000000',
  },
  cardWrapper: {
    position: 'relative',
    marginHorizontal: scale(16),
    marginBottom: verticalScale(16),
  },
  distanceBadge: {
    position: 'absolute',
    top: verticalScale(12),
    right: scale(12),
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: scale(8),
    paddingVertical: verticalScale(4),
    borderRadius: scale(12),
  },
  distanceText: {
    color: '#FFFFFF',
    fontSize: moderateScale(12),
    fontWeight: '600',
    marginLeft: scale(4),
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: verticalScale(60),
    paddingHorizontal: scale(32),
  },
  emptyTitle: {
    marginTop: verticalScale(16),
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: '#FFFFFF',
  },
  emptyText: {
    marginTop: verticalScale(8),
    textAlign: 'center',
    fontSize: moderateScale(14),
    color: 'rgba(255, 255, 255, 0.6)',
  },
  loadingText: {
    marginTop: verticalScale(16),
  },
})
