import React, { useState } from 'react';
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
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../contexts/AppContext';
import { useTheme } from '../contexts/ThemeContext';
import { designSystem } from '../styles/designSystem';

const { width: screenWidth } = Dimensions.get('window');

export const ExploreScreen: React.FC = () => {
  const { state, selectEvent } = useApp();
  const { theme } = useTheme();
  const navigation = useNavigation();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<string>('all');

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

  const handleFilterPress = (filterId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedFilter(filterId);
  };

  const handleEventPress = (event: any) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    selectEvent(event);
    navigation.navigate('EventDetails' as never, { event });
  };

  const renderSearchHeader = () => (
    <View style={styles.searchContainer}>
      <View style={styles.searchInputContainer}>
        <Ionicons name="search" size={20} color={designSystem.colors.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search events, facilitators, styles..."
          placeholderTextColor={designSystem.colors.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color={designSystem.colors.textSecondary} />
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
              selectedFilter === filter.id && styles.filterChipSelected
            ]}
            onPress={() => handleFilterPress(filter.id)}
          >
            <Text style={styles.filterEmoji}>{filter.icon}</Text>
            <Text style={[
              styles.filterText,
              selectedFilter === filter.id && styles.filterTextSelected
            ]}>
              {filter.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderHappeningToday = () => (
    <View style={styles.sectionContainer}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Happening Today 🔥</Text>
        <Text style={styles.sectionSubtitle}>Time-sensitive events near you</Text>
      </View>
      
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.eventsScroll}
      >
        {featuredEvents.map((event) => (
          <TouchableOpacity
            key={event.id}
            style={styles.featuredEventCard}
            onPress={() => handleEventPress(event)}
          >
            <LinearGradient
              colors={['rgba(255, 110, 199, 0.3)', 'rgba(185, 103, 255, 0.3)']}
              style={styles.eventImageGradient}
            >
              <MaterialCommunityIcons name="music-note" size={40} color="white" />
            </LinearGradient>
            
            <View style={styles.eventInfo}>
              <Text style={styles.eventTitle}>{event.title}</Text>
              <Text style={styles.eventFacilitator}>by @{event.facilitator?.name}</Text>
              <Text style={styles.eventTime}>⏰ {event.time} • 📍 {event.location.split(',')[0]}</Text>
              
              <View style={styles.eventFooter}>
                <View style={styles.eventStats}>
                  <Text style={styles.eventReward}>🪙 +{event.reward} DANZ</Text>
                  <Text style={styles.eventParticipants}>👥 {event.participants}</Text>
                </View>
                <View style={styles.eventBadge}>
                  <Text style={styles.eventBadgeText}>HOT</Text>
                </View>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderTopFacilitators = () => (
    <View style={styles.sectionContainer}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Top Facilitators 👑</Text>
        <Text style={styles.sectionSubtitle}>Weekly rotation of excellence</Text>
      </View>
      
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.facilitatorsScroll}
      >
        {mockFacilitators.map((facilitator) => (
          <TouchableOpacity key={facilitator.id} style={styles.facilitatorCard}>
            <View style={styles.facilitatorHeader}>
              <View style={styles.facilitatorAvatarContainer}>
                <Text style={styles.facilitatorAvatar}>{facilitator.avatar}</Text>
                <TouchableOpacity style={styles.addButton} activeOpacity={0.8}>
                  <LinearGradient
                    colors={[designSystem.colors.primary, designSystem.colors.secondary]}
                    style={styles.addButtonGradient}
                  >
                    <Ionicons name="add" size={16} color="white" />
                  </LinearGradient>
                </TouchableOpacity>
              </View>
              <View style={styles.facilitatorRating}>
                <Ionicons name="star" size={12} color={designSystem.colors.accent} />
                <Text style={styles.ratingText}>{facilitator.rating}</Text>
              </View>
            </View>
            
            <Text style={styles.facilitatorName}>{facilitator.name}</Text>
            <Text style={styles.facilitatorSpecialties}>
              {facilitator.specialties.join(' • ')}
            </Text>
            
            <View style={styles.facilitatorStats}>
              <Text style={styles.facilitatorStat}>{facilitator.events} events</Text>
              <Text style={styles.facilitatorStat}>•</Text>
              <Text style={styles.facilitatorStat}>{facilitator.followers} followers</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderBonusRewards = () => (
    <View style={styles.sectionContainer}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Bonus Rewards 💰</Text>
        <Text style={styles.sectionSubtitle}>High $DANZ earning events</Text>
      </View>
      
      <View style={styles.bonusEventsGrid}>
        {state.events.slice(0, 4).map((event) => (
          <TouchableOpacity
            key={event.id}
            style={styles.bonusEventCard}
            onPress={() => handleEventPress(event)}
          >
            <View style={styles.bonusEventHeader}>
              <View style={styles.bonusEventImageSmall}>
                <MaterialCommunityIcons name="trophy" size={20} color={designSystem.colors.accent} />
              </View>
              <View style={styles.bonusRewardBadge}>
                <Text style={styles.bonusRewardText}>+{event.reward}</Text>
              </View>
            </View>
            
            <Text style={styles.bonusEventTitle}>{event.title}</Text>
            <Text style={styles.bonusEventDate}>📅 {event.date}</Text>
            <Text style={styles.bonusEventLocation}>📍 {event.location.split(',')[0]}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderVibeOfTheWeek = () => (
    <View style={styles.sectionContainer}>
      <View style={styles.vibeHeader}>
        <LinearGradient
          colors={['rgba(255, 110, 199, 0.2)', 'rgba(185, 103, 255, 0.2)']}
          style={styles.vibeHeaderGradient}
        >
          <BlurView intensity={20} style={styles.vibeHeaderContent}>
            <Text style={styles.vibeTitle}>Vibe of the Week</Text>
            <Text style={styles.vibeTheme}>🌊 Ecstatic Flow Journey</Text>
            <Text style={styles.vibeDescription}>
              Surrender to the rhythm and let your body express its truth
            </Text>
          </BlurView>
        </LinearGradient>
      </View>
      
      <View style={styles.vibeEvents}>
        {state.events.filter(e => e.category === 'ecstatic').slice(0, 3).map((event) => (
          <TouchableOpacity
            key={event.id}
            style={styles.vibeEventCard}
            onPress={() => handleEventPress(event)}
          >
            <View style={styles.vibeEventImage}>
              <MaterialCommunityIcons name="waves" size={24} color={designSystem.colors.accent} />
            </View>
            <View style={styles.vibeEventContent}>
              <Text style={styles.vibeEventTitle}>{event.title}</Text>
              <Text style={styles.vibeEventDetails}>
                {event.date} • {event.time} • +{event.reward} $DANZ
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={designSystem.colors.textSecondary} />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor={theme.colors.background} />
      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Explore</Text>
          <Text style={styles.headerSubtitle}>Discover your next dance adventure</Text>
        </View>
        
        {renderSearchHeader()}
        {renderFilters()}
        {renderHappeningToday()}
        {renderTopFacilitators()}
        {renderBonusRewards()}
        {renderVibeOfTheWeek()}
        
        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: designSystem.colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 24,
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
  searchContainer: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: designSystem.colors.text,
  },
  filtersContainer: {
    marginBottom: 32,
  },
  filtersScroll: {
    paddingLeft: 24,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 12,
    gap: 6,
  },
  filterChipSelected: {
    backgroundColor: 'rgba(255, 110, 199, 0.2)',
    borderWidth: 1,
    borderColor: designSystem.colors.primary,
  },
  filterEmoji: {
    fontSize: 14,
  },
  filterText: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
    fontWeight: '500',
  },
  filterTextSelected: {
    color: designSystem.colors.primary,
  },
  sectionContainer: {
    marginBottom: 32,
  },
  sectionHeader: {
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: designSystem.colors.text,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
    marginTop: 4,
  },
  eventsScroll: {
    paddingLeft: 24,
  },
  featuredEventCard: {
    width: 280,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 20,
    marginRight: 16,
    overflow: 'hidden',
  },
  eventImageGradient: {
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
  },
  eventInfo: {
    padding: 20,
  },
  eventTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: designSystem.colors.text,
    marginBottom: 4,
  },
  eventFacilitator: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
    marginBottom: 8,
  },
  eventTime: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
    marginBottom: 16,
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
    fontSize: 14,
    color: designSystem.colors.success,
    fontWeight: '600',
    marginBottom: 4,
  },
  eventParticipants: {
    fontSize: 12,
    color: designSystem.colors.textSecondary,
  },
  eventBadge: {
    backgroundColor: designSystem.colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  eventBadgeText: {
    fontSize: 10,
    color: 'white',
    fontWeight: 'bold',
  },
  facilitatorsScroll: {
    paddingLeft: 24,
  },
  facilitatorCard: {
    width: 180,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    marginRight: 12,
    padding: 16,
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
    fontSize: 48,
  },
  addButton: {
    position: 'absolute',
    top: -4,
    right: -4,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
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
    backgroundColor: 'rgba(1, 255, 247, 0.1)',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 8,
    gap: 4,
  },
  ratingText: {
    fontSize: 12,
    color: designSystem.colors.accent,
    fontWeight: '600',
  },
  facilitatorName: {
    fontSize: 16,
    fontWeight: '600',
    color: designSystem.colors.text,
    marginBottom: 4,
  },
  facilitatorSpecialties: {
    fontSize: 11,
    color: designSystem.colors.textSecondary,
    marginBottom: 10,
    lineHeight: 16,
  },
  facilitatorStats: {
    flexDirection: 'row',
    gap: 12,
  },
  facilitatorStat: {
    fontSize: 10,
    color: designSystem.colors.textTertiary,
  },
  bonusEventsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 24,
    gap: 12,
  },
  bonusEventCard: {
    width: (screenWidth - 60) / 2,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
  },
  bonusEventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  bonusEventImageSmall: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(1, 255, 247, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bonusRewardBadge: {
    backgroundColor: designSystem.colors.success,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 8,
  },
  bonusRewardText: {
    fontSize: 10,
    color: 'white',
    fontWeight: 'bold',
  },
  bonusEventTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: designSystem.colors.text,
    marginBottom: 8,
    lineHeight: 18,
  },
  bonusEventDate: {
    fontSize: 12,
    color: designSystem.colors.textSecondary,
    marginBottom: 4,
  },
  bonusEventLocation: {
    fontSize: 12,
    color: designSystem.colors.textSecondary,
  },
  vibeHeader: {
    marginHorizontal: 24,
    marginBottom: 16,
    borderRadius: 20,
    overflow: 'hidden',
  },
  vibeHeaderGradient: {
    padding: 2,
  },
  vibeHeaderContent: {
    padding: 24,
    borderRadius: 18,
    overflow: 'hidden',
    alignItems: 'center',
  },
  vibeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: designSystem.colors.textSecondary,
    marginBottom: 8,
  },
  vibeTheme: {
    fontSize: 24,
    fontWeight: 'bold',
    color: designSystem.colors.text,
    marginBottom: 8,
  },
  vibeDescription: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  vibeEvents: {
    paddingHorizontal: 24,
    gap: 12,
  },
  vibeEventCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
  },
  vibeEventImage: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: 'rgba(1, 255, 247, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  vibeEventContent: {
    flex: 1,
  },
  vibeEventTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: designSystem.colors.text,
    marginBottom: 4,
  },
  vibeEventDetails: {
    fontSize: 12,
    color: designSystem.colors.textSecondary,
  },
  bottomSpacer: {
    height: 100,
  },
});