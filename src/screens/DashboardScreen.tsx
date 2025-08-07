// Beautiful Dashboard Screen with Movement Tracking
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Animated,
  RefreshControl,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import { designSystem } from '../styles/designSystem';
import { GlassCard, GradientButton, FloatingActionButton } from '../components/ui/AnimatedComponents';

const { width, height } = Dimensions.get('window');

export const DashboardScreen = () => {
  const [refreshing, setRefreshing] = useState(false);
  const [danzBalance, setDanzBalance] = useState(1247.89);
  const [todayEarnings, setTodayEarnings] = useState(23.5);
  const [weeklyProgress, setWeeklyProgress] = useState(65);
  const [activeMinutes, setActiveMinutes] = useState(47);
  
  const scrollY = useRef(new Animated.Value(0)).current;
  const headerOpacity = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Pulse animation for live indicator
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      setDanzBalance(prev => prev + Math.random() * 10);
      setTodayEarnings(prev => prev + Math.random() * 5);
    }, 2000);
  }, []);

  const headerTranslateY = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [0, -50],
    extrapolate: 'clamp',
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Animated Background */}
      <LinearGradient
        colors={designSystem.colors.gradients.dark}
        style={StyleSheet.absoluteFillObject}
      />
      
      {/* Animated Header */}
      <Animated.View
        style={[
          styles.header,
          {
            transform: [{ translateY: headerTranslateY }],
          },
        ]}
      >
        <BlurView intensity={20} style={styles.headerBlur}>
          <View style={styles.headerContent}>
            <View style={styles.headerLeft}>
              <TouchableOpacity style={styles.profileButton}>
                <LinearGradient
                  colors={designSystem.colors.gradients.primary}
                  style={styles.profileGradient}
                >
                  <Text style={styles.profileInitial}>A</Text>
                </LinearGradient>
              </TouchableOpacity>
              <View style={styles.headerTextContainer}>
                <Text style={styles.greeting}>Good evening</Text>
                <Text style={styles.userName}>Alex</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.notificationButton}>
              <Ionicons name="notifications-outline" size={24} color={designSystem.colors.text} />
              <View style={styles.notificationBadge}>
                <Text style={styles.badgeText}>3</Text>
              </View>
            </TouchableOpacity>
          </View>
        </BlurView>
      </Animated.View>

      <Animated.ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={designSystem.colors.primary}
          />
        }
      >
        {/* Balance Card */}
        <GlassCard style={styles.balanceCard} gradient>
          <View style={styles.balanceHeader}>
            <Text style={styles.balanceLabel}>Total Balance</Text>
            <Animated.View
              style={[
                styles.liveIndicator,
                { transform: [{ scale: pulseAnim }] },
              ]}
            >
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>LIVE</Text>
            </Animated.View>
          </View>
          
          <View style={styles.balanceAmount}>
            <Text style={styles.currencySymbol}>$DANZ</Text>
            <Text style={styles.balanceValue}>{danzBalance.toFixed(2)}</Text>
          </View>
          
          <View style={styles.balanceStats}>
            <View style={styles.statItem}>
              <Ionicons name="trending-up" size={16} color={designSystem.colors.success} />
              <Text style={styles.statValue}>+{todayEarnings.toFixed(2)}</Text>
              <Text style={styles.statLabel}>Today</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <MaterialCommunityIcons name="fire" size={16} color={designSystem.colors.accentYellow} />
              <Text style={styles.statValue}>7</Text>
              <Text style={styles.statLabel}>Day Streak</Text>
            </View>
          </View>
        </GlassCard>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity style={styles.actionButton}>
            <LinearGradient
              colors={designSystem.colors.gradients.primary}
              style={styles.actionGradient}
            >
              <MaterialCommunityIcons name="dance" size={28} color={designSystem.colors.text} />
              <Text style={styles.actionText}>Start Dancing</Text>
            </LinearGradient>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton}>
            <LinearGradient
              colors={designSystem.colors.gradients.secondary}
              style={styles.actionGradient}
            >
              <MaterialCommunityIcons name="calendar-star" size={28} color={designSystem.colors.text} />
              <Text style={styles.actionText}>Join Event</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Today's Activity */}
        <GlassCard style={styles.activityCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Today's Activity</Text>
            <TouchableOpacity>
              <Text style={styles.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.activityGrid}>
            <View style={styles.activityItem}>
              <View style={styles.activityIcon}>
                <FontAwesome5 name="walking" size={20} color={designSystem.colors.primary} />
              </View>
              <Text style={styles.activityValue}>{activeMinutes}</Text>
              <Text style={styles.activityLabel}>Active Minutes</Text>
            </View>
            
            <View style={styles.activityItem}>
              <View style={styles.activityIcon}>
                <MaterialCommunityIcons name="music-note" size={20} color={designSystem.colors.secondary} />
              </View>
              <Text style={styles.activityValue}>12</Text>
              <Text style={styles.activityLabel}>Songs Danced</Text>
            </View>
            
            <View style={styles.activityItem}>
              <View style={styles.activityIcon}>
                <Ionicons name="people" size={20} color={designSystem.colors.accent} />
              </View>
              <Text style={styles.activityValue}>3</Text>
              <Text style={styles.activityLabel}>Flow Syncs</Text>
            </View>
          </View>
          
          {/* Progress Bar */}
          <View style={styles.progressContainer}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressLabel}>Weekly Goal</Text>
              <Text style={styles.progressValue}>{weeklyProgress}%</Text>
            </View>
            <View style={styles.progressBar}>
              <LinearGradient
                colors={designSystem.colors.gradients.primary}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[styles.progressFill, { width: `${weeklyProgress}%` }]}
              />
            </View>
          </View>
        </GlassCard>

        {/* Trending Challenges */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Trending Challenges</Text>
            <TouchableOpacity>
              <Text style={styles.seeAll}>View All</Text>
            </TouchableOpacity>
          </View>
          
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.challengesScroll}
          >
            {[
              { title: 'Salsa Saturday', reward: 50, participants: 234, color: designSystem.colors.gradients.fire },
              { title: 'TikTok Dance', reward: 100, participants: 1.2, color: designSystem.colors.gradients.secondary },
              { title: 'Yoga Flow', reward: 30, participants: 89, color: designSystem.colors.gradients.success },
            ].map((challenge, index) => (
              <TouchableOpacity key={index} style={styles.challengeCard}>
                <LinearGradient
                  colors={challenge.color}
                  style={styles.challengeGradient}
                >
                  <Text style={styles.challengeTitle}>{challenge.title}</Text>
                  <View style={styles.challengeInfo}>
                    <View style={styles.challengeStat}>
                      <MaterialCommunityIcons name="trophy" size={16} color={designSystem.colors.text} />
                      <Text style={styles.challengeValue}>{challenge.reward} $DANZ</Text>
                    </View>
                    <View style={styles.challengeStat}>
                      <Ionicons name="people" size={16} color={designSystem.colors.text} />
                      <Text style={styles.challengeValue}>
                        {challenge.participants >= 1000 ? `${(challenge.participants / 1000).toFixed(1)}K` : challenge.participants}
                      </Text>
                    </View>
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Leaderboard Preview */}
        <GlassCard style={styles.leaderboardCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Top Movers</Text>
            <TouchableOpacity>
              <Text style={styles.seeAll}>Full Leaderboard</Text>
            </TouchableOpacity>
          </View>
          
          {[
            { rank: 1, name: 'Sarah M.', score: 892, avatar: '🔥' },
            { rank: 2, name: 'Mike D.', score: 847, avatar: '⚡' },
            { rank: 3, name: 'Luna K.', score: 795, avatar: '💫' },
          ].map((user) => (
            <View key={user.rank} style={styles.leaderboardItem}>
              <View style={styles.leaderboardLeft}>
                <Text style={styles.leaderboardRank}>#{user.rank}</Text>
                <Text style={styles.leaderboardAvatar}>{user.avatar}</Text>
                <Text style={styles.leaderboardName}>{user.name}</Text>
              </View>
              <Text style={styles.leaderboardScore}>{user.score} pts</Text>
            </View>
          ))}
        </GlassCard>
      </Animated.ScrollView>

      {/* Floating Action Button */}
      <FloatingActionButton
        icon={<MaterialCommunityIcons name="dance" size={28} color={designSystem.colors.text} />}
        onPress={() => console.log('Start dancing!')}
        style={styles.fab}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: designSystem.colors.background,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: designSystem.zIndex.sticky,
  },
  headerBlur: {
    paddingTop: height * 0.05,
    paddingBottom: designSystem.spacing.md,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: designSystem.layout.contentPadding,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: 'hidden',
  },
  profileGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInitial: {
    fontSize: designSystem.typography.fontSize.lg,
    color: designSystem.colors.text,
    fontWeight: 'bold',
  },
  headerTextContainer: {
    marginLeft: designSystem.spacing.md,
  },
  greeting: {
    fontSize: designSystem.typography.fontSize.sm,
    color: designSystem.colors.textSecondary,
  },
  userName: {
    fontSize: designSystem.typography.fontSize.lg,
    color: designSystem.colors.text,
    fontWeight: 'bold',
  },
  notificationButton: {
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: designSystem.colors.error,
    borderRadius: 8,
    width: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontSize: 10,
    color: designSystem.colors.text,
    fontWeight: 'bold',
  },
  scrollContent: {
    paddingTop: height * 0.15,
    paddingBottom: 100,
  },
  balanceCard: {
    marginHorizontal: designSystem.layout.contentPadding,
    marginBottom: designSystem.spacing.lg,
  },
  balanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: designSystem.spacing.md,
  },
  balanceLabel: {
    fontSize: designSystem.typography.fontSize.sm,
    color: designSystem.colors.textSecondary,
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: designSystem.colors.success,
    marginRight: 4,
  },
  liveText: {
    fontSize: designSystem.typography.fontSize.xs,
    color: designSystem.colors.success,
    fontWeight: 'bold',
  },
  balanceAmount: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: designSystem.spacing.lg,
  },
  currencySymbol: {
    fontSize: designSystem.typography.fontSize.lg,
    color: designSystem.colors.primary,
    fontWeight: 'bold',
    marginRight: designSystem.spacing.sm,
  },
  balanceValue: {
    fontSize: designSystem.typography.fontSize.xxxl,
    color: designSystem.colors.text,
    fontWeight: 'bold',
  },
  balanceStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  statDivider: {
    width: 1,
    height: 20,
    backgroundColor: designSystem.colors.textTertiary,
    opacity: 0.3,
    marginHorizontal: designSystem.spacing.md,
  },
  statValue: {
    fontSize: designSystem.typography.fontSize.md,
    color: designSystem.colors.text,
    fontWeight: 'bold',
    marginHorizontal: designSystem.spacing.xs,
  },
  statLabel: {
    fontSize: designSystem.typography.fontSize.sm,
    color: designSystem.colors.textSecondary,
  },
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: designSystem.layout.contentPadding,
    marginBottom: designSystem.spacing.lg,
    gap: designSystem.spacing.md,
  },
  actionButton: {
    flex: 1,
    height: 80,
    borderRadius: designSystem.borderRadius.lg,
    overflow: 'hidden',
  },
  actionGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    fontSize: designSystem.typography.fontSize.sm,
    color: designSystem.colors.text,
    fontWeight: 'bold',
    marginTop: designSystem.spacing.xs,
  },
  activityCard: {
    marginHorizontal: designSystem.layout.contentPadding,
    marginBottom: designSystem.spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: designSystem.spacing.lg,
  },
  sectionTitle: {
    fontSize: designSystem.typography.fontSize.lg,
    color: designSystem.colors.text,
    fontWeight: 'bold',
  },
  seeAll: {
    fontSize: designSystem.typography.fontSize.sm,
    color: designSystem.colors.primary,
    fontWeight: '600',
  },
  activityGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: designSystem.spacing.lg,
  },
  activityItem: {
    alignItems: 'center',
  },
  activityIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: `${designSystem.colors.primary}20`,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: designSystem.spacing.sm,
  },
  activityValue: {
    fontSize: designSystem.typography.fontSize.xl,
    color: designSystem.colors.text,
    fontWeight: 'bold',
  },
  activityLabel: {
    fontSize: designSystem.typography.fontSize.xs,
    color: designSystem.colors.textSecondary,
    marginTop: 4,
  },
  progressContainer: {
    marginTop: designSystem.spacing.md,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: designSystem.spacing.sm,
  },
  progressLabel: {
    fontSize: designSystem.typography.fontSize.sm,
    color: designSystem.colors.textSecondary,
  },
  progressValue: {
    fontSize: designSystem.typography.fontSize.sm,
    color: designSystem.colors.primary,
    fontWeight: 'bold',
  },
  progressBar: {
    height: 8,
    backgroundColor: designSystem.colors.surface,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  section: {
    marginBottom: designSystem.spacing.lg,
  },
  challengesScroll: {
    paddingHorizontal: designSystem.layout.contentPadding,
  },
  challengeCard: {
    width: width * 0.4,
    height: 120,
    marginRight: designSystem.spacing.md,
    borderRadius: designSystem.borderRadius.lg,
    overflow: 'hidden',
  },
  challengeGradient: {
    flex: 1,
    padding: designSystem.spacing.md,
    justifyContent: 'space-between',
  },
  challengeTitle: {
    fontSize: designSystem.typography.fontSize.md,
    color: designSystem.colors.text,
    fontWeight: 'bold',
  },
  challengeInfo: {
    gap: designSystem.spacing.sm,
  },
  challengeStat: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  challengeValue: {
    fontSize: designSystem.typography.fontSize.sm,
    color: designSystem.colors.text,
    marginLeft: designSystem.spacing.xs,
  },
  leaderboardCard: {
    marginHorizontal: designSystem.layout.contentPadding,
  },
  leaderboardItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: designSystem.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: `${designSystem.colors.textTertiary}20`,
  },
  leaderboardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  leaderboardRank: {
    fontSize: designSystem.typography.fontSize.md,
    color: designSystem.colors.primary,
    fontWeight: 'bold',
    width: 30,
  },
  leaderboardAvatar: {
    fontSize: 24,
    marginHorizontal: designSystem.spacing.md,
  },
  leaderboardName: {
    fontSize: designSystem.typography.fontSize.md,
    color: designSystem.colors.text,
  },
  leaderboardScore: {
    fontSize: designSystem.typography.fontSize.md,
    color: designSystem.colors.textSecondary,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 20,
  },
});