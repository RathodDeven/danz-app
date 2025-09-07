import { usePrivy } from '@privy-io/expo'
import AsyncStorage from '@react-native-async-storage/async-storage'
import type React from 'react'
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useReducer,
} from 'react'
import { setPrivyAccessToken, userAPI } from '../services/api'

// Types
export interface User {
  id: string
  privy_id: string
  role?: 'user' | 'manager' | 'admin'
  email?: string
  wallet_address?: string
  username?: string
  display_name?: string
  bio?: string
  avatar_url?: string
  cover_image_url?: string
  location?: string
  city?: string
  website?: string
  instagram?: string
  tiktok?: string
  youtube?: string
  twitter?: string
  dance_styles?: string[]
  skill_level?: string
  age?: number
  pronouns?: string
  created_at: string
  updated_at: string
  // App-specific fields (computed/additional)
  name?: string // Display name or username
  level?: 'Beginner' | 'Mover' | 'Groover' | 'Flow Master' | 'Legend'
  xp?: number
  danz_balance?: number
  subscription_tier?: 'free' | 'mover' | 'groover' | 'legend'
  subscription_id?: string
  achievements?: Achievement[]
  bonds?: DanceBond[]
}

export interface WalletData {
  balance: number
  todayEarnings: number
  weeklyEarnings: number
  totalEarnings: number
  totalEarned?: number
  totalSpent?: number
  streakDays?: number
  streak: number
  bestStreak: number
  lastActiveDate: string
  lastStreakClaim?: string
}

export interface MovementSession {
  id: string
  startTime: Date
  endTime?: Date
  duration: number
  caloriesBurned: number
  danzEarned: number
  movementScore: number
  songCount: number
  peakBPM: number
  averageBPM: number
}

export interface Challenge {
  id: string
  title: string
  description: string
  type: 'daily' | 'weekly' | 'monthly' | 'special'
  reward: number
  progress: number
  target: number
  isCompleted: boolean
  isJoined: boolean
  startDate: Date
  endDate: Date
}

export interface Event {
  id: string
  title: string
  facilitator: string
  date: string
  time: string
  duration: number
  location: string
  price: number
  participants: number
  maxParticipants: number
  image?: string
  category: 'salsa' | 'hip-hop' | 'contemporary' | 'ballet' | 'other'
  level: 'all' | 'beginner' | 'intermediate' | 'advanced'
  isSelected?: boolean
  isRegistered?: boolean
}

export interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  category?: 'movement' | 'social' | 'consistency' | 'special'
  unlockedAt?: Date
  progress?: number
  target?: number
  maxProgress?: number
}

export interface DanceBond {
  id: string
  userId?: string
  partnerId: string
  partnerName: string
  partnerAvatar?: string
  level: number
  sharedSessions?: number
  sessionsCount?: number
  createdAt: Date
}

export interface FeedPost {
  id: string
  userId: string
  userName: string
  userAvatar?: string
  content: string
  media?: {
    type: 'image' | 'video'
    url: string
  }
  likes: number
  comments: number
  isLiked?: boolean
  timestamp: Date
  eventId?: string
  eventName?: string
}

export interface AppState {
  // Auth & User
  user: User | null
  isAuthenticated: boolean // true when we have a privyUser
  isOnboardingComplete: boolean
  isLoading: boolean
  error: string | null

  // Session & Activity
  currentSession: MovementSession | null
  sessionHistory: MovementSession[]
  totalActiveMinutes: number

  // Wallet & Rewards
  wallet: WalletData

  // Social & Community
  feedPosts: FeedPost[]
  danceBonds: DanceBond[]
  selectedBond: DanceBond | null

  // Challenges & Events
  challenges: Challenge[]
  events: Event[]
  selectedEvent: Event | null

