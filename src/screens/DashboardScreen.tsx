import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useApp } from '../contexts/AppContext';
import { useTheme } from '../contexts/ThemeContext';
import { designSystem } from '../styles/designSystem';

const { width: screenWidth } = Dimensions.get('window');
const cardWidth = screenWidth - 48;

export const DashboardScreen: React.FC = () => {
  const { state, startDancing, joinChallenge } = useApp();
  const { theme } = useTheme();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const renderHeader = () => (
    <View style={styles.header}>
      <View>
        <Text style={[styles.greeting, { color: theme.colors.textSecondary }]}>
          {currentTime.getHours() < 12 ? 'Good Morning' : 
           currentTime.getHours() < 18 ? 'Good Afternoon' : 'Good Evening'}
        </Text>
        <Text style={[styles.userName, { color: theme.colors.text }]}>{state.user?.name || 'Dancer'} ✨</Text>
      </View>
      <TouchableOpacity style={[styles.profileButton, { backgroundColor: theme.colors.primary + '20' }]}>
        <View style={[styles.profileAvatar, { backgroundColor: theme.colors.primary }]}>
          <Text style={styles.profileInitial}>
            {state.user?.name?.charAt(0).toUpperCase() || 'D'}
          </Text>
        </View>
      </TouchableOpacity>
    </View>
  );

  const renderBalanceCard = () => (
    <TouchableOpacity style={styles.balanceCard}>
      <LinearGradient
        colors={[theme.colors.primary + '30', theme.colors.secondary + '30']}
        style={styles.balanceGradient}
      >
        <BlurView intensity={20} style={styles.balanceContent}>
          <View style={styles.balanceHeader}>
            <Text style={styles.balanceTitle}>Your $DANZ</Text>
            <View style={[styles.liveIndicator, { opacity: state.currentSession ? 1 : 0.5 }]}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>
                {state.currentSession ? 'EARNING' : 'IDLE'}
              </Text>
            </View>
          </View>
          
          <View style={styles.balanceRow}>
            <View>
              <Text style={styles.balanceAmount}>
                ${state.wallet.balance.toLocaleString()}
              </Text>
              <Text style={styles.balanceLabel}>Total Balance</Text>
            </View>
            <View style={styles.balanceStats}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>+{state.wallet.todayEarnings}</Text>
                <Text style={styles.statLabel}>Today</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{state.wallet.streak} 🔥</Text>
                <Text style={styles.statLabel}>Streak</Text>
              </View>
            </View>
          </View>
        </BlurView>
      </LinearGradient>
    </TouchableOpacity>
  );

  const renderQuickActions = () => (
    <View style={styles.quickActionsContainer}>
      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.quickActionsRow}>
        <TouchableOpacity 
          style={[styles.quickActionButton, styles.primaryAction]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            startDancing();
          }}
        >
          <LinearGradient
            colors={theme.gradients.primary}
            style={styles.quickActionGradient}
          >
            <MaterialCommunityIcons name="music-note" size={24} color="white" />
            <Text style={styles.quickActionText}>Start Dancing</Text>
          </LinearGradient>
        </TouchableOpacity>
        
        <TouchableOpacity style={[styles.quickActionButton, styles.secondaryAction, { borderColor: theme.colors.primary }]}>
          <Ionicons name="calendar" size={24} color={theme.colors.primary} />
          <Text style={[styles.quickActionTextSecondary, { color: theme.colors.primary }]}>Join Event</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderTodayStats = () => (
    <View style={styles.statsContainer}>
      <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Today's Activity</Text>
      <View style={styles.statsGrid}>
        <View style={[styles.statCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <View style={styles.statIcon}>
            <MaterialCommunityIcons name="timer" size={24} color={theme.colors.accent} />
          </View>
          <Text style={styles.statNumber}>
            {Math.floor(state.totalActiveMinutes / 60)}h {Math.floor(state.totalActiveMinutes % 60)}m
          </Text>
          <Text style={styles.statLabel}>Active Time</Text>
        </View>
        
        <View style={styles.statCard}>
          <View style={styles.statIcon}>
            <MaterialCommunityIcons name="fire" size={24} color={designSystem.colors.success} />
          </View>
          <Text style={styles.statNumber}>
            {(state.totalActiveMinutes * 8.5).toFixed(0)}
          </Text>
          <Text style={styles.statLabel}>Calories</Text>
        </View>
        
        <View style={styles.statCard}>
          <View style={styles.statIcon}>
            <FontAwesome5 name="medal" size={24} color={designSystem.colors.primary} />
          </View>
          <Text style={styles.statNumber}>{state.wallet.todayEarnings}</Text>
          <Text style={styles.statLabel}>$DANZ Earned</Text>
        </View>
      </View>
    </View>
  );

  const renderTrendingChallenges = () => (
    <View style={styles.challengesContainer}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Trending Challenges 🔥</Text>
        <TouchableOpacity>
          <Text style={styles.seeAllText}>See All</Text>
        </TouchableOpacity>
      </View>
      
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.challengesScroll}
      >
        {state.challenges.map((challenge) => (
          <TouchableOpacity 
            key={challenge.id} 
            style={styles.challengeCard}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              joinChallenge(challenge.id);
            }}
          >
            <View style={styles.challengeHeader}>
              <Text style={styles.challengeReward}>+{challenge.reward} $DANZ</Text>
              <Text style={styles.challengeType}>{challenge.type.toUpperCase()}</Text>
            </View>
            <Text style={styles.challengeTitle}>{challenge.title}</Text>
            <Text style={styles.challengeDescription}>{challenge.description}</Text>
            <View style={styles.challengeFooter}>
              <Text style={styles.challengeParticipants}>
                {challenge.participants.toLocaleString()} dancers
              </Text>
              {challenge.isJoined ? (
                <View style={styles.joinedBadge}>
                  <Ionicons name="checkmark" size={16} color="white" />
                  <Text style={styles.joinedText}>Joined</Text>
                </View>
              ) : (
                <LinearGradient
                  colors={[designSystem.colors.primary, designSystem.colors.secondary]}
                  style={styles.joinButton}
                >
                  <Text style={styles.joinButtonText}>Join</Text>
                </LinearGradient>
              )}
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderLeaderboard = () => (
    <View style={styles.leaderboardContainer}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Top Movers This Week 👑</Text>
        <TouchableOpacity>
          <Text style={styles.seeAllText}>View All</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.leaderboardList}>
        {[
          { rank: 1, name: 'DanceQueen92', points: 15420, avatar: '👸' },
          { rank: 2, name: 'FlowMaster', points: 14890, avatar: '🕺' },
          { rank: 3, name: 'RhythmRider', points: 13245, avatar: '💃' },
        ].map((user) => (
          <View key={user.rank} style={styles.leaderboardItem}>
            <View style={styles.leaderboardRank}>
              <Text style={styles.rankNumber}>{user.rank}</Text>
              {user.rank <= 3 && <Text style={styles.rankCrown}>👑</Text>}
            </View>
            <Text style={styles.leaderboardAvatar}>{user.avatar}</Text>
            <View style={styles.leaderboardInfo}>
              <Text style={styles.leaderboardName}>{user.name}</Text>
              <Text style={styles.leaderboardPoints}>{user.points} points</Text>
            </View>
            {user.name === state.user?.name && (
              <View style={styles.youBadge}>
                <Text style={styles.youText}>YOU</Text>
              </View>
            )}
          </View>
        ))}
      </View>
    </View>
  );

  const renderUpcomingEvents = () => (
    <View style={styles.eventsContainer}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Happening Soon 📅</Text>
        <TouchableOpacity>
          <Text style={styles.seeAllText}>View All</Text>
        </TouchableOpacity>
      </View>
      
      {state.events.slice(0, 2).map((event) => (
        <TouchableOpacity key={event.id} style={styles.eventCard}>
          <View style={styles.eventImageContainer}>
            <LinearGradient
              colors={['rgba(255, 110, 199, 0.3)', 'rgba(185, 103, 255, 0.3)']}
              style={styles.eventImagePlaceholder}
            >
              <MaterialCommunityIcons name="music-note" size={32} color="white" />
            </LinearGradient>
          </View>
          <View style={styles.eventContent}>
            <View style={styles.eventHeader}>
              <Text style={styles.eventTitle}>{event.title}</Text>
              <Text style={styles.eventReward}>+{event.reward} $DANZ</Text>
            </View>
            <Text style={styles.eventDetails}>
              📅 {event.date} • ⏰ {event.time}
            </Text>
            <Text style={styles.eventLocation}>📍 {event.location}</Text>
            <View style={styles.eventFooter}>
              <Text style={styles.eventParticipants}>
                {event.participants} going
              </Text>
              <TouchableOpacity style={styles.eventJoinButton}>
                <Text style={styles.eventJoinText}>Join</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} showsVerticalScrollIndicator={false}>
      {renderHeader()}
      {renderBalanceCard()}
      {renderQuickActions()}
      {renderTodayStats()}
      {renderTrendingChallenges()}
      {renderLeaderboard()}
      {renderUpcomingEvents()}
      <View style={styles.bottomSpacer} />
    </ScrollView>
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
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 24,
  },
  greeting: {
    fontSize: 16,
    color: designSystem.colors.textSecondary,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: designSystem.colors.text,
  },
  profileButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 110, 199, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: designSystem.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInitial: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  balanceCard: {
    marginHorizontal: 24,
    marginBottom: 24,
    borderRadius: 20,
    overflow: 'hidden',
  },
  balanceGradient: {
    padding: 2,
  },
  balanceContent: {
    padding: 24,
    borderRadius: 18,
    overflow: 'hidden',
  },
  balanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  balanceTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: designSystem.colors.text,
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: designSystem.colors.success,
  },
  liveText: {
    fontSize: 12,
    color: designSystem.colors.success,
    fontWeight: '500',
  },
  balanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  balanceAmount: {
    fontSize: 36,
    fontWeight: 'bold',
    color: designSystem.colors.text,
  },
  balanceLabel: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
    marginTop: 4,
  },
  balanceStats: {
    flexDirection: 'row',
    gap: 20,
  },
  statItem: {
    alignItems: 'flex-end',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '600',
    color: designSystem.colors.primary,
  },
  statLabel: {
    fontSize: 12,
    color: designSystem.colors.textSecondary,
    marginTop: 2,
  },
  quickActionsContainer: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: designSystem.colors.text,
    marginBottom: 16,
  },
  quickActionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  quickActionButton: {
    flex: 1,
    height: 60,
    borderRadius: 16,
    overflow: 'hidden',
  },
  primaryAction: {},
  secondaryAction: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  quickActionGradient: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  quickActionText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  quickActionTextSecondary: {
    fontSize: 16,
    fontWeight: '500',
    color: designSystem.colors.text,
  },
  statsContainer: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  statIcon: {
    marginBottom: 8,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: designSystem.colors.text,
    marginBottom: 4,
  },
  challengesContainer: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  seeAllText: {
    fontSize: 14,
    color: designSystem.colors.primary,
    fontWeight: '500',
  },
  challengesScroll: {
    paddingLeft: 24,
  },
  challengeCard: {
    width: 280,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 20,
    marginRight: 16,
  },
  challengeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  challengeReward: {
    fontSize: 16,
    fontWeight: 'bold',
    color: designSystem.colors.success,
  },
  challengeType: {
    fontSize: 10,
    color: designSystem.colors.textSecondary,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  challengeTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: designSystem.colors.text,
    marginBottom: 8,
  },
  challengeDescription: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
    marginBottom: 16,
    lineHeight: 20,
  },
  challengeFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  challengeParticipants: {
    fontSize: 12,
    color: designSystem.colors.textSecondary,
  },
  joinedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: designSystem.colors.success,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  joinedText: {
    fontSize: 12,
    color: 'white',
    fontWeight: '500',
  },
  joinButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  joinButtonText: {
    fontSize: 12,
    color: 'white',
    fontWeight: '600',
  },
  leaderboardContainer: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  leaderboardList: {
    gap: 12,
  },
  leaderboardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
  },
  leaderboardRank: {
    width: 40,
    alignItems: 'center',
    marginRight: 12,
  },
  rankNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: designSystem.colors.text,
  },
  rankCrown: {
    fontSize: 12,
    marginTop: 2,
  },
  leaderboardAvatar: {
    fontSize: 32,
    marginRight: 16,
  },
  leaderboardInfo: {
    flex: 1,
  },
  leaderboardName: {
    fontSize: 16,
    fontWeight: '600',
    color: designSystem.colors.text,
  },
  leaderboardPoints: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
    marginTop: 2,
  },
  youBadge: {
    backgroundColor: designSystem.colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  youText: {
    fontSize: 10,
    color: 'white',
    fontWeight: 'bold',
  },
  eventsContainer: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  eventCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  eventImageContainer: {
    marginRight: 16,
  },
  eventImagePlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  eventContent: {
    flex: 1,
  },
  eventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: designSystem.colors.text,
    flex: 1,
    marginRight: 8,
  },
  eventReward: {
    fontSize: 12,
    fontWeight: '500',
    color: designSystem.colors.success,
  },
  eventDetails: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
    marginBottom: 4,
  },
  eventLocation: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
    marginBottom: 12,
  },
  eventFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  eventParticipants: {
    fontSize: 12,
    color: designSystem.colors.textSecondary,
  },
  eventJoinButton: {
    backgroundColor: designSystem.colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 12,
  },
  eventJoinText: {
    fontSize: 12,
    color: 'white',
    fontWeight: '600',
  },
  bottomSpacer: {
    height: 100,
  },
});