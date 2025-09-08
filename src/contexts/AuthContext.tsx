import { usePrivy } from '@privy-io/expo'
import { useQueryClient } from '@tanstack/react-query'
import AsyncStorage from '@react-native-async-storage/async-storage'
import type React from 'react'
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
} from 'react'
import { useUpdateProfile, useUserProfile } from '../hooks/queries/useUserQueries'
import { setPrivyAccessToken } from '../utils/privyConfig'
import { setPrivyInstance } from '../utils/privyUtils'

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
  const privy = usePrivy()
  const { user: privyUser, logout: privyLogout, getAccessToken, isReady } = privy
  const queryClient = useQueryClient()
  
  // Use TanStack Query for user profile
  const { 
    data: profileData, 
    isLoading: profileLoading, 
    error: profileError, 
    refetch: refetchProfile 
  } = useUserProfile({
    enabled: !!privyUser && isReady,
  })
  
  const updateProfileMutation = useUpdateProfile()

  // Set the Privy instance and access token function when available
  useEffect(() => {
    // Set the Privy instance for use outside React components
    setPrivyInstance(privy)
    
    // Set the access token function for backward compatibility
    if (getAccessToken) {
      setPrivyAccessToken(getAccessToken)
    }
  }, [privy, getAccessToken])

  // Compute user object from profile data
  const user = useMemo(() => {
    if (!profileData?.user) {
      // If no profile data but we have a Privy user, create fallback
      if (privyUser && !profileLoading) {
        return {
          id: privyUser.id || '',
          privy_id: privyUser.id || '',
          email: (privyUser as any).email?.address || (privyUser as any).email || undefined,
          display_name: undefined,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        } as User
      }
      return null
    }
    
    const backendUser = profileData.user
    return {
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
    } as User
  }, [profileData, privyUser, profileLoading])

  const logout = async () => {
    try {
      await privyLogout()
      await AsyncStorage.multiRemove(['@danz_wallet', '@danz_sessions'])
      // Clear all queries when logging out
      queryClient.clear()
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  const updateProfile = async (updates: Partial<User>) => {
    if (!user) return

    try {
      // Use the mutation to update profile
      await updateProfileMutation.mutateAsync(updates as any)
    } catch (error) {
      console.error('Error updating profile:', error)
      throw error
    }
  }

  const refreshUser = async () => {
    if (!privyUser) return
    
    // Simply refetch the profile query
    await refetchProfile()
  }

  const contextValue: AuthContextType = {
    user,
    isAuthenticated: !!privyUser && isReady,
    isLoading: profileLoading || !isReady,
    error: profileError ? profileError.message : null,
    logout,
    updateProfile,
    refreshUser,
  }

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
}

// Hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}