import { 
  profileAPI, 
  walletAPI, 
  eventAPI, 
  feedAPI, 
  achievementAPI, 
  notificationAPI, 
  danceBondAPI,
  authAPI 
} from './api';

/**
 * DANZ Database Service Layer
 * Comprehensive service for all database operations
 * Now using backend API instead of direct Supabase access
 */

// ============================================
// AUTH & USER MANAGEMENT
// ============================================

export const authService = {
  // Sign up new user
  signUp: async (email: string, password: string, metadata?: {
    username?: string;
    full_name?: string;
    role?: string;
  }) => {
    try {
      // This should be handled through Privy auth
      return { data: null, error: 'Please use Privy authentication' };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Sign in
  signIn: async (email: string, password: string) => {
    try {
      // This should be handled through Privy auth
      return { data: null, error: 'Please use Privy authentication' };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Sign out
  signOut: async () => {
    try {
      await authAPI.logout();
      return { error: null };
    } catch (error: any) {
      return { error: error.message };
    }
  },

  // Get current session
  getSession: async () => {
    // Session is managed by Privy
    return null;
  },

  // Get current user
  getCurrentUser: async () => {
    // User is managed by Privy
    return null;
  },

  // Update user metadata
  updateUserMetadata: async (metadata: any) => {
    // This should be handled through profile API
    return { data: null, error: 'Use profile API for updates' };
  },
};

// ============================================
// PROFILE MANAGEMENT
// ============================================

export const profileService = {
  // Get user profile
  getProfile: async (userId: string) => {
    try {
      const result = await profileAPI.getProfile(userId);
      return { data: result.data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Create profile (called automatically on signup)
  createProfile: async (profileData: {
    id: string;
    username?: string;
    full_name?: string;
    avatar_url?: string;
    role?: string;
    dance_styles?: string[];
  }) => {
    try {
      const result = await profileAPI.createProfile(profileData);
      return { data: result.data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Update profile
  updateProfile: async (userId: string, updates: any) => {
    try {
      const result = await profileAPI.updateProfile(userId, updates);
      return { data: result.data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Delete profile
  deleteProfile: async (userId: string) => {
    try {
      await profileAPI.deleteProfile(userId);
      return { error: null };
    } catch (error: any) {
      return { error: error.message };
    }
  },

  // Search profiles
  searchProfiles: async (query: string, filters?: {
    role?: string;
    dance_styles?: string[];
    location?: string;
  }) => {
    try {
      const result = await profileAPI.searchProfiles(query, filters);
      return { data: result.data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Get profile by username
  getProfileByUsername: async (username: string) => {
    try {
      const result = await profileAPI.getByUsername(username);
      return { data: result.data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },
};

// ============================================
// WALLET MANAGEMENT
// ============================================

export const walletService = {
  // Get wallet
  getWallet: async (userId: string) => {
    try {
      const result = await walletAPI.getWallet(userId);
      return { data: result.data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Create wallet
  createWallet: async (userId: string) => {
    try {
      const result = await walletAPI.createWallet({
        user_id: userId,
        danz_balance: 10, // Welcome bonus
        total_earned: 10,
        total_spent: 0,
        streak_days: 0,
        last_active: new Date().toISOString(),
      });
      return { data: result.data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Add DANZ
  addDanz: async (userId: string, amount: number, reason: string = 'reward') => {
    try {
      const result = await walletAPI.addDanz(userId, amount, reason);
      return { data: result.data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Spend DANZ
  spendDanz: async (userId: string, amount: number, reason: string = 'purchase') => {
    try {
      const result = await walletAPI.spendDanz(userId, amount, reason);
      return { data: result.data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Update streak
  updateStreak: async (userId: string) => {
    try {
      const result = await walletAPI.updateStreak(userId);
      return { data: result.data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Get transaction history (custom implementation needed)
  getTransactionHistory: async (userId: string, limit: number = 20) => {
    // This would need a new backend endpoint for transaction history
    return { data: [], error: null };
  },
};

// ============================================
// EVENT MANAGEMENT
// ============================================

export const eventService = {
  // Create event
  createEvent: async (eventData: any) => {
    try {
      const result = await eventAPI.createEvent(eventData);
      return { data: result.data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Get events
  getEvents: async (filters?: {
    status?: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
    category?: string;
    facilitator_id?: string;
    limit?: number;
  }) => {
    try {
      const result = await eventAPI.getEvents(filters);
      return { data: result.data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Get event by ID
  getEvent: async (eventId: string) => {
    try {
      const result = await eventAPI.getEvent(eventId);
      return { data: result.data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Update event
  updateEvent: async (eventId: string, updates: any) => {
    try {
      const result = await eventAPI.updateEvent(eventId, updates);
      return { data: result.data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Delete event
  deleteEvent: async (eventId: string) => {
    try {
      await eventAPI.deleteEvent(eventId);
      return { error: null };
    } catch (error: any) {
      return { error: error.message };
    }
  },

  // Register for event
  registerForEvent: async (eventId: string, userId: string, paymentMethod: 'usd' | 'danz' | 'voucher' = 'danz') => {
    try {
      const result = await eventAPI.registerForEvent(eventId, userId, paymentMethod);
      return { data: result.data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Unregister from event
  unregisterFromEvent: async (eventId: string, userId: string) => {
    try {
      await eventAPI.unregisterFromEvent(eventId, userId);
      return { error: null };
    } catch (error: any) {
      return { error: error.message };
    }
  },

  // Check-in to event
  checkInToEvent: async (eventId: string, userId: string) => {
    try {
      const result = await eventAPI.checkInToEvent(eventId, userId);
      return { data: result.data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Get participants
  getEventParticipants: async (eventId: string) => {
    try {
      const result = await eventAPI.getParticipants(eventId);
      return { data: result.data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Get user's events
  getUserEvents: async (userId: string) => {
    try {
      const result = await eventAPI.getEvents({ facilitator_id: userId });
      return { data: result.data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },
};

// ============================================
// FEED & POSTS
// ============================================

export const feedService = {
  // Create post
  createPost: async (postData: {
    user_id: string;
    content: string;
    media_url?: string;
    media_type?: 'image' | 'video';
    event_id?: string;
  }) => {
    try {
      const result = await feedAPI.createPost(postData);
      return { data: result.data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Get feed posts
  getFeedPosts: async (limit: number = 20, offset: number = 0) => {
    try {
      const result = await feedAPI.getFeedPosts({ limit, offset });
      return { data: result.data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Get user posts
  getUserPosts: async (userId: string, limit: number = 20) => {
    try {
      const result = await feedAPI.getFeedPosts({ userId, limit });
      return { data: result.data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Update post
  updatePost: async (postId: string, updates: any) => {
    try {
      const result = await feedAPI.updatePost(postId, updates);
      return { data: result.data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Delete post
  deletePost: async (postId: string) => {
    try {
      await feedAPI.deletePost(postId);
      return { error: null };
    } catch (error: any) {
      return { error: error.message };
    }
  },

  // Like post
  likePost: async (postId: string) => {
    try {
      const result = await feedAPI.likePost(postId);
      return { data: result.data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Unlike post
  unlikePost: async (postId: string) => {
    try {
      const result = await feedAPI.unlikePost(postId);
      return { data: result.data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },
};

// ============================================
// ACHIEVEMENTS
// ============================================

export const achievementService = {
  // Grant achievement
  grantAchievement: async (userId: string, achievementType: string, achievementName: string, rewardDanz: number = 0) => {
    try {
      const result = await achievementAPI.createAchievement({
        user_id: userId,
        achievement_type: achievementType,
        achievement_name: achievementName,
        earned_at: new Date().toISOString(),
        reward_danz: rewardDanz,
      });
      return { data: result.data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Get user achievements
  getUserAchievements: async (userId: string) => {
    try {
      const result = await achievementAPI.getAchievements(userId);
      return { data: result.data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Check if user has achievement
  hasAchievement: async (userId: string, achievementType: string) => {
    try {
      const result = await achievementAPI.checkAchievement(userId, achievementType);
      return { data: result.exists, error: null };
    } catch (error: any) {
      return { data: false, error: error.message };
    }
  },
};

// ============================================
// NOTIFICATIONS
// ============================================

export const notificationService = {
  // Send notification
  sendNotification: async (userId: string, title: string, message: string, type: 'event' | 'social' | 'reward' | 'system' = 'system') => {
    try {
      const result = await notificationAPI.createNotification({
        user_id: userId,
        title,
        message,
        type,
      });
      return { data: result.data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Get user notifications
  getUserNotifications: async (userId: string, unreadOnly: boolean = false) => {
    try {
      const result = await notificationAPI.getNotifications(userId, unreadOnly);
      return { data: result.data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Mark notification as read
  markAsRead: async (notificationId: string) => {
    try {
      const result = await notificationAPI.markAsRead(notificationId);
      return { data: result.data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Mark all as read
  markAllAsRead: async (userId: string) => {
    try {
      await notificationAPI.markAllAsRead(userId);
      return { error: null };
    } catch (error: any) {
      return { error: error.message };
    }
  },

  // Delete notification
  deleteNotification: async (notificationId: string) => {
    try {
      await notificationAPI.deleteNotification(notificationId);
      return { error: null };
    } catch (error: any) {
      return { error: error.message };
    }
  },
};

// ============================================
// DANCE BONDS
// ============================================

export const bondService = {
  // Create or strengthen bond
  createOrUpdateBond: async (user1Id: string, user2Id: string) => {
    try {
      // Check if bond exists
      const existingResult = await danceBondAPI.getBond(user1Id, user2Id);
      
      if (existingResult.data) {
        // Increase bond level
        const result = await danceBondAPI.increaseBondLevel(existingResult.data.id, 1);
        return { data: result.data, error: null };
      } else {
        // Create new bond
        const result = await danceBondAPI.createBond(user1Id, user2Id);
        return { data: result.data, error: null };
      }
    } catch (error: any) {
      // If error is "not found", create new bond
      try {
        const result = await danceBondAPI.createBond(user1Id, user2Id);
        return { data: result.data, error: null };
      } catch (createError: any) {
        return { data: null, error: createError.message };
      }
    }
  },

  // Get user bonds
  getUserBonds: async (userId: string) => {
    try {
      const result = await danceBondAPI.getBonds(userId);
      return { data: result.data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Get bond between two users
  getBond: async (user1Id: string, user2Id: string) => {
    try {
      const result = await danceBondAPI.getBond(user1Id, user2Id);
      return { data: result.data, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Delete bond
  deleteBond: async (bondId: string) => {
    try {
      await danceBondAPI.deleteBond(bondId);
      return { error: null };
    } catch (error: any) {
      return { error: error.message };
    }
  },
};

// ============================================
// ANALYTICS & STATS (if needed)
// ============================================

export const analyticsService = {
  // Track event
  trackEvent: async (userId: string, eventName: string, properties?: any) => {
    // This would need a backend endpoint for analytics
    console.log('Analytics event:', eventName, properties);
    return { error: null };
  },

  // Get user stats
  getUserStats: async (userId: string) => {
    // This would need a backend endpoint for user stats
    return { 
      data: {
        totalEvents: 0,
        totalDanzEarned: 0,
        totalDanzSpent: 0,
        streakDays: 0,
        achievements: 0,
        bonds: 0,
      }, 
      error: null 
    };
  },
};

// Export all services
export default {
  auth: authService,
  profile: profileService,
  wallet: walletService,
  event: eventService,
  feed: feedService,
  achievement: achievementService,
  notification: notificationService,
  bond: bondService,
  analytics: analyticsService,
};