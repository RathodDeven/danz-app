import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

// These should be in your .env file in production
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || 'YOUR_SUPABASE_URL';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'YOUR_SUPABASE_ANON_KEY';

// Create Supabase client with AsyncStorage for React Native
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Database types
export interface Profile {
  id: string;
  email: string;
  name: string;
  avatar_url?: string;
  bio?: string;
  city?: string;
  dance_styles?: string[];
  social_links?: {
    instagram?: string;
    tiktok?: string;
    youtube?: string;
  };
  level: 'Beginner' | 'Mover' | 'Groover' | 'Flow Master' | 'Legend';
  xp: number;
  role: 'dancer' | 'facilitator' | 'venue' | 'organizer';
  created_at: string;
  updated_at: string;
}

export interface WalletData {
  id: string;
  user_id: string;
  balance: number;
  today_earnings: number;
  weekly_earnings: number;
  total_earnings: number;
  streak: number;
  best_streak: number;
  last_active_date: string;
  last_streak_claim?: string;
  created_at: string;
  updated_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  type: 'earned' | 'spent' | 'received' | 'sent' | 'reward' | 'bonus';
  amount: number;
  description: string;
  status: 'completed' | 'pending' | 'failed';
  metadata?: any;
  created_at: string;
}

export interface DanceSession {
  id: string;
  user_id: string;
  start_time: string;
  end_time?: string;
  duration: number;
  calories_burned: number;
  danz_earned: number;
  movement_score: number;
  song_count: number;
  peak_bpm: number;
  average_bpm: number;
  created_at: string;
}

// Helper functions for profile management
export const profileService = {
  async getProfile(userId: string): Promise<Profile | null> {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
      
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching profile:', error);
      return null;
    }
  },

  async updateProfile(userId: string, updates: Partial<Profile>): Promise<Profile | null> {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', userId)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error updating profile:', error);
      return null;
    }
  },

  async uploadAvatar(userId: string, imageUri: string): Promise<string | null> {
    try {
      // Convert image URI to blob for upload
      const response = await fetch(imageUri);
      const blob = await response.blob();
      
      // Create unique file name
      const fileExt = imageUri.split('.').pop();
      const fileName = `${userId}-${Date.now()}.${fileExt}`;
      const filePath = `avatars/${fileName}`;
      
      // Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, blob, {
          contentType: 'image/jpeg',
          upsert: true,
        });
      
      if (uploadError) throw uploadError;
      
      // Get public URL
      const { data } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);
      
      // Update profile with new avatar URL
      await profileService.updateProfile(userId, { avatar_url: data.publicUrl });
      
      return data.publicUrl;
    } catch (error) {
      console.error('Error uploading avatar:', error);
      return null;
    }
  },
};

// Wallet service
export const walletService = {
  async getWallet(userId: string): Promise<WalletData | null> {
    try {
      const { data, error } = await supabase
        .from('wallets')
        .select('*')
        .eq('user_id', userId)
        .single();
      
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching wallet:', error);
      return null;
    }
  },

  async updateWallet(userId: string, updates: Partial<WalletData>): Promise<WalletData | null> {
    try {
      const { data, error } = await supabase
        .from('wallets')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('user_id', userId)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error updating wallet:', error);
      return null;
    }
  },

  async addTransaction(transaction: Omit<Transaction, 'id' | 'created_at'>): Promise<Transaction | null> {
    try {
      const { data, error } = await supabase
        .from('transactions')
        .insert(transaction)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error adding transaction:', error);
      return null;
    }
  },

  async getTransactions(userId: string, limit = 50): Promise<Transaction[]> {
    try {
      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit);
      
      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching transactions:', error);
      return [];
    }
  },
};

// Dance session service
export const sessionService = {
  async createSession(session: Omit<DanceSession, 'id' | 'created_at'>): Promise<DanceSession | null> {
    try {
      const { data, error } = await supabase
        .from('dance_sessions')
        .insert(session)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error creating session:', error);
      return null;
    }
  },

  async updateSession(sessionId: string, updates: Partial<DanceSession>): Promise<DanceSession | null> {
    try {
      const { data, error } = await supabase
        .from('dance_sessions')
        .update(updates)
        .eq('id', sessionId)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error updating session:', error);
      return null;
    }
  },

  async getSessions(userId: string, limit = 50): Promise<DanceSession[]> {
    try {
      const { data, error } = await supabase
        .from('dance_sessions')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit);
      
      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching sessions:', error);
      return [];
    }
  },
};


// Auth service
export const authService = {
  async signUp(email: string, password: string, name: string) {
    try {
      // Sign up the user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { name },
        },
      });
      
      if (authError) throw authError;
      if (!authData.user) throw new Error('No user returned');
      
      // Create profile
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: authData.user.id,
          email,
          name,
          level: 'Beginner',
          xp: 0,
          role: 'dancer',
        });
      
      if (profileError) throw profileError;

      
      // Create wallet with welcome bonus
      const welcomeBonus = 100; // Base welcome bonus

      const { error: walletError } = await supabase
        .from('wallets')
        .insert({
          user_id: authData.user.id,
          balance: welcomeBonus,
          today_earnings: 0,
          weekly_earnings: 0,
          total_earnings: welcomeBonus,
          streak: 1,
          best_streak: 1,
          last_active_date: new Date().toISOString().split('T')[0],
        });
      
      if (walletError) throw walletError;
      
      return { user: authData.user, session: authData.session };
    } catch (error) {
      console.error('Error signing up:', error);
      throw error;
    }
  },

  async signIn(email: string, password: string) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error signing in:', error);
      throw error;
    }
  },

  async signOut() {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    } catch (error) {
      console.error('Error signing out:', error);
      throw error;
    }
  },

  async getSession() {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      return session;
    } catch (error) {
      console.error('Error getting session:', error);
      return null;
    }
  },
};