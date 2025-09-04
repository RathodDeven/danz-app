// Simplified App Context that works with Privy Auth and Backend API
import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  ReactNode,
  useCallback,
} from "react"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { useAuth } from "../hooks/useAuth"

// Types (keeping existing interfaces)
export interface User {
  id: string
  name: string
  email: string
  username?: string
  avatar?: string
  joinedAt: Date
  isVerified: boolean
  role?: "dancer" | "facilitator" | "venue" | "organizer"
  city?: string
  bio?: string
  danceStyles?: string[]
  socialLinks?: {
    instagram?: string
    tiktok?: string
    youtube?: string
  }
  level: "Beginner" | "Mover" | "Groover" | "Flow Master" | "Legend"
  xp: number
  achievements: Achievement[]
  bonds: DanceBond[]
}

export interface WalletData {
  balance: number
  todayEarnings: number
  weeklyEarnings: number
  totalEarnings: number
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

export interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  unlockedAt?: Date
  progress?: number
  maxProgress?: number
}

export interface DanceBond {
  id: string
  userId: string
  partnerId: string
  partnerName: string
  partnerAvatar?: string
  level: number
  sessionsCount: number
  createdAt: Date
}

interface AppState {
  user: User | null
  wallet: WalletData | null
  currentSession: MovementSession | null
  sessions: MovementSession[]
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
  onboardingCompleted: boolean
  showDanzNowPopup: boolean
  showStreakModal: boolean
  streakModalData: {
    currentStreak: number
    bestStreak: number
    reward: number
    isNewRecord: boolean
    milestone?: number
  } | null
  notifications: any[]
  feedPosts: any[]
  challenges: any[]
  events: any[]
}

type Action =
  | { type: "SET_USER"; payload: User | null }
  | { type: "SET_WALLET"; payload: WalletData | null }
  | { type: "SET_AUTHENTICATED"; payload: boolean }
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_ERROR"; payload: string | null }
  | { type: "SET_ONBOARDING_COMPLETED"; payload: boolean }
  | { type: "SET_DANZ_NOW_POPUP"; payload: boolean }
  | { type: "SET_STREAK_MODAL"; payload: boolean }
  | { type: "SET_STREAK_MODAL_DATA"; payload: AppState["streakModalData"] }
  | { type: "UPDATE_WALLET"; payload: Partial<WalletData> }
  | { type: "ADD_SESSION"; payload: MovementSession }
  | { type: "UPDATE_CURRENT_SESSION"; payload: Partial<MovementSession> | null }
  | { type: "SET_SESSIONS"; payload: MovementSession[] }
  | { type: "SET_NOTIFICATIONS"; payload: any[] }
  | { type: "SET_FEED_POSTS"; payload: any[] }
  | { type: "SET_CHALLENGES"; payload: any[] }
  | { type: "SET_EVENTS"; payload: any[] }
  | { type: "RESET_STATE" }

const initialState: AppState = {
  user: null,
  wallet: null,
  currentSession: null,
  sessions: [],
  isAuthenticated: false,
  isLoading: false,
  error: null,
  onboardingCompleted: false,
  showDanzNowPopup: false,
  showStreakModal: false,
  streakModalData: null,
  notifications: [],
  feedPosts: [],
  challenges: [],
  events: [],
}

const appReducer = (state: AppState, action: Action): AppState => {
  switch (action.type) {
    case "SET_USER":
      return { ...state, user: action.payload }
    case "SET_WALLET":
      return { ...state, wallet: action.payload }
    case "SET_AUTHENTICATED":
      return { ...state, isAuthenticated: action.payload }
    case "SET_LOADING":
      return { ...state, isLoading: action.payload }
    case "SET_ERROR":
      return { ...state, error: action.payload }
    case "SET_ONBOARDING_COMPLETED":
      return { ...state, onboardingCompleted: action.payload }
    case "SET_DANZ_NOW_POPUP":
      return { ...state, showDanzNowPopup: action.payload }
    case "SET_STREAK_MODAL":
      return { ...state, showStreakModal: action.payload }
    case "SET_STREAK_MODAL_DATA":
      return { ...state, streakModalData: action.payload }
    case "UPDATE_WALLET":
      return {
        ...state,
        wallet: state.wallet
          ? { ...state.wallet, ...action.payload }
          : null,
      }
    case "ADD_SESSION":
      return {
        ...state,
        sessions: [action.payload, ...state.sessions],
      }
    case "UPDATE_CURRENT_SESSION":
      return {
        ...state,
        currentSession: action.payload
          ? state.currentSession
            ? { ...state.currentSession, ...action.payload }
            : (action.payload as MovementSession)
          : null,
      }
    case "SET_SESSIONS":
      return { ...state, sessions: action.payload }
    case "SET_NOTIFICATIONS":
      return { ...state, notifications: action.payload }
    case "SET_FEED_POSTS":
      return { ...state, feedPosts: action.payload }
    case "SET_CHALLENGES":
      return { ...state, challenges: action.payload }
    case "SET_EVENTS":
      return { ...state, events: action.payload }
    case "RESET_STATE":
      return initialState
    default:
      return state
  }
}

