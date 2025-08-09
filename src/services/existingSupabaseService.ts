import { supabase } from '../lib/supabase';

// Service layer for your EXISTING database schema

// Event Services (matching your existing events table)
export const eventService = {
  // Get all events
  getAllEvents: async () => {
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .order('starts_at', { ascending: true });
    return { data, error };
  },

  // Get upcoming events
  getUpcomingEvents: async () => {
    const now = new Date().toISOString();
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .gte('starts_at', now)
      .order('starts_at', { ascending: true });
    return { data, error };
  },

  // Get event by ID
  getEvent: async (eventId: string) => {
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .eq('id', eventId)
      .single();
    return { data, error };
  },

  // Create new event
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
    access_type: string;
  }) => {
    const { data, error } = await supabase
      .from('events')
      .insert(eventData)
      .select()
      .single();
    return { data, error };
  },

  // Update event
  updateEvent: async (eventId: string, updates: any) => {
    const { data, error } = await supabase
      .from('events')
      .update(updates)
      .eq('id', eventId)
      .select()
      .single();
    return { data, error };
  },
};

// Rewards Services (matching your existing rewards table)
export const rewardService = {
  // Get all rewards
  getAllRewards: async () => {
    const { data, error } = await supabase
      .from('rewards')
      .select('*')
      .order('created_at', { ascending: false });
    return { data, error };
  },

  // Create reward
  createReward: async (rewardData: {
    name: string;
    chain?: string;
    token_contract?: string;
    token_type?: string;
    amount?: number;
    offchain_points?: number;
  }) => {
    const { data, error } = await supabase
      .from('rewards')
      .insert(rewardData)
      .select()
      .single();
    return { data, error };
  },

  // Get reward by ID
  getReward: async (rewardId: string) => {
    const { data, error } = await supabase
      .from('rewards')
      .select('*')
      .eq('id', rewardId)
      .single();
    return { data, error };
  },
};

// Posts Services (matching your existing posts table)
export const postService = {
  // Get feed posts
  getFeedPosts: async (limit = 20, offset = 0) => {
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);
    return { data, error };
  },

  // Create post
  createPost: async (postData: {
    author_id: string;
    body: string;
    media_url?: string;
    group_id?: string;
    event_id?: string;
  }) => {
    const { data, error } = await supabase
      .from('posts')
      .insert(postData)
      .select()
      .single();
    return { data, error };
  },

  // Get posts by event
  getEventPosts: async (eventId: string) => {
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .eq('event_id', eventId)
      .order('created_at', { ascending: false });
    return { data, error };
  },

  // Get posts by author
  getUserPosts: async (authorId: string) => {
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .eq('author_id', authorId)
      .order('created_at', { ascending: false });
    return { data, error };
  },

  // Delete post
  deletePost: async (postId: string) => {
    const { error } = await supabase
      .from('posts')
      .delete()
      .eq('id', postId);
    return { error };
  },
};

// Notification Services (matching your existing notifications table)
export const notificationService = {
  // Get user notifications
  getUserNotifications: async (userId: string) => {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    return { data, error };
  },

  // Create notification
  createNotification: async (notificationData: {
    user_id: string;
    title: string;
    body: string;
    data?: any;
  }) => {
    const { data, error } = await supabase
      .from('notifications')
      .insert(notificationData)
      .select()
      .single();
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

  // Delete notification
  deleteNotification: async (notificationId: string) => {
    const { error } = await supabase
      .from('notifications')
      .delete()
      .eq('id', notificationId);
    return { error };
  },
};

// Authentication Services using Supabase Auth
export const authService = {
  // Sign up
  signUp: async (email: string, password: string, metadata?: any) => {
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

  // Update user metadata
  updateUserMetadata: async (metadata: any) => {
    const { data, error } = await supabase.auth.updateUser({
      data: metadata,
    });
    return { data, error };
  },

  // Reset password
  resetPassword: async (email: string) => {
    const { data, error } = await supabase.auth.resetPasswordForEmail(email);
    return { data, error };
  },
};

// Real-time subscriptions
export const realtimeService = {
  // Subscribe to events updates
  subscribeToEvents: (callback: (payload: any) => void) => {
    return supabase
      .channel('events')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'events' }, callback)
      .subscribe();
  },

  // Subscribe to posts updates
  subscribeToPosts: (callback: (payload: any) => void) => {
    return supabase
      .channel('posts')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, callback)
      .subscribe();
  },

  // Subscribe to user notifications
  subscribeToNotifications: (userId: string, callback: (payload: any) => void) => {
    return supabase
      .channel(`notifications:${userId}`)
      .on('postgres_changes', 
        { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}` }, 
        callback
      )
      .subscribe();
  },

  // Unsubscribe from channel
  unsubscribe: (channel: any) => {
    return supabase.removeChannel(channel);
  },
};

// Storage Services for media uploads
export const storageService = {
  // Upload avatar
  uploadAvatar: async (userId: string, file: File) => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}-${Date.now()}.${fileExt}`;
    const filePath = `avatars/${fileName}`;

    const { data, error } = await supabase.storage
      .from('avatars')
      .upload(filePath, file);

    if (error) return { error };

    const { data: { publicUrl } } = supabase.storage
      .from('avatars')
      .getPublicUrl(filePath);

    return { data: { url: publicUrl }, error: null };
  },

  // Upload event image
  uploadEventImage: async (eventId: string, file: File) => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${eventId}-${Date.now()}.${fileExt}`;
    const filePath = `event-images/${fileName}`;

    const { data, error } = await supabase.storage
      .from('event-images')
      .upload(filePath, file);

    if (error) return { error };

    const { data: { publicUrl } } = supabase.storage
      .from('event-images')
      .getPublicUrl(filePath);

    return { data: { url: publicUrl }, error: null };
  },

  // Upload post media
  uploadPostMedia: async (postId: string, file: File) => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${postId}-${Date.now()}.${fileExt}`;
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

  // Delete file
  deleteFile: async (bucket: string, path: string) => {
    const { error } = await supabase.storage
      .from(bucket)
      .remove([path]);
    return { error };
  },
};

// Helper function to handle Supabase errors
export const handleSupabaseError = (error: any) => {
  if (error?.message) {
    // Check for common errors
    if (error.message.includes('duplicate key')) {
      return 'This item already exists';
    }
    if (error.message.includes('violates foreign key')) {
      return 'Referenced item not found';
    }
    if (error.message.includes('JWT')) {
      return 'Authentication required';
    }
    return error.message;
  }
  return 'An unexpected error occurred';
};