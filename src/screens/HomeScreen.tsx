import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { LinearGradient } from 'expo-linear-gradient'
import type React from 'react'
import { useEffect, useRef } from 'react'
import {
  ActivityIndicator,
  Animated,
  FlatList,
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { EventCard } from '../components/events/EventCard'
import { EventSortBy, EventStatus, useGetEventsQuery } from '../generated/graphql'
import { fs, hs, ms, vs } from '../utils/responsive'

// Move AnimatedCard component outside to avoid recreation on every render
const AnimatedCard = ({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) => {
  const cardAnim = useRef(new Animated.Value(0)).current
  const cardSlide = useRef(new Animated.Value(30)).current

  useEffect(() => {
    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(cardAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.spring(cardSlide, {
          toValue: 0,
          tension: 50,
          friction: 8,
          useNativeDriver: true,
        }),
      ]).start()
    }, delay)
    
    return () => clearTimeout(timer)
  }, [cardAnim, cardSlide, delay])

  return (
    <Animated.View
      style={{
        opacity: cardAnim,
        transform: [{ translateY: cardSlide }],
      }}
    >
      {children}
    </Animated.View>
  )
}

export const HomeScreen = () => {
  const navigation = useNavigation<any>()
  const { width } = useWindowDimensions()
  const insets = useSafeAreaInsets()
  const isSmallScreen = width < 350
  const fadeAnim = useRef(new Animated.Value(0)).current
  const slideAnim = useRef(new Animated.Value(50)).current
  
  // Fetch upcoming events (includes both upcoming and ongoing - events that haven't ended)
  const { data: eventsData, loading: eventsLoading } = useGetEventsQuery({
    variables: {
      filter: {
        status: EventStatus.Upcoming, // Backend now returns all events that haven't ended
      },
      sortBy: EventSortBy.DateAsc, // Sort by date ascending to get soonest events first
    },
  })

  const upcomingEvents = eventsData?.events?.events || []

  // Calculate actual stats from dance sessions
  // These values are now placeholders - integrate with your dance tracking system
  const todayMinutes = 0
  const todayCalories = 0
  const todaySongs = 0
  const streak = 0

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start()
  }, [fadeAnim, slideAnim])

  const handleDanceNow = () => {
    navigation.navigate('DanceScreen')
  }

  // const handleChallenge = (challengeName: string) => {
  //   console.log(`Challenge "${challengeName}" started!`)
  // }

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#0A0A0F" />
      <LinearGradient
        colors={['#0A0A0F', '#1a0033', '#0A0A0F']}
        style={[styles.container, { paddingTop: insets.top }]}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header Section */}
          <Animated.View
            style={[
              styles.header,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <View style={styles.headerTop}>
              <Image
                source={require('../../assets/DANZ LOGO.png')}
                style={styles.logoImage}
                resizeMode="contain"
              />
              <View style={styles.headerRight}>
                <TouchableOpacity
                  style={styles.notificationButton}
                  onPress={() => navigation.navigate('Notifications' as never)}
                >
                  <Ionicons name="notifications-outline" size={ms(24)} color="white" />
                </TouchableOpacity>
              </View>
            </View>
          </Animated.View>

          {/* Progress Card */}
          <AnimatedCard delay={200}>
            <LinearGradient
              colors={['rgba(255, 20, 147, 0.1)', 'rgba(185, 103, 255, 0.1)']}
              style={styles.progressCard}
            >
              <View style={styles.progressHeader}>
                <Text style={styles.progressTitle}>Your Journey</Text>
                <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
                  <MaterialCommunityIcons name="trophy-outline" size={ms(20)} color="#B967FF" />
                </TouchableOpacity>
              </View>

              <View style={styles.mainStreak}>
                <MaterialCommunityIcons name="fire" size={ms(40)} color="#FF6B6B" />
                <Text style={styles.streakAmount}>{streak}</Text>
                <Text style={styles.streakText}>Day Streak</Text>
              </View>

              <View style={styles.progressStats}>
                <View style={styles.progressStat}>
                  <Text
                    style={styles.progressStatLabel}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.8}
                  >
                    {isSmallScreen ? 'Lvl' : 'Level'}
                  </Text>
                  <Text style={styles.progressStatValue} numberOfLines={1} ellipsizeMode="tail">
                    {'Beginner'}
                  </Text>
                </View>
                <View style={styles.progressStatDivider} />
                <View style={styles.progressStat}>
                  <Text
                    style={styles.progressStatLabel}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.8}
                  >
                    {isSmallScreen ? 'XP' : 'Total XP'}
                  </Text>
                  <Text style={[styles.progressStatValue, { color: '#B967FF' }]} numberOfLines={1}>
                    {0}
                  </Text>
                </View>
              </View>
            </LinearGradient>
          </AnimatedCard>

          {/* Quick Actions */}
          <AnimatedCard delay={300}>
            <View style={styles.quickActions}>
              <TouchableOpacity style={styles.actionButton} onPress={handleDanceNow}>
                <LinearGradient colors={['#FF6B6B', '#FF1493']} style={styles.actionGradient}>
                  <MaterialCommunityIcons name="music-note" size={ms(28)} color="white" />
                  <Text style={styles.actionText}>Solo Dance</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => navigation.navigate('FindEventsNearYou')}
              >
                <LinearGradient colors={['#B967FF', '#FF1493']} style={styles.actionGradient}>
                  <MaterialCommunityIcons name="map-marker" size={ms(28)} color="white" />
                  <Text style={styles.actionText}>Find Events</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </AnimatedCard>

          {/* Today's Activity */}
          <AnimatedCard delay={400}>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Today's Activity</Text>

              <View style={styles.activityCard}>
                <View style={styles.activityRow}>
                  <View style={styles.activityItem}>
                    <MaterialCommunityIcons name="fire" size={ms(24)} color="#FF6B6B" />
                    <View style={styles.activityInfo}>
                      <Text style={styles.activityValue} numberOfLines={1}>
                        {todayMinutes}
                      </Text>
                      <Text
                        style={styles.activityLabel}
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        minimumFontScale={0.7}
                      >
                        {isSmallScreen ? 'Min' : 'Minutes'}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.activityItem}>
                    <MaterialCommunityIcons name="lightning-bolt" size={ms(24)} color="#FFD700" />
                    <View style={styles.activityInfo}>
                      <Text style={styles.activityValue} numberOfLines={1}>
                        {todayCalories}
                      </Text>
                      <Text
                        style={styles.activityLabel}
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        minimumFontScale={0.7}
                      >
                        {isSmallScreen ? 'Cal' : 'Calories'}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.activityItem}>
                    <MaterialCommunityIcons name="music" size={ms(24)} color="#B967FF" />
                    <View style={styles.activityInfo}>
                      <Text style={styles.activityValue} numberOfLines={1}>
                        {todaySongs}
                      </Text>
                      <Text
                        style={styles.activityLabel}
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        minimumFontScale={0.7}
                      >
                        Songs
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
            </View>
          </AnimatedCard>

          {/* Upcoming Events Section */}
          <AnimatedCard delay={500}>
            <View style={styles.eventsSection}>
              <View style={styles.eventsSectionHeader}>
                <Text style={styles.sectionTitle}>Upcoming Events</Text>
                <TouchableOpacity onPress={() => navigation.navigate('Events')}>
                  <Text style={styles.seeAll}>See All</Text>
                </TouchableOpacity>
              </View>

              {eventsLoading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="small" color="#B967FF" />
                </View>
              ) : upcomingEvents.length > 0 ? (
                <FlatList
                  horizontal
                  data={upcomingEvents.slice(0, 5)}
                  renderItem={({ item }) => (
                    <View style={styles.eventCardWrapper}>
                      <EventCard
                        event={item}
                        onPress={() => navigation.navigate('EventDetails', { eventId: item.id, event: item })}
                        isAttending={!!item?.is_registered}
                      />
                    </View>
                  )}
                  keyExtractor={item => item.id}
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.eventsListContent}
                />
              ) : (
                <View style={styles.emptyEventsContainer}>
                  <Text style={styles.emptyEventsText}>No upcoming events</Text>
                  <TouchableOpacity
                    style={styles.exploreButton}
                    onPress={() => navigation.navigate('Events')}
                  >
                    <Text style={styles.exploreButtonText}>Explore Events</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </AnimatedCard>

          {/* Challenges Section */}
          {/* <AnimatedCard delay={600}>
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Daily Challenges</Text>
                <TouchableOpacity>
                  <Text style={styles.seeAll}>See All</Text>
                </TouchableOpacity>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.challengesScroll}
              >
                <TouchableOpacity
                  style={styles.challengeCard}
                  onPress={() => handleChallenge('Morning Mover')}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={['rgba(5, 255, 161, 0.1)', 'rgba(1, 255, 247, 0.1)']}
                    style={styles.challengeGradient}
                  >
                    <Text style={styles.challengeTitle}>Morning Mover</Text>
                    <Text style={styles.challengeDesc}>Dance for 10 minutes before noon</Text>
                    <View style={styles.challengeReward}>
                      <MaterialCommunityIcons name="star" size={ms(16)} color="#05FFA1" />
                      <Text style={styles.challengeRewardText}>+50 XP</Text>
                    </View>
                  </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.challengeCard}
                  onPress={() => handleChallenge('Beat Master')}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={['rgba(255, 107, 107, 0.1)', 'rgba(255, 20, 147, 0.1)']}
                    style={styles.challengeGradient}
                  >
                    <Text style={styles.challengeTitle}>Beat Master</Text>
                    <Text style={styles.challengeDesc}>Hit 150+ BPM for 30 seconds</Text>
                    <View style={styles.challengeReward}>
                      <MaterialCommunityIcons name="star" size={ms(16)} color="#FF6B6B" />
                      <Text style={styles.challengeRewardText}>+100 XP</Text>
                    </View>
                  </LinearGradient>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </AnimatedCard> */}
        </ScrollView>
      </LinearGradient>
    </>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: vs(100),
  },
  header: {
    paddingHorizontal: hs(20),
    paddingTop: vs(20),
    paddingBottom: vs(20),
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: vs(20),
  },
  logoImage: {
    width: vs(45),
    height: vs(40)
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: hs(8),
  },
  notificationButton: {
    padding: hs(8),
  },
  profileButton: {
    width: ms(36),
    height: ms(36),
    borderRadius: ms(18),
    overflow: 'hidden',
  },
  profileImage: {
    width: '100%',
    height: '100%',
  },
  profilePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(185, 103, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInitial: {
    fontSize: fs(16),
    fontWeight: '700',
    color: 'white',
  },
  greeting: {
    fontSize: fs(28),
    fontWeight: 'bold',
    color: 'white',
    marginBottom: vs(4),
  },
  subGreeting: {
    fontSize: fs(16),
    color: 'rgba(255, 255, 255, 0.6)',
  },
  progressCard: {
    marginHorizontal: hs(20),
    marginBottom: vs(20),
    padding: hs(20),
    borderRadius: ms(20),
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: vs(12),
  },
  progressTitle: {
    fontSize: fs(14),
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: '600',
  },
  mainStreak: {
    alignItems: 'center',
    marginVertical: vs(16),
  },
  streakAmount: {
    fontSize: fs(42),
    fontWeight: 'bold',
    color: 'white',
    marginBottom: vs(16),
  },
  streakText: {
    fontSize: fs(14),
    color: 'rgba(255, 255, 255, 0.7)',
  },
  progressStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressStat: {
    flex: 1,
  },
  progressStatLabel: {
    fontSize: fs(12),
    color: 'rgba(255, 255, 255, 0.5)',
    marginBottom: vs(4),
  },
  progressStatValue: {
    fontSize: fs(16),
    color: 'white',
    fontWeight: '600',
  },
  streakContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: hs(4),
  },
  progressStatDivider: {
    width: 1,
    height: vs(30),
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginHorizontal: hs(16),
  },
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: hs(20),
    marginBottom: vs(24),
    gap: hs(12),
  },
  actionButton: {
    flex: 1,
    height: vs(100),
  },
  actionGradient: {
    flex: 1,
    borderRadius: ms(16),
    justifyContent: 'center',
    alignItems: 'center',
    gap: vs(8),
  },
  actionText: {
    fontSize: fs(14),
    color: 'white',
    fontWeight: '600',
  },
  section: {
    paddingHorizontal: hs(20),
    marginBottom: vs(24),
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: vs(16),
  },
  sectionTitle: {
    fontSize: fs(20),
    fontWeight: 'bold',
    color: 'white',
    marginBottom: vs(16),
  },
  seeAll: {
    fontSize: fs(14),
    color: '#B967FF',
    fontWeight: '600',
  },
  activityCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: ms(16),
    padding: hs(20),
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  activityRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  activityItem: {
    flex: 1,
    alignItems: 'center',
    gap: vs(8),
  },
  activityInfo: {
    alignItems: 'center',
  },
  activityValue: {
    fontSize: fs(24),
    fontWeight: 'bold',
    color: 'white',
  },
  activityLabel: {
    fontSize: fs(12),
    color: 'rgba(255, 255, 255, 0.5)',
    marginTop: vs(2),
  },
  challengesScroll: {
    marginHorizontal: hs(-20),
    paddingHorizontal: hs(20),
  },
  challengeCard: {
    width: hs(200),
    marginRight: hs(12),
  },
  challengeGradient: {
    padding: hs(16),
    borderRadius: ms(16),
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  challengeTitle: {
    fontSize: fs(16),
    fontWeight: 'bold',
    color: 'white',
    marginBottom: vs(4),
  },
  challengeDesc: {
    fontSize: fs(12),
    color: 'rgba(255, 255, 255, 0.6)',
    marginBottom: vs(12),
  },
  challengeReward: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: hs(4),
  },
  challengeRewardText: {
    fontSize: fs(14),
    fontWeight: '600',
    color: 'white',
  },
  eventCardWrapper: {
    width: hs(280),
    marginRight: hs(12),
  },
  eventsSection: {
    marginBottom: vs(20),
  },
  eventsSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: hs(20),
    marginBottom: vs(16),
  },
  eventsListContent: {
    paddingHorizontal: hs(20),
  },
  loadingContainer: {
    height: vs(200),
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyEventsContainer: {
    height: vs(150),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: ms(16),
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    marginHorizontal: hs(20),
  },
  emptyEventsText: {
    fontSize: fs(16),
    color: 'rgba(255, 255, 255, 0.5)',
    marginBottom: vs(16),
  },
  exploreButton: {
    paddingHorizontal: hs(24),
    paddingVertical: vs(10),
    backgroundColor: '#B967FF',
    borderRadius: ms(20),
  },
  exploreButtonText: {
    fontSize: fs(14),
    fontWeight: '600',
    color: 'white',
  },
})