interface AppContextType {
  state: AppState
  dispatch: React.Dispatch<Action>
  login: (email: string) => Promise<void>
  logout: () => Promise<void>
  updateProfile: (data: any) => Promise<void>
  checkAndUpdateStreak: () => Promise<void>
  clearStreakModal: () => void
  startDanceSession: () => void
  endDanceSession: (stats: any) => void
  loadMockData: () => void
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export const useApp = () => {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error("useApp must be used within AppProvider")
  }
  return context
}

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(appReducer, initialState)
  const {
    authenticated,
    user: privyUser,
    loginWithEmail,
    logout: privyLogout,
    updateProfile: updatePrivyProfile,
    loading: authLoading,
  } = useAuth()

  // Sync Privy auth state with app state
  useEffect(() => {
    if (authenticated && privyUser) {
      // Convert Privy user to app user format
      const appUser: User = {
        id: privyUser.privy_id,
        name: privyUser.display_name || privyUser.email?.split("@")[0] || "User",
        email: privyUser.email || "",
        username: privyUser.username,
        avatar: privyUser.avatar_url,
        joinedAt: new Date(privyUser.created_at),
        isVerified: true,
        role: "dancer",
        city: "",
        bio: privyUser.bio,
        danceStyles: [],
        socialLinks: {},
        level: "Beginner",
        xp: 0,
        achievements: [],
        bonds: [],
      }
      dispatch({ type: "SET_USER", payload: appUser })
      dispatch({ type: "SET_AUTHENTICATED", payload: true })
      
      // Initialize wallet data (mock for now)
      dispatch({
        type: "SET_WALLET",
        payload: {
          balance: 1000,
          todayEarnings: 0,
          weeklyEarnings: 0,
          totalEarnings: 1000,
          streak: 1,
          bestStreak: 1,
          lastActiveDate: new Date().toISOString().split("T")[0],
        },
      })
    } else {
      dispatch({ type: "SET_USER", payload: null })
      dispatch({ type: "SET_AUTHENTICATED", payload: false })
      dispatch({ type: "SET_WALLET", payload: null })
    }
  }, [authenticated, privyUser])

  const login = async (email: string) => {
    try {
      dispatch({ type: "SET_LOADING", payload: true })
      await loginWithEmail(email)
      // Auth state will be updated via useEffect
    } catch (error) {
      dispatch({ type: "SET_ERROR", payload: "Login failed" })
      throw error
    } finally {
      dispatch({ type: "SET_LOADING", payload: false })
    }
  }

  const logout = async () => {
    try {
      await privyLogout()
      await AsyncStorage.multiRemove(["user", "wallet", "sessions"])
      dispatch({ type: "RESET_STATE" })
    } catch (error) {
      console.error("Logout error:", error)
    }
  }

  const updateProfile = async (data: any) => {
    try {
      dispatch({ type: "SET_LOADING", payload: true })
      const updatedUser = await updatePrivyProfile(data)
      if (updatedUser && state.user) {
        dispatch({
          type: "SET_USER",
          payload: { ...state.user, ...data },
        })
      }
    } catch (error) {
      dispatch({ type: "SET_ERROR", payload: "Update failed" })
      throw error
    } finally {
      dispatch({ type: "SET_LOADING", payload: false })
    }
  }

  const checkAndUpdateStreak = useCallback(async () => {
    if (!state.wallet) return

    const today = new Date().toISOString().split("T")[0]
    const lastActive = state.wallet.lastActiveDate

    if (lastActive !== today) {
      const yesterday = new Date()
      yesterday.setDate(yesterday.getDate() - 1)
      const yesterdayStr = yesterday.toISOString().split("T")[0]

      if (lastActive === yesterdayStr) {
        // Streak continues
        const newStreak = state.wallet.streak + 1
        const newBestStreak = Math.max(newStreak, state.wallet.bestStreak)
        const reward = newStreak * 10 // Example reward calculation
        
        dispatch({
          type: "UPDATE_WALLET",
          payload: {
            streak: newStreak,
            bestStreak: newBestStreak,
            lastActiveDate: today,
          },
        })
        
        dispatch({
          type: "SET_STREAK_MODAL_DATA",
          payload: {
            currentStreak: newStreak,
            bestStreak: newBestStreak,
            reward,
            isNewRecord: newStreak > state.wallet.bestStreak,
            milestone: newStreak % 7 === 0 ? newStreak : undefined,
          },
        })
        
        dispatch({ type: "SET_STREAK_MODAL", payload: true })
      } else {
        // Streak broken
        dispatch({
          type: "UPDATE_WALLET",
          payload: {
            streak: 1,
            lastActiveDate: today,
          },
        })
      }
    }
  }, [state.wallet])

  const clearStreakModal = () => {
    dispatch({ type: "SET_STREAK_MODAL", payload: false })
  }

  const startDanceSession = () => {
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
    dispatch({ type: "UPDATE_CURRENT_SESSION", payload: session })
  }

  const endDanceSession = (stats: any) => {
    if (!state.currentSession) return

    const endedSession = {
      ...state.currentSession,
      endTime: new Date(),
      ...stats,
    }

    dispatch({ type: "ADD_SESSION", payload: endedSession })
    dispatch({ type: "UPDATE_CURRENT_SESSION", payload: null })

    // Update wallet with earnings
    if (stats.danzEarned) {
      dispatch({
        type: "UPDATE_WALLET",
        payload: {
          balance: (state.wallet?.balance || 0) + stats.danzEarned,
          todayEarnings: (state.wallet?.todayEarnings || 0) + stats.danzEarned,
          weeklyEarnings: (state.wallet?.weeklyEarnings || 0) + stats.danzEarned,
          totalEarnings: (state.wallet?.totalEarnings || 0) + stats.danzEarned,
        },
      })
    }
  }

  const loadMockData = () => {
    // Load mock feed posts, challenges, events etc.
    // This can be replaced with API calls later
  }

  const value = {
    state,
    dispatch,
    login,
    logout,
    updateProfile,
    checkAndUpdateStreak,
    clearStreakModal,
    startDanceSession,
    endDanceSession,
    loadMockData,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}