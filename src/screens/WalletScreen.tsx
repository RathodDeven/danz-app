import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  RefreshControl,
  Animated,
  Dimensions,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../contexts/AppContext';
import { designSystem } from '../styles/designSystem';
import { vs, hs, ms, fs } from '../utils/responsive';

const { width: screenWidth } = Dimensions.get('window');

interface Transaction {
  id: string;
  type: 'earned' | 'spent' | 'received' | 'sent' | 'reward' | 'bonus';
  amount: number;
  description: string;
  timestamp: Date;
  status: 'completed' | 'pending' | 'failed';
  icon?: string;
  color?: string;
}

export const WalletScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { state, dispatch } = useApp();
  const { wallet } = state;
  const insets = useSafeAreaInsets();
  
  const [selectedPeriod, setSelectedPeriod] = useState<'today' | 'week' | 'month' | 'all'>('week');
  const [refreshing, setRefreshing] = useState(false);
  const [showActions, setShowActions] = useState(false);
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  // Mock transaction history
  const [transactions] = useState<Transaction[]>([
    {
      id: '1',
      type: 'reward',
      amount: 100,
      description: 'Week Warrior Streak Bonus',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
      status: 'completed',
      icon: 'fire',
      color: '#FF6B6B',
    },
    {
      id: '2',
      type: 'earned',
      amount: 45,
      description: 'Dance Session - 15 minutes',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24),
      status: 'completed',
      icon: 'music',
      color: '#B967FF',
    },
    {
      id: '3',
      type: 'spent',
      amount: -25,
      description: 'Event Registration - Sunset Salsa',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48),
      status: 'completed',
      icon: 'ticket-outline',
      color: '#FF1493',
    },
    {
      id: '4',
      type: 'bonus',
      amount: 200,
      description: 'Welcome Bonus',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 72),
      status: 'completed',
      icon: 'gift',
      color: '#FFD700',
    },
    {
      id: '5',
      type: 'earned',
      amount: 30,
      description: 'Daily Challenge Completed',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 96),
      status: 'completed',
      icon: 'trophy',
      color: '#05FFA1',
    },
  ]);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }, 1500);
  };

  const handleSend = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert('Send $DANZ', 'Send feature coming soon! You\'ll be able to send $DANZ to other dancers.');
  };

  const handleReceive = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert('Receive $DANZ', 'Your wallet address:\n\n0xDANZ...1234\n\n(Feature coming soon)');
  };

  const handleWithdraw = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate('CryptoPayment');
  };

  const handleDeposit = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert('Deposit', 'Deposit feature coming soon! You\'ll be able to buy $DANZ with crypto or fiat.');
  };

  const getFilteredTransactions = () => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    switch (selectedPeriod) {
      case 'today':
        return transactions.filter(t => t.timestamp >= today);
      case 'week':
        return transactions.filter(t => t.timestamp >= weekAgo);
      case 'month':
        return transactions.filter(t => t.timestamp >= monthAgo);
      default:
        return transactions;
    }
  };

  const calculatePeriodEarnings = () => {
    const filtered = getFilteredTransactions();
    return filtered
      .filter(t => t.amount > 0)
      .reduce((sum, t) => sum + t.amount, 0);
  };

  const calculatePeriodSpending = () => {
    const filtered = getFilteredTransactions();
    return Math.abs(filtered
      .filter(t => t.amount < 0)
      .reduce((sum, t) => sum + t.amount, 0));
  };

  const renderTransaction = (transaction: Transaction) => {
    const isPositive = transaction.amount > 0;
    
    return (
      <TouchableOpacity 
        key={transaction.id}
        style={styles.transactionItem}
        activeOpacity={0.7}
      >
        <View style={[styles.transactionIcon, { backgroundColor: `${transaction.color}20` }]}>
          <MaterialCommunityIcons 
            name={transaction.icon as any} 
            size={ms(20)} 
            color={transaction.color} 
          />
        </View>
        
        <View style={styles.transactionDetails}>
          <Text style={styles.transactionDescription}>{transaction.description}</Text>
          <Text style={styles.transactionTime}>
            {transaction.timestamp.toLocaleDateString()} • {transaction.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
        
        <View style={styles.transactionAmountContainer}>
          <Text style={[
            styles.transactionAmount,
            { color: isPositive ? '#05FFA1' : '#FF6B6B' }
          ]}>
            {isPositive ? '+' : ''}{transaction.amount} $DANZ
          </Text>
          {transaction.status === 'pending' && (
            <Text style={styles.pendingLabel}>Pending</Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor={designSystem.colors.background} />
      <LinearGradient
        colors={[designSystem.colors.background, '#1a0033', designSystem.colors.background]}
        style={StyleSheet.absoluteFill}
      />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={ms(24)} color={designSystem.colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Wallet</Text>
        <TouchableOpacity style={styles.settingsButton}>
          <Ionicons name="settings-outline" size={ms(24)} color={designSystem.colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={designSystem.colors.primary}
          />
        }
      >
        {/* Balance Card */}
        <Animated.View
          style={[
            styles.balanceCard,
            {
              opacity: fadeAnim,
              transform: [
                { translateY: slideAnim },
                { scale: scaleAnim },
              ],
            },
          ]}
        >
          <LinearGradient
            colors={['rgba(255, 20, 147, 0.2)', 'rgba(185, 103, 255, 0.2)']}
            style={styles.balanceGradient}
          >
            <View style={styles.balanceHeader}>
              <Text style={styles.balanceLabel}>Total Balance</Text>
              <View style={styles.streakBadge}>
                <MaterialCommunityIcons name="fire" size={ms(16)} color="#FF6B6B" />
                <Text style={styles.streakText}>{wallet.streak} day streak</Text>
              </View>
            </View>
            
            <Text style={styles.balanceAmount}>{wallet.balance.toFixed(2)}</Text>
            <Text style={styles.balanceCurrency}>$DANZ</Text>
            
            <View style={styles.balanceStats}>
              <View style={styles.balanceStat}>
                <Text style={styles.balanceStatLabel}>Today's Earnings</Text>
                <Text style={styles.balanceStatValue}>+{wallet.todayEarnings}</Text>
              </View>
              <View style={styles.balanceStatDivider} />
              <View style={styles.balanceStat}>
                <Text style={styles.balanceStatLabel}>This Week</Text>
                <Text style={styles.balanceStatValue}>+{wallet.weeklyEarnings}</Text>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Quick Actions */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity style={styles.actionButton} onPress={handleSend}>
            <LinearGradient
              colors={[designSystem.colors.primary, designSystem.colors.secondary]}
              style={styles.actionGradient}
            >
              <Ionicons name="arrow-up" size={ms(24)} color="white" />
              <Text style={styles.actionText}>Send</Text>
            </LinearGradient>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton} onPress={handleReceive}>
            <View style={styles.actionOutline}>
              <Ionicons name="arrow-down" size={ms(24)} color={designSystem.colors.primary} />
              <Text style={[styles.actionText, { color: designSystem.colors.primary }]}>Receive</Text>
            </View>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton} onPress={handleWithdraw}>
            <View style={styles.actionOutline}>
              <MaterialCommunityIcons name="bank-transfer-out" size={ms(24)} color={designSystem.colors.primary} />
              <Text style={[styles.actionText, { color: designSystem.colors.primary }]}>Withdraw</Text>
            </View>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton} onPress={handleDeposit}>
            <View style={styles.actionOutline}>
              <MaterialCommunityIcons name="bank-transfer-in" size={ms(24)} color={designSystem.colors.primary} />
              <Text style={[styles.actionText, { color: designSystem.colors.primary }]}>Deposit</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Analytics Section */}
        <View style={styles.analyticsCard}>
          <Text style={styles.sectionTitle}>Analytics</Text>
          
          <View style={styles.periodSelector}>
            {(['today', 'week', 'month', 'all'] as const).map((period) => (
              <TouchableOpacity
                key={period}
                style={[
                  styles.periodButton,
                  selectedPeriod === period && styles.periodButtonActive,
                ]}
                onPress={() => {
                  setSelectedPeriod(period);
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
              >
                <Text style={[
                  styles.periodButtonText,
                  selectedPeriod === period && styles.periodButtonTextActive,
                ]}>
                  {period.charAt(0).toUpperCase() + period.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          
          <View style={styles.analyticsStats}>
            <View style={styles.analyticsStat}>
              <View style={styles.analyticsIconContainer}>
                <MaterialCommunityIcons name="trending-up" size={ms(20)} color="#05FFA1" />
              </View>
              <Text style={styles.analyticsValue}>+{calculatePeriodEarnings()}</Text>
              <Text style={styles.analyticsLabel}>Earned</Text>
            </View>
            
            <View style={styles.analyticsDivider} />
            
            <View style={styles.analyticsStat}>
              <View style={styles.analyticsIconContainer}>
                <MaterialCommunityIcons name="trending-down" size={ms(20)} color="#FF6B6B" />
              </View>
              <Text style={styles.analyticsValue}>-{calculatePeriodSpending()}</Text>
              <Text style={styles.analyticsLabel}>Spent</Text>
            </View>
            
            <View style={styles.analyticsDivider} />
            
            <View style={styles.analyticsStat}>
              <View style={styles.analyticsIconContainer}>
                <MaterialCommunityIcons name="chart-line" size={ms(20)} color="#B967FF" />
              </View>
              <Text style={styles.analyticsValue}>
                {calculatePeriodEarnings() - calculatePeriodSpending()}
              </Text>
              <Text style={styles.analyticsLabel}>Net</Text>
            </View>
          </View>
        </View>

        {/* Transaction History */}
        <View style={styles.transactionsSection}>
          <View style={styles.transactionsHeader}>
            <Text style={styles.sectionTitle}>Recent Transactions</Text>
            <TouchableOpacity>
              <Text style={styles.seeAllButton}>See All</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.transactionsList}>
            {getFilteredTransactions().length > 0 ? (
              getFilteredTransactions().map(renderTransaction)
            ) : (
              <View style={styles.emptyState}>
                <MaterialCommunityIcons name="receipt-text-outline" size={ms(48)} color={designSystem.colors.textSecondary} />
                <Text style={styles.emptyTitle}>No transactions</Text>
                <Text style={styles.emptyDescription}>
                  Start dancing to earn your first $DANZ!
                </Text>
              </View>
            )}
          </View>
        </View>
        
        <View style={{ height: vs(100) }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: designSystem.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: hs(24),
    paddingVertical: vs(16),
  },
  backButton: {
    width: ms(40),
    height: ms(40),
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: fs(20),
    fontWeight: '600',
    color: designSystem.colors.text,
  },
  settingsButton: {
    width: ms(40),
    height: ms(40),
    justifyContent: 'center',
    alignItems: 'center',
  },
  balanceCard: {
    marginHorizontal: hs(24),
    marginTop: vs(16),
    borderRadius: ms(20),
    overflow: 'hidden',
  },
  balanceGradient: {
    padding: ms(24),
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: ms(20),
  },
  balanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: vs(16),
  },
  balanceLabel: {
    fontSize: fs(14),
    color: designSystem.colors.textSecondary,
    fontWeight: '500',
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 107, 107, 0.1)',
    paddingHorizontal: hs(12),
    paddingVertical: vs(4),
    borderRadius: ms(12),
    gap: hs(4),
  },
  streakText: {
    fontSize: fs(12),
    color: '#FF6B6B',
    fontWeight: '600',
  },
  balanceAmount: {
    fontSize: fs(48),
    fontWeight: 'bold',
    color: designSystem.colors.text,
    marginBottom: vs(4),
  },
  balanceCurrency: {
    fontSize: fs(16),
    color: designSystem.colors.primary,
    fontWeight: '600',
    marginBottom: vs(24),
  },
  balanceStats: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: ms(12),
    padding: ms(16),
  },
  balanceStat: {
    flex: 1,
    alignItems: 'center',
  },
  balanceStatLabel: {
    fontSize: fs(12),
    color: designSystem.colors.textSecondary,
    marginBottom: vs(4),
  },
  balanceStatValue: {
    fontSize: fs(18),
    fontWeight: '600',
    color: '#05FFA1',
  },
  balanceStatDivider: {
    width: 1,
    height: vs(30),
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  actionsContainer: {
    flexDirection: 'row',
    paddingHorizontal: hs(24),
    marginTop: vs(24),
    gap: hs(12),
  },
  actionButton: {
    flex: 1,
  },
  actionGradient: {
    alignItems: 'center',
    paddingVertical: vs(12),
    borderRadius: ms(12),
    gap: vs(4),
  },
  actionOutline: {
    alignItems: 'center',
    paddingVertical: vs(12),
    borderRadius: ms(12),
    borderWidth: 1,
    borderColor: designSystem.colors.primary,
    backgroundColor: 'rgba(255, 110, 199, 0.05)',
    gap: vs(4),
  },
  actionText: {
    fontSize: fs(12),
    fontWeight: '600',
    color: 'white',
  },
  analyticsCard: {
    marginHorizontal: hs(24),
    marginTop: vs(32),
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: ms(16),
    padding: ms(20),
  },
  sectionTitle: {
    fontSize: fs(18),
    fontWeight: '600',
    color: designSystem.colors.text,
    marginBottom: vs(16),
  },
  periodSelector: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: ms(8),
    padding: ms(4),
    marginBottom: vs(20),
  },
  periodButton: {
    flex: 1,
    paddingVertical: vs(8),
    alignItems: 'center',
    borderRadius: ms(6),
  },
  periodButtonActive: {
    backgroundColor: designSystem.colors.primary,
  },
  periodButtonText: {
    fontSize: fs(14),
    color: designSystem.colors.textSecondary,
    fontWeight: '500',
  },
  periodButtonTextActive: {
    color: 'white',
  },
  analyticsStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  analyticsStat: {
    flex: 1,
    alignItems: 'center',
  },
  analyticsIconContainer: {
    width: ms(36),
    height: ms(36),
    borderRadius: ms(18),
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: vs(8),
  },
  analyticsValue: {
    fontSize: fs(20),
    fontWeight: 'bold',
    color: designSystem.colors.text,
    marginBottom: vs(4),
  },
  analyticsLabel: {
    fontSize: fs(12),
    color: designSystem.colors.textSecondary,
  },
  analyticsDivider: {
    width: 1,
    height: vs(60),
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  transactionsSection: {
    marginTop: vs(32),
    paddingHorizontal: hs(24),
  },
  transactionsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: vs(16),
  },
  seeAllButton: {
    fontSize: fs(14),
    color: designSystem.colors.primary,
    fontWeight: '500',
  },
  transactionsList: {
    gap: vs(12),
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: ms(12),
    padding: ms(16),
    gap: hs(12),
  },
  transactionIcon: {
    width: ms(40),
    height: ms(40),
    borderRadius: ms(20),
    justifyContent: 'center',
    alignItems: 'center',
  },
  transactionDetails: {
    flex: 1,
  },
  transactionDescription: {
    fontSize: fs(14),
    fontWeight: '500',
    color: designSystem.colors.text,
    marginBottom: vs(4),
  },
  transactionTime: {
    fontSize: fs(12),
    color: designSystem.colors.textSecondary,
  },
  transactionAmountContainer: {
    alignItems: 'flex-end',
  },
  transactionAmount: {
    fontSize: fs(16),
    fontWeight: '600',
  },
  pendingLabel: {
    fontSize: fs(10),
    color: designSystem.colors.warning,
    marginTop: vs(2),
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: vs(40),
  },
  emptyTitle: {
    fontSize: fs(16),
    fontWeight: '600',
    color: designSystem.colors.text,
    marginTop: vs(16),
    marginBottom: vs(8),
  },
  emptyDescription: {
    fontSize: fs(14),
    color: designSystem.colors.textSecondary,
    textAlign: 'center',
  },
});