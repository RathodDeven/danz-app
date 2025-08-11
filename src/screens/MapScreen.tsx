import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ScrollView,
  Alert,
  SafeAreaView,
  StatusBar,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import * as Haptics from 'expo-haptics';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../contexts/AppContext';
import { useTheme } from '../contexts/ThemeContext';
import { designSystem } from '../styles/designSystem';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export const MapScreen: React.FC = () => {
  const { state, setUserLocation, selectEvent } = useApp();
  const { theme } = useTheme();
  const navigation = useNavigation();
  const [selectedFilter, setSelectedFilter] = useState<string>('now');
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [locationPermission, setLocationPermission] = useState<boolean>(false);
  const [showFullList, setShowFullList] = useState<boolean>(false);
  
  // Animation values for map shrinking
  const scrollY = useRef(new Animated.Value(0)).current;
  const mapHeight = useRef(new Animated.Value(250)).current;

  const filters = [
    { id: 'now', label: 'Now' },
    { id: 'today', label: 'Today' },
    { id: 'week', label: 'This Week' },
  ];

  const distanceFilters = [
    { id: 'near', label: '< 1 mile' },
    { id: 'medium', label: '< 5 miles' },
    { id: 'far', label: 'Any distance' },
  ];

  const priceFilters = [
    { id: 'free', label: 'Free' },
    { id: 'cheap', label: '< $20' },
    { id: 'any', label: 'Any price' },
  ];

  useEffect(() => {
    requestLocationPermission();
    
    // Set up scroll listener for map height animation
    const listener = scrollY.addListener(({ value }) => {
      // Shrink map as user scrolls (from 250 to 150)
      const newHeight = Math.max(150, 250 - value * 0.5);
      mapHeight.setValue(newHeight);
    });
    
    return () => {
      scrollY.removeListener(listener);
    };
  }, []);

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        setLocationPermission(true);
        getCurrentLocation();
      } else {
        Alert.alert(
          'Location Access',
          'Enable location access to find events near you!',
          [
            { text: 'Not now', style: 'cancel' },
            { text: 'Enable', onPress: () => requestLocationPermission() },
          ]
        );
      }
    } catch (error) {
      console.error('Error requesting location permission:', error);
    }
  };

  const getCurrentLocation = async () => {
    try {
      const location = await Location.getCurrentPositionAsync({});
      setUserLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
    } catch (error) {
      console.error('Error getting current location:', error);
    }
  };

  // Mock map data - in production this would be a real map component
  const mockMapEvents = state.events.map((event, index) => ({
    ...event,
    coordinates: {
      latitude: 37.7749 + (Math.random() - 0.5) * 0.1,
      longitude: -122.4194 + (Math.random() - 0.5) * 0.1,
    },
    distance: `${(Math.random() * 5 + 0.5).toFixed(1)} mi`,
    heatLevel: Math.floor(Math.random() * 3) + 1, // 1-3 heat level
  }));

  const renderLocationHeader = () => (
    <View style={styles.locationHeader}>
      <LinearGradient
        colors={['rgba(255, 110, 199, 0.1)', 'rgba(185, 103, 255, 0.1)']}
        style={styles.locationGradient}
      >
        <View style={styles.locationContent}>
          <View style={styles.locationInfo}>
            <Ionicons name="location" size={20} color={designSystem.colors.primary} />
            <Text style={styles.locationText}>
              {locationPermission ? 'San Francisco, CA' : 'Enable location for better results'}
            </Text>
          </View>
          <TouchableOpacity style={styles.refreshButton} onPress={getCurrentLocation}>
            <MaterialCommunityIcons name="refresh" size={20} color={designSystem.colors.textSecondary} />
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </View>
  );

  const renderFilters = () => (
    <View style={styles.filtersContainer}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.filterGroup}>
          <Text style={styles.filterGroupTitle}>Time</Text>
          <View style={styles.filterChips}>
            {filters.map((filter) => (
              <TouchableOpacity
                key={filter.id}
                style={[
                  styles.filterChip,
                  selectedFilter === filter.id && styles.filterChipSelected
                ]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setSelectedFilter(filter.id);
                }}
              >
                <Text style={[
                  styles.filterText,
                  selectedFilter === filter.id && styles.filterTextSelected
                ]}>
                  {filter.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.filterGroup}>
          <Text style={styles.filterGroupTitle}>Distance</Text>
          <View style={styles.filterChips}>
            {distanceFilters.map((filter) => (
              <TouchableOpacity key={filter.id} style={styles.filterChip}>
                <Text style={styles.filterText}>{filter.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.filterGroup}>
          <Text style={styles.filterGroupTitle}>Price</Text>
          <View style={styles.filterChips}>
            {priceFilters.map((filter) => (
              <TouchableOpacity key={filter.id} style={styles.filterChip}>
                <Text style={styles.filterText}>{filter.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );

  const renderMapView = () => (
    <Animated.View style={[styles.mapContainer, { height: showFullList ? 0 : mapHeight }]}>
      {/* Mock Map View */}
      <LinearGradient
        colors={[designSystem.colors.background, designSystem.colors.surface]}
        style={styles.mockMap}
      >
        <View style={styles.mapOverlay}>
          <Text style={styles.mapTitle}>Dance Events Near You</Text>
          <Text style={styles.mapSubtitle}>Tap on pins to see details</Text>
          
          {/* Mock Event Pins */}
          {mockMapEvents.slice(0, 6).map((event, index) => (
            <TouchableOpacity
              key={event.id}
              style={[
                styles.eventPin,
                {
                  top: `${20 + (index * 12)}%`,
                  left: `${15 + (index * 15)}%`,
                }
              ]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                setSelectedEvent(event);
              }}
            >
              <View style={[
                styles.pin,
                { opacity: event.heatLevel * 0.3 + 0.4 }
              ]}>
                <MaterialCommunityIcons 
                  name="music-note" 
                  size={16} 
                  color="white" 
                />
              </View>
              {event.heatLevel >= 2 && <View style={styles.heatRing} />}
            </TouchableOpacity>
          ))}
          
          {/* User Location Pin */}
          {locationPermission && (
            <View style={styles.userPin}>
              <View style={styles.userPinInner}>
                <Ionicons name="person" size={12} color="white" />
              </View>
            </View>
          )}
        </View>
      </LinearGradient>
      
      {/* Map Legend */}
      <View style={styles.mapLegend}>
        <BlurView intensity={20} style={styles.legendContent}>
          <View style={styles.legendItem}>
            <View style={styles.legendPin} />
            <Text style={styles.legendText}>Dance Events</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={styles.legendHeatPin} />
            <Text style={styles.legendText}>High Activity</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={styles.legendUserPin} />
            <Text style={styles.legendText}>Your Location</Text>
          </View>
        </BlurView>
      </View>
    </Animated.View>
  );

  const renderEventsList = () => (
    <View style={styles.eventsListContainer}>
      <View style={styles.eventsListHeader}>
        <Text style={styles.eventsListTitle}>Nearby Events ({mockMapEvents.length})</Text>
        <TouchableOpacity onPress={() => setShowFullList(!showFullList)}>
          <Text style={styles.listViewToggle}>{showFullList ? 'Show Map' : 'Full List'}</Text>
        </TouchableOpacity>
      </View>
      
      <Animated.ScrollView 
        style={styles.eventsList} 
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}>
        {mockMapEvents.map((event) => (
          <TouchableOpacity
            key={event.id}
            style={[
              styles.eventListItem,
              selectedEvent?.id === event.id && styles.eventListItemSelected
            ]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              selectEvent(event);
            }}
          >
            <View style={styles.eventListImage}>
              <LinearGradient
                colors={['rgba(255, 110, 199, 0.3)', 'rgba(185, 103, 255, 0.3)']}
                style={styles.eventListImageGradient}
              >
                <MaterialCommunityIcons name="music-note" size={20} color="white" />
              </LinearGradient>
            </View>
            
            <View style={styles.eventListContent}>
              <Text style={styles.eventListTitle}>{event.title}</Text>
              <Text style={styles.eventListDetails}>
                📅 {event.date} • ⏰ {event.time}
              </Text>
              <Text style={styles.eventListLocation}>
                📍 {event.distance} away • {event.location.split(',')[0]}
              </Text>
              
              <View style={styles.eventListFooter}>
                <Text style={styles.eventListReward}>🪙 +{event.reward} $DANZ</Text>
                <Text style={styles.eventListParticipants}>👥 {event.participants}</Text>
                {event.heatLevel >= 2 && (
                  <View style={styles.hotBadge}>
                    <Text style={styles.hotBadgeText}>🔥 HOT</Text>
                  </View>
                )}
              </View>
            </View>
            
            <Ionicons name="chevron-forward" size={16} color={designSystem.colors.textSecondary} />
          </TouchableOpacity>
        ))}
      </Animated.ScrollView>
    </View>
  );

  const renderSelectedEventPreview = () => {
    if (!selectedEvent) return null;
    
    return (
      <View style={styles.selectedEventContainer}>
        <BlurView intensity={40} style={styles.selectedEventContent}>
          <View style={styles.selectedEventHeader}>
            <Text style={styles.selectedEventTitle}>{selectedEvent.title}</Text>
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setSelectedEvent(null)}
            >
              <Ionicons name="close" size={20} color={designSystem.colors.textSecondary} />
            </TouchableOpacity>
          </View>
          
          <Text style={styles.selectedEventDetails}>
            📅 {selectedEvent.date} • ⏰ {selectedEvent.time}
          </Text>
          <Text style={styles.selectedEventLocation}>
            📍 {selectedEvent.distance} away • {selectedEvent.location}
          </Text>
          
          <View style={styles.selectedEventActions}>
            <TouchableOpacity
              style={styles.previewButton}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                selectEvent(selectedEvent);
                navigation.navigate('EventDetails' as never, { event: selectedEvent });
              }}
            >
              <LinearGradient
                colors={[designSystem.colors.primary, designSystem.colors.secondary]}
                style={styles.previewButtonGradient}
              >
                <Text style={styles.previewButtonText}>View Details</Text>
              </LinearGradient>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.directionsButton}>
              <Ionicons name="navigate" size={16} color={designSystem.colors.accent} />
              <Text style={styles.directionsText}>Directions</Text>
            </TouchableOpacity>
          </View>
        </BlurView>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor={theme.colors.background} />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Map</Text>
        <Text style={styles.headerSubtitle}>Find events happening around you</Text>
      </View>
      
      {renderLocationHeader()}
      {renderFilters()}
      {renderMapView()}
      {renderEventsList()}
      {renderSelectedEventPreview()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: designSystem.colors.background,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: designSystem.colors.text,
  },
  headerSubtitle: {
    fontSize: 16,
    color: designSystem.colors.textSecondary,
    marginTop: 4,
  },
  locationHeader: {
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  locationGradient: {
    borderRadius: 16,
    padding: 16,
  },
  locationContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  locationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  locationText: {
    fontSize: 14,
    color: designSystem.colors.text,
    fontWeight: '500',
  },
  refreshButton: {
    padding: 4,
  },
  filtersContainer: {
    marginBottom: 16,
  },
  filterGroup: {
    marginRight: 20,
    paddingLeft: 24,
  },
  filterGroupTitle: {
    fontSize: 12,
    color: designSystem.colors.textSecondary,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  filterChips: {
    flexDirection: 'row',
    gap: 8,
  },
  filterChip: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  filterChipSelected: {
    backgroundColor: 'rgba(255, 110, 199, 0.2)',
    borderWidth: 1,
    borderColor: designSystem.colors.primary,
  },
  filterText: {
    fontSize: 12,
    color: designSystem.colors.textSecondary,
    fontWeight: '500',
  },
  filterTextSelected: {
    color: designSystem.colors.primary,
  },
  mapContainer: {
    marginHorizontal: 24,
    marginBottom: 24,
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
  },
  mockMap: {
    flex: 1,
  },
  mapOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  mapTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: designSystem.colors.text,
    marginBottom: 4,
  },
  mapSubtitle: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
  },
  eventPin: {
    position: 'absolute',
  },
  pin: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: designSystem.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: designSystem.colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
  },
  heatRing: {
    position: 'absolute',
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: designSystem.colors.primary,
    opacity: 0.3,
    top: -8,
    left: -8,
  },
  userPin: {
    position: 'absolute',
    bottom: '30%',
    right: '20%',
  },
  userPinInner: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: designSystem.colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapLegend: {
    position: 'absolute',
    top: 16,
    left: 16,
    borderRadius: 12,
    overflow: 'hidden',
  },
  legendContent: {
    padding: 12,
    gap: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendPin: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: designSystem.colors.primary,
  },
  legendHeatPin: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: designSystem.colors.primary,
    borderWidth: 1,
    borderColor: designSystem.colors.primary,
  },
  legendUserPin: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: designSystem.colors.accent,
  },
  legendText: {
    fontSize: 10,
    color: designSystem.colors.textSecondary,
  },
  eventsListContainer: {
    flex: 1,
    paddingHorizontal: 24,
  },
  eventsListHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  eventsListTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: designSystem.colors.text,
  },
  listViewToggle: {
    fontSize: 14,
    color: designSystem.colors.primary,
    fontWeight: '500',
  },
  eventsList: {
    flex: 1,
  },
  eventListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  eventListItemSelected: {
    borderWidth: 1,
    borderColor: designSystem.colors.primary,
    backgroundColor: 'rgba(255, 110, 199, 0.1)',
  },
  eventListImage: {
    marginRight: 16,
  },
  eventListImageGradient: {
    width: 50,
    height: 50,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  eventListContent: {
    flex: 1,
  },
  eventListTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: designSystem.colors.text,
    marginBottom: 4,
  },
  eventListDetails: {
    fontSize: 12,
    color: designSystem.colors.textSecondary,
    marginBottom: 4,
  },
  eventListLocation: {
    fontSize: 12,
    color: designSystem.colors.textSecondary,
    marginBottom: 8,
  },
  eventListFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  eventListReward: {
    fontSize: 12,
    color: designSystem.colors.success,
    fontWeight: '600',
  },
  eventListParticipants: {
    fontSize: 12,
    color: designSystem.colors.textSecondary,
  },
  hotBadge: {
    backgroundColor: designSystem.colors.primary,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  hotBadgeText: {
    fontSize: 8,
    color: 'white',
    fontWeight: 'bold',
  },
  selectedEventContainer: {
    position: 'absolute',
    bottom: 100,
    left: 24,
    right: 24,
    borderRadius: 20,
    overflow: 'hidden',
  },
  selectedEventContent: {
    padding: 20,
  },
  selectedEventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  selectedEventTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: designSystem.colors.text,
    flex: 1,
    marginRight: 12,
  },
  closeButton: {
    padding: 4,
  },
  selectedEventDetails: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
    marginBottom: 4,
  },
  selectedEventLocation: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
    marginBottom: 16,
  },
  selectedEventActions: {
    flexDirection: 'row',
    gap: 12,
  },
  previewButton: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  previewButtonGradient: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  previewButtonText: {
    fontSize: 14,
    color: 'white',
    fontWeight: '600',
  },
  directionsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(1, 255, 247, 0.1)',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  directionsText: {
    fontSize: 14,
    color: designSystem.colors.accent,
    fontWeight: '500',
  },
});