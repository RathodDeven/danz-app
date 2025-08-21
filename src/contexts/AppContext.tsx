// Global App Context for State Management
import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { supabase } from '../services/supabase';

// Types
export interface User {
  id: string;
  name: string;
  email: string;
  username?: string;
  avatar?: string;
  joinedAt: Date;
  isVerified: boolean;
  role?: 'dancer' | 'facilitator' | 'venue' | 'organizer';
  city?: string;
  bio?: string;
  danceStyles?: string[];
  socialLinks?: {
    instagram?: string;
    tiktok?: string;
    youtube?: string;
  };
  level: 'Beginner' | 'Mover' | 'Groover' | 'Flow Master' | 'Legend';
  xp: number;
  achievements: Achievement[];
  bonds: DanceBond[];
}

export interface WalletData {
  balance: number;
  todayEarnings: number;
  weeklyEarnings: number;
  totalEarnings: number;
  streak: number;
  bestStreak: number;
  lastActiveDate: string;
  lastStreakClaim?: string;
}

export interface MovementSession {
  id: string;
  startTime: Date;
  endTime?: Date;
  duration: number;
  caloriesBurned: number;
  danzEarned: number;
  movementScore: number;
  songCount: number;
  peakBPM: number;
  averageBPM: number;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  reward: number;
  startDate: string;
  endDate: string;
  participants: number;
  userProgress?: number;
  isJoined: boolean;
  type: 'daily' | 'weekly' | 'special';
}

export interface Event {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  description: string;
  reward: number;
  participants: number;
  maxParticipants?: number;
  isRegistered: boolean;
  type: 'live' | 'virtual' | 'hybrid';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  image?: string;
  facilitator: {
    id: string;
    name: string;
    avatar?: string;
    rating: number;
  };
  price: number;
  currency: 'USD' | 'DANZ';
  tags: string[];
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  featured?: boolean;
  category: 'class' | 'ecstatic' | 'workshop' | 'social' | 'competition';
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  earnedAt?: Date;
  category: 'movement' | 'social' | 'consistency' | 'special';
}

export interface DanceBond {
  id: string;
  partnerId: string;
  partnerName: string;
  partnerAvatar?: string;
  level: 1 | 2 | 3 | 'soul';
  createdAt: Date;
  lastDancedTogether?: Date;
  sharedEvents: number;
  bondStrength: number;
}

export interface FeedPost {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  content: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
  likes: number;
  comments: number;
  isLiked: boolean;
  timestamp: Date;
  tags?: string[];
}

export interface AppState {
  // User & Auth
  user: User | null;
  isAuthenticated: boolean;
  hasCompletedOnboarding: boolean;
  
  // Wallet
  wallet: WalletData;
  
  // Movement
  currentSession: MovementSession | null;
  
  // UI State
  showDanzNowPopup: boolean;
  sessionHistory: MovementSession[];
  totalActiveMinutes: number;
  
  // Social
  challenges: Challenge[];
  events: Event[];
  feedPosts: FeedPost[];
  leaderboard: any[];
  
  // UI State
  isLoading: boolean;
  error: string | null;
  notifications: any[];
  selectedEvent: Event | null;
  
  // Location & Map
  userLocation: {
    latitude: number;
    longitude: number;
  } | null;
  nearbyEvents: Event[];
  
  // Streak Modal
  streakModalData?: {
    currentStreak: number;
    bestStreak: number;
    reward: number;
    isNewRecord: boolean;
    milestone?: number;
  };
}

// Initial State
const initialState: AppState = {
  user: null,
  isAuthenticated: false,
  hasCompletedOnboarding: false,
  showDanzNowPopup: false,
  wallet: {
    balance: 100,
    todayEarnings: 25,
    weeklyEarnings: 150,
    totalEarnings: 500,
    streak: 3,
    bestStreak: 14,
    lastActiveDate: new Date().toISOString().split('T')[0],
    lastStreakClaim: undefined,
  },
  currentSession: null,
  sessionHistory: [],
  totalActiveMinutes: 0,
  challenges: [],
  events: [],
  feedPosts: [],
  leaderboard: [],
  isLoading: false,
  error: null,
  notifications: [],
  selectedEvent: null,
  userLocation: null,
  nearbyEvents: [],
};

