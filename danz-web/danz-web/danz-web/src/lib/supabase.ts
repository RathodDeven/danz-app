import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type User = {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  bio?: string;
  level: string;
  xp: number;
  totalEarnings: number;
  currentStreak: number;
};

export type FeedPost = {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  content: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
  likes: number;
  comments: number;
  shares: number;
  isLiked: boolean;
  timestamp: string;
  danzEarned?: number;
};

export type Event = {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  facilitator: {
    name: string;
    avatar?: string;
  };
  participants: number;
  maxParticipants?: number;
  price: number;
  image?: string;
  category: 'class' | 'ecstatic' | 'workshop' | 'social';
};