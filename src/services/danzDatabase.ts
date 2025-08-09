import { supabase } from '../lib/supabase';

/**
 * DANZ Database Service Layer
 * Comprehensive service for all database operations
 * Works with both existing and new tables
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
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: metadata,
      },
    });
    return { data, error };
  },

  // Sign in
  signIn: async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { data, error };
  },

  // Sign out
  signOut: async () => {
    const { error } = await supabase.auth.signOut();
    return { error };
  },

  // Get current session
  getSession: async () => {
    const { data: { session } } = await supabase.auth.getSession();
    return session;
  },

  // Get current user
  getCurrentUser: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
  },

  // Update user metadata
  updateUserMetadata: async (metadata: any) => {
    const { data, error } = await supabase.auth.updateUser({
      data: metadata,
    });
    return { data, error };
  },
};

// ============================================
// PROFILE MANAGEMENT
// ============================================

export const profileService = {
  // Get user profile
  getProfile: async (userId: string) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    return { data, error };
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
    const { data, error } = await supabase
      .from('profiles')
      .insert(profileData)
      .select()
      .single();
    return { data, error };
  },

  // Update profile
  updateProfile: async (userId: string, updates: any) => {
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', userId)
      .select()
      .single();
    return { data, error };
  },

  // Complete onboarding
  completeOnboarding: async (userId: string, data: {
    role: string;
    dance_styles: string[];
    location?: string;
  }) => {
    const { data: profile, error } = await supabase
      .from('profiles')
      .update({
        ...data,
        onboarding_completed: true,
      })
      .eq('id', userId)
      .select()
      .single();
    return { data: profile, error };
  },

  // Search profiles
  searchProfiles: async (query: string) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .or(`username.ilike.%${query}%,full_name.ilike.%${query}%`)
      .limit(20);
    return { data, error };
  },
};

// ============================================
// WALLET & TRANSACTIONS
// ============================================

export const walletService = {
  // Get wallet
  getWallet: async (userId: string) => {
    const { data, error } = await supabase
      .from('wallets')
      .select('*')
      .eq('user_id', userId)
      .single();
    return { data, error };
  },

  // Create wallet (called automatically on signup)
  createWallet: async (userId: string, initialBalance = 100) => {
    const { data, error } = await supabase
      .from('wallets')
      .insert({
        user_id: userId,
        danz_balance: initialBalance,
        total_earned: initialBalance,
      })
      .select()
      .single();
    return { data, error };
  },

  // Add DANZ tokens
  earnDanz: async (userId: string, amount: number, description: string, referenceId?: string, referenceType?: string) => {
    // Get current wallet
    const { data: wallet, error: walletError } = await walletService.getWallet(userId);
    if (walletError) return { error: walletError };

    // Update wallet balance
    const newBalance = (wallet?.danz_balance || 0) + amount;
    const newTotalEarned = (wallet?.total_earned || 0) + amount;

    const { error: updateError } = await supabase
      .from('wallets')
      .update({
        danz_balance: newBalance,
        total_earned: newTotalEarned,
        last_active: new Date().toISOString().split('T')[0],
      })
      .eq('user_id', userId);

    if (updateError) return { error: updateError };

    // Record transaction
    const { error: transactionError } = await supabase
      .from('transactions')
      .insert({
        user_id: userId,
        amount,
        type: 'earned',
        description,
        reference_id: referenceId,
        reference_type: referenceType,
      });

    return { data: { newBalance }, error: transactionError };
  },

  // Spend DANZ tokens
  spendDanz: async (userId: string, amount: number, description: string, referenceId?: string, referenceType?: string) => {
    // Get current wallet
    const { data: wallet, error: walletError } = await walletService.getWallet(userId);
    if (walletError) return { error: walletError };
    if ((wallet?.danz_balance || 0) < amount) {
      return { error: { message: 'Insufficient DANZ balance' } };
    }

    // Update wallet balance
    const newBalance = wallet.danz_balance - amount;
    const newTotalSpent = (wallet?.total_spent || 0) + amount;

    const { error: updateError } = await supabase
      .from('wallets')
      .update({
        danz_balance: newBalance,
        total_spent: newTotalSpent,
      })
      .eq('user_id', userId);

    if (updateError) return { error: updateError };

    // Record transaction
    const { error: transactionError } = await supabase
      .from('transactions')
      .insert({
        user_id: userId,
        amount: -amount,
        type: 'spent',
        description,
        reference_id: referenceId,
        reference_type: referenceType,
      });

    return { data: { newBalance }, error: transactionError };
  },

  // Get transaction history
  getTransactions: async (userId: string, limit = 50) => {
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);
    return { data, error };
  },

  // Update streak
  updateStreak: async (userId: string) => {
    const { data, error } = await supabase
      .from('wallets')
      .update({
        streak_days: supabase.raw('streak_days + 1'),
        last_active: new Date().toISOString().split('T')[0],
      })
      .eq('user_id', userId)
      .select()
      .single();
    return { data, error };
  },
};

// ============================================
// EVENTS MANAGEMENT
// ============================================

export const eventService = {
  // Get all upcoming events
  getUpcomingEvents: async () => {
    const now = new Date().toISOString();
    const { data, error } = await supabase
      .from('events')
      .select(`
        *,
        reward:rewards(*)
      `)
      .gte('starts_at', now)
      .order('starts_at', { ascending: true });
    return { data, error };
  },

  // Get featured events
  getFeaturedEvents: async () => {
    const now = new Date().toISOString();
    const { data, error } = await supabase
      .from('events')
      .select(`
        *,
        reward:rewards(*)
      `)
      .gte('starts_at', now)
      .eq('featured', true)
      .limit(5);
    return { data, error };
  },

  // Get event by ID with participants
  getEvent: async (eventId: string) => {
    const { data, error } = await supabase
      .from('events')
      .select(`
        *,
        reward:rewards(*),
        participants:event_participants(
          user_id,
          status,
          profile:profiles(*)
        )
      `)
      .eq('id', eventId)
      .single();
    return { data, error };
  },

  // Create event
  createEvent: async (eventData: {
    title: string;
    description: string;
    type: string;
    starts_at: string;
    ends_at: string;
    venue_name: string;
    venue_lat?: number;
    venue_lng?: number;
    capacity: number;
    price_usd?: number;
    price_danz?: number;
    host_id: string;
    cover_url?: string;
  }) => {
    // Create reward for the event
    const { data: reward, error: rewardError } = await supabase
      .from('rewards')
      .insert({
        name: `${eventData.title} Reward`,
        offchain_points: 50, // Default reward
      })
      .select()
      .single();

    if (rewardError) return { error: rewardError };

    // Create event with reward
    const { data, error } = await supabase
      .from('events')
      .insert({
        ...eventData,
        reward_id: reward.id,
        access_type: 'public',
        validation_type: 'qr',
      })
      .select()
      .single();

    return { data, error };
  },

  // Register for event
  registerForEvent: async (eventId: string, userId: string, paymentMethod: 'usd' | 'danz' | 'voucher') => {
    // Check if already registered
    const { data: existing } = await supabase
      .from('event_participants')
      .select('id')
      .eq('event_id', eventId)
      .eq('user_id', userId)
      .single();

    if (existing) {
      return { error: { message: 'Already registered for this event' } };
    }

    // Get event details
    const { data: event, error: eventError } = await eventService.getEvent(eventId);
    if (eventError) return { error: eventError };

    // Handle payment
    if (paymentMethod === 'danz' && event.price_danz) {
      const { error: paymentError } = await walletService.spendDanz(
        userId,
        event.price_danz,
        `Registration for ${event.title}`,
        eventId,
        'event'
      );
      if (paymentError) return { error: paymentError };
    }

    // Register participant
    const { data, error } = await supabase
      .from('event_participants')
      .insert({
        event_id: eventId,
        user_id: userId,
        status: 'registered',
        payment_method: paymentMethod,
        payment_amount: paymentMethod === 'danz' ? event.price_danz : event.price_usd,
      })
      .select()
      .single();

    // Send notification
    if (!error) {
      await notificationService.create(userId, 
        'Event Registration Confirmed',
        `You're registered for ${event.title}!`,
        'event'
      );
    }

    return { data, error };
  },

  // Check in to event
  checkInToEvent: async (eventId: string, userId: string) => {
    const { data, error } = await supabase
      .from('event_participants')
      .update({
        status: 'attended',
        checked_in_at: new Date().toISOString(),
      })
      .eq('event_id', eventId)
      .eq('user_id', userId)
      .select()
      .single();

    // Award DANZ for attendance
    if (!error) {
      const { data: event } = await eventService.getEvent(eventId);
      const rewardAmount = event?.reward?.offchain_points || 50;
      await walletService.earnDanz(userId, rewardAmount, `Attended ${event?.title}`, eventId, 'event');
    }

    return { data, error };
  },

  // Get user's events
  getUserEvents: async (userId: string) => {
    const { data, error } = await supabase
      .from('event_participants')
      .select(`
        *,
        event:events(*)
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    return { data, error };
  },

  // Search events
  searchEvents: async (query: string) => {
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .or(`title.ilike.%${query}%,description.ilike.%${query}%,venue_name.ilike.%${query}%`)
      .order('starts_at', { ascending: true })
      .limit(20);
    return { data, error };
  },
};

// ============================================
// SOCIAL FEATURES
// ============================================

export const socialService = {
  // Get feed posts
  getFeed: async (limit = 20, offset = 0) => {
    const { data, error } = await supabase
      .from('posts')
      .select(`
        *,
        author:profiles!author_id(*),
        event:events(*),
        likes:post_likes(user_id),
        comments:post_comments(
          id,
          content,
          created_at,
          user:profiles!user_id(username, avatar_url)
        )
      `)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);
    return { data, error };
  },

  // Create post
  createPost: async (postData: {
    author_id: string;
    body: string;
    media_url?: string;
    event_id?: string;
    group_id?: string;
  }) => {
    const { data, error } = await supabase
      .from('posts')
      .insert(postData)
      .select()
      .single();
    return { data, error };
  },

  // Like post
  likePost: async (postId: string, userId: string) => {
    const { data, error } = await supabase
      .from('post_likes')
      .insert({
        post_id: postId,
        user_id: userId,
      })
      .select()
      .single();
    return { data, error };
  },

  // Unlike post
  unlikePost: async (postId: string, userId: string) => {
    const { error } = await supabase
      .from('post_likes')
      .delete()
      .eq('post_id', postId)
      .eq('user_id', userId);
    return { error };
  },

  // Add comment
  addComment: async (postId: string, userId: string, content: string) => {
    const { data, error } = await supabase
      .from('post_comments')
      .insert({
        post_id: postId,
        user_id: userId,
        content,
      })
      .select(`
        *,
        user:profiles!user_id(username, avatar_url)
      `)
      .single();
    return { data, error };
  },

  // Create dance bond
  createDanceBond: async (user1Id: string, user2Id: string) => {
    // Ensure consistent ordering
    const [firstId, secondId] = [user1Id, user2Id].sort();
    
    const { data, error } = await supabase
      .from('dance_bonds')
      .insert({
        user1_id: firstId,
        user2_id: secondId,
      })
      .select()
      .single();

    // Award DANZ for creating bond
    if (!error) {
      await walletService.earnDanz(user1Id, 25, 'Created dance bond');
      await walletService.earnDanz(user2Id, 25, 'Created dance bond');
    }

    return { data, error };
  },

  // Get user's dance bonds
  getUserBonds: async (userId: string) => {
    const { data, error } = await supabase
      .from('dance_bonds')
      .select(`
        *,
        user1:profiles!user1_id(*),
        user2:profiles!user2_id(*)
      `)
      .or(`user1_id.eq.${userId},user2_id.eq.${userId}`);
    return { data, error };
  },

  // Update bond level
  updateBondLevel: async (bondId: string, sharedEvents: number) => {
    const level = sharedEvents >= 20 ? 4 : sharedEvents >= 5 ? 2 : 1;
    const { data, error } = await supabase
      .from('dance_bonds')
      .update({
        bond_level: level,
        shared_events: sharedEvents,
        bond_strength: Math.min(sharedEvents * 5, 100),
      })
      .eq('id', bondId)
      .select()
      .single();
    return { data, error };
  },
};

// ============================================
// ACTIVITIES & MOVEMENT TRACKING
// ============================================

export const activityService = {
  // Record activity
  recordActivity: async (activityData: {
    user_id: string;
    activity_type: string;
    duration_minutes: number;
    calories_burned?: number;
    event_id?: string;
    movement_data?: any;
  }) => {
    // Calculate DANZ earned (1 DANZ per minute, max 60 per session)
    const danzEarned = Math.min(activityData.duration_minutes, 60);

    const { data, error } = await supabase
      .from('activities')
      .insert({
        ...activityData,
        danz_earned: danzEarned,
      })
      .select()
      .single();

    // Award DANZ
    if (!error) {
      await walletService.earnDanz(
        activityData.user_id,
        danzEarned,
        `${activityData.activity_type} for ${activityData.duration_minutes} minutes`,
        data.id,
        'activity'
      );
    }

    return { data, error };
  },

  // Get user activities
  getUserActivities: async (userId: string, limit = 50) => {
    const { data, error } = await supabase
      .from('activities')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);
    return { data, error };
  },

  // Get today's stats
  getTodayStats: async (userId: string) => {
    const today = new Date().toISOString().split('T')[0];
    const { data, error } = await supabase
      .from('activities')
      .select('duration_minutes, calories_burned, danz_earned')
      .eq('user_id', userId)
      .gte('created_at', today);

    if (error) return { error };

    const stats = {
      totalMinutes: data?.reduce((sum, a) => sum + (a.duration_minutes || 0), 0) || 0,
      totalCalories: data?.reduce((sum, a) => sum + (a.calories_burned || 0), 0) || 0,
      totalDanz: data?.reduce((sum, a) => sum + (a.danz_earned || 0), 0) || 0,
    };

    return { data: stats, error: null };
  },
};

// ============================================
// ACHIEVEMENTS & REWARDS
// ============================================

export const achievementService = {
  // Get user achievements
  getUserAchievements: async (userId: string) => {
    const { data, error } = await supabase
      .from('achievements')
      .select('*')
      .eq('user_id', userId)
      .order('earned_at', { ascending: false });
    return { data, error };
  },

  // Award achievement
  awardAchievement: async (userId: string, achievementType: string, achievementName: string, description?: string, rewardDanz = 0) => {
    const { data, error } = await supabase
      .from('achievements')
      .insert({
        user_id: userId,
        achievement_type: achievementType,
        achievement_name: achievementName,
        achievement_description: description,
        reward_danz: rewardDanz,
      })
      .select()
      .single();

    // Award DANZ if applicable
    if (!error && rewardDanz > 0) {
      await walletService.earnDanz(userId, rewardDanz, `Achievement: ${achievementName}`, data.id, 'achievement');
    }

    // Send notification
    if (!error) {
      await notificationService.create(userId, 
        'Achievement Unlocked!',
        `You earned "${achievementName}" and received ${rewardDanz} DANZ!`,
        'reward'
      );
    }

    return { data, error };
  },

  // Check and award achievements
  checkAchievements: async (userId: string) => {
    const achievements = [];

    // Get user stats
    const { data: profile } = await profileService.getProfile(userId);
    const { data: wallet } = await walletService.getWallet(userId);
    const { data: events } = await eventService.getUserEvents(userId);
    const { data: bonds } = await socialService.getUserBonds(userId);

    // Check various achievements
    if (events && events.length === 1) {
      achievements.push({ type: 'first_dance', name: '🌱 First Dance', reward: 10 });
    }
    if (wallet && wallet.streak_days >= 7) {
      achievements.push({ type: 'week_streak', name: '🔥 7-Day Streak', reward: 50 });
    }
    if (bonds && bonds.length >= 10) {
      achievements.push({ type: 'super_connector', name: '💫 Super Connector', reward: 100 });
    }
    if (events && events.length >= 5) {
      achievements.push({ type: 'regular_dancer', name: '🕺 Regular Dancer', reward: 25 });
    }

    // Award unearned achievements
    for (const achievement of achievements) {
      const { data: existing } = await supabase
        .from('achievements')
        .select('id')
        .eq('user_id', userId)
        .eq('achievement_type', achievement.type)
        .single();

      if (!existing) {
        await achievementService.awardAchievement(
          userId,
          achievement.type,
          achievement.name,
          undefined,
          achievement.reward
        );
      }
    }

    return { achievements };
  },
};

// ============================================
// CHALLENGES
// ============================================

export const challengeService = {
  // Get active challenges
  getActiveChallenges: async () => {
    const today = new Date().toISOString().split('T')[0];
    const { data, error } = await supabase
      .from('challenges')
      .select('*')
      .eq('is_active', true)
      .gte('end_date', today)
      .order('created_at', { ascending: false });
    return { data, error };
  },

  // Join challenge
  joinChallenge: async (challengeId: string, userId: string) => {
    const { data, error } = await supabase
      .from('challenge_participants')
      .insert({
        challenge_id: challengeId,
        user_id: userId,
      })
      .select()
      .single();

    // Update participant count
    if (!error) {
      await supabase
        .from('challenges')
        .update({
          participants_count: supabase.raw('participants_count + 1'),
        })
        .eq('id', challengeId);
    }

    return { data, error };
  },

  // Update challenge progress
  updateProgress: async (challengeId: string, userId: string, progress: number) => {
    const { data, error } = await supabase
      .from('challenge_participants')
      .update({
        progress,
        completed: progress >= 100,
        completed_at: progress >= 100 ? new Date().toISOString() : null,
      })
      .eq('challenge_id', challengeId)
      .eq('user_id', userId)
      .select()
      .single();

    // Award DANZ if completed
    if (!error && data.completed && !data.completed_at) {
      const { data: challenge } = await supabase
        .from('challenges')
        .select('*')
        .eq('id', challengeId)
        .single();

      if (challenge) {
        await walletService.earnDanz(
          userId,
          challenge.reward_danz,
          `Completed challenge: ${challenge.title}`,
          challengeId,
          'challenge'
        );
      }
    }

    return { data, error };
  },

  // Get user's challenge progress
  getUserChallenges: async (userId: string) => {
    const { data, error } = await supabase
      .from('challenge_participants')
      .select(`
        *,
        challenge:challenges(*)
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    return { data, error };
  },
};

// ============================================
// NOTIFICATIONS
// ============================================

export const notificationService = {
  // Create notification
  create: async (userId: string, title: string, body: string, type = 'system', data?: any) => {
    const { data: notification, error } = await supabase
      .from('notifications')
      .insert({
        user_id: userId,
        title,
        body,
        type,
        data,
      })
      .select()
      .single();
    return { data: notification, error };
  },

  // Get user notifications
  getUserNotifications: async (userId: string, limit = 50) => {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);
    return { data, error };
  },

  // Mark as read
  markAsRead: async (notificationId: string) => {
    const { error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('id', notificationId);
    return { error };
  },

  // Mark all as read
  markAllAsRead: async (userId: string) => {
    const { error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('user_id', userId)
      .eq('read', false);
    return { error };
  },

  // Delete notification
  deleteNotification: async (notificationId: string) => {
    const { error } = await supabase
      .from('notifications')
      .delete()
      .eq('id', notificationId);
    return { error };
  },
};

// ============================================
// USER SETTINGS
// ============================================

export const settingsService = {
  // Get user settings
  getSettings: async (userId: string) => {
    const { data, error } = await supabase
      .from('user_settings')
      .select('*')
      .eq('user_id', userId)
      .single();
    return { data, error };
  },

  // Update settings
  updateSettings: async (userId: string, settings: any) => {
    const { data, error } = await supabase
      .from('user_settings')
      .update(settings)
      .eq('user_id', userId)
      .select()
      .single();
    return { data, error };
  },

  // Create default settings (called on signup)
  createDefaultSettings: async (userId: string) => {
    const { data, error } = await supabase
      .from('user_settings')
      .insert({
        user_id: userId,
      })
      .select()
      .single();
    return { data, error };
  },
};

// ============================================
// REAL-TIME SUBSCRIPTIONS
// ============================================

export const realtimeService = {
  // Subscribe to feed updates
  subscribeFeed: (callback: (payload: any) => void) => {
    return supabase
      .channel('feed')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, callback)
      .subscribe();
  },

  // Subscribe to notifications
  subscribeNotifications: (userId: string, callback: (payload: any) => void) => {
    return supabase
      .channel(`notifications:${userId}`)
      .on('postgres_changes', 
        { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}` },
        callback
      )
      .subscribe();
  },

  // Subscribe to event updates
  subscribeEvent: (eventId: string, callback: (payload: any) => void) => {
    return supabase
      .channel(`event:${eventId}`)
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'events', filter: `id=eq.${eventId}` },
        callback
      )
      .subscribe();
  },

  // Unsubscribe from channel
  unsubscribe: (channel: any) => {
    return supabase.removeChannel(channel);
  },
};

// ============================================
// STORAGE SERVICE
// ============================================

export const storageService = {
  // Upload avatar
  uploadAvatar: async (userId: string, file: Blob) => {
    const fileName = `${userId}-${Date.now()}.jpg`;
    const filePath = `avatars/${fileName}`;

    const { data, error } = await supabase.storage
      .from('avatars')
      .upload(filePath, file, { upsert: true });

    if (error) return { error };

    const { data: { publicUrl } } = supabase.storage
      .from('avatars')
      .getPublicUrl(filePath);

    // Update profile with avatar URL
    await profileService.updateProfile(userId, { avatar_url: publicUrl });

    return { data: { url: publicUrl }, error: null };
  },

  // Upload event image
  uploadEventImage: async (eventId: string, file: Blob) => {
    const fileName = `${eventId}-${Date.now()}.jpg`;
    const filePath = `event-images/${fileName}`;

    const { data, error } = await supabase.storage
      .from('event-images')
      .upload(filePath, file);

    if (error) return { error };

    const { data: { publicUrl } } = supabase.storage
      .from('event-images')
      .getPublicUrl(filePath);

    // Update event with image URL
    await supabase
      .from('events')
      .update({ cover_url: publicUrl })
      .eq('id', eventId);

    return { data: { url: publicUrl }, error: null };
  },

  // Upload post media
  uploadPostMedia: async (postId: string, file: Blob) => {
    const fileName = `${postId}-${Date.now()}.jpg`;
    const filePath = `post-media/${fileName}`;

    const { data, error } = await supabase.storage
      .from('post-media')
      .upload(filePath, file);

    if (error) return { error };

    const { data: { publicUrl } } = supabase.storage
      .from('post-media')
      .getPublicUrl(filePath);

    return { data: { url: publicUrl }, error: null };
  },
};