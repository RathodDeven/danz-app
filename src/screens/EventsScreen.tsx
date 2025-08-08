// Events & Challenges Screen with Collapsible Featured Event
import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Animated,
  Image,
  FlatList,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import { designSystem } from '../styles/designSystem';
import { GlassCard, GradientButton } from '../components/ui/AnimatedComponents';
import { scale, verticalScale, moderateScale } from '../styles/responsive';

const { width, height } = Dimensions.get('window');

interface Event {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  participants: number;
  reward: number;
  image: string;
  type: 'live' | 'virtual' | 'challenge';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

export const EventsScreen = () => {
  const [selectedTab, setSelectedTab] = useState<'upcoming' | 'challenges' | 'past'>('upcoming');
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  
  const tabAnimation = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const scrollY = useRef(new Animated.Value(0)).current;
  
  // Animated values for featured event collapse
  const featuredHeight = scrollY.interpolate({
    inputRange: [0, 80],
    outputRange: [verticalScale(80), verticalScale(40)], // Collapse from 80 to 40
    extrapolate: 'clamp',
  });
  
  const featuredOpacity = scrollY.interpolate({
    inputRange: [0, 40],
    outputRange: [1, 0.8],
    extrapolate: 'clamp',
  });
  
  const featuredScale = scrollY.interpolate({
    inputRange: [0, 80],
    outputRange: [1, 0.98],
    extrapolate: 'clamp',
  });

  const upcomingEvents: Event[] = [
    {
      id: '1',
      title: 'Sunset Salsa Session',
      date: 'Today',
      time: '6:00 PM',
      location: 'Venice Beach, CA',
      participants: 234,
      reward: 150,
      image: '🌅',
      type: 'live',
      difficulty: 'intermediate',
    },
    {
      id: '2',
      title: 'Virtual Hip-Hop Battle',
      date: 'Tomorrow',
      time: '8:00 PM EST',
      location: 'Online',
      participants: 1892,
      reward: 500,
      image: '🎤',
      type: 'virtual',
      difficulty: 'advanced',
    },
    {
      id: '3',
      title: 'Morning Yoga Flow',
      date: 'Dec 28',
      time: '7:00 AM',
      location: 'Central Park, NYC',
      participants: 56,
      reward: 75,
      image: '🧘‍♀️',
      type: 'live',
      difficulty: 'beginner',
    },
  ];

  const challenges: Event[] = [
    {
      id: '4',
      title: 'TikTok Dance Challenge',
      date: 'Ends in 3 days',
      time: '',
      location: 'Global',
      participants: 5234,
      reward: 1000,
      image: '🔥',
      type: 'challenge',
      difficulty: 'intermediate',
    },
    {
      id: '5',
      title: '30-Day Movement Streak',
      date: 'Ongoing',
      time: '',
      location: 'Personal',
      participants: 892,
      reward: 2000,
      image: '💫',
      type: 'challenge',
      difficulty: 'beginner',
    },
  ];

  const switchTab = (tab: 'upcoming' | 'challenges' | 'past') => {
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
    ]).start();
    
