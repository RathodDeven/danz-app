import { useEffect, useState } from 'react'
import { AppState, type AppStateStatus } from 'react-native'
import { type Coordinates, getCurrentLocation, isLocationServicesEnabled } from '../utils/locationUtils'

export const useUserLocation = () => {
  const [userLocation, setUserLocation] = useState<Coordinates | null>(null)
  const [locationLoading, setLocationLoading] = useState(true)
  const [locationError, setLocationError] = useState<string | null>(null)

  const fetchLocation = async () => {
    try {
      setLocationLoading(true)
      setLocationError(null)
      
      const servicesEnabled = await isLocationServicesEnabled()
      if (!servicesEnabled) {
        setLocationError('Location services are disabled')
        setLocationLoading(false)
        return
      }

      const location = await getCurrentLocation()
      if (location) {
        setUserLocation(location)
      } else {
        setLocationError('Unable to get location')
      }
    } catch (error) {
      console.error('Error getting location:', error)
      setLocationError('Failed to get location')
    } finally {
      setLocationLoading(false)
    }
  }

  useEffect(() => {
    // Get location on mount
    fetchLocation()

    // Refresh location when app comes to foreground
    const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active') {
        fetchLocation()
      }
    })

    return () => {
      subscription.remove()
    }
  }, [])

  return {
    userLocation,
    locationLoading,
    locationError,
    refreshLocation: fetchLocation,
  }
}