// Action Types
type AppAction =
  | { type: 'SET_USER'; payload: User | null }
  | { type: 'SET_AUTHENTICATED'; payload: boolean }
  | { type: 'SET_ONBOARDING_COMPLETE'; payload: boolean }
  | { type: 'SET_DANZ_NOW_POPUP'; payload: boolean }
  | { type: 'UPDATE_WALLET'; payload: Partial<WalletData> }
  | { type: 'ADD_EARNINGS'; payload: number }
  | { type: 'START_SESSION'; payload: MovementSession }
  | { type: 'END_SESSION'; payload: Partial<MovementSession> }
  | { type: 'UPDATE_SESSION'; payload: Partial<MovementSession> }
  | { type: 'ADD_SESSION_TO_HISTORY'; payload: MovementSession }
  | { type: 'SET_CHALLENGES'; payload: Challenge[] }
  | { type: 'JOIN_CHALLENGE'; payload: string }
  | { type: 'UPDATE_CHALLENGE_PROGRESS'; payload: { id: string; progress: number } }
  | { type: 'SET_EVENTS'; payload: Event[] }
  | { type: 'SET_NEARBY_EVENTS'; payload: Event[] }
  | { type: 'REGISTER_EVENT'; payload: string }
  | { type: 'UNREGISTER_EVENT'; payload: string }
  | { type: 'SET_SELECTED_EVENT'; payload: Event | null }
  | { type: 'SET_FEED_POSTS'; payload: FeedPost[] }
  | { type: 'LIKE_POST'; payload: string }
  | { type: 'ADD_FEED_POST'; payload: FeedPost }
  | { type: 'SET_LEADERBOARD'; payload: any[] }
  | { type: 'SET_USER_LOCATION'; payload: { latitude: number; longitude: number } | null }
  | { type: 'ADD_ACHIEVEMENT'; payload: Achievement }
  | { type: 'CREATE_DANCE_BOND'; payload: DanceBond }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'ADD_NOTIFICATION'; payload: any }
  | { type: 'CLEAR_NOTIFICATIONS' }
  | { type: 'RESTORE_STATE'; payload: Partial<AppState> }
  | { type: 'RESET_STATE' }
  | { type: 'UPDATE_STREAK'; payload: { streak: number; reward: number; isNewRecord: boolean; milestone?: number } }
  | { type: 'SHOW_STREAK_MODAL'; payload: any }
  | { type: 'CLEAR_STREAK_MODAL' };

