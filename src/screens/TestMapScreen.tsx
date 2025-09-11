import { Feather } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import React, { useEffect, useState } from 'react'
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { OpenStreetMapView } from '../components/OpenStreetMapView'
import { useThemedStyles } from '../hooks/useThemedStyles'
import { moderateScale, scale, verticalScale } from '../styles/responsive'
import { getCurrentLocation, type Coordinates } from '../utils/locationUtils'

// Test data for demo events
const DEMO_EVENTS = [
  {
    id: '1',
    title: 'Salsa Night',
    description: '2.5km away',
    latitude: 34.0522,
    longitude: -118.2437,
  },
  {
    id: '2',
    title: 'Hip Hop Workshop',
    description: '4.1km away',
    latitude: 34.0622,
    longitude: -118.2537,
  },
  {
    id: '3',
    title: 'Contemporary Dance',
    description: '1.8km away',
    latitude: 34.0422,
    longitude: -118.2337,
  },
]

export const TestMapScreen: React.FC = () => {
  const navigation = useNavigation<any>()
  const { styles: themedStyles, colors } = useThemedStyles()
  const [userLocation, setUserLocation] = useState<Coordinates | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadLocation()
  }, [])

  const loadLocation = async () => {
    const location = await getCurrentLocation()
    if (location) {
      setUserLocation(location)
    } else {
      // Default to Los Angeles if location permission denied
      setUserLocation({
        latitude: 34.0522,
        longitude: -118.2437,
      })
    }
    setLoading(false)
  }

  const handleMarkerPress = (eventId: string) => {
    const event = DEMO_EVENTS.find(e => e.id === eventId)
    if (event) {
      alert(`Selected: ${event.title}\n${event.description}`)
    }
  }

  if (loading || !userLocation) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Feather name="arrow-left" size={scale(24)} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={[themedStyles.title, styles.headerTitle]}>Map Test</Text>
          <View style={{ width: scale(24) }} />
        </View>
        <View style={styles.centerContent}>
          <Text style={themedStyles.text}>Loading map...</Text>
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Feather name="arrow-left" size={scale(24)} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={[themedStyles.title, styles.headerTitle]}>OpenStreetMap Test</Text>
        <View style={{ width: scale(24) }} />
      </View>

      <View style={styles.mapContainer}>
        <OpenStreetMapView
          style={styles.map}
          latitude={userLocation.latitude}
          longitude={userLocation.longitude}
          zoom={13}
          markers={DEMO_EVENTS.map(event => ({
            id: event.id,
            latitude: event.latitude,
            longitude: event.longitude,
            title: event.title,
            description: event.description,
          }))}
          showUserLocation={true}
          onMarkerPress={handleMarkerPress}
        />
      </View>

      <View style={styles.info}>
        <Text style={[themedStyles.subtitle, styles.infoTitle]}>OpenStreetMap Features:</Text>
        <Text style={[themedStyles.text, styles.infoItem]}>✓ Free and open-source</Text>
        <Text style={[themedStyles.text, styles.infoItem]}>✓ No API key required</Text>
        <Text style={[themedStyles.text, styles.infoItem]}>✓ Works on iOS, Android, and Web</Text>
        <Text style={[themedStyles.text, styles.infoItem]}>✓ Interactive markers</Text>
        <Text style={[themedStyles.text, styles.infoItem]}>✓ User location support</Text>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1C1C1E',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(16),
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  backButton: {
    padding: scale(4),
  },
  headerTitle: {
    fontSize: moderateScale(20),
    fontWeight: '600',
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapContainer: {
    flex: 1,
    margin: scale(16),
    borderRadius: scale(12),
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  map: {
    flex: 1,
  },
  info: {
    padding: scale(16),
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  infoTitle: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    marginBottom: verticalScale(12),
  },
  infoItem: {
    fontSize: moderateScale(14),
    marginVertical: verticalScale(4),
    opacity: 0.8,
  },
})