  // Modals & UI
  showStreakModal: boolean
  streakData: {
    currentStreak: number
    bestStreak: number
    reward: number
    isNewRecord: boolean
    milestone?: number
    nextMilestone?: number
  } | null
  showDanzNowPopup: boolean
  userLocation: { latitude: number; longitude: number } | null
}

type AppAction =
  | { type: 'SET_USER'; payload: User | null }
  | { type: 'SET_AUTHENTICATED'; payload: boolean }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_DANZ_NOW_POPUP'; payload: boolean }
  | { type: 'UPDATE_WALLET'; payload: Partial<WalletData> }
  | { type: 'SET_FEED_POSTS'; payload: FeedPost[] }
  | { type: 'SET_CHALLENGES'; payload: Challenge[] }
  | { type: 'SET_EVENTS'; payload: Event[] }
  | { type: 'RESET_STATE' }
  | { type: 'SET_ONBOARDING_COMPLETE'; payload: boolean }
  | { type: 'START_SESSION'; payload: MovementSession }
  | {
      type: 'END_SESSION'
      payload: {
        endTime: Date
        caloriesBurned: number
        danzEarned: number
      }
    }
  | { type: 'UPDATE_SESSION'; payload: Partial<MovementSession> }
  | { type: 'ADD_SESSION_TO_HISTORY'; payload: MovementSession }
  | { type: 'JOIN_CHALLENGE'; payload: string }
  | { type: 'UPDATE_CHALLENGE_PROGRESS'; payload: { id: string; progress: number } }
  | { type: 'REGISTER_FOR_EVENT'; payload: string }
  | { type: 'SET_SELECTED_EVENT'; payload: Event }
  | { type: 'UPDATE_PROFILE'; payload: Partial<User> }
  | { type: 'LIKE_POST'; payload: string }
  | { type: 'ADD_FEED_POST'; payload: FeedPost }
  | { type: 'CREATE_DANCE_BOND'; payload: DanceBond }
  | { type: 'UPDATE_DANCE_BOND'; payload: { id: string; updates: Partial<DanceBond> } }
  | { type: 'ADD_NOTIFICATION'; payload: any }
  | { type: 'SET_USER_LOCATION'; payload: { latitude: number; longitude: number } | null }
  | { type: 'UPDATE_USER_STREAK'; payload: { streak: number; bestStreak: number } }
  | {
      type: 'SHOW_STREAK_MODAL'
      payload: {
        currentStreak: number
        bestStreak: number
        reward: number
        isNewRecord: boolean
        milestone?: number
        nextMilestone?: number
      }
    }
  | { type: 'CLEAR_STREAK_MODAL' }
  | { type: 'ADD_DANZ'; payload: number }

// Initial state
const initialState: AppState = {
  user: null,
  isAuthenticated: false,
  isOnboardingComplete: false,
  isLoading: false,
  error: null,

  currentSession: null,
  sessionHistory: [],
  totalActiveMinutes: 0,

  wallet: {
    balance: 0,
    todayEarnings: 0,
    weeklyEarnings: 0,
    totalEarnings: 0,
    streak: 0,
    bestStreak: 0,
    lastActiveDate: new Date().toISOString().split('T')[0],
  },

  feedPosts: [],
  danceBonds: [],
  selectedBond: null,

  challenges: [],
  events: [],
  selectedEvent: null,

  showStreakModal: false,
  streakData: null,
  showDanzNowPopup: false,
  userLocation: null,
}