// Reducer
const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, user: action.payload };
    
    case 'SET_AUTHENTICATED':
      return { ...state, isAuthenticated: action.payload };
    
    case 'SET_ONBOARDING_COMPLETE':
      return { ...state, hasCompletedOnboarding: action.payload };
    
    case 'SET_DANZ_NOW_POPUP':
      return { ...state, showDanzNowPopup: action.payload };
    
    case 'UPDATE_WALLET':
      return { 
        ...state, 
        wallet: { ...state.wallet, ...action.payload } 
      };
    
    case 'ADD_EARNINGS':
      return {
        ...state,
        wallet: {
          ...state.wallet,
          balance: state.wallet.balance + action.payload,
          todayEarnings: state.wallet.todayEarnings + action.payload,
          weeklyEarnings: state.wallet.weeklyEarnings + action.payload,
          totalEarnings: state.wallet.totalEarnings + action.payload,
        },
      };
    
    case 'START_SESSION':
      return { ...state, currentSession: action.payload };
    
    case 'END_SESSION':
      if (!state.currentSession) return state;
      const endedSession = { ...state.currentSession, ...action.payload };
      return {
        ...state,
        currentSession: null,
        sessionHistory: [endedSession, ...state.sessionHistory],
        totalActiveMinutes: state.totalActiveMinutes + (endedSession.duration / 60),
      };
    
    case 'UPDATE_SESSION':
      if (!state.currentSession) return state;
      return {
        ...state,
        currentSession: { ...state.currentSession, ...action.payload },
      };
    
    case 'ADD_SESSION_TO_HISTORY':
      return {
        ...state,
        sessionHistory: [action.payload, ...state.sessionHistory],
      };
    
    case 'SET_CHALLENGES':
      return { ...state, challenges: action.payload };
    
    case 'JOIN_CHALLENGE':
      return {
        ...state,
        challenges: state.challenges.map(c =>
          c.id === action.payload ? { ...c, isJoined: true } : c
        ),
      };
    
    case 'UPDATE_CHALLENGE_PROGRESS':
      return {
        ...state,
        challenges: state.challenges.map(c =>
          c.id === action.payload.id 
            ? { ...c, userProgress: action.payload.progress } 
            : c
        ),
      };
    
    case 'SET_EVENTS':
      return { ...state, events: action.payload };
    
    case 'SET_NEARBY_EVENTS':
      return { ...state, nearbyEvents: action.payload };
    
    case 'SET_SELECTED_EVENT':
      return { ...state, selectedEvent: action.payload };
    
    case 'SET_FEED_POSTS':
      return { ...state, feedPosts: action.payload };
    
    case 'ADD_FEED_POST':
      return { 
        ...state, 
        feedPosts: [action.payload, ...state.feedPosts]
      };
    
    case 'LIKE_POST':
      return {
        ...state,
        feedPosts: state.feedPosts.map(post =>
          post.id === action.payload 
            ? { ...post, isLiked: !post.isLiked, likes: post.isLiked ? post.likes - 1 : post.likes + 1 }
            : post
        ),
      };
    
    case 'SET_USER_LOCATION':
      return { ...state, userLocation: action.payload };
    
    case 'ADD_ACHIEVEMENT':
      if (!state.user) return state;
      return {
        ...state,
        user: {
          ...state.user,
          achievements: [...state.user.achievements, action.payload],
        },
      };
    
    case 'CREATE_DANCE_BOND':
      if (!state.user) return state;
      return {
        ...state,
        user: {
          ...state.user,
          bonds: [...state.user.bonds, action.payload],
        },
      };
    
    case 'REGISTER_EVENT':
      return {
        ...state,
        events: state.events.map(e =>
          e.id === action.payload ? { ...e, isRegistered: true } : e
        ),
      };
    
    case 'UNREGISTER_EVENT':
      return {
        ...state,
        events: state.events.map(e =>
          e.id === action.payload ? { ...e, isRegistered: false } : e
        ),
      };
    
    case 'SET_LEADERBOARD':
      return { ...state, leaderboard: action.payload };
    
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    
    case 'ADD_NOTIFICATION':
      return { 
        ...state, 
        notifications: [action.payload, ...state.notifications] 
      };
    
    case 'CLEAR_NOTIFICATIONS':
      return { ...state, notifications: [] };
    
    case 'RESTORE_STATE':
      return { ...state, ...action.payload };
    
    case 'RESET_STATE':
      return initialState;
    
    case 'UPDATE_STREAK':
      const newStreak = action.payload.streak;
      const currentBest = state.wallet.bestStreak;
      return {
        ...state,
        wallet: {
          ...state.wallet,
          streak: newStreak,
          bestStreak: Math.max(newStreak, currentBest),
          lastActiveDate: new Date().toISOString().split('T')[0],
        },
      };
    
    case 'SHOW_STREAK_MODAL':
      return {
        ...state,
        streakModalData: action.payload,
      };
    
    case 'CLEAR_STREAK_MODAL':
      return {
        ...state,
        streakModalData: undefined,
      };
    
    default:
      return state;
  }
};

// Context
interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  // Helper functions
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<{ user: User } | null>;
  completeOnboarding: (userData: Partial<User>) => Promise<void>;
  startDancing: () => void;
  stopDancing: () => void;
  endDancing: () => void;
  updateDanceSession: (updates: any) => void;
  joinChallenge: (challengeId: string) => void;
  registerForEvent: (eventId: string) => void;
  updateProfile: (updates: Partial<User>) => Promise<void>;
  selectEvent: (event: Event) => void;
  likePost: (postId: string) => void;
  addFeedPost: (post: Omit<FeedPost, 'id' | 'timestamp'>) => void;
  createDanceBond: (partnerId: string, partnerName: string) => void;
  setUserLocation: (location: { latitude: number; longitude: number } | null) => void;
  closeDanzNowPopup: () => void;
  checkAndUpdateStreak: () => void;
  clearStreakModal: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Storage Keys
