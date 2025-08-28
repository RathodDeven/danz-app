import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { NotificationItem, NotificationItemProps } from '../components/NotificationItem';
import { useTheme } from '../contexts/ThemeContext';
import { useApp } from '../contexts/AppContext';
import { designSystem } from '../styles/designSystem';

type NotificationType = NotificationItemProps['type'];

interface Notification extends Omit<NotificationItemProps, 'onPress' | 'onMarkAsRead'> {
  id: string;
}

const generateDummyNotifications = (): Notification[] => {
  const now = new Date();
  
  return [
    {
      id: '1',
      type: 'dance',
      title: 'Dance Streak Alert! 🔥',
      message: 'Keep your 7-day streak alive! You haven\'t danced today yet.',
      timestamp: new Date(now.getTime() - 30 * 60000), // 30 min ago
      read: false,
      actionable: {
        action: () => {},
        label: 'Start Dancing',
      },
    },
    {
      id: '2',
      type: 'event',
      title: 'Event Starting Soon',
      message: 'Sunset Salsa Session starts in 2 hours at Venice Beach Studio',
      timestamp: new Date(now.getTime() - 2 * 3600000), // 2 hours ago
      read: false,
      icon: '💃',
    },
    {
      id: '3',
      type: 'challenge',
      title: 'New Challenge Available',
      message: 'Join the "Weekend Warrior" challenge and earn 500 $DANZ!',
      timestamp: new Date(now.getTime() - 5 * 3600000), // 5 hours ago
      read: false,
      actionable: {
        action: () => {},
        label: 'View Challenge',
      },
    },
    {
      id: '4',
      type: 'social',
      title: 'New Dance Bond Request',
      message: 'LunaGrace wants to create a dance bond with you!',
      timestamp: new Date(now.getTime() - 24 * 3600000), // 1 day ago
      read: true,
      icon: '🤝',
    },
    {
      id: '5',
      type: 'reward',
      title: 'Milestone Achieved! 🎉',
      message: 'You\'ve earned 1,000 $DANZ this week! Keep up the great moves.',
      timestamp: new Date(now.getTime() - 2 * 86400000), // 2 days ago
      read: true,
    },
    {
      id: '6',
      type: 'system',
      title: 'App Update Available',
      message: 'New features: AR Dance Mode, Group Challenges, and performance improvements',
      timestamp: new Date(now.getTime() - 3 * 86400000), // 3 days ago
      read: true,
      actionable: {
        action: () => {},
        label: 'Update Now',
      },
    },
    {
      id: '7',
      type: 'dance',
      title: 'Personal Best! 🏆',
      message: 'You danced for 45 minutes straight! That\'s your longest session ever.',
      timestamp: new Date(now.getTime() - 4 * 86400000), // 4 days ago
      read: true,
    },
    {
      id: '8',
      type: 'event',
      title: 'Event Reminder',
      message: 'Hip-Hop Battle Night is tomorrow at 8 PM. Don\'t forget!',
      timestamp: new Date(now.getTime() - 5 * 86400000), // 5 days ago
      read: true,
      icon: '🎤',
    },
    {
      id: '9',
      type: 'social',
      title: 'Your move inspired others!',
      message: 'FlowMaster92 liked your dance session and wants to connect',
      timestamp: new Date(now.getTime() - 6 * 86400000), // 6 days ago
      read: true,
    },
    {
      id: '10',
      type: 'reward',
      title: 'Weekly Rewards Ready',
      message: 'Claim your weekly bonus of 250 $DANZ for consistent dancing!',
      timestamp: new Date(now.getTime() - 7 * 86400000), // 7 days ago
      read: true,
      actionable: {
        action: () => {},
        label: 'Claim Reward',
      },
    },
  ];
};

