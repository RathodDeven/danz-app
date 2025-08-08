// Global App Context for State Management
import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Types
export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  joinedAt: Date;
  isVerified: boolean;
}

export interface WalletData {
  balance: number;
  todayEarnings: number;
  weeklyEarnings: number;
  totalEarnings: number;
  streak: number;
  lastActiveDate: string;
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
}

export interface AppState {
  // User
  user: User | null;
  isAuthenticated: boolean;
  
  // Wallet
  wallet: WalletData;
  
  // Movement
  currentSession: MovementSession | null;
  sessionHistory: MovementSession[];
  totalActiveMinutes: number;
  
  // Social
  challenges: Challenge[];
  events: Event[];
  leaderboard: any[];
  
  // UI State
  isLoading: boolean;
  error: string | null;
  notifications: any[];
}

// Initial State
const initialState: AppState = {
  user: null,
  isAuthenticated: false,
  wallet: {
    balance: 0,
    todayEarnings: 0,
    weeklyEarnings: 0,
    totalEarnings: 0,
    streak: 0,
    lastActiveDate: new Date().toISOString(),
  },
  currentSession: null,
  sessionHistory: [],
  totalActiveMinutes: 0,
  challenges: [],
  events: [],
  leaderboard: [],
  isLoading: false,
  error: null,
  notifications: [],
};

// Action Types
type AppAction =
  | { type: 'SET_USER'; payload: User | null }
  | { type: 'SET_AUTHENTICATED'; payload: boolean }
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
  | { type: 'REGISTER_EVENT'; payload: string }
  | { type: 'UNREGISTER_EVENT'; payload: string }
  | { type: 'SET_LEADERBOARD'; payload: any[] }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'ADD_NOTIFICATION'; payload: any }
  | { type: 'CLEAR_NOTIFICATIONS' }
  | { type: 'RESTORE_STATE'; payload: Partial<AppState> }
  | { type: 'RESET_STATE' };

// Reducer
const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, user: action.payload };
    
    case 'SET_AUTHENTICATED':
      return { ...state, isAuthenticated: action.payload };
    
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
  register: (name: string, email: string, password: string) => Promise<void>;
  startDancing: () => void;
  stopDancing: () => void;
  joinChallenge: (challengeId: string) => void;
  registerForEvent: (eventId: string) => void;
  updateProfile: (updates: Partial<User>) => Promise<void>;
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
      AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(state.user));
    }
  }, [state.user]);

  useEffect(() => {
    AsyncStorage.setItem(STORAGE_KEYS.WALLET, JSON.stringify(state.wallet));
  }, [state.wallet]);

  useEffect(() => {
    if (state.sessionHistory.length > 0) {
      // Only store last 50 sessions to avoid storage bloat
      const recentSessions = state.sessionHistory.slice(0, 50);
      AsyncStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(recentSessions));
    }
  }, [state.sessionHistory]);

  const loadStoredData = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      
      // Load user
      const userStr = await AsyncStorage.getItem(STORAGE_KEYS.USER);
      if (userStr) {
        const user = JSON.parse(userStr);
        dispatch({ type: 'SET_USER', payload: user });
        dispatch({ type: 'SET_AUTHENTICATED', payload: true });
      }
      
      // Load wallet
      const walletStr = await AsyncStorage.getItem(STORAGE_KEYS.WALLET);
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
      console.error('Error loading stored data:', error);
      dispatch({ type: 'SET_ERROR', payload: 'Failed to load saved data' });
    } finally {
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
        location: 'Venice Beach, CA',
        description: 'Join us for an evening of salsa by the beach',
        reward: 150,
        participants: 45,
        maxParticipants: 100,
        isRegistered: false,
        type: 'live',
        difficulty: 'intermediate',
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
      },
    ];
    
    dispatch({ type: 'SET_CHALLENGES', payload: mockChallenges });
    dispatch({ type: 'SET_EVENTS', payload: mockEvents });
  };

  // Helper Functions
  const login = async (email: string, password: string) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      
      // Mock login - in production, this would be an API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockUser: User = {
        id: '1',
        name: email.split('@')[0],
        email,
        joinedAt: new Date(),
        isVerified: true,
      };
      
      dispatch({ type: 'SET_USER', payload: mockUser });
      dispatch({ type: 'SET_AUTHENTICATED', payload: true });
      
      // Initialize wallet for new user
      dispatch({ type: 'UPDATE_WALLET', payload: {
        balance: 100, // Welcome bonus
        todayEarnings: 0,
        weeklyEarnings: 0,
        totalEarnings: 100,
        streak: 1,
      }});
      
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
      
      // Mock registration
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const newUser: User = {
        id: Date.now().toString(),
        name,
        email,
        joinedAt: new Date(),
        isVerified: false,
      };
      
      dispatch({ type: 'SET_USER', payload: newUser });
      dispatch({ type: 'SET_AUTHENTICATED', payload: true });
      
      // Welcome bonus
      dispatch({ type: 'UPDATE_WALLET', payload: {
        balance: 1000, // Bigger welcome bonus for early users
        todayEarnings: 0,
        weeklyEarnings: 0,
        totalEarnings: 1000,
        streak: 1,
      }});
      
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Registration failed' });
      throw error;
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

  const updateProfile = async (updates: Partial<User>) => {
    if (!state.user) return;
    
    const updatedUser = { ...state.user, ...updates };
    dispatch({ type: 'SET_USER', payload: updatedUser });
    await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser));
  };

  const value: AppContextType = {
    state,
    dispatch,
    login,
    logout,
    register,
    startDancing,
    stopDancing,
    joinChallenge,
    registerForEvent,
    updateProfile,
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