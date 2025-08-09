import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Supabase configuration
const supabaseUrl = 'https://eoajujwpdkfuicnoxetk.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVvYWp1andwZGtmdWljbm94ZXRrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ2NDQzMzQsImV4cCI6MjA3MDIyMDMzNH0.NpMiRO22b-y-7zHo-RhA0ZX8tHkSZiTk9jlWcF-UZEg';

// Create Supabase client with React Native AsyncStorage
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Database types (we'll generate these from Supabase later)
export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string | null;
          full_name: string | null;
          avatar_url: string | null;
          bio: string | null;
          role: 'dancer' | 'facilitator' | 'venue' | 'organizer';
          dance_styles: string[] | null;
          location: string | null;
          level: number;
          xp: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['profiles']['Row'], 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
      };
      wallets: {
        Row: {
          id: string;
          user_id: string;
          danz_balance: number;
          total_earned: number;
          total_spent: number;
          streak_days: number;
          last_active: string;
          created_at: string;
          updated_at: string;
        };
      };
      events: {
        Row: {
          id: string;
          title: string;
          description: string;
          category: string;
          facilitator_id: string;
          date: string;
          time: string;
          duration_minutes: number;
          location: string;
          venue_name: string | null;
          max_participants: number;
          current_participants: number;
          price_usd: number;
          price_danz: number;
          reward_danz: number;
          image_url: string | null;
          status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
          created_at: string;
          updated_at: string;
        };
      };
      event_participants: {
        Row: {
          id: string;
          event_id: string;
          user_id: string;
          status: 'registered' | 'attended' | 'cancelled';
          payment_method: 'usd' | 'danz' | 'voucher';
          earned_danz: number | null;
          created_at: string;
        };
      };
      dance_bonds: {
        Row: {
          id: string;
          user1_id: string;
          user2_id: string;
          bond_level: number;
          shared_events: number;
          created_at: string;
          updated_at: string;
        };
      };
      feed_posts: {
        Row: {
          id: string;
          user_id: string;
          content: string;
          media_url: string | null;
          media_type: 'image' | 'video' | null;
          event_id: string | null;
          likes_count: number;
          comments_count: number;
          shares_count: number;
          created_at: string;
        };
      };
      achievements: {
        Row: {
          id: string;
          user_id: string;
          achievement_type: string;
          achievement_name: string;
          earned_at: string;
          reward_danz: number;
        };
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          message: string;
          type: 'event' | 'social' | 'reward' | 'system';
          read: boolean;
          created_at: string;
        };
      };
    };
  };
};