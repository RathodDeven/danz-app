import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Dimensions,
  SafeAreaView,
  StatusBar,
  Animated,
  Alert,
  Platform,
  PixelRatio,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import * as Location from 'expo-location';
import * as Haptics from 'expo-haptics';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../contexts/AppContext';
import { useTheme } from '../contexts/ThemeContext';
import { useGlobalStyles } from '../hooks/useGlobalStyles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Responsive helpers
const guidelineBaseWidth = 375; // iPhone 11 Pro
const guidelineBaseHeight = 812; // iPhone 11 Pro

const horizontalScale = (size: number) => (screenWidth / guidelineBaseWidth) * size;
const verticalScale = (size: number) => (screenHeight / guidelineBaseHeight) * size;
const moderateScale = (size: number, factor = 0.5) => size + (horizontalScale(size) - size) * factor;

// Font scaling
const fontScale = PixelRatio.getFontScale();
const normalize = (size: number) => {
  const newSize = moderateScale(size);
  if (Platform.OS === 'ios') {
    return Math.round(PixelRatio.roundToNearestPixel(newSize));
  } else {
    return Math.round(PixelRatio.roundToNearestPixel(newSize)) - 2;
  }
};

// Device detection
const isSmallDevice = screenWidth < 375;
const isTablet = screenWidth >= 768;
const isProMax = screenHeight >= 926; // iPhone 14 Pro Max and similar