// Reducer
const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, user: action.payload }

    case 'SET_AUTHENTICATED':
      return { ...state, isAuthenticated: action.payload }

    case 'SET_LOADING':
      return { ...state, isLoading: action.payload }

    case 'SET_ERROR':
      return { ...state, error: action.payload }

    case 'SET_DANZ_NOW_POPUP':
      return { ...state, showDanzNowPopup: action.payload }

    case 'UPDATE_WALLET':
      return { ...state, wallet: { ...state.wallet, ...action.payload } }

    case 'SET_FEED_POSTS':
      return { ...state, feedPosts: action.payload }

    case 'SET_CHALLENGES':
      return { ...state, challenges: action.payload }

    case 'SET_EVENTS':
      return { ...state, events: action.payload }

    case 'RESET_STATE':
      return initialState

    case 'SET_ONBOARDING_COMPLETE':
      return { ...state, isOnboardingComplete: action.payload }

    case 'UPDATE_PROFILE':
      if (!state.user) return state
      return { ...state, user: { ...state.user, ...action.payload } }

    case 'ADD_DANZ':
      return {
        ...state,
        wallet: {
          ...state.wallet,
          balance: state.wallet.balance + action.payload,
          todayEarnings: state.wallet.todayEarnings + action.payload,
          weeklyEarnings: state.wallet.weeklyEarnings + action.payload,
          totalEarnings: state.wallet.totalEarnings + action.payload,
        },
      }

    case 'START_SESSION':
      return { ...state, currentSession: action.payload }

    case 'END_SESSION': {
      if (!state.currentSession) return state
      const endedSession = { ...state.currentSession, ...action.payload }
      return {
        ...state,
        currentSession: null,
        sessionHistory: [endedSession, ...state.sessionHistory],
        totalActiveMinutes: state.totalActiveMinutes + endedSession.duration / 60,
      }
    }

    case 'UPDATE_SESSION':
      if (!state.currentSession) return state
      return {
        ...state,
        currentSession: { ...state.currentSession, ...action.payload },
      }

    case 'ADD_SESSION_TO_HISTORY':
      return {
        ...state,
        sessionHistory: [action.payload, ...state.sessionHistory],
      }

    case 'JOIN_CHALLENGE':
      return {
        ...state,
        challenges: state.challenges.map(c =>
          c.id === action.payload ? { ...c, isJoined: true } : c,
        ),
      }

    case 'UPDATE_CHALLENGE_PROGRESS':
      return {
        ...state,
        challenges: state.challenges.map(c =>
          c.id === action.payload.id ? { ...c, progress: action.payload.progress } : c,
        ),
      }

    case 'REGISTER_FOR_EVENT':
      return {
        ...state,
        events: state.events.map(e =>
          e.id === action.payload
            ? { ...e, isRegistered: true, participants: e.participants + 1 }
            : e,
        ),
      }

    case 'SET_SELECTED_EVENT': {
      const updatedEvents = state.events.map(event =>
        event.id === action.payload.id
          ? { ...event, isSelected: true }
          : { ...event, isSelected: false },
      )
      return { ...state, events: updatedEvents, selectedEvent: action.payload }
    }

    case 'LIKE_POST':
      return {
        ...state,
        feedPosts: state.feedPosts.map(post =>
          post.id === action.payload
            ? {
                ...post,
                isLiked: !post.isLiked,
                likes: post.isLiked ? post.likes - 1 : post.likes + 1,
              }
            : post,
        ),
      }

    case 'ADD_FEED_POST':
      return {
        ...state,
        feedPosts: [
          { ...action.payload, id: Date.now().toString(), timestamp: new Date() },
          ...state.feedPosts,
        ],
      }

    case 'CREATE_DANCE_BOND':
      return {
        ...state,
        danceBonds: [...state.danceBonds, action.payload],
      }

    case 'UPDATE_DANCE_BOND':
      return {
        ...state,
        danceBonds: state.danceBonds.map(bond =>
          bond.id === action.payload.id ? { ...bond, ...action.payload.updates } : bond,
        ),
      }

    case 'SET_USER_LOCATION':
      return { ...state, userLocation: action.payload }

    case 'UPDATE_USER_STREAK':
      return {
        ...state,
        wallet: {
          ...state.wallet,
          streak: action.payload.streak,
          bestStreak: action.payload.bestStreak,
        },
      }

    case 'SHOW_STREAK_MODAL':
      return {
        ...state,
        showStreakModal: true,
        streakData: action.payload,
      }

    case 'CLEAR_STREAK_MODAL':
      return {
        ...state,
        showStreakModal: false,
        streakData: null,
      }

    default:
      return state
  }
}

