import { usePrivy } from '@privy-io/expo'
import { useQueryClient } from '@tanstack/react-query'
import AsyncStorage from '@react-native-async-storage/async-storage'
import type React from 'react'
import {
  createContext,
  type ReactNode,
  useContext,
  useMemo,
} from 'react'
import { useUpdateProfile, useUserProfile, type User } from '../hooks/queries/useUserQueries'

// User type is imported from useUserQueries - single source of truth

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
  const { user: privyUser, logout: privyLogout, isReady } = privy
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


  // Compute user object from profile data
  const user = useMemo(() => {
    if (!profileData?.user) {
      // If no profile data but we have a Privy user, create fallback
      if (privyUser && !profileLoading) {
        return {
          privy_id: privyUser.id || '',
          email: (privyUser as any).email?.address || (privyUser as any).email || undefined,
          display_name: undefined,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        } as User
      }
      return null
    }
    
    // Directly use the user from backend without transformation
    return profileData.user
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