export const DiscoverScreen: React.FC = () => {
  const { state, setUserLocation, selectEvent } = useApp();
  const { theme } = useTheme();
  const { styles: globalStyles } = useGlobalStyles();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isSmallScreen = width < 350;
  
  // Tab state
  const [activeTab, setActiveTab] = useState<'foryou' | 'nearby'>('foryou');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [locationPermission, setLocationPermission] = useState<boolean>(false);
  
  // Animation for tab switching
  const tabAnimation = useRef(new Animated.Value(0)).current;
  const scrollViewRef = useRef<ScrollView>(null);

  const filters = [
    { id: 'all', label: 'All', icon: '🎯' },
    { id: 'today', label: 'Today', icon: '🔥' },
    { id: 'weekend', label: 'Weekend', icon: '🌟' },
    { id: 'classes', label: 'Classes', icon: '💃' },
    { id: 'ecstatic', label: 'Ecstatic', icon: '🌊' },
    { id: 'workshops', label: 'Workshops', icon: '🎭' },
  ];

  const featuredEvents = state.events.filter(event => event.featured);
  const regularEvents = state.events.filter(event => !event.featured);

  const mockFacilitators = [
    {
      id: '1',
      name: 'Sarah Moon',
      avatar: '👸',
      rating: 4.9,
      specialties: ['Ecstatic Dance', 'Contact Improv'],
      events: 47,
      followers: 1234,
    },
    {
      id: '2',
      name: 'Marcus Flow',
      avatar: '🕺',
      rating: 4.8,
      specialties: ['Hip-Hop', 'House'],
      events: 32,
      followers: 892,
    },
    {
      id: '3',
      name: 'Luna Grace',
      avatar: '💃',
      rating: 5.0,
      specialties: ['Contemporary', 'Movement Meditation'],
      events: 28,
      followers: 756,
    },
  ];

  const nearbyEvents = [
    {
      id: 'n1',
      title: 'Sunset Groove Session',
      distance: '0.5 mi',
      time: 'Starting now',
      participants: 23,
      reward: 50,
      location: 'Venice Beach',
      category: 'outdoor',
    },
    {
      id: 'n2',
      title: 'Morning Flow Yoga',
      distance: '1.2 mi',
      time: 'In 30 min',
      participants: 15,
      reward: 30,
      location: 'Griffith Park',
      category: 'yoga',
    },
    {
      id: 'n3',
      title: 'Hip Hop Workshop',
      distance: '2.1 mi',
      time: '2:00 PM',
      participants: 45,
      reward: 75,
      location: 'Downtown Studio',
      category: 'workshop',
    },
  ];

  useEffect(() => {
    // Request location permission for nearby tab
    if (activeTab === 'nearby') {
      requestLocationPermission();
    }
    
    // Animate tab transition
    Animated.spring(tabAnimation, {
      toValue: activeTab === 'foryou' ? 0 : 1,
      tension: 40,
      friction: 8,
      useNativeDriver: true,
    }).start();
  }, [activeTab]);

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        setLocationPermission(true);
        getCurrentLocation();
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
      console.error('Error getting location:', error);
    }
  };

  const handleTabPress = (tab: 'foryou' | 'nearby') => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setActiveTab(tab);
    scrollViewRef.current?.scrollTo({ y: 0, animated: true });
  };

  const handleFilterPress = (filterId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedFilter(filterId);
  };

  const handleEventPress = (event: any) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    selectEvent(event);
    navigation.navigate('EventDetails' as never, { event });
  };

  const renderTabBar = () => (
    <View style={[styles.tabContainer, isTablet && styles.tabContainerTablet]}>
      <View style={[styles.tabBar, isTablet && styles.tabBarTablet]}>
        <TouchableOpacity
          style={[styles.tab]}
          onPress={() => handleTabPress('foryou')}
          activeOpacity={0.8}
        >
          <Text style={[
            styles.tabText,
            { fontSize: normalize(14), color: theme.colors.textSecondary },
            activeTab === 'foryou' && styles.tabTextActive,
            activeTab === 'foryou' && { color: theme.colors.text }
          ]}>
            FOR YOU
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab]}
          onPress={() => handleTabPress('nearby')}
          activeOpacity={0.8}
        >
          <Text style={[
            styles.tabText,
            { fontSize: normalize(14), color: theme.colors.textSecondary },
            activeTab === 'nearby' && styles.tabTextActive,
            activeTab === 'nearby' && { color: theme.colors.text }
          ]}>
            NEARBY
          </Text>
        </TouchableOpacity>
      </View>
      
      {/* Animated indicator */}
      <Animated.View
        style={[
          styles.tabIndicator,
          {
            width: isTablet ? horizontalScale(200) : (screenWidth / 2 - horizontalScale(24)),
            transform: [{
              translateX: tabAnimation.interpolate({
                inputRange: [0, 1],
                outputRange: [0, isTablet ? horizontalScale(200) : screenWidth / 2],
              }),
            }],
          },
        ]}
      >
        <LinearGradient
          colors={theme.gradients.primary}
          style={styles.tabIndicatorGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        />
      </Animated.View>
    </View>
  );

  const renderSearchHeader = () => (
    <View style={styles.searchContainer}>
      <View style={[styles.searchInputContainer, { backgroundColor: theme.colors.card }]}>
        <Ionicons name="search" size={moderateScale(20)} color={theme.colors.textSecondary} />
        <TextInput
          style={[styles.searchInput, { color: theme.colors.text }]}
          placeholder={activeTab === 'foryou' ? "Search events, facilitators..." : "Search nearby events..."}
          placeholderTextColor={theme.colors.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={moderateScale(20)} color={theme.colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const renderFilters = () => (
    <View style={styles.filtersContainer}>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.filtersScroll}
      >
        {filters.map((filter) => (
          <TouchableOpacity
            key={filter.id}
            style={[
              styles.filterChip,
              { backgroundColor: theme.colors.card },
              selectedFilter === filter.id && { 
                backgroundColor: theme.colors.primary + '20',
                borderWidth: 1,
                borderColor: theme.colors.primary,
              }
            ]}
            onPress={() => handleFilterPress(filter.id)}
          >
            <Text style={styles.filterEmoji}>{filter.icon}</Text>
            <Text style={[
              styles.filterText,
              { color: selectedFilter === filter.id ? theme.colors.primary : theme.colors.textSecondary }
            ]}>
              {filter.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderForYouContent = () => (
    <>
      {/* Personalized Recommendations */}
      <View style={styles.sectionContainer}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Recommended for You ✨
          </Text>
          <Text style={[styles.sectionSubtitle, { color: theme.colors.textSecondary }]}>
            Based on your dance style
          </Text>
        </View>
        
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.eventsScroll}
        >
          {featuredEvents.slice(0, isSmallDevice ? 3 : 5).map((event) => (
            <TouchableOpacity
              key={event.id}
              style={[styles.featuredEventCard, { backgroundColor: theme.colors.card }]}
              onPress={() => handleEventPress(event)}
            >
              <LinearGradient
                colors={theme.gradients.primary}
                style={styles.eventImageGradient}
              >
                <MaterialCommunityIcons name="music-note" size={moderateScale(40)} color="white" />
              </LinearGradient>
              
              <View style={styles.eventInfo}>
                <Text 
                  style={[styles.eventTitle, { color: theme.colors.text }]}
                  numberOfLines={isSmallDevice ? 1 : 2}
                >
                  {event.title}
                </Text>
                <Text 
                  style={[styles.eventFacilitator, { color: theme.colors.textSecondary }]}
                  numberOfLines={1}
                >
                  by @{event.facilitator?.name}
                </Text>
                <Text 
                  style={[styles.eventTime, { color: theme.colors.textSecondary }]}
                  numberOfLines={1}
                >
                  ⏰ {event.time} • 📍 {event.location.split(',')[0]}
                </Text>
                
                <View style={styles.eventFooter}>
                  <View style={styles.eventStats}>
                    <Text style={[styles.eventReward, { color: theme.colors.success }]}>
                      🪙 +{event.reward} DANZ
                    </Text>
                    <Text style={[styles.eventParticipants, { color: theme.colors.textSecondary }]}>
                      👥 {event.participants}
                    </Text>
                  </View>
                  <View style={[styles.eventBadge, { backgroundColor: theme.colors.primary }]}>
                    <Text style={styles.eventBadgeText}>HOT</Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Top Facilitators */}
      <View style={styles.sectionContainer}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Top Facilitators 👑
          </Text>
          <Text style={[styles.sectionSubtitle, { color: theme.colors.textSecondary }]}>
            Follow your favorites
          </Text>
        </View>
        
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.facilitatorsScroll}
        >
          {mockFacilitators.map((facilitator) => (
            <TouchableOpacity 
              key={facilitator.id} 
              style={[styles.facilitatorCard, { backgroundColor: theme.colors.card }]}
            >
              <View style={styles.facilitatorHeader}>
                <View style={styles.facilitatorAvatarContainer}>
                  <Text style={styles.facilitatorAvatar}>{facilitator.avatar}</Text>
                  <TouchableOpacity style={styles.addButton} activeOpacity={0.8}>
                    <LinearGradient
                      colors={theme.gradients.primary}
                      style={styles.addButtonGradient}
                    >
                      <Ionicons name="add" size={moderateScale(16)} color="white" />
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
                <View style={[styles.facilitatorRating, { backgroundColor: theme.colors.accent + '20' }, isSmallDevice && { display: 'none' }]}>
                  <Ionicons name="star" size={normalize(12)} color={theme.colors.accent} />
                  <Text style={[styles.ratingText, { color: theme.colors.accent }]}>
                    {facilitator.rating}
                  </Text>
                </View>
              </View>
              
              <Text style={[styles.facilitatorName, { color: theme.colors.text }]}>
                {facilitator.name}
              </Text>
              <Text style={[styles.facilitatorSpecialties, { color: theme.colors.textSecondary }]}>
                {facilitator.specialties.join(' • ')}
              </Text>
              
              <View style={styles.facilitatorStats}>
                <Text style={[styles.facilitatorStat, { color: theme.colors.textSecondary }]}>
                  {facilitator.events} events
                </Text>
                <Text style={[styles.facilitatorStat, { color: theme.colors.textSecondary }]}>•</Text>
                <Text style={[styles.facilitatorStat, { color: theme.colors.textSecondary }]}>
                  {facilitator.followers} followers
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Trending Now */}
      <View style={styles.sectionContainer}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Trending Now 🔥
          </Text>
          <Text style={[styles.sectionSubtitle, { color: theme.colors.textSecondary }]}>
            Popular in your community
          </Text>
        </View>
        
        <View style={styles.trendingGrid}>
          {regularEvents.slice(0, isTablet ? 6 : isSmallDevice ? 2 : 4).map((event) => (
            <TouchableOpacity
              key={event.id}
              style={[styles.trendingCard, { backgroundColor: theme.colors.card }]}
              onPress={() => handleEventPress(event)}
            >
              <View style={styles.trendingHeader}>
                <View style={[styles.trendingIcon, { backgroundColor: theme.colors.primary + '20' }]}>
                  <MaterialCommunityIcons name="fire" size={moderateScale(20)} color={theme.colors.primary} />
                </View>
                <View style={[styles.trendingBadge, { backgroundColor: theme.colors.success }]}>
                  <Text style={styles.trendingBadgeText}>+{event.reward}</Text>
                </View>
              </View>
              
              <Text style={[styles.trendingTitle, { color: theme.colors.text }]}>
                {event.title}
              </Text>
              <Text style={[styles.trendingDetails, { color: theme.colors.textSecondary }]}>
                📅 {event.date} • {event.time}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </>
  );

  const renderNearbyContent = () => (
    <>
      {/* Map View Placeholder */}
      <View style={[styles.mapContainer, { backgroundColor: theme.colors.card }]}>
        <LinearGradient
          colors={[theme.colors.primary + '20', theme.colors.secondary + '10']}
          style={styles.mapGradient}
        >
          <MaterialCommunityIcons name="map-marker-radius" size={moderateScale(48)} color={theme.colors.primary} />
          <Text style={[styles.mapText, { color: theme.colors.text }]}>
            {locationPermission ? 'Events near you' : 'Enable location to see nearby events'}
          </Text>
          {!locationPermission && (
            <TouchableOpacity 
              style={[styles.enableLocationBtn, { backgroundColor: theme.colors.primary }]}
              onPress={requestLocationPermission}
            >
              <Text style={styles.enableLocationText}>Enable Location</Text>
            </TouchableOpacity>
          )}
        </LinearGradient>
      </View>

      {/* Distance Filter */}
      <View style={styles.distanceFilterContainer}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.distanceFilters}
        >
          {['< 1 mi', '< 5 mi', '< 10 mi', 'Any'].map((distance) => (
            <TouchableOpacity
              key={distance}
              style={[
                styles.distanceChip,
                { backgroundColor: theme.colors.card },
              ]}
            >
              <Text style={[styles.distanceText, { color: theme.colors.text }]}>
                {distance}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Nearby Events List */}
      <View style={styles.sectionContainer}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Happening Near You 📍
          </Text>
          <Text style={[styles.sectionSubtitle, { color: theme.colors.textSecondary }]}>
            Within 5 miles
          </Text>
        </View>
        
        <View style={styles.nearbyList}>
          {nearbyEvents.map((event) => (
            <TouchableOpacity
              key={event.id}
              style={[styles.nearbyEventCard, { backgroundColor: theme.colors.card }]}
              onPress={() => handleEventPress(event)}
            >
              <View style={styles.nearbyEventLeft}>
                <View style={[styles.nearbyEventIcon, { backgroundColor: theme.colors.primary + '20' }]}>
                  <MaterialCommunityIcons 
                    name={event.category === 'yoga' ? 'yoga' : 'dance-ballroom'} 
                    size={moderateScale(24)} 
                    color={theme.colors.primary} 
                  />
                </View>
                <View style={styles.nearbyEventInfo}>
                  <Text style={[styles.nearbyEventTitle, { color: theme.colors.text }]}>
                    {event.title}
                  </Text>
                  <Text style={[styles.nearbyEventDetails, { color: theme.colors.textSecondary }]}>
                    📍 {event.location} • {event.distance}
                  </Text>
                  <Text style={[styles.nearbyEventTime, { color: theme.colors.primary }]}>
                    {event.time}
                  </Text>
                </View>
              </View>
              
              <View style={styles.nearbyEventRight}>
                <View style={[styles.nearbyRewardBadge, { backgroundColor: theme.colors.success }]}>
                  <Text style={styles.nearbyRewardText}>+{event.reward}</Text>
                </View>
                <Text style={[styles.nearbyParticipants, { color: theme.colors.textSecondary }]}>
                  👥 {event.participants}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Live Now Section */}
      <View style={styles.sectionContainer}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Live Now 🔴
          </Text>
          <Text style={[styles.sectionSubtitle, { color: theme.colors.textSecondary }]}>
            Join events in progress
          </Text>
        </View>
        
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.liveScroll}
        >
          {featuredEvents.slice(0, 3).map((event) => (
            <TouchableOpacity
              key={event.id}
              style={[styles.liveCard, { backgroundColor: theme.colors.card }]}
              onPress={() => handleEventPress(event)}
            >
              <View style={styles.liveIndicator}>
                <View style={styles.liveDot} />
                <Text style={styles.liveText}>LIVE</Text>
              </View>
              
              <LinearGradient
                colors={theme.gradients.secondary}
                style={styles.liveGradient}
              >
                <MaterialCommunityIcons name="account-group" size={moderateScale(32)} color="white" />
                <Text style={styles.liveParticipants}>{event.participants} dancing</Text>
              </LinearGradient>
              
              <View style={styles.liveInfo}>
                <Text style={[styles.liveTitle, { color: theme.colors.text }]}>
                  {event.title}
                </Text>
                <Text style={[styles.liveLocation, { color: theme.colors.textSecondary }]}>
                  📍 {event.location.split(',')[0]}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    </>
  );

  return (
    <SafeAreaView style={[
      styles.container, 
      { 
        backgroundColor: theme.colors.background,
        paddingTop: insets.top,
      }
    ]}>
      <StatusBar barStyle="light-content" backgroundColor={theme.colors.background} />
      
      <View style={[styles.header, isTablet && styles.headerTablet]}>
        <Text style={[globalStyles.h2, { color: theme.colors.text }]}>Discover</Text>
        <TouchableOpacity style={styles.notificationButton}>
          <Ionicons name="notifications-outline" size={moderateScale(24)} color={theme.colors.text} />
          <View style={[styles.notificationDot, { backgroundColor: theme.colors.error }]} />
        </TouchableOpacity>
      </View>

      {renderTabBar()}
      {renderSearchHeader()}
      {renderFilters()}
      
      <ScrollView 
        ref={scrollViewRef}
        style={styles.scrollView} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'foryou' ? renderForYouContent() : renderNearbyContent()}
        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(24),
    paddingVertical: verticalScale(16),
  },
  headerTablet: {
    paddingHorizontal: horizontalScale(48),
    maxWidth: 1024,
    alignSelf: 'center',
    width: '100%',
  },
  notificationButton: {
    position: 'relative',
  },
  notificationDot: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  tabContainer: {
    paddingHorizontal: horizontalScale(24),
    marginBottom: verticalScale(16),
  },
  tabContainerTablet: {
    maxWidth: 400,
    alignSelf: 'center',
  },
  tabBar: {
    flexDirection: 'row',
    marginBottom: verticalScale(8),
  },
  tabBarTablet: {
    maxWidth: 400,
  },
  tab: {
    flex: 1,
    paddingVertical: verticalScale(12),
    alignItems: 'center',
  },
  tabText: {
    fontWeight: '700',
    letterSpacing: 1,
    opacity: 0.5,
  },
  tabTextActive: {
    opacity: 1,
  },
  tabIndicator: {
    height: verticalScale(3),
    borderRadius: 2,
  },
  tabIndicatorGradient: {
    flex: 1,
    borderRadius: 2,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  searchContainer: {
    paddingHorizontal: horizontalScale(24),
    marginBottom: verticalScale(16),
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: moderateScale(16),
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(12),
    gap: horizontalScale(12),
  },
  searchInput: {
    flex: 1,
    fontSize: normalize(16),
  },
  filtersContainer: {
    marginBottom: verticalScale(24),
  },
  filtersScroll: {
    paddingLeft: horizontalScale(24),
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: moderateScale(20),
    paddingHorizontal: horizontalScale(isSmallDevice ? 12 : 16),
    paddingVertical: verticalScale(isSmallDevice ? 8 : 10),
    marginRight: horizontalScale(12),
    gap: horizontalScale(6),
  },
  filterEmoji: {
    fontSize: normalize(14),
  },
  filterText: {
    fontSize: normalize(isSmallDevice ? 12 : 14),
    fontWeight: '500',
  },
  sectionContainer: {
    marginBottom: verticalScale(32),
  },
  sectionHeader: {
    paddingHorizontal: horizontalScale(24),
    marginBottom: verticalScale(16),
  },
  sectionTitle: {
    fontSize: normalize(22),
    fontWeight: 'bold',
  },
  sectionSubtitle: {
    fontSize: normalize(14),
    marginTop: verticalScale(4),
  },
  eventsScroll: {
    paddingLeft: 24,
  },
  featuredEventCard: {
    width: isTablet ? horizontalScale(320) : horizontalScale(280),
    borderRadius: moderateScale(20),
    marginRight: horizontalScale(16),
    overflow: 'hidden',
  },
  eventImageGradient: {
    height: verticalScale(120),
    justifyContent: 'center',
    alignItems: 'center',
  },
  eventInfo: {
    padding: moderateScale(20),
  },
  eventTitle: {
    fontSize: normalize(18),
    fontWeight: '600',
    marginBottom: verticalScale(4),
  },
  eventFacilitator: {
    fontSize: normalize(14),
    marginBottom: verticalScale(8),
  },
  eventTime: {
    fontSize: normalize(isSmallDevice ? 12 : 14),
    marginBottom: verticalScale(16),
  },
  eventFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  eventStats: {
    flex: 1,
  },
  eventReward: {
    fontSize: normalize(14),
    fontWeight: '600',
    marginBottom: verticalScale(4),
  },
  eventParticipants: {
    fontSize: normalize(12),
  },
  eventBadge: {
    paddingHorizontal: horizontalScale(8),
    paddingVertical: verticalScale(4),
    borderRadius: moderateScale(8),
  },
  eventBadgeText: {
    fontSize: normalize(10),
    color: 'white',
    fontWeight: 'bold',
  },
  facilitatorsScroll: {
    paddingLeft: 24,
  },
  facilitatorCard: {
    width: isTablet ? horizontalScale(200) : horizontalScale(180),
    borderRadius: moderateScale(16),
    marginRight: horizontalScale(12),
    padding: moderateScale(16),
  },
  facilitatorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  facilitatorAvatarContainer: {
    position: 'relative',
  },
  facilitatorAvatar: {
    fontSize: moderateScale(48),
  },
  addButton: {
    position: 'absolute',
    top: -4,
    right: -4,
    borderRadius: 12,
    overflow: 'hidden',
  },
  addButtonGradient: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  facilitatorRating: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 8,
    gap: 4,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '600',
  },
  facilitatorName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  facilitatorSpecialties: {
    fontSize: 11,
    marginBottom: 10,
    lineHeight: 16,
  },
  facilitatorStats: {
    flexDirection: 'row',
    gap: 6,
  },
  facilitatorStat: {
    fontSize: 10,
  },
  trendingGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: horizontalScale(24),
    gap: horizontalScale(12),
  },
  trendingCard: {
    width: isTablet 
      ? (Math.min(screenWidth, 768) - horizontalScale(60)) / 3
      : (screenWidth - horizontalScale(60)) / 2,
    padding: moderateScale(16),
    borderRadius: moderateScale(16),
  },
  trendingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  trendingIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  trendingBadge: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 8,
  },
  trendingBadgeText: {
    fontSize: 10,
    color: 'white',
    fontWeight: 'bold',
  },
  trendingTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    lineHeight: 18,
  },
  trendingDetails: {
    fontSize: 12,
  },
  mapContainer: {
    marginHorizontal: horizontalScale(24),
    marginBottom: verticalScale(24),
    borderRadius: moderateScale(20),
    overflow: 'hidden',
    height: verticalScale(200),
    maxWidth: isTablet ? 768 : '100%',
    alignSelf: 'center',
    width: isTablet ? 768 - horizontalScale(48) : '100%',
  },
  mapGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapText: {
    fontSize: 16,
    fontWeight: '500',
    marginTop: 12,
  },
  enableLocationBtn: {
    marginTop: 16,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  enableLocationText: {
    color: 'white',
    fontWeight: '600',
  },
  distanceFilterContainer: {
    marginBottom: 24,
  },
  distanceFilters: {
    paddingHorizontal: 24,
    gap: 12,
  },
  distanceChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    marginRight: 12,
  },
  distanceText: {
    fontSize: 14,
    fontWeight: '500',
  },
  nearbyList: {
    paddingHorizontal: horizontalScale(24),
    gap: verticalScale(12),
  },
  nearbyEventCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: moderateScale(16),
    borderRadius: moderateScale(16),
    marginBottom: verticalScale(12),
  },
  nearbyEventLeft: {
    flexDirection: 'row',
    flex: 1,
    gap: 12,
  },
  nearbyEventIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nearbyEventInfo: {
    flex: 1,
  },
  nearbyEventTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  nearbyEventDetails: {
    fontSize: 12,
    marginBottom: 4,
  },
  nearbyEventTime: {
    fontSize: 12,
    fontWeight: '600',
  },
  nearbyEventRight: {
    alignItems: 'flex-end',
  },
  nearbyRewardBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 4,
  },
  nearbyRewardText: {
    fontSize: 12,
    color: 'white',
    fontWeight: 'bold',
  },
  nearbyParticipants: {
    fontSize: 10,
  },
  liveScroll: {
    paddingLeft: 24,
  },
  liveCard: {
    width: isTablet ? horizontalScale(240) : horizontalScale(200),
    borderRadius: moderateScale(16),
    marginRight: horizontalScale(12),
    overflow: 'hidden',
  },
  liveIndicator: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 0, 0, 0.9)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    zIndex: 1,
    gap: 4,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'white',
  },
  liveText: {
    fontSize: 10,
    color: 'white',
    fontWeight: 'bold',
  },
  liveGradient: {
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  liveParticipants: {
    fontSize: 12,
    color: 'white',
    marginTop: 4,
  },
  liveInfo: {
    padding: 12,
  },
  liveTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  liveLocation: {
    fontSize: 12,
  },
  bottomSpacer: {
    height: verticalScale(100) + (isProMax ? 20 : 0),
  },
});