const STORAGE_KEYS = {
  USER: '@danz_user',
  WALLET: '@danz_wallet',
  SESSIONS: '@danz_sessions',
  SETTINGS: '@danz_settings',
};

// Provider Component
export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Load stored data on mount
  useEffect(() => {
    loadStoredData();
  }, []);

  // Save critical data when it changes
  useEffect(() => {
    if (state.user) {
      AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(state.user)).catch(e => 
        console.warn('Failed to save user data:', e)
      );
    }
  }, [state.user]);

  useEffect(() => {
    AsyncStorage.setItem(STORAGE_KEYS.WALLET, JSON.stringify(state.wallet)).catch(e =>
      console.warn('Failed to save wallet data:', e)
    );
  }, [state.wallet]);

  useEffect(() => {
    if (state.sessionHistory.length > 0) {
      // Only store last 50 sessions to avoid storage bloat
      const recentSessions = state.sessionHistory.slice(0, 50);
      AsyncStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(recentSessions)).catch(e =>
        console.warn('Failed to save sessions:', e)
      );
    }
  }, [state.sessionHistory]);

  const loadStoredData = async () => {
    try {
      console.log('[AppContext] Starting to load stored data...');
      dispatch({ type: 'SET_LOADING', payload: true });
      
      // Load user
      console.log('[AppContext] Loading user from AsyncStorage...');
      const userStr = await AsyncStorage.getItem(STORAGE_KEYS.USER);
      console.log('[AppContext] User data loaded:', userStr ? 'found' : 'not found');
      if (userStr) {
        const user = JSON.parse(userStr);
        dispatch({ type: 'SET_USER', payload: user });
        dispatch({ type: 'SET_AUTHENTICATED', payload: true });
        // Don't show any popups - go straight to app
      }
      
      // Load wallet
      console.log('[AppContext] Loading wallet from AsyncStorage...');
      const walletStr = await AsyncStorage.getItem(STORAGE_KEYS.WALLET);
      console.log('[AppContext] Wallet data loaded:', walletStr ? 'found' : 'not found');
      if (walletStr) {
        const wallet = JSON.parse(walletStr);
        dispatch({ type: 'UPDATE_WALLET', payload: wallet });
      }
      
      // Load sessions
      const sessionsStr = await AsyncStorage.getItem(STORAGE_KEYS.SESSIONS);
      if (sessionsStr) {
        const sessions = JSON.parse(sessionsStr);
        dispatch({ type: 'RESTORE_STATE', payload: { sessionHistory: sessions } });
      }
      
      // Load mock events and challenges (in production, these would come from API)
      loadMockData();
      
    } catch (error) {
      console.error('[AppContext] Error loading stored data:', error);
      dispatch({ type: 'SET_ERROR', payload: 'Failed to load saved data' });
    } finally {
      console.log('[AppContext] Finished loading, setting isLoading to false');
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const loadMockData = () => {
    // Mock challenges
    const mockChallenges: Challenge[] = [
      {
        id: '1',
        title: 'Daily Dance Challenge',
        description: 'Dance for at least 10 minutes today',
        reward: 50,
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 86400000).toISOString(),
        participants: 234,
        userProgress: 30,
        isJoined: false,
        type: 'daily',
      },
      {
        id: '2',
        title: 'TikTok Viral Challenge',
        description: 'Share your dance and get 100 views',
        reward: 200,
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 604800000).toISOString(),
        participants: 1892,
        userProgress: 0,
        isJoined: false,
        type: 'weekly',
      },
    ];
    
    // Mock events
    const mockEvents: Event[] = [
      {
        id: '1',
        title: 'Sunset Salsa Session',
        date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
        time: '18:00',
        location: 'Venice Beach Studio, Venice, CA',
        description: 'Join us for an evening of salsa by the beach',
        reward: 150,
        participants: 45,
        maxParticipants: 100,
        isRegistered: false,
        type: 'live',
        difficulty: 'intermediate',
        facilitator: {
          id: '1',
          name: 'Luna Grace',
          avatar: '💃',
          rating: 4.9,
        },
        price: 25,
        currency: 'USD',
        tags: ['Salsa', 'Beginner Friendly', 'Outdoor'],
        coordinates: {
          latitude: 33.9850,
          longitude: -118.4695,
        },
        featured: true,
        category: 'social',
      },
      {
        id: '2',
        title: 'Virtual Hip-Hop Battle',
        date: new Date(Date.now() + 172800000).toISOString().split('T')[0],
        time: '20:00',
        location: 'Online',
        description: 'Compete with dancers worldwide',
        reward: 500,
        participants: 892,
        isRegistered: false,
        type: 'virtual',
        difficulty: 'advanced',
        facilitator: {
          id: '2',
          name: 'DJ FlowMaster',
          avatar: '🕺',
          rating: 4.8,
        },
        price: 15,
        currency: 'USD',
        tags: ['Hip-Hop', 'Battle', 'Competition'],
        featured: false,
        category: 'competition',
      },
      {
        id: '3',
        title: 'Morning Movement Meditation',
        date: new Date(Date.now() + 259200000).toISOString().split('T')[0],
        time: '08:00',
        location: 'Central Park, New York, NY',
        description: 'Start your day with mindful movement',
        reward: 75,
        participants: 28,
        maxParticipants: 40,
        isRegistered: false,
        type: 'live',
        difficulty: 'beginner',
        facilitator: {
          id: '3',
          name: 'Sarah Moon',
          avatar: '🌙',
          rating: 5.0,
        },
        price: 0,
        currency: 'USD',
        tags: ['Meditation', 'Morning', 'Free'],
        coordinates: {
          latitude: 40.7829,
          longitude: -73.9654,
        },
        featured: true,
        category: 'class',
      },
      {
        id: '4',
        title: 'Ecstatic Dance Journey',
        date: new Date(Date.now() + 345600000).toISOString().split('T')[0],
        time: '19:30',
        location: 'Sacred Space Studio, Portland, OR',
        description: 'Surrender to the rhythm and let your body express its truth',
        reward: 200,
        participants: 67,
        maxParticipants: 80,
        isRegistered: false,
        type: 'live',
        difficulty: 'intermediate',
        facilitator: {
          id: '4',
          name: 'River Flow',
          avatar: '🌊',
          rating: 4.9,
        },
        price: 35,
        currency: 'USD',
        tags: ['Ecstatic Dance', 'Journey', 'Transformation'],
        coordinates: {
          latitude: 45.5152,
          longitude: -122.6784,
        },
        featured: false,
        category: 'ecstatic',
      },
    ];
    
    dispatch({ type: 'SET_CHALLENGES', payload: mockChallenges });
    dispatch({ type: 'SET_EVENTS', payload: mockEvents });
    
    // Mock feed posts
    const mockFeedPosts: FeedPost[] = [
      {
        id: '1',
        userId: '1',
        userName: 'DanceQueen92',
        userAvatar: '👸',
        content: 'Just had the most amazing ecstatic dance session! The energy was incredible 🌊✨ #EcstaticDance #FlowState',
        likes: 47,
        comments: 12,
        isLiked: false,
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
        tags: ['@FlowMaster', '@LunaGrace'],
      },
    ];
    
    dispatch({ type: 'SET_FEED_POSTS', payload: mockFeedPosts });
  };

  // Helper Functions
  const login = async (email: string, password: string) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      
      // Use real Supabase authentication
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      
      if (authError) {
        throw new Error(authError.message);
      }
      
      if (!authData.user) {
        throw new Error('Login failed');
      }
      
      // Fetch user profile with username
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authData.user.id)
        .single();
      
      if (profileError) {
        console.error('Error fetching profile:', profileError);
      }
      
      // Fetch wallet data
      const { data: wallet } = await supabase
        .from('wallets')
        .select('*')
        .eq('user_id', authData.user.id)
        .single();
      
      const user: User = {
        id: authData.user.id,
        name: profile?.full_name || profile?.name || email.split('@')[0],
        email,
        username: profile?.username || email.split('@')[0],
        avatar: profile?.avatar_url,
        joinedAt: new Date(authData.user.created_at || Date.now()),
        isVerified: authData.user.email_confirmed_at !== null,
        role: profile?.role || 'dancer',
        city: profile?.city,
        bio: profile?.bio,
        danceStyles: profile?.dance_styles || [],
        socialLinks: profile?.social_links || {},
        level: profile?.level || 'Beginner',
        xp: profile?.xp || 0,
        achievements: [],
        bonds: [],
        subscription_tier: profile?.subscription_tier || 'free',
      };
      
      dispatch({ type: 'SET_USER', payload: user });
      dispatch({ type: 'SET_AUTHENTICATED', payload: true });
      dispatch({ type: 'SET_ONBOARDING_COMPLETED', payload: true });
      
      // Store auth data
      await AsyncStorage.setItem('user', JSON.stringify(user));
      await AsyncStorage.setItem('isAuthenticated', 'true');
      
      // Show DANZ NOW popup for returning users
      dispatch({ type: 'SET_DANZ_NOW_POPUP', payload: true });
      
      // Update wallet state if exists
      if (wallet) {
        dispatch({ 
          type: 'UPDATE_WALLET', 
          payload: {
            balance: wallet.balance || 0,
            todayEarnings: wallet.today_earnings || 0,
            weeklyEarnings: wallet.weekly_earnings || 0,
            totalEarnings: wallet.total_earnings || 0,
            streak: wallet.streak || 0,
            bestStreak: wallet.best_streak || 0,
          }
        });
      }
      
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Login failed' });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const logout = async () => {
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.USER,
      STORAGE_KEYS.WALLET,
      STORAGE_KEYS.SESSIONS,
    ]);
    dispatch({ type: 'RESET_STATE' });
  };

  const register = async (name: string, email: string, password: string) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      
      // Use real Supabase authentication
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { 
            full_name: name,
            username: email.split('@')[0], // Generate username from email
          },
        },
      });
      
      if (authError) {
        console.error('Supabase auth error:', authError);
        throw authError;
      }
      
      if (!authData.user) {
        throw new Error('No user returned from signup');
      }
      
      // Create profile in database
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: authData.user.id,
          email,
          full_name: name,
          username: email.split('@')[0],
          level: 1,
          xp: 0,
          role: 'dancer',
        });
      
      if (profileError && profileError.code !== '23505') { // Ignore duplicate key error
        console.error('Profile creation error:', profileError);
      }
      
      // Create wallet for new user
      const { error: walletError } = await supabase
        .from('wallets')
        .insert({
          user_id: authData.user.id,
          danz_balance: 1000, // Welcome bonus
          total_earned: 1000,
          total_spent: 0,
          streak_days: 1,
          last_active: new Date().toISOString(),
        });
      
      if (walletError && walletError.code !== '23505') {
        console.error('Wallet creation error:', walletError);
      }
      
      const newUser: User = {
        id: authData.user.id,
        name,
        email,
        username: email.split('@')[0],
        joinedAt: new Date(),
        isVerified: false,
        level: 'Beginner',
        xp: 0,
        achievements: [],
        bonds: [],
      };
      
      dispatch({ type: 'SET_USER', payload: newUser });
      dispatch({ type: 'SET_AUTHENTICATED', payload: true });
      
      // Set wallet data
      dispatch({ type: 'UPDATE_WALLET', payload: {
        balance: 1000,
        todayEarnings: 0,
        weeklyEarnings: 0,
        totalEarnings: 1000,
        streak: 1,
        bestStreak: 1,
        lastActiveDate: new Date().toISOString().split('T')[0],
      }});
      
      return { user: newUser };
      
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Registration failed' });
      console.error('Registration error:', error);
      return null;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const startDancing = () => {
    const session: MovementSession = {
      id: Date.now().toString(),
      startTime: new Date(),
      duration: 0,
      caloriesBurned: 0,
      danzEarned: 0,
      movementScore: 0,
      songCount: 0,
      peakBPM: 0,
      averageBPM: 0,
    };
    dispatch({ type: 'START_SESSION', payload: session });
  };

  const stopDancing = () => {
    if (state.currentSession) {
      const endTime = new Date();
      const duration = Math.floor((endTime.getTime() - state.currentSession.startTime.getTime()) / 1000);
      
      // Calculate rewards (mock calculation)
      const danzEarned = Math.floor(duration * 0.1 * (1 + Math.random())); // 0.1 DANZ per second + bonus
      
      dispatch({ 
        type: 'END_SESSION', 
        payload: {
          endTime,
          duration,
          danzEarned,
        }
      });
      
      // Add earnings to wallet
      dispatch({ type: 'ADD_EARNINGS', payload: danzEarned });
    }
  };

  const endDancing = stopDancing; // Alias for consistency
  
  const updateDanceSession = (updates: any) => {
    if (state.currentSession) {
      dispatch({ type: 'UPDATE_SESSION', payload: updates });
    }
  };

  const joinChallenge = (challengeId: string) => {
    dispatch({ type: 'JOIN_CHALLENGE', payload: challengeId });
    dispatch({ 
      type: 'ADD_NOTIFICATION', 
      payload: {
        id: Date.now().toString(),
        title: 'Challenge Joined!',
        message: 'You\'ve joined a new challenge. Start dancing to earn rewards!',
        timestamp: new Date(),
      }
    });
  };

  const registerForEvent = (eventId: string) => {
    dispatch({ type: 'REGISTER_EVENT', payload: eventId });
    dispatch({ 
      type: 'ADD_NOTIFICATION', 
      payload: {
        id: Date.now().toString(),
        title: 'Event Registration',
        message: 'You\'re registered! We\'ll remind you before the event starts.',
        timestamp: new Date(),
      }
    });
  };

  const completeOnboarding = async (userData: Partial<User>) => {
    if (!state.user) return;
    
    const updatedUser = { ...state.user, ...userData };
    dispatch({ type: 'SET_USER', payload: updatedUser });
    dispatch({ type: 'SET_ONBOARDING_COMPLETE', payload: true });
    await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser));
  };

  const updateProfile = async (updates: Partial<User>) => {
    if (!state.user) return;
    
    const updatedUser = { ...state.user, ...updates };
    dispatch({ type: 'SET_USER', payload: updatedUser });
    await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser));
  };

  const selectEvent = (event: Event) => {
    dispatch({ type: 'SET_SELECTED_EVENT', payload: event });
  };

  const likePost = (postId: string) => {
    dispatch({ type: 'LIKE_POST', payload: postId });
  };

  const addFeedPost = (post: Omit<FeedPost, 'id' | 'timestamp'>) => {
    const newPost: FeedPost = {
      ...post,
      id: Date.now().toString(),
      timestamp: new Date(),
      likes: 0,
      comments: 0,
      isLiked: false,
    };
    dispatch({ type: 'ADD_FEED_POST', payload: newPost });
  };

  const createDanceBond = (partnerId: string, partnerName: string) => {
    const newBond: DanceBond = {
      id: Date.now().toString(),
      partnerId,
      partnerName,
      level: 1,
      createdAt: new Date(),
      sharedEvents: 1,
      bondStrength: 25,
    };
    dispatch({ type: 'CREATE_DANCE_BOND', payload: newBond });
    
    // Award achievement for first bond
    if (state.user && state.user.bonds.length === 0) {
      const firstBondAchievement: Achievement = {
        id: 'first_bond',
        title: '🤝 First Connection',
        description: 'Created your first dance bond',
        icon: '🤝',
        earnedAt: new Date(),
        category: 'social',
      };
      dispatch({ type: 'ADD_ACHIEVEMENT', payload: firstBondAchievement });
    }
    
    // Add DANZ reward
    dispatch({ type: 'ADD_EARNINGS', payload: 25 });
  };

  const setUserLocation = (location: { latitude: number; longitude: number } | null) => {
    dispatch({ type: 'SET_USER_LOCATION', payload: location });
  };

  const closeDanzNowPopup = () => {
    dispatch({ type: 'SET_DANZ_NOW_POPUP', payload: false });
  };

  const checkAndUpdateStreak = () => {
    const today = new Date().toISOString().split('T')[0];
    const lastActive = state.wallet.lastActiveDate;
    const lastClaim = state.wallet.lastStreakClaim;
    
    // Don't show modal if already claimed today
    if (lastClaim === today) {
      // Update last active date but don't show modal
      if (lastActive !== today) {
        dispatch({ type: 'UPDATE_WALLET', payload: { lastActiveDate: today } });
      }
      return;
    }
    
    let newStreak = state.wallet.streak;
    let reward = 0;
    let milestone: number | undefined;
    let shouldShowModal = false;
    
    if (!lastActive) {
      // First time user - start streak at 1
      newStreak = 1;
      reward = 10;
      shouldShowModal = true;
    } else if (lastActive === today) {
      // Same day, but haven't claimed yet (shouldn't happen but handle it)
      shouldShowModal = false;
      return;
    } else {
      // Calculate days difference
      const lastDate = new Date(lastActive);
      const todayDate = new Date(today);
      const diffTime = Math.abs(todayDate.getTime() - lastDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        // Consecutive day - increment streak
        newStreak = state.wallet.streak + 1;
        shouldShowModal = true;
      } else if (diffDays > 1) {
        // Streak broken - reset to 1
        newStreak = 1;
        reward = 10;
        shouldShowModal = true;
      } else {
        // Same day or error - don't update
        return;
      }
    }
    
    // Calculate rewards based on streak milestones
    if (shouldShowModal) {
      if (newStreak === 7) {
        reward = 100;
        milestone = 7;
      } else if (newStreak === 14) {
        reward = 250;
        milestone = 14;
      } else if (newStreak === 30) {
        reward = 500;
        milestone = 30;
      } else if (newStreak === 60) {
        reward = 1000;
        milestone = 60;
      } else if (newStreak === 100) {
        reward = 2000;
        milestone = 100;
      } else if (newStreak === 365) {
        reward = 10000;
        milestone = 365;
      } else if (newStreak > 1) {
        // Base reward for daily streak beyond day 1
        reward = 10 + Math.floor(newStreak / 5) * 5;
      }
      // Day 1 already has reward = 10 set above
    }
    
    if (shouldShowModal) {
      const isNewRecord = newStreak > state.wallet.bestStreak;
      
      // Update streak and last active date
      dispatch({ 
        type: 'UPDATE_STREAK', 
        payload: { streak: newStreak, reward, isNewRecord, milestone } 
      });
      
      // Add reward to wallet
      if (reward > 0) {
        dispatch({ type: 'ADD_EARNINGS', payload: reward });
      }
      
      // Show modal
      dispatch({
        type: 'SHOW_STREAK_MODAL',
        payload: {
          currentStreak: newStreak,
          bestStreak: Math.max(newStreak, state.wallet.bestStreak),
          reward,
          isNewRecord,
          milestone,
        },
      });
      
      // Update last claim date and active date
      dispatch({ 
        type: 'UPDATE_WALLET', 
        payload: { 
          lastStreakClaim: today,
          lastActiveDate: today
        } 
      });
    }
  };

  const clearStreakModal = () => {
    dispatch({ type: 'CLEAR_STREAK_MODAL' });
  };

  const value: AppContextType = {
    state,
    dispatch,
    login,
    logout,
    register,
    completeOnboarding,
    startDancing,
    stopDancing,
    endDancing,
    updateDanceSession,
    joinChallenge,
    registerForEvent,
    updateProfile,
    selectEvent,
    likePost,
    addFeedPost,
    createDanceBond,
    setUserLocation,
    closeDanzNowPopup,
    checkAndUpdateStreak,
    clearStreakModal,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

// Custom hook to use the context
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};