export const NotificationScreen: React.FC = () => {
  const navigation = useNavigation();
  const { theme } = useTheme();
  const { state } = useApp();
  const insets = useSafeAreaInsets();
  
  const [notifications, setNotifications] = useState<Notification[]>(generateDummyNotifications());
  const [selectedFilter, setSelectedFilter] = useState<'all' | NotificationType>('all');
  const [refreshing, setRefreshing] = useState(false);
  
  const unreadCount = notifications.filter(n => !n.read).length;
  
  const filteredNotifications = selectedFilter === 'all' 
    ? notifications 
    : notifications.filter(n => n.type === selectedFilter);
  
  const handleNotificationPress = useCallback((notification: Notification) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    
    // Mark as read
    setNotifications(prev => 
      prev.map(n => n.id === notification.id ? { ...n, read: true } : n)
    );
    
    // Navigate based on type
    switch (notification.type) {
      case 'event':
        navigation.navigate('Events' as never);
        break;
      case 'challenge':
        navigation.navigate('Home' as never, { screen: 'Dashboard', params: { activeTab: 'challenges' } } as never);
        break;
      case 'social':
        navigation.navigate('Home' as never, { screen: 'Dashboard', params: { activeTab: 'social' } } as never);
        break;
      case 'reward':
        navigation.navigate('Wallet' as never);
        break;
      default:
        // Show notification details
        Alert.alert(notification.title, notification.message);
    }
  }, [navigation]);
  
  const handleMarkAsRead = useCallback((id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  }, []);
  
  const handleMarkAllAsRead = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setNotifications(prev => 
      prev.map(n => ({ ...n, read: true }))
    );
  }, []);
  
  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    // Simulate refresh
    setTimeout(() => {
      // In production, fetch new notifications from server
      setNotifications(generateDummyNotifications());
      setRefreshing(false);
    }, 1000);
  }, []);
  
  const handleClearAll = useCallback(() => {
    Alert.alert(
      'Clear All Notifications',
      'Are you sure you want to clear all notifications?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            setNotifications([]);
          },
        },
      ]
    );
  }, []);
  
  const filters: Array<{ key: 'all' | NotificationType; label: string; icon?: string }> = [
    { key: 'all', label: 'All' },
    { key: 'dance', label: 'Dance', icon: '💃' },
    { key: 'event', label: 'Events', icon: '📅' },
    { key: 'challenge', label: 'Challenges', icon: '🏆' },
    { key: 'social', label: 'Social', icon: '👥' },
    { key: 'reward', label: 'Rewards', icon: '🎁' },
  ];
  
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <LinearGradient
        colors={[theme.colors.background, theme.colors.surface]}
        style={styles.gradient}
      >
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top }]}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="chevron-back" size={24} color={theme.colors.text} />
          </TouchableOpacity>
          
          <View style={styles.headerCenter}>
            <Text style={[styles.title, { color: theme.colors.text }]}>Notifications</Text>
            {unreadCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{unreadCount}</Text>
              </View>
            )}
          </View>
          
          <TouchableOpacity 
            style={styles.menuButton}
            onPress={() => {
              Alert.alert(
                'Notification Options',
                '',
                [
                  { text: 'Mark All as Read', onPress: handleMarkAllAsRead },
                  { text: 'Clear All', onPress: handleClearAll, style: 'destructive' },
                  { text: 'Cancel', style: 'cancel' },
                ]
              );
            }}
          >
            <Ionicons name="ellipsis-horizontal" size={24} color={theme.colors.text} />
          </TouchableOpacity>
        </View>
        
        {/* Filters */}
        <ScrollView 
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterContainer}
          contentContainerStyle={styles.filterContent}
        >
          {filters.map(filter => (
            <TouchableOpacity
              key={filter.key}
              style={[
                styles.filterChip,
                selectedFilter === filter.key && styles.filterChipActive
              ]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setSelectedFilter(filter.key);
              }}
            >
              {filter.icon && <Text style={styles.filterIcon}>{filter.icon}</Text>}
              <Text style={[
                styles.filterText,
                selectedFilter === filter.key && styles.filterTextActive
              ]}>
                {filter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        
        {/* Notifications List */}
        <ScrollView
          style={styles.notificationsList}
          contentContainerStyle={styles.notificationsContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={designSystem.colors.primary}
            />
          }
        >
          {filteredNotifications.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons 
                name="notifications-off-outline" 
                size={64} 
                color={theme.colors.textSecondary} 
              />
              <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>
                No notifications
              </Text>
              <Text style={[styles.emptyMessage, { color: theme.colors.textSecondary }]}>
                {selectedFilter === 'all' 
                  ? "You're all caught up!" 
                  : `No ${selectedFilter} notifications`}
              </Text>
            </View>
          ) : (
            <>
              {unreadCount > 0 && selectedFilter === 'all' && (
                <TouchableOpacity 
                  style={styles.markAllButton}
                  onPress={handleMarkAllAsRead}
                >
                  <Text style={styles.markAllText}>Mark all as read</Text>
                </TouchableOpacity>
              )}
              
              {filteredNotifications.map(notification => (
                <NotificationItem
                  key={notification.id}
                  {...notification}
                  onPress={() => handleNotificationPress(notification)}
                  onMarkAsRead={handleMarkAsRead}
                />
              ))}
            </>
          )}
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  backButton: {
    padding: 8,
  },
  headerCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
  },
  badge: {
    backgroundColor: designSystem.colors.primary,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginLeft: 8,
  },
  badgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  menuButton: {
    padding: 8,
  },
  filterContainer: {
    maxHeight: 50,
    marginBottom: 8,
  },
  filterContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: designSystem.colors.primary + '20',
    borderWidth: 1,
    borderColor: designSystem.colors.primary,
  },
  filterIcon: {
    fontSize: 14,
    marginRight: 4,
  },
  filterText: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
    fontWeight: '500',
  },
  filterTextActive: {
    color: designSystem.colors.primary,
    fontWeight: '600',
  },
  notificationsList: {
    flex: 1,
  },
  notificationsContent: {
    paddingBottom: 100,
  },
  markAllButton: {
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginVertical: 8,
  },
  markAllText: {
    color: designSystem.colors.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
  },
  emptyMessage: {
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
});