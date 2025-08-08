// Events & Challenges Screen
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
            <View style={styles.eventMeta}>
              <View style={styles.eventMetaItem}>
                <Ionicons name="calendar-outline" size={14} color={designSystem.colors.textSecondary} />
                <Text style={styles.eventMetaText}>{item.date}</Text>
              </View>
              {item.time && (
                <View style={styles.eventMetaItem}>
                  <Ionicons name="time-outline" size={14} color={designSystem.colors.textSecondary} />
                  <Text style={styles.eventMetaText}>{item.time}</Text>
                </View>
              )}
            </View>
            <View style={styles.eventLocation}>
              <Ionicons name="location-outline" size={14} color={designSystem.colors.textSecondary} />
              <Text style={styles.eventLocationText}>{item.location}</Text>
            </View>
          </View>
        </View>
        
        <View style={styles.eventFooter}>
          <View style={styles.eventStats}>
            <View style={styles.eventStat}>
              <Ionicons name="people" size={16} color={designSystem.colors.primary} />
              <Text style={styles.eventStatText}>{item.participants}</Text>
            </View>
            <View style={styles.eventStat}>
              <MaterialCommunityIcons name="trophy" size={16} color={designSystem.colors.accentYellow} />
              <Text style={styles.eventStatText}>{item.reward} $DANZ</Text>
            </View>
            <View style={[styles.difficultyBadge, { backgroundColor: `${getDifficultyColor(item.difficulty)}20` }]}>
              <Text style={[styles.difficultyText, { color: getDifficultyColor(item.difficulty) }]}>
                {item.difficulty}
              </Text>
            </View>
          </View>
          
          <TouchableOpacity style={styles.joinButton}>
            <LinearGradient
              colors={designSystem.colors.gradients.primary}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.joinButtonGradient}
            >
              <Text style={styles.joinButtonText}>Join</Text>
            </LinearGradient>
          </TouchableOpacity>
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
          <Ionicons name="filter" size={24} color={designSystem.colors.text} />
        </TouchableOpacity>
      </View>

      {/* Featured Event Banner - Compact */}
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        style={styles.featuredContainer}
      >
        <TouchableOpacity activeOpacity={0.9} style={styles.featuredCard}>
          <LinearGradient
            colors={['#FF6EC7', '#B967FF', '#01FFF7']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.featuredGradient}
          >
            <View style={styles.featuredContent}>
              <View style={styles.featuredTop}>
                <View style={styles.featuredBadge}>
                  <Text style={styles.featuredBadgeText}>FEATURED</Text>
                </View>
                <View style={styles.featuredInfo}>
                  <Text style={styles.featuredTitle}>New Year Dance Marathon</Text>
                  <Text style={styles.featuredSubtitle}>24-hour global event</Text>
                </View>
              </View>
              <View style={styles.featuredBottom}>
                <View style={styles.featuredStats}>
                  <View style={styles.featuredStat}>
                    <MaterialCommunityIcons name="trophy" size={16} color={designSystem.colors.text} />
                    <Text style={styles.featuredStatText}>10K $DANZ</Text>
                  </View>
                  <View style={styles.featuredStat}>
                    <Ionicons name="people" size={16} color={designSystem.colors.text} />
                    <Text style={styles.featuredStatText}>50K+</Text>
                  </View>
                </View>
                <TouchableOpacity style={styles.featuredButton}>
                  <Text style={styles.featuredButtonText}>Join</Text>
                </TouchableOpacity>
              </View>
            </View>
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>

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

      {/* Events List */}
      <Animated.View style={[styles.listContainer, { opacity: fadeAnim }]}>
        <FlatList
          data={selectedTab === 'challenges' ? challenges : upcomingEvents}
          renderItem={renderEventCard}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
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
    paddingHorizontal: designSystem.layout.contentPadding,
    paddingTop: height * 0.05, // Reduced from 0.06
    paddingBottom: designSystem.spacing.sm, // Reduced from md
  },
  headerTitle: {
    fontSize: designSystem.typography.fontSize.lg, // Reduced from xl
    color: designSystem.colors.text,
    fontWeight: 'bold',
  },
  filterButton: {
    padding: designSystem.spacing.sm,
  },
  featuredContainer: {
    height: 140, // Reduced from 200
    marginBottom: designSystem.spacing.md, // Reduced from lg
  },
  featuredCard: {
    width: width - (designSystem.layout.contentPadding * 2),
    marginHorizontal: designSystem.layout.contentPadding,
    borderRadius: designSystem.borderRadius.lg, // Reduced from xl
    overflow: 'hidden',
  },
  featuredGradient: {
    flex: 1,
    padding: designSystem.spacing.md, // Reduced from lg
  },
  featuredContent: {
    flex: 1,
    justifyContent: 'space-between',
  },
  featuredBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: designSystem.spacing.sm, // Reduced from md
    paddingVertical: 2, // Reduced from xs
    borderRadius: designSystem.borderRadius.full,
    alignSelf: 'flex-start',
  },
  featuredBadgeText: {
    fontSize: 10, // Reduced from xs
    color: designSystem.colors.text,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  featuredTitle: {
    fontSize: designSystem.typography.fontSize.lg, // Reduced from xxl
    color: designSystem.colors.text,
    fontWeight: 'bold',
  },
  featuredSubtitle: {
    fontSize: designSystem.typography.fontSize.sm, // Reduced from md
    color: 'rgba(255,255,255,0.8)',
  },
  featuredTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: designSystem.spacing.md,
  },
  featuredInfo: {
    flex: 1,
  },
  featuredBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: designSystem.spacing.sm,
  },
  featuredStats: {
    flexDirection: 'row',
    gap: designSystem.spacing.md, // Reduced from lg
  },
  featuredStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4, // Reduced from xs
  },
  featuredStatText: {
    fontSize: designSystem.typography.fontSize.xs, // Reduced from sm
    color: designSystem.colors.text,
    fontWeight: '600',
  },
  featuredButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: designSystem.spacing.lg,
    paddingVertical: designSystem.spacing.sm,
    borderRadius: designSystem.borderRadius.full,
  },
  featuredButtonText: {
    fontSize: designSystem.typography.fontSize.sm,
    color: designSystem.colors.text,
    fontWeight: 'bold',
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: designSystem.layout.contentPadding,
    marginBottom: designSystem.spacing.md, // Reduced from lg
  },
  tab: {
    flex: 1,
    paddingVertical: designSystem.spacing.sm, // Reduced from md
    alignItems: 'center',
    position: 'relative',
  },
  activeTab: {},
  tabText: {
    fontSize: designSystem.typography.fontSize.md,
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
  listContent: {
    paddingHorizontal: designSystem.layout.contentPadding,
    paddingBottom: 100,
  },
  eventCard: {
    marginBottom: designSystem.spacing.sm, // Reduced from md
  },
  eventHeader: {
    flexDirection: 'row',
    marginBottom: designSystem.spacing.sm, // Reduced from md
  },
  eventImageContainer: {
    width: 48, // Reduced from 60
    height: 48, // Reduced from 60
    borderRadius: designSystem.borderRadius.md,
    backgroundColor: `${designSystem.colors.primary}20`,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: designSystem.spacing.md,
  },
  eventImage: {
    fontSize: 24, // Reduced from 32
  },
  eventInfo: {
    flex: 1,
  },
  eventTitle: {
    fontSize: designSystem.typography.fontSize.lg,
    color: designSystem.colors.text,
    fontWeight: 'bold',
    marginBottom: designSystem.spacing.xs,
  },
  eventMeta: {
    flexDirection: 'row',
    gap: designSystem.spacing.md,
    marginBottom: designSystem.spacing.xs,
  },
  eventMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: designSystem.spacing.xs,
  },
  eventMetaText: {
    fontSize: designSystem.typography.fontSize.sm,
    color: designSystem.colors.textSecondary,
  },
  eventLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: designSystem.spacing.xs,
  },
  eventLocationText: {
    fontSize: designSystem.typography.fontSize.sm,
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
    gap: designSystem.spacing.md,
  },
  eventStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: designSystem.spacing.xs,
  },
  eventStatText: {
    fontSize: designSystem.typography.fontSize.sm,
    color: designSystem.colors.text,
    fontWeight: '600',
  },
  difficultyBadge: {
    paddingHorizontal: designSystem.spacing.sm,
    paddingVertical: 2,
    borderRadius: designSystem.borderRadius.full,
  },
  difficultyText: {
    fontSize: designSystem.typography.fontSize.xs,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  joinButton: {
    borderRadius: designSystem.borderRadius.full,
    overflow: 'hidden',
  },
  joinButtonGradient: {
    paddingHorizontal: designSystem.spacing.lg,
    paddingVertical: designSystem.spacing.sm,
  },
  joinButtonText: {
    fontSize: designSystem.typography.fontSize.sm,
    color: designSystem.colors.text,
    fontWeight: 'bold',
  },
  statsBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  statsBlur: {
    paddingVertical: designSystem.spacing.md,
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
    fontSize: designSystem.typography.fontSize.lg,
    color: designSystem.colors.text,
    fontWeight: 'bold',
  },
  quickStatLabel: {
    fontSize: designSystem.typography.fontSize.xs,
    color: designSystem.colors.textSecondary,
    marginTop: 2,
  },
  statsDivider: {
    width: 1,
    height: 30,
    backgroundColor: designSystem.colors.textTertiary,
    opacity: 0.3,
  },
});