import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  SafeAreaView,
  StatusBar,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useApp } from '../contexts/AppContext';
import { useTheme } from '../contexts/ThemeContext';
import { useGlobalStyles } from '../hooks/useGlobalStyles';
import { designSystem } from '../styles/designSystem';
import { useNavigation } from '@react-navigation/native';

const { width: screenWidth } = Dimensions.get('window');
const cardWidth = screenWidth - 48;

export const DashboardScreen: React.FC = () => {
  const { state, startDancing, joinChallenge } = useApp();
  const { theme } = useTheme();
  const { styles: globalStyles } = useGlobalStyles();
  const navigation = useNavigation();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const renderHeader = () => (
    <View style={localStyles.header}>
      <View>
        <Text style={[globalStyles.textSmall, { color: theme.colors.textSecondary }]}>
          {currentTime.getHours() < 12 ? 'Good Morning' : 
           currentTime.getHours() < 18 ? 'Good Afternoon' : 'Good Evening'}
        </Text>
        <Text style={[globalStyles.h2, { color: theme.colors.text }]}>{state.user?.name || 'Dancer'} ✨</Text>
      </View>
      <TouchableOpacity style={[localStyles.profileButton, { backgroundColor: theme.colors.primary + '20' }]}>
        <View style={[localStyles.profileAvatar, { backgroundColor: theme.colors.primary }]}>
          <Text style={[globalStyles.text, { color: 'white', fontWeight: 'bold' }]}>
            {state.user?.name?.charAt(0).toUpperCase() || 'D'}
          </Text>
        </View>
      </TouchableOpacity>
    </View>
  );

  const renderBalanceCard = () => (
    <TouchableOpacity style={localStyles.balanceCard}>
      <LinearGradient
        colors={[theme.colors.primary + '30', theme.colors.secondary + '30']}
        style={localStyles.balanceGradient}
      >
        <BlurView intensity={20} style={localStyles.balanceContent}>
          <View style={localStyles.balanceHeader}>
            <Text style={[globalStyles.label, { color: theme.colors.text }]}>Your $DANZ</Text>
            <View style={[localStyles.liveIndicator, { opacity: state.currentSession ? 1 : 0.5 }]}>
              <View style={localStyles.liveDot} />
              <Text style={[globalStyles.micro, { color: state.currentSession ? theme.colors.success : theme.colors.textSecondary, fontWeight: '600' }]}>
                {state.currentSession ? 'EARNING' : 'IDLE'}
              </Text>
            </View>
          </View>
          
          <View style={localStyles.balanceRow}>
            <View>
              <Text style={[globalStyles.h1, { color: theme.colors.text }]}>
                ${state.wallet.balance.toLocaleString()}
              </Text>
              <Text style={[globalStyles.caption, { color: theme.colors.textSecondary }]}>Total Balance</Text>
            </View>
            <View style={localStyles.balanceStats}>
              <View style={localStyles.statItem}>
                <Text style={[globalStyles.textLarge, { color: theme.colors.success, fontWeight: '600' }]}>+{state.wallet.todayEarnings}</Text>
                <Text style={[globalStyles.caption, { color: theme.colors.textSecondary }]}>Today</Text>
              </View>
              <View style={localStyles.statItem}>
                <Text style={[globalStyles.textLarge, { color: theme.colors.accent, fontWeight: '600' }]}>{state.wallet.streak} 🔥</Text>
                <Text style={[globalStyles.caption, { color: theme.colors.textSecondary }]}>Streak</Text>
              </View>
            </View>
          </View>
        </BlurView>
      </LinearGradient>
    </TouchableOpacity>
  );

  const renderQuickActions = () => (
    <View style={localStyles.quickActionsContainer}>
      <Text style={[globalStyles.h4, { color: theme.colors.text, marginBottom: 16 }]}>Quick Actions</Text>
      <View style={localStyles.quickActionsRow}>
        <TouchableOpacity 
          style={[localStyles.quickActionButton, localStyles.primaryAction]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            startDancing();
            navigation.navigate('DanceScreen' as never);
          }}
        >
          <LinearGradient
            colors={theme.gradients.primary}
            style={localStyles.quickActionGradient}
          >
            <MaterialCommunityIcons name="music-note" size={24} color="white" />
            <Text style={[globalStyles.buttonText, { marginTop: 8 }]}>Start Dancing</Text>
          </LinearGradient>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[localStyles.quickActionButton, localStyles.secondaryAction, { borderColor: theme.colors.primary }]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            navigation.navigate('Explore' as never);
          }}
        >
          <Ionicons name="calendar" size={24} color={theme.colors.primary} />
          <Text style={[globalStyles.buttonTextSmall, { color: theme.colors.primary, marginTop: 8 }]}>Join Event</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderTodayStats = () => (
    <View style={localStyles.statsContainer}>
      <Text style={[globalStyles.h4, { color: theme.colors.text, marginBottom: 16 }]}>Today's Activity</Text>
      <View style={localStyles.statsGrid}>
        <View style={[localStyles.statCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <View style={localStyles.statIcon}>
            <MaterialCommunityIcons name="timer" size={24} color={theme.colors.accent} />
          </View>
          <Text style={[globalStyles.h3, { color: theme.colors.text, marginTop: 8 }]}>
            {Math.floor(state.totalActiveMinutes / 60)}h {Math.floor(state.totalActiveMinutes % 60)}m
          </Text>
          <Text style={[globalStyles.caption, { color: theme.colors.textSecondary, marginTop: 4 }]}>Active Time</Text>
        </View>
        
        <View style={localStyles.statCard}>
          <View style={localStyles.statIcon}>
            <MaterialCommunityIcons name="fire" size={24} color={designSystem.colors.success} />
          </View>
          <Text style={[globalStyles.h3, { color: theme.colors.text, marginTop: 8 }]}>
            {(state.totalActiveMinutes * 8.5).toFixed(0)}
          </Text>
          <Text style={[globalStyles.caption, { color: theme.colors.textSecondary, marginTop: 4 }]}>Calories</Text>
        </View>
        
        <View style={localStyles.statCard}>
          <View style={localStyles.statIcon}>
            <FontAwesome5 name="medal" size={24} color={designSystem.colors.primary} />
          </View>
          <Text style={[globalStyles.h3, { color: theme.colors.text, marginTop: 8 }]}>{state.wallet.todayEarnings}</Text>
          <Text style={[globalStyles.caption, { color: theme.colors.textSecondary, marginTop: 4 }]}>$DANZ Earned</Text>
        </View>
      </View>
    </View>
  );

  const renderTrendingChallenges = () => (
    <View style={localStyles.challengesContainer}>
      <View style={localStyles.sectionHeader}>
        <Text style={[globalStyles.h4, { color: theme.colors.text }]}>Trending Challenges 🔥</Text>
        <TouchableOpacity>
          <Text style={[globalStyles.textSmall, { color: theme.colors.primary }]}>See All</Text>
        </TouchableOpacity>
      </View>
      
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={localStyles.challengesScroll}
      >
        {state.challenges.map((challenge) => (
          <TouchableOpacity 
            key={challenge.id} 
            style={localStyles.challengeCard}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              joinChallenge(challenge.id);
            }}
          >
            <View style={localStyles.challengeHeader}>
              <Text style={[globalStyles.label, { color: theme.colors.success }]}>+{challenge.reward} $DANZ</Text>
              <Text style={[globalStyles.micro, { color: theme.colors.textSecondary }]}>{challenge.type.toUpperCase()}</Text>
            </View>
            <Text style={[globalStyles.h5, { color: theme.colors.text, marginTop: 8 }]}>{challenge.title}</Text>
            <Text style={[globalStyles.textSmall, { color: theme.colors.textSecondary, marginTop: 4 }]}>{challenge.description}</Text>
            <View style={localStyles.challengeFooter}>
              <Text style={[globalStyles.caption, { color: theme.colors.textSecondary }]}>
                {challenge.participants.toLocaleString()} dancers
              </Text>
              {challenge.isJoined ? (
                <View style={localStyles.joinedBadge}>
                  <Ionicons name="checkmark" size={16} color="white" />
                  <Text style={[globalStyles.micro, { color: 'white', marginLeft: 4, fontWeight: '600' }]}>Joined</Text>
                </View>
              ) : (
                <LinearGradient
                  colors={[designSystem.colors.primary, designSystem.colors.secondary]}
                  style={localStyles.joinButton}
                >
                  <Text style={[globalStyles.buttonTextSmall]}>Join</Text>
                </LinearGradient>
              )}
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderLeaderboard = () => (
    <View style={localStyles.leaderboardContainer}>
      <View style={localStyles.sectionHeader}>
        <Text style={[globalStyles.h4, { color: theme.colors.text }]}>Top Movers This Week 👑</Text>
        <TouchableOpacity>
          <Text style={localStyles.seeAllText}>View All</Text>
        </TouchableOpacity>
      </View>
      
      <View style={localStyles.leaderboardList}>
        {[
          { rank: 1, name: 'DanceQueen92', points: 15420, avatar: '👸' },
          { rank: 2, name: 'FlowMaster', points: 14890, avatar: '🕺' },
          { rank: 3, name: 'RhythmRider', points: 13245, avatar: '💃' },
        ].map((user) => (
          <View key={user.rank} style={localStyles.leaderboardItem}>
            <View style={localStyles.leaderboardRank}>
              <Text style={[globalStyles.h3, { color: theme.colors.text, fontWeight: 'bold' }]}>{user.rank}</Text>
              {user.rank <= 3 && <Text style={localStyles.rankCrown}>👑</Text>}
            </View>
            <Text style={localStyles.leaderboardAvatar}>{user.avatar}</Text>
            <View style={localStyles.leaderboardInfo}>
              <Text style={[globalStyles.text, { color: theme.colors.text, fontWeight: '600' }]}>{user.name}</Text>
              <Text style={[globalStyles.caption, { color: theme.colors.textSecondary }]}>{user.points} points</Text>
            </View>
            {user.name === state.user?.name && (
              <View style={localStyles.youBadge}>
                <Text style={[globalStyles.micro, { color: 'white', fontWeight: 'bold' }]}>YOU</Text>
              </View>
            )}
          </View>
        ))}
      </View>
    </View>
  );

  const renderUpcomingEvents = () => (
    <View style={localStyles.eventsContainer}>
      <View style={localStyles.sectionHeader}>
        <Text style={[globalStyles.h4, { color: theme.colors.text }]}>Happening Soon 📅</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Explore' as never)}>
          <Text style={localStyles.seeAllText}>View All</Text>
        </TouchableOpacity>
      </View>
      
      {state.events.slice(0, 2).map((event) => (
        <TouchableOpacity 
          key={event.id} 
          style={localStyles.eventCard}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            navigation.navigate('EventDetails' as never, { event });
          }}>
          <View style={localStyles.eventImageContainer}>
            <LinearGradient
              colors={['rgba(255, 110, 199, 0.3)', 'rgba(185, 103, 255, 0.3)']}
              style={localStyles.eventImagePlaceholder}
            >
              <MaterialCommunityIcons name="music-note" size={32} color="white" />
            </LinearGradient>
          </View>
          <View style={localStyles.eventContent}>
            <View style={localStyles.eventHeader}>
              <Text style={localStyles.eventTitle}>{event.title}</Text>
              <Text style={localStyles.eventReward}>+{event.reward} $DANZ</Text>
            </View>
            <Text style={localStyles.eventDetails}>
              📅 {event.date} • ⏰ {event.time}
            </Text>
            <Text style={localStyles.eventLocation}>📍 {event.location}</Text>
            <View style={localStyles.eventFooter}>
              <Text style={localStyles.eventParticipants}>
                {event.participants} going
              </Text>
              <TouchableOpacity style={localStyles.eventJoinButton}>
                <Text style={localStyles.eventJoinText}>Join</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );

  return (
    <SafeAreaView style={[localStyles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor={theme.colors.background} />
      <ScrollView 
        style={localStyles.scrollView} 
        contentContainerStyle={localStyles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {renderHeader()}
        {renderBalanceCard()}
        {renderQuickActions()}
        {renderTodayStats()}
        {renderTrendingChallenges()}
        {renderLeaderboard()}
        {renderUpcomingEvents()}
        <View style={localStyles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
};

const localStyles = StyleSheet.create({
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