    setSelectedTab(tab);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
        return designSystem.colors.success;
      case 'intermediate':
        return designSystem.colors.accentYellow;
      case 'advanced':
        return designSystem.colors.error;
      default:
        return designSystem.colors.primary;
    }
  };

  const renderEventCard = ({ item }: { item: Event }) => (
    <TouchableOpacity
      onPress={() => setSelectedEvent(item)}
      activeOpacity={0.8}
    >
      <GlassCard style={styles.eventCard} gradient>
        <View style={styles.eventHeader}>
          <View style={styles.eventImageContainer}>
            <Text style={styles.eventImage}>{item.image}</Text>
          </View>
          <View style={styles.eventInfo}>
            <Text style={styles.eventTitle}>{item.title}</Text>
            <View style={styles.eventMetaRow}>
              <Text style={styles.eventMetaText}>{item.date}</Text>
              {item.time && <Text style={styles.eventMetaText}>• {item.time}</Text>}
              <Text style={styles.eventLocationText}>• {item.location}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.joinButtonCompact}>
            <LinearGradient
              colors={designSystem.colors.gradients.primary}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.joinButtonGradientCompact}
            >
              <Text style={styles.joinButtonTextCompact}>Join</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
        
        <View style={styles.eventFooterCompact}>
          <View style={styles.eventStatsCompact}>
            <View style={styles.eventStatCompact}>
              <Ionicons name="people" size={12} color={designSystem.colors.primary} />
              <Text style={styles.eventStatTextCompact}>{item.participants}</Text>
            </View>
            <View style={styles.eventStatCompact}>
              <MaterialCommunityIcons name="trophy" size={12} color={designSystem.colors.accentYellow} />
              <Text style={styles.eventStatTextCompact}>{item.reward}</Text>
            </View>
            <View style={[styles.difficultyBadgeCompact, { backgroundColor: `${getDifficultyColor(item.difficulty)}20` }]}>
              <Text style={[styles.difficultyTextCompact, { color: getDifficultyColor(item.difficulty) }]}>
                {item.difficulty.charAt(0).toUpperCase()}
              </Text>
            </View>
          </View>
        </View>
      </GlassCard>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={designSystem.colors.gradients.dark}
        style={StyleSheet.absoluteFillObject}
      />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Events & Challenges</Text>
        <TouchableOpacity style={styles.filterButton}>
          <Ionicons name="filter" size={20} color={designSystem.colors.text} />
        </TouchableOpacity>
      </View>

      {/* Animated Featured Event Banner - Ultra Compact */}
      <Animated.View 
        style={[
          styles.featuredWrapper,
          {
            height: featuredHeight,
            opacity: featuredOpacity,
            transform: [{ scale: featuredScale }],
          }
        ]}
      >
        <TouchableOpacity activeOpacity={0.9} style={styles.featuredCard}>
          <LinearGradient
            colors={['#FF6EC7', '#B967FF', '#01FFF7']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.featuredGradient}
          >
            <View style={styles.featuredCompact}>
              <View style={styles.featuredLeft}>
                <View style={styles.featuredBadge}>
                  <Text style={styles.featuredBadgeText}>FEATURED</Text>
                </View>
                <View>
                  <Text style={styles.featuredTitleCompact}>New Year Marathon</Text>
                  <View style={styles.featuredStatsRow}>
                    <MaterialCommunityIcons name="trophy" size={12} color={designSystem.colors.text} />
                    <Text style={styles.featuredStatCompact}>10K</Text>
                    <Ionicons name="people" size={12} color={designSystem.colors.text} />
                    <Text style={styles.featuredStatCompact}>50K+</Text>
                  </View>
                </View>
              </View>
              <TouchableOpacity style={styles.featuredButtonCompact}>
                <Text style={styles.featuredButtonTextCompact}>Join</Text>
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {['upcoming', 'challenges', 'past'].map((tab) => (
          <TouchableOpacity
            key={tab}
            onPress={() => switchTab(tab as any)}
            style={[
              styles.tab,
              selectedTab === tab && styles.activeTab,
            ]}
          >
            <Text
              style={[
                styles.tabText,
                selectedTab === tab && styles.activeTabText,
              ]}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
            {selectedTab === tab && (
              <LinearGradient
                colors={designSystem.colors.gradients.primary}
                style={styles.tabIndicator}
              />
            )}
          </TouchableOpacity>
        ))}
      </View>

      {/* Events List with Scroll Tracking - Compact */}
      <Animated.View style={[styles.listContainer, { opacity: fadeAnim }]}>
        <Animated.FlatList
          data={selectedTab === 'challenges' ? challenges : upcomingEvents}
          renderItem={renderEventCard}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContentCompact}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: scrollY } } }],
            { useNativeDriver: false } // Height animation requires native driver false
          )}
          scrollEventThrottle={16}
          getItemLayout={(data, index) => (
            { length: verticalScale(65), offset: verticalScale(65) * index, index }
          )}
        />
      </Animated.View>

      {/* Quick Stats Bar */}
      <View style={styles.statsBar}>
        <BlurView intensity={20} style={styles.statsBlur}>
          <View style={styles.statsContent}>
            <View style={styles.quickStat}>
              <Text style={styles.quickStatValue}>12</Text>
              <Text style={styles.quickStatLabel}>Events Joined</Text>
            </View>
            <View style={styles.statsDivider} />
            <View style={styles.quickStat}>
              <Text style={styles.quickStatValue}>3,450</Text>
              <Text style={styles.quickStatLabel}>$DANZ Earned</Text>
            </View>
            <View style={styles.statsDivider} />
            <View style={styles.quickStat}>
              <Text style={styles.quickStatValue}>#42</Text>
              <Text style={styles.quickStatLabel}>Leaderboard</Text>
            </View>
          </View>
        </BlurView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: designSystem.colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scale(20),
    paddingTop: verticalScale(40),
    paddingBottom: verticalScale(10),
  },
  headerTitle: {
    fontSize: moderateScale(18),
    color: designSystem.colors.text,
    fontWeight: 'bold',
  },
  filterButton: {
    padding: scale(8),
  },
  
  // New compact featured styles
  featuredWrapper: {
    marginHorizontal: scale(20),
    marginBottom: verticalScale(10),
    overflow: 'hidden',
  },
  featuredCard: {
    height: '100%',
    borderRadius: scale(12),
    overflow: 'hidden',
  },
  featuredGradient: {
    flex: 1,
    padding: scale(10),
    justifyContent: 'center',
  },
  featuredCompact: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  featuredLeft: {
    flex: 1,
    gap: verticalScale(8),
  },
  featuredBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: scale(8),
    paddingVertical: verticalScale(2),
    borderRadius: scale(10),
    alignSelf: 'flex-start',
  },
  featuredBadgeText: {
    fontSize: moderateScale(8),
    color: designSystem.colors.text,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  featuredTitleCompact: {
    fontSize: moderateScale(14),
    color: designSystem.colors.text,
    fontWeight: 'bold',
    marginBottom: verticalScale(4),
  },
  featuredStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
  },
  featuredStatCompact: {
    fontSize: moderateScale(10),
    color: designSystem.colors.text,
    fontWeight: '600',
    marginRight: scale(8),
  },
  featuredButtonCompact: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: scale(20),
    paddingVertical: verticalScale(8),
    borderRadius: scale(20),
  },
  featuredButtonTextCompact: {
    fontSize: moderateScale(12),
    color: designSystem.colors.text,
    fontWeight: 'bold',
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: scale(20),
    marginBottom: verticalScale(10),
  },
  tab: {
    flex: 1,
    paddingVertical: verticalScale(8),
    alignItems: 'center',
    position: 'relative',
  },
  activeTab: {},
  tabText: {
    fontSize: moderateScale(14),
    color: designSystem.colors.textSecondary,
    fontWeight: '600',
  },
  activeTabText: {
    color: designSystem.colors.text,
  },
  tabIndicator: {
    position: 'absolute',
    bottom: 0,
    left: '20%',
    right: '20%',
    height: 3,
    borderRadius: 2,
  },
  listContainer: {
    flex: 1,
  },
  listContentCompact: {
    paddingHorizontal: scale(20),
    paddingBottom: verticalScale(80),
  },
  eventCard: {
    marginBottom: verticalScale(8),
    paddingVertical: verticalScale(8),
  },
  eventHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(6),
  },
  eventImageContainer: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(8),
    backgroundColor: `${designSystem.colors.primary}20`,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: scale(10),
  },
  eventImage: {
    fontSize: moderateScale(18),
  },
  eventInfo: {
    flex: 1,
  },
  eventTitle: {
    fontSize: moderateScale(14),
    color: designSystem.colors.text,
    fontWeight: 'bold',
    marginBottom: verticalScale(3),
  },
  eventMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  eventMetaText: {
    fontSize: moderateScale(10),
    color: designSystem.colors.textSecondary,
    marginRight: scale(4),
  },
  eventLocationText: {
    fontSize: moderateScale(10),
    color: designSystem.colors.textSecondary,
  },
  joinButtonCompact: {
    borderRadius: scale(12),
    overflow: 'hidden',
  },
  joinButtonGradientCompact: {
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(6),
  },
  joinButtonTextCompact: {
    fontSize: moderateScale(10),
    color: designSystem.colors.text,
    fontWeight: 'bold',
  },
  eventFooterCompact: {
    marginTop: verticalScale(2),
  },
  eventStatsCompact: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(8),
  },
  eventStatCompact: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(3),
  },
  eventStatTextCompact: {
    fontSize: moderateScale(9),
    color: designSystem.colors.text,
    fontWeight: '600',
  },
  difficultyBadgeCompact: {
    width: scale(16),
    height: scale(16),
    borderRadius: scale(8),
    alignItems: 'center',
    justifyContent: 'center',
  },
  difficultyTextCompact: {
    fontSize: moderateScale(8),
    fontWeight: 'bold',
  },
  statsBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  statsBlur: {
    paddingVertical: verticalScale(10),
  },
  statsContent: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  quickStat: {
    alignItems: 'center',
  },
  quickStatValue: {
    fontSize: moderateScale(14),
    color: designSystem.colors.text,
    fontWeight: 'bold',
  },
  quickStatLabel: {
    fontSize: moderateScale(9),
    color: designSystem.colors.textSecondary,
    marginTop: verticalScale(1),
  },
  statsDivider: {
    width: 1,
    height: verticalScale(20),
    backgroundColor: designSystem.colors.textTertiary,
    opacity: 0.3,
  },
});