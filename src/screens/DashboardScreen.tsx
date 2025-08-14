import React, { useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView,
  TouchableOpacity, 
  Animated,
  Dimensions,
  Platform,
  Image
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../contexts/AppContext';
import { useTheme } from '../contexts/ThemeContext';
import { hs, vs, fs, rd } from '../utils/responsive';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export const DashboardScreen = () => {
  const navigation = useNavigation<any>();
  const { state, showToast } = useApp();
  const { theme } = useTheme();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  
  // Calculate actual stats from dance sessions
  const todayMinutes = state.danceSession?.duration ? Math.floor(state.danceSession.duration / 60) : 0;
  const todayCalories = state.danceSession?.caloriesBurned || 0;
  const todaySongs = state.danceSession?.duration ? Math.floor(state.danceSession.duration / 30) : 0;
  const todayEarnings = state.danceSession?.danzEarned || 0;
  
  const wallet = state.wallet || { balance: 0, todayEarnings: todayEarnings, streak: 0 };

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
    ]).start();
  }, []);

  const AnimatedCard = ({ children, delay = 0 }: any) => {
    const cardAnim = useRef(new Animated.Value(0)).current;
    const cardSlide = useRef(new Animated.Value(30)).current;

    useEffect(() => {
      setTimeout(() => {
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
        ]).start();
      }, delay);
    }, []);

    return (
      <Animated.View
        style={{
          opacity: cardAnim,
          transform: [{ translateY: cardSlide }],
        }}
      >
        {children}
      </Animated.View>
    );
  };

  const handleDanceNow = () => {
    navigation.navigate('DanceScreen');
  };
  
  const handleChallenge = (challengeName: string, reward: number) => {
    showToast(`Challenge "${challengeName}" started! Complete it to earn ${reward} $DANZ`, 'success');
  };

  return (
    <LinearGradient
      colors={['#0A0A0F', '#1a0033', '#0A0A0F']}
      style={styles.container}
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
            }
          ]}
        >
          <View style={styles.headerTop}>
            <Image 
              source={require('../../assets/DANZ LOGO.png')}
              style={styles.logoImage}
              resizeMode="contain"
            />
            <TouchableOpacity style={styles.notificationButton}>
              <Ionicons name="notifications-outline" size={ms(24)} color="white" />
            </TouchableOpacity>
          </View>
          
          <Text style={styles.greeting}>Welcome back, {state.user?.name || 'Dancer'}!</Text>
          <Text style={styles.subGreeting}>Ready to move and earn?</Text>
        </Animated.View>

        {/* Wallet Card */}
        <AnimatedCard delay={200}>
          <LinearGradient
            colors={['rgba(255, 20, 147, 0.1)', 'rgba(185, 103, 255, 0.1)']}
            style={styles.walletCard}
          >
            <View style={styles.walletHeader}>
              <Text style={styles.walletTitle}>$DANZ Balance</Text>
              <TouchableOpacity onPress={() => showToast('Wallet feature coming soon!', 'info')}>
                <MaterialCommunityIcons name="wallet-outline" size={ms(20)} color="#B967FF" />
              </TouchableOpacity>
            </View>
            
            <Text style={styles.balanceAmount}>{wallet.balance.toFixed(2)}</Text>
            
            <View style={styles.walletStats}>
              <View style={styles.walletStat}>
                <Text style={styles.walletStatLabel}>Today</Text>
                <Text style={styles.walletStatValue}>+{todayEarnings}</Text>
              </View>
              <View style={styles.walletStatDivider} />
              <View style={styles.walletStat}>
                <Text style={styles.walletStatLabel}>Streak</Text>
                <View style={styles.streakContainer}>
                  <MaterialCommunityIcons name="fire" size={ms(16)} color="#FF6B6B" />
                  <Text style={[styles.walletStatValue, { color: '#FF6B6B' }]}>{wallet.streak} days</Text>
                </View>
              </View>
            </View>
          </LinearGradient>
        </AnimatedCard>

        {/* Quick Actions */}
        <AnimatedCard delay={300}>
          <View style={styles.quickActions}>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={handleDanceNow}
            >
              <LinearGradient
                colors={['#FF6B6B', '#FF1493']}
                style={styles.actionGradient}
              >
                <MaterialCommunityIcons name="music-note" size={ms(28)} color="white" />
                <Text style={styles.actionText}>Solo Dance</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => navigation.navigate('Discover')}
            >
              <LinearGradient
                colors={['#B967FF', '#FF1493']}
                style={styles.actionGradient}
              >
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
                    <Text style={styles.activityValue}>{todayMinutes}</Text>
                    <Text style={styles.activityLabel}>Minutes</Text>
                  </View>
                </View>
                
                <View style={styles.activityItem}>
                  <MaterialCommunityIcons name="lightning-bolt" size={ms(24)} color="#FFD700" />
                  <View style={styles.activityInfo}>
                    <Text style={styles.activityValue}>{todayCalories}</Text>
                    <Text style={styles.activityLabel}>Calories</Text>
                  </View>
                </View>
                
                <View style={styles.activityItem}>
                  <MaterialCommunityIcons name="music" size={ms(24)} color="#B967FF" />
                  <View style={styles.activityInfo}>
                    <Text style={styles.activityValue}>{todaySongs}</Text>
                    <Text style={styles.activityLabel}>Songs</Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
        </AnimatedCard>

        {/* Challenges Section */}
        <AnimatedCard delay={500}>
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Daily Challenges</Text>
              <TouchableOpacity>
                <Text style={styles.seeAll}>See All</Text>
              </TouchableOpacity>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.challengesScroll}>
              <TouchableOpacity 
                style={styles.challengeCard}
                onPress={() => handleChallenge('Morning Mover', 25)}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={['rgba(5, 255, 161, 0.1)', 'rgba(1, 255, 247, 0.1)']}
                  style={styles.challengeGradient}
                >
                  <Text style={styles.challengeTitle}>Morning Mover</Text>
                  <Text style={styles.challengeDesc}>Dance for 10 minutes before noon</Text>
                  <View style={styles.challengeReward}>
                    <MaterialCommunityIcons name="cash" size={ms(16)} color="#05FFA1" />
                    <Text style={styles.challengeRewardText}>+25 $DANZ</Text>
                  </View>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.challengeCard}
                onPress={() => handleChallenge('Beat Master', 50)}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={['rgba(255, 107, 107, 0.1)', 'rgba(255, 20, 147, 0.1)']}
                  style={styles.challengeGradient}
                >
                  <Text style={styles.challengeTitle}>Beat Master</Text>
                  <Text style={styles.challengeDesc}>Hit 150+ BPM for 30 seconds</Text>
                  <View style={styles.challengeReward}>
                    <MaterialCommunityIcons name="cash" size={ms(16)} color="#FF6B6B" />
                    <Text style={styles.challengeRewardText}>+50 $DANZ</Text>
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </AnimatedCard>
      </ScrollView>
    </LinearGradient>
  );
};

const ms = (size: number) => rd.isSmallDevice ? size * 0.9 : size;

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
    paddingTop: Platform.OS === 'ios' ? vs(60) : vs(40),
    paddingBottom: vs(20),
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: vs(20),
  },
  logoImage: {
    width: hs(100),
    height: vs(40),
  },
  notificationButton: {
    padding: hs(8),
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
  walletCard: {
    marginHorizontal: hs(20),
    marginBottom: vs(20),
    padding: hs(20),
    borderRadius: ms(20),
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  walletHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: vs(12),
  },
  walletTitle: {
    fontSize: fs(14),
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: '600',
  },
  balanceAmount: {
    fontSize: fs(42),
    fontWeight: 'bold',
    color: 'white',
    marginBottom: vs(16),
  },
  walletStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  walletStat: {
    flex: 1,
  },
  walletStatLabel: {
    fontSize: fs(12),
    color: 'rgba(255, 255, 255, 0.5)',
    marginBottom: vs(4),
  },
  walletStatValue: {
    fontSize: fs(16),
    color: 'white',
    fontWeight: '600',
  },
  streakContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: hs(4),
  },
  walletStatDivider: {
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
});