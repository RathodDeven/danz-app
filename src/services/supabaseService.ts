import { supabase } from '../lib/supabase';

// Authentication Services
export const authService = {
  // Sign up with email
  signUp: async (email: string, password: string, username: string, fullName: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username,
          full_name: fullName,
        },
      },
    });
    return { data, error };
  },

  // Sign in with email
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

  // Get current user
  getCurrentUser: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
  },

  // Get session
  getSession: async () => {
    const { data: { session } } = await supabase.auth.getSession();
    return session;
  },
};

// Profile Services
export const profileService = {
  // Get profile by user ID
  getProfile: async (userId: string) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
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
  completeOnboarding: async (userId: string, role: string, danceStyles: string[]) => {
    const { data, error } = await supabase
      .from('profiles')
      .update({
        role,
        dance_styles: danceStyles,
        onboarding_completed: true,
      })
      .eq('id', userId)
      .select()
      .single();
    return { data, error };
  },
};

// Wallet Services
export const walletService = {
  // Get wallet balance
  getWallet: async (userId: string) => {
    const { data, error } = await supabase
      .from('wallets')
      .select('*')
      .eq('user_id', userId)
      .single();
    return { data, error };
  },

  // Add DANZ tokens
  addDanzTokens: async (userId: string, amount: number, description: string) => {
    // Start a transaction
    const { data: wallet, error: walletError } = await supabase
      .from('wallets')
      .select('danz_balance, total_earned')
      .eq('user_id', userId)
      .single();

    if (walletError) return { error: walletError };

    const newBalance = (wallet?.danz_balance || 0) + amount;
    const newTotalEarned = (wallet?.total_earned || 0) + amount;

    // Update wallet
    const { error: updateError } = await supabase
      .from('wallets')
      .update({
        danz_balance: newBalance,
        total_earned: newTotalEarned,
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
      });

    return { error: transactionError };
  },

  // Spend DANZ tokens
  spendDanzTokens: async (userId: string, amount: number, description: string) => {
    const { data: wallet, error: walletError } = await supabase
      .from('wallets')
      .select('danz_balance, total_spent')
      .eq('user_id', userId)
      .single();

    if (walletError) return { error: walletError };
    if ((wallet?.danz_balance || 0) < amount) {
      return { error: { message: 'Insufficient balance' } };
    }

    const newBalance = (wallet?.danz_balance || 0) - amount;
    const newTotalSpent = (wallet?.total_spent || 0) + amount;

    const { error: updateError } = await supabase
      .from('wallets')
      .update({
        danz_balance: newBalance,
        total_spent: newTotalSpent,
      })
      .eq('user_id', userId);

    if (updateError) return { error: updateError };

    const { error: transactionError } = await supabase
      .from('transactions')
      .insert({
        user_id: userId,
        amount: -amount,
        type: 'spent',
        description,
      });

    return { error: transactionError };
  },
};

// Event Services
export const eventService = {
  // Get all upcoming events
  getUpcomingEvents: async () => {
    const { data, error } = await supabase
      .from('events')
      .select(`
        *,
        facilitator:profiles!facilitator_id(username, avatar_url)
      `)
      .eq('status', 'upcoming')
      .order('date', { ascending: true });
    return { data, error };
  },

  // Get featured events
  getFeaturedEvents: async () => {
    const { data, error } = await supabase
      .from('events')
      .select(`
        *,
        facilitator:profiles!facilitator_id(username, avatar_url)
      `)
      .eq('featured', true)
      .eq('status', 'upcoming')
      .limit(5);
    return { data, error };
  },

  // Get event by ID
  getEvent: async (eventId: string) => {
    const { data, error } = await supabase
      .from('events')
      .select(`
        *,
        facilitator:profiles!facilitator_id(*),
        participants:event_participants(
          user:profiles(*)
        )
      `)
      .eq('id', eventId)
      .single();
    return { data, error };
  },

  // Create event (for facilitators)
  createEvent: async (eventData: any) => {
    const { data, error } = await supabase
      .from('events')
      .insert(eventData)
      .select()
      .single();
    return { data, error };
  },

  // Register for event
  registerForEvent: async (eventId: string, userId: string, paymentMethod: string) => {
    const { data, error } = await supabase
      .from('event_participants')
      .insert({
        event_id: eventId,
        user_id: userId,
        payment_method: paymentMethod,
        status: 'registered',
      })
      .select()
      .single();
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
};

// Social Services
export const socialService = {
  // Get feed posts
  getFeedPosts: async (limit = 20, offset = 0) => {
    const { data, error } = await supabase
      .from('feed_posts')
      .select(`
        *,
        user:profiles!user_id(username, avatar_url),
        event:events(title)
      `)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);
    return { data, error };
  },

  // Create post
  createPost: async (userId: string, content: string, mediaUrl?: string, eventId?: string) => {
    const { data, error } = await supabase
      .from('feed_posts')
      .insert({
        user_id: userId,
        content,
        media_url: mediaUrl,
        event_id: eventId,
      })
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
      });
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
};

// Achievement Services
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
  awardAchievement: async (userId: string, type: string, name: string, reward: number) => {
    const { data, error } = await supabase
      .from('achievements')
      .insert({
        user_id: userId,
        achievement_type: type,
        achievement_name: name,
        reward_danz: reward,
      })
      .select()
      .single();

    if (!error && reward > 0) {
      await walletService.addDanzTokens(userId, reward, `Achievement: ${name}`);
    }

    return { data, error };
  },
};

// Notification Services
export const notificationService = {
  // Get user notifications
  getNotifications: async (userId: string) => {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(50);
    return { data, error };
  },

  // Mark notification as read
  markAsRead: async (notificationId: string) => {
    const { error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('id', notificationId);
    return { error };
  },

  // Create notification
  createNotification: async (userId: string, title: string, message: string, type: string) => {
    const { data, error } = await supabase
      .from('notifications')
      .insert({
        user_id: userId,
        title,
        message,
        type,
      })
      .select()
      .single();
    return { data, error };
  },
};

// Challenge Services
export const challengeService = {
  // Get active challenges
  getActiveChallenges: async () => {
    const { data, error } = await supabase
      .from('challenges')
      .select('*')
      .eq('is_active', true)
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
    return { data, error };
  },

  // Update challenge progress
  updateProgress: async (challengeId: string, userId: string, progress: number) => {
    const { data, error } = await supabase
      .from('challenge_participants')
      .update({ progress })
      .eq('challenge_id', challengeId)
      .eq('user_id', userId)
      .select()
      .single();
    return { data, error };
  },
};

// Real-time subscriptions
export const realtimeService = {
  // Subscribe to feed updates
  subscribeFeed: (callback: (payload: any) => void) => {
    return supabase
      .channel('feed_posts')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'feed_posts' }, callback)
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
};