// Context type
interface AppContextType {
  state: AppState
  dispatch: React.Dispatch<AppAction>
  // Helper functions
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  register: (name: string, email: string, password: string) => Promise<{ user: User } | null>
  completeOnboarding: (userData: Partial<User>) => Promise<void>
  startDancing: () => void
  stopDancing: () => void
  endDancing: () => void
  updateDanceSession: (updates: any) => void
  joinChallenge: (challengeId: string) => void
  registerForEvent: (eventId: string) => void
  updateProfile: (updates: Partial<User>) => Promise<void>
  selectEvent: (event: Event) => void
  likePost: (postId: string) => void
  addFeedPost: (post: Omit<FeedPost, 'id' | 'timestamp'>) => void
  createDanceBond: (partnerId: string, partnerName: string) => void
  setUserLocation: (location: { latitude: number; longitude: number } | null) => void
  closeDanzNowPopup: () => void
  checkAndUpdateStreak: () => void
  clearStreakModal: () => void
  updateUser: (updates: Partial<User>) => Promise<void>
  updateUserSubscription: (subscriptionData: any) => Promise<void>
}

const AppContext = createContext<AppContextType | undefined>(undefined)

// Provider Component
export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState)
  const { user: privyUser, logout: privyLogout, getAccessToken, isReady } = usePrivy()

  const loadStoredData = useCallback(async () => {
    try {
      // Only load wallet and sessions - user data comes from backend
      const [walletStr, sessionsStr] = await AsyncStorage.multiGet([
        '@danz_wallet',
        '@danz_sessions',
      ])

      if (walletStr[1]) {
        const wallet = JSON.parse(walletStr[1])
        dispatch({ type: 'UPDATE_WALLET', payload: wallet })
      }

      if (sessionsStr[1]) {
        const sessions = JSON.parse(sessionsStr[1])
        sessions.forEach((session: MovementSession) => {
          dispatch({ type: 'ADD_SESSION_TO_HISTORY', payload: session })
        })
      }
    } catch (error) {
      console.error('Error loading stored data:', error)
    }
  }, [])

  // Set the Privy access token function when it's available
  useEffect(() => {
    if (getAccessToken) {
      setPrivyAccessToken(getAccessToken)
    }
  }, [getAccessToken])

  // Sync Privy auth state with app state and fetch user from backend
  useEffect(() => {
    // Wait for Privy to be ready
    if (!isReady) {
      return
    }

    const fetchUserFromBackend = async () => {
      if (!privyUser) {
        // No user, set authenticated to false
        dispatch({ type: 'SET_AUTHENTICATED', payload: false })
        dispatch({ type: 'SET_USER', payload: null })
        // Clear stored data
        AsyncStorage.multiRemove(['@danz_wallet', '@danz_sessions']).catch(console.error)
        return
      }

      // User is present, set authenticated to true
      dispatch({ type: 'SET_AUTHENTICATED', payload: true })
      dispatch({ type: 'SET_LOADING', payload: true })

      try {
        // Fetch user profile from backend
        const response = await userAPI.getProfile()
        const backendUser = response.user

        // Map backend user to app user format
        const appUser: User = {
          id: backendUser.privy_id,
          privy_id: backendUser.privy_id,
          role: backendUser.role || 'user',
          email: backendUser.email,
          wallet_address: backendUser.wallet_address,
          username: backendUser.username,
          display_name: backendUser.display_name, // Keep display_name from backend as-is
          bio: backendUser.bio,
          avatar_url: backendUser.avatar_url,
          cover_image_url: backendUser.cover_image_url,
          location: backendUser.location,
          city: backendUser.city,
          website: backendUser.website,
          instagram: backendUser.instagram,
          tiktok: backendUser.tiktok,
          youtube: backendUser.youtube,
          twitter: backendUser.twitter,
          dance_styles: backendUser.dance_styles || [],
          skill_level: backendUser.skill_level || 'Beginner',
          age: backendUser.age,
          pronouns: backendUser.pronouns,
          created_at: backendUser.created_at,
          updated_at: backendUser.updated_at,
          // App-specific computed fields
          level: 'Beginner',
          xp: 0,
          achievements: [],
          bonds: [],
        }

        dispatch({ type: 'SET_USER', payload: appUser })

        // Load wallet and session data from storage
        loadStoredData()
      } catch (error) {
        console.error('Error fetching user from backend:', error)
        // If backend fetch fails, create basic user from Privy data
        const fallbackUser: User = {
          id: privyUser.id || '',
          privy_id: privyUser.id || '',
          email: (privyUser as any).email?.address || (privyUser as any).email || undefined,
          display_name: undefined, // Don't set a default, let backend handle it
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }
        dispatch({ type: 'SET_USER', payload: fallbackUser })
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false })
      }
    }

    // Fetch user when Privy is ready and we have a user
    if (privyUser) {
      fetchUserFromBackend()
    }
  }, [isReady, privyUser, loadStoredData])

  // Load stored data on mount
  useEffect(() => {
    loadStoredData()
  }, [loadStoredData])

  // Save wallet data whenever it changes
  useEffect(() => {
    if (state.wallet) {
      AsyncStorage.setItem('@danz_wallet', JSON.stringify(state.wallet)).catch(console.error)
    }
  }, [state.wallet])

  // Save session history whenever it changes
  useEffect(() => {
    if (state.sessionHistory.length > 0) {
      AsyncStorage.setItem(
        '@danz_sessions',
        JSON.stringify(state.sessionHistory.slice(0, 50)), // Keep last 50 sessions
      ).catch(console.error)
    }
  }, [state.sessionHistory])

  // Sample data for development
  useEffect(() => {
    // Load sample challenges
    const sampleChallenges: Challenge[] = [
      {
        id: '1',
        title: '7-Day Streak',
        description: 'Dance every day for 7 days straight',
        type: 'weekly',
        reward: 500,
        progress: state.wallet.streak,
        target: 7,
        isCompleted: state.wallet.streak >= 7,
        isJoined: true,
        startDate: new Date(),
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
      {
        id: '2',
        title: 'Dance Marathon',
        description: 'Dance for 60 minutes total this week',
        type: 'weekly',
        reward: 300,
        progress: Math.min(state.totalActiveMinutes, 60),
        target: 60,
        isCompleted: state.totalActiveMinutes >= 60,
        isJoined: false,
        startDate: new Date(),
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
      {
        id: '3',
        title: 'Social Butterfly',
        description: 'Create 3 dance bonds',
        type: 'monthly',
        reward: 1000,
        progress: state.danceBonds.length,
        target: 3,
        isCompleted: state.danceBonds.length >= 3,
        isJoined: true,
        startDate: new Date(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    ]
    dispatch({ type: 'SET_CHALLENGES', payload: sampleChallenges })

    // Load sample events
    const sampleEvents: Event[] = [
      {
        id: '1',
        title: 'Salsa Night',
        facilitator: 'Maria Rodriguez',
        date: '2024-02-15',
        time: '20:00',
        duration: 90,
        location: 'Dance Studio Central',
        price: 20,
        participants: 15,
        maxParticipants: 30,
        category: 'salsa',
        level: 'all',
        image: 'https://picsum.photos/400/200',
      },
      {
        id: '2',
        title: 'Hip-Hop Workshop',
        facilitator: 'DJ Fresh',
        date: '2024-02-16',
        time: '18:00',
        duration: 120,
        location: 'Urban Movement Center',
        price: 25,
        participants: 20,
        maxParticipants: 25,
        category: 'hip-hop',
        level: 'intermediate',
        image: 'https://picsum.photos/400/201',
      },
    ]
    dispatch({ type: 'SET_EVENTS', payload: sampleEvents })

    // Load sample feed posts
    const samplePosts: FeedPost[] = [
      {
        id: '1',
        userId: 'user1',
        userName: 'Sarah Dance',
        userAvatar: 'https://i.pravatar.cc/150?u=sarah',
        content: 'Just crushed a 30-minute dance session! Feeling amazing! 💃',
        likes: 42,
        comments: 5,
        isLiked: false,
        timestamp: new Date(Date.now() - 3600000),
      },
      {
        id: '2',
        userId: 'user2',
        userName: 'Mike Moves',
        userAvatar: 'https://i.pravatar.cc/150?u=mike',
        content: 'New personal record: 7-day streak! 🔥',
        media: {
          type: 'image',
          url: 'https://picsum.photos/400/300',
        },
        likes: 128,
        comments: 12,
        isLiked: true,
        timestamp: new Date(Date.now() - 7200000),
      },
    ]
    dispatch({ type: 'SET_FEED_POSTS', payload: samplePosts })
  }, [state.wallet.streak, state.totalActiveMinutes, state.danceBonds.length])

  // Helper functions
  const login = async (_email: string, _password: string) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true })
      // Login is handled by Privy in AuthScreen
      // This method is kept for compatibility
      // The actual authentication happens through Privy OAuth providers
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Login failed' })
      throw error
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false })
    }
  }

  const logout = async () => {
    try {
      await privyLogout()
      await AsyncStorage.multiRemove(['@danz_wallet', '@danz_sessions'])
      dispatch({ type: 'RESET_STATE' })
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  const register = async (_name: string, _email: string, _password: string) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true })
      return null
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Registration failed' })
      console.error('Registration error:', error)
      return null
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false })
    }
  }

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
    }
    dispatch({ type: 'START_SESSION', payload: session })
  }

  const stopDancing = () => {
    if (state.currentSession) {
      const endTime = new Date()
      const duration = Math.floor(
        (endTime.getTime() - state.currentSession.startTime.getTime()) / 1000,
      )

      // Calculate rewards
      const danzEarned = Math.floor(duration / 60) * 10 // 10 DANZ per minute
      const caloriesBurned = Math.floor(duration * 0.1) // Rough estimate

      dispatch({
        type: 'END_SESSION',
        payload: {
          endTime,
          danzEarned,
          caloriesBurned,
        },
      })

      // Update wallet
      dispatch({ type: 'ADD_DANZ', payload: danzEarned })

      // Check for streaks
      checkAndUpdateStreak()
    }
  }

  const endDancing = stopDancing

  const updateDanceSession = (updates: Partial<MovementSession>) => {
    dispatch({ type: 'UPDATE_SESSION', payload: updates })
  }

  const joinChallenge = (challengeId: string) => {
    dispatch({ type: 'JOIN_CHALLENGE', payload: challengeId })
  }

  const registerForEvent = (eventId: string) => {
    dispatch({ type: 'REGISTER_FOR_EVENT', payload: eventId })
  }

  const updateProfile = async (updates: Partial<User>) => {
    if (!state.user) return

    try {
      // Update via API
      const result = await userAPI.updateProfile(updates as any)

      if (result.user) {
        // Update local state with the returned user data
        // This ensures we have the latest data including transformed image URLs
        const updatedUser = {
          ...state.user,
          ...result.user,
        }
        dispatch({ type: 'SET_USER', payload: updatedUser })
      }
    } catch (error) {
      console.error('Error updating profile:', error)
      throw error
    }
  }

  const completeOnboarding = async (userData: Partial<User>) => {
    if (!state.user) return

    const updatedUser = { ...state.user, ...userData }
    dispatch({ type: 'SET_USER', payload: updatedUser })
    dispatch({ type: 'SET_ONBOARDING_COMPLETE', payload: true })

    // Save onboarding completion status
    await AsyncStorage.setItem(
      '@danz_onboarding',
      JSON.stringify({ completed: true, timestamp: new Date().toISOString() }),
    )
  }

  const selectEvent = (event: Event) => {
    dispatch({ type: 'SET_SELECTED_EVENT', payload: event })
  }

  const likePost = (postId: string) => {
    dispatch({ type: 'LIKE_POST', payload: postId })
  }

  const addFeedPost = (post: Omit<FeedPost, 'id' | 'timestamp'>) => {
    const newPost: FeedPost = {
      ...post,
      id: Date.now().toString(),
      timestamp: new Date(),
    }
    dispatch({ type: 'ADD_FEED_POST', payload: newPost })
  }

  const createDanceBond = (partnerId: string, partnerName: string) => {
    const bond: DanceBond = {
      id: Date.now().toString(),
      partnerId,
      partnerName,
      level: 1,
      sharedSessions: 1,
      createdAt: new Date(),
    }
    dispatch({ type: 'CREATE_DANCE_BOND', payload: bond })
  }

  const setUserLocation = (location: { latitude: number; longitude: number } | null) => {
    dispatch({ type: 'SET_USER_LOCATION', payload: location })
  }

  const closeDanzNowPopup = () => {
    dispatch({ type: 'SET_DANZ_NOW_POPUP', payload: false })
  }

  const checkAndUpdateStreak = useCallback(() => {
    const lastActiveDate = new Date(state.wallet.lastActiveDate)
    const today = new Date()
    const daysDiff = Math.floor(
      (today.getTime() - lastActiveDate.getTime()) / (1000 * 60 * 60 * 24),
    )

    let newStreak = state.wallet.streak
    let newBestStreak = state.wallet.bestStreak

    if (daysDiff === 0) {
      // Already danced today
      return
    } else if (daysDiff === 1) {
      // Consecutive day
      newStreak += 1
      newBestStreak = Math.max(newStreak, newBestStreak)

      // Check for milestone rewards
      const milestoneRewards: { [key: number]: number } = {
        7: 500,
        30: 2000,
        60: 5000,
        100: 10000,
      }

      const reward = milestoneRewards[newStreak] || 0
      if (reward > 0) {
        dispatch({ type: 'ADD_DANZ', payload: reward })
        dispatch({
          type: 'SHOW_STREAK_MODAL',
          payload: {
            currentStreak: newStreak,
            bestStreak: newBestStreak,
            reward,
            isNewRecord: newStreak > state.wallet.bestStreak,
            milestone: milestoneRewards[newStreak] ? newStreak : undefined,
            nextMilestone:
              Object.keys(milestoneRewards)
                .map(Number)
                .find(m => m > newStreak) || 0,
          },
        })
      }
    } else {
      // Streak broken
      newStreak = 1
    }

    dispatch({
      type: 'UPDATE_USER_STREAK',
      payload: { streak: newStreak, bestStreak: newBestStreak },
    })

    dispatch({
      type: 'UPDATE_WALLET',
      payload: {
        streak: newStreak,
        bestStreak: newBestStreak,
        lastActiveDate: today.toISOString().split('T')[0],
      },
    })
  }, [state.wallet])

  const clearStreakModal = () => {
    dispatch({ type: 'CLEAR_STREAK_MODAL' })
  }

  const updateUser = async (updates: Partial<User>) => {
    if (!state.user) return

    dispatch({ type: 'SET_USER', payload: { ...state.user, ...updates } })
  }

  const updateUserSubscription = async (subscriptionData: any) => {
    if (!state.user) return

    const updatedUser = {
      ...state.user,
      subscription_tier: subscriptionData.tier,
      subscription_id: subscriptionData.id,
    }

    dispatch({ type: 'SET_USER', payload: updatedUser })
  }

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
    updateUser,
    updateUserSubscription,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

// Custom hook to use the context
export const useApp = () => {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useApp must be used within an AppProvider')
  }
  return context
}
