import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Dimensions,
  RefreshControl,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useApp } from '../contexts/AppContext';
import { useTheme } from '../contexts/ThemeContext';
import { designSystem } from '../styles/designSystem';

const { width: screenWidth } = Dimensions.get('window');

interface FeedPost {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
  likes: number;
  comments: number;
  isLiked: boolean;
  timestamp: Date;
  tags?: string[];
  eventId?: string;
  eventName?: string;
  location?: string;
}

export const FeedScreen: React.FC = () => {
  const { state, likePost, addFeedPost, createDanceBond } = useApp();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'feed' | 'bonds'>('feed');

  // Mock feed posts - in production these would come from API
  const mockFeedPosts: FeedPost[] = [
    {
      id: '1',
      userId: '1',
      userName: 'DanceQueen92',
      userAvatar: '👸',
      content: 'Just had the most amazing ecstatic dance session! The energy was incredible 🌊✨ #EcstaticDance #FlowState',
      mediaType: 'video',
      likes: 47,
      comments: 12,
      isLiked: false,
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      tags: ['@FlowMaster', '@Luna Grace'],
      eventId: '1',
      eventName: 'Sunset Flow Session',
      location: 'Venice Beach',
    },
    {
      id: '2',
      userId: '2',
      userName: 'FlowMaster',
      userAvatar: '🕺',
      content: 'Teaching my first hip-hop workshop tomorrow! Who\'s ready to get funky? 🎤🔥',
      mediaType: 'image',
      likes: 89,
      comments: 23,
      isLiked: true,
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
      eventId: '2',
      eventName: 'Hip-Hop Fundamentals',
      location: 'Downtown Studio',
    },
    {
      id: '3',
      userId: '3',
      userName: 'RhythmRider',
      userAvatar: '💃',
      content: 'Movement is medicine 💊✨ Grateful for this community that celebrates expression in all its forms!',
      likes: 156,
      comments: 34,
      isLiked: false,
      timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
      tags: ['@everyone'],
    },
  ];

  const handleLike = (postId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    likePost(postId);
  };

  const handleComment = (postId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert('Comments', 'Comment feature coming soon!');
  };

  const handleShare = (post: FeedPost) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert('Share', `Share ${post.userName}'s post`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Share to Story', onPress: () => console.log('Share to story') },
      { text: 'Share Externally', onPress: () => console.log('Share externally') },
    ]);
  };

  const handleCreateBond = (userId: string, userName: string) => {
    Alert.alert(
      'Create Dance Bond?',
      `You and @${userName} shared the flow! Create a Dance Bond?`,
      [
        { text: 'Maybe Later', style: 'cancel' },
        { 
          text: 'Yes, Let\'s Bond!', 
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            createDanceBond(userId, userName);
          }
        },
      ]
    );
  };

  const handleTagPress = (tag: string) => {
    if (tag.startsWith('@') && tag !== '@everyone') {
      const userName = tag.substring(1);
      Alert.alert('Dance Bond', `Create a dance bond with ${userName}?`, [
        { text: 'Not Now', style: 'cancel' },
        { text: 'Create Bond', onPress: () => handleCreateBond('mock-id', userName) },
      ]);
    }
  };

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 2000);
  }, []);

  const renderTabHeader = () => (
    <View style={styles.tabHeader}>
      <TouchableOpacity
        style={[styles.tab, selectedTab === 'feed' && styles.activeTab]}
        onPress={() => setSelectedTab('feed')}
      >
        <Text style={[styles.tabText, selectedTab === 'feed' && styles.activeTabText]}>
          💬 Feed
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.tab, selectedTab === 'bonds' && styles.activeTab]}
        onPress={() => setSelectedTab('bonds')}
      >
        <Text style={[styles.tabText, selectedTab === 'bonds' && styles.activeTabText]}>
          🤝 Bonds ({state.user?.bonds?.length || 0})
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderCreatePost = () => (
    <TouchableOpacity style={styles.createPostContainer}>
      <View style={styles.createPostAvatar}>
        <Text style={styles.createPostAvatarText}>
          {state.user?.name?.charAt(0).toUpperCase() || 'D'}
        </Text>
      </View>
      <View style={styles.createPostInput}>
        <Text style={styles.createPostPlaceholder}>Share your dance journey...</Text>
      </View>
      <TouchableOpacity style={styles.createPostButton}>
        <MaterialCommunityIcons name="plus" size={20} color={designSystem.colors.primary} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderFeedPost = (post: FeedPost) => {
    const timeAgo = getTimeAgo(post.timestamp);
    
    return (
      <View key={post.id} style={styles.postContainer}>
        <View style={styles.postHeader}>
          <View style={styles.userInfo}>
            <View style={styles.userAvatar}>
              <Text style={styles.userAvatarText}>{post.userAvatar}</Text>
            </View>
            <View style={styles.userDetails}>
              <Text style={styles.userName}>{post.userName}</Text>
              <Text style={styles.postTime}>{timeAgo}</Text>
              {post.location && (
                <Text style={styles.postLocation}>📍 {post.location}</Text>
              )}
            </View>
          </View>
          <TouchableOpacity style={styles.moreButton}>
            <Ionicons name="ellipsis-horizontal" size={20} color={designSystem.colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {post.eventName && (
          <View style={styles.eventTag}>
            <MaterialCommunityIcons name="calendar" size={16} color={designSystem.colors.primary} />
            <Text style={styles.eventTagText}>at {post.eventName}</Text>
          </View>
        )}

        <Text style={styles.postContent}>
          {post.content.split(/(@\w+)/).map((part, index) => (
            part.startsWith('@') ? (
              <TouchableOpacity key={index} onPress={() => handleTagPress(part)}>
                <Text style={styles.tagText}>{part}</Text>
              </TouchableOpacity>
            ) : (
              <Text key={index}>{part}</Text>
            )
          ))}
        </Text>

        {post.mediaType && (
          <View style={styles.mediaContainer}>
            <LinearGradient
              colors={['rgba(255, 110, 199, 0.3)', 'rgba(185, 103, 255, 0.3)']}
              style={styles.mediaPlaceholder}
            >
              <MaterialCommunityIcons 
                name={post.mediaType === 'video' ? 'play-circle' : 'image'} 
                size={40} 
                color="white" 
              />
              <Text style={styles.mediaText}>
                {post.mediaType === 'video' ? 'Dance Video' : 'Photo'}
              </Text>
            </LinearGradient>
          </View>
        )}

        <View style={styles.postActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleLike(post.id)}
          >
            <MaterialCommunityIcons 
              name={post.isLiked ? "heart" : "heart-outline"} 
              size={24} 
              color={post.isLiked ? designSystem.colors.primary : designSystem.colors.textSecondary} 
            />
            <Text style={[styles.actionText, post.isLiked && styles.likedText]}>
              {post.likes}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleComment(post.id)}
          >
            <MaterialCommunityIcons 
              name="comment-outline" 
              size={24} 
              color={designSystem.colors.textSecondary} 
            />
            <Text style={styles.actionText}>{post.comments}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleShare(post)}
          >
            <MaterialCommunityIcons 
              name="share-outline" 
              size={24} 
              color={designSystem.colors.textSecondary} 
            />
            <Text style={styles.actionText}>Share</Text>
          </TouchableOpacity>

          <View style={styles.spacer} />

          <TouchableOpacity style={styles.saveButton}>
            <MaterialCommunityIcons 
              name="bookmark-outline" 
              size={20} 
              color={designSystem.colors.textSecondary} 
            />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderBonds = () => (
    <View style={styles.bondsContainer}>
      {state.user?.bonds && state.user.bonds.length > 0 ? (
        state.user.bonds.map((bond) => (
          <View key={bond.id} style={styles.bondCard}>
            <View style={styles.bondHeader}>
              <View style={styles.bondAvatar}>
                <Text style={styles.bondAvatarText}>{bond.partnerAvatar || '💃'}</Text>
              </View>
              <View style={styles.bondInfo}>
                <Text style={styles.bondPartnerName}>{bond.partnerName}</Text>
                <Text style={styles.bondLevel}>Level {bond.level} Bond</Text>
                <Text style={styles.bondStats}>
                  {bond.sharedEvents} events together • {bond.bondStrength}% strength
                </Text>
              </View>
              <View style={styles.bondLevelBadge}>
                <Text style={styles.bondLevelText}>{bond.level}</Text>
              </View>
            </View>
            
            <View style={styles.bondProgress}>
              <View style={styles.progressBar}>
                <View style={[
                  styles.progressFill, 
                  { width: `${bond.bondStrength}%` }
                ]} />
              </View>
            </View>
            
            <TouchableOpacity style={styles.bondActionButton}>
              <Text style={styles.bondActionText}>View Bond Details</Text>
            </TouchableOpacity>
          </View>
        ))
      ) : (
        <View style={styles.emptyBonds}>
          <MaterialCommunityIcons name="account-heart" size={64} color={designSystem.colors.textSecondary} />
          <Text style={styles.emptyBondsTitle}>No Dance Bonds Yet</Text>
          <Text style={styles.emptyBondsText}>
            Tag other dancers in your posts to create meaningful connections!
          </Text>
        </View>
      )}
    </View>
  );

  const getTimeAgo = (timestamp: Date): string => {
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - timestamp.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours === 1) return '1 hour ago';
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays === 1) return '1 day ago';
    return `${diffInDays} days ago`;
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background, paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor={theme.colors.background} />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Community</Text>
        <Text style={styles.headerSubtitle}>Share your dance journey</Text>
      </View>
      
      {renderTabHeader()}
      
      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {selectedTab === 'feed' ? (
          <>
            {renderCreatePost()}
            {mockFeedPosts.map(renderFeedPost)}
          </>
        ) : (
          renderBonds()
        )}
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
    paddingBottom: 16,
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
  tabHeader: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: designSystem.colors.primary,
  },
  tabText: {
    fontSize: 16,
    color: designSystem.colors.textSecondary,
    fontWeight: '500',
  },
  activeTabText: {
    color: designSystem.colors.primary,
  },
  scrollView: {
    flex: 1,
  },
  createPostContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 24,
    marginBottom: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
  },
  createPostAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: designSystem.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  createPostAvatarText: {
    fontSize: 16,
    color: 'white',
    fontWeight: 'bold',
  },
  createPostInput: {
    flex: 1,
    paddingVertical: 8,
  },
  createPostPlaceholder: {
    fontSize: 16,
    color: designSystem.colors.textSecondary,
  },
  createPostButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 110, 199, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  postContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    marginHorizontal: 24,
    marginBottom: 16,
    borderRadius: 16,
    padding: 20,
  },
  postHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  userAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 110, 199, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  userAvatarText: {
    fontSize: 20,
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: designSystem.colors.text,
  },
  postTime: {
    fontSize: 12,
    color: designSystem.colors.textSecondary,
    marginTop: 2,
  },
  postLocation: {
    fontSize: 12,
    color: designSystem.colors.textSecondary,
    marginTop: 2,
  },
  moreButton: {
    padding: 4,
  },
  eventTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 110, 199, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginBottom: 12,
    gap: 4,
  },
  eventTagText: {
    fontSize: 12,
    color: designSystem.colors.primary,
    fontWeight: '500',
  },
  postContent: {
    fontSize: 16,
    color: designSystem.colors.text,
    lineHeight: 24,
    marginBottom: 16,
  },
  tagText: {
    color: designSystem.colors.primary,
    fontWeight: '600',
  },
  mediaContainer: {
    marginBottom: 16,
    borderRadius: 12,
    overflow: 'hidden',
  },
  mediaPlaceholder: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mediaText: {
    fontSize: 14,
    color: 'white',
    marginTop: 8,
    fontWeight: '500',
  },
  postActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 24,
    gap: 6,
  },
  actionText: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
    fontWeight: '500',
  },
  likedText: {
    color: designSystem.colors.primary,
  },
  spacer: {
    flex: 1,
  },
  saveButton: {
    padding: 4,
  },
  bondsContainer: {
    paddingHorizontal: 24,
  },
  bondCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  bondHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  bondAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 110, 199, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  bondAvatarText: {
    fontSize: 20,
  },
  bondInfo: {
    flex: 1,
  },
  bondPartnerName: {
    fontSize: 16,
    fontWeight: '600',
    color: designSystem.colors.text,
  },
  bondLevel: {
    fontSize: 14,
    color: designSystem.colors.primary,
    fontWeight: '500',
    marginTop: 2,
  },
  bondStats: {
    fontSize: 12,
    color: designSystem.colors.textSecondary,
    marginTop: 4,
  },
  bondLevelBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: designSystem.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bondLevelText: {
    fontSize: 14,
    color: 'white',
    fontWeight: 'bold',
  },
  bondProgress: {
    marginBottom: 16,
  },
  progressBar: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: designSystem.colors.primary,
  },
  bondActionButton: {
    backgroundColor: 'rgba(255, 110, 199, 0.1)',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  bondActionText: {
    fontSize: 14,
    color: designSystem.colors.primary,
    fontWeight: '600',
  },
  emptyBonds: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyBondsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: designSystem.colors.text,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyBondsText: {
    fontSize: 16,
    color: designSystem.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 280,
  },
  bottomSpacer: {
    height: 100,
  },
});