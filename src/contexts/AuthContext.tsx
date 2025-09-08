import { usePrivy } from '@privy-io/expo'
import AsyncStorage from '@react-native-async-storage/async-storage'
import type React from 'react'
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react'
import { setPrivyAccessToken, userAPI } from '../services/api'

// User type - only what's needed for auth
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
}

// Auth context type
interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
  logout: () => Promise<void>
  updateProfile: (updates: Partial<User>) => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Provider Component
export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const { user: privyUser, logout: privyLogout, getAccessToken, isReady } = usePrivy()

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
        setIsAuthenticated(false)
        setUser(null)
        return
      }

      // User is present, set authenticated to true
      setIsAuthenticated(true)
      setIsLoading(true)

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
          display_name: backendUser.display_name,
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
        }

        setUser(appUser)
      } catch (error) {
        console.error('Error fetching user from backend:', error)
        setError('Failed to load user profile')
        
        // If backend fetch fails, create basic user from Privy data
        const fallbackUser: User = {
          id: privyUser.id || '',
          privy_id: privyUser.id || '',
          email: (privyUser as any).email?.address || (privyUser as any).email || undefined,
          display_name: undefined,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }
        setUser(fallbackUser)
      } finally {
        setIsLoading(false)
      }
    }

    // Fetch user when Privy is ready and we have a user
    if (privyUser) {
      fetchUserFromBackend()
    }
  }, [isReady, privyUser])

  const logout = async () => {
    try {
      await privyLogout()
      await AsyncStorage.multiRemove(['@danz_wallet', '@danz_sessions'])
      setUser(null)
      setIsAuthenticated(false)
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  const updateProfile = async (updates: Partial<User>) => {
    if (!user) return

    try {
      // Update via API
      const result = await userAPI.updateProfile(updates as any)

      if (result.user) {
        // Update local state with the returned user data
        // This ensures we have the latest data including transformed image URLs
        const updatedUser = {
          ...user,
          ...result.user,
        }
        setUser(updatedUser)
      }
    } catch (error) {
      console.error('Error updating profile:', error)
      throw error
    }
  }

  const refreshUser = async () => {
    if (!privyUser) return

    try {
      const response = await userAPI.getProfile()
      const backendUser = response.user

      const appUser: User = {
        id: backendUser.privy_id,
        privy_id: backendUser.privy_id,
        role: backendUser.role || 'user',
        email: backendUser.email,
        wallet_address: backendUser.wallet_address,
        username: backendUser.username,
        display_name: backendUser.display_name,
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
      }

      setUser(appUser)
    } catch (error) {
      console.error('Error refreshing user:', error)
    }
  }

  const value: AuthContextType = {
    user,
    isAuthenticated,
    isLoading,
    error,
    logout,
    updateProfile,
    refreshUser,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// Custom hook to use the auth context
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}