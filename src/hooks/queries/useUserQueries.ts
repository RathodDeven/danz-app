import {
  type UseMutationOptions,
  type UseQueryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import Toast from 'react-native-toast-message'
import { queryKeys } from '../../lib/queryKeys'
import { api } from '../../providers/QueryProvider'

// Types - Single source of truth for User type
export interface User {
  privy_id: string
  role?: 'user' | 'manager' | 'admin' | 'organizer'
  username?: string
  display_name?: string
  bio?: string
  avatar_url?: string
  cover_image_url?: string
  location?: string
  city?: string
  latitude?: number
  longitude?: number
  website?: string  // Personal website
  instagram?: string
  tiktok?: string
  youtube?: string
  twitter?: string
  dance_styles?: string[]
  skill_level?: string
  favorite_music?: string[]
  age?: number
  pronouns?: string
  is_public?: boolean
  allow_messages?: boolean
  show_location?: boolean
  notification_preferences?: any
  xp?: number
  level?: number
  subscription_tier?: string
  total_dance_time?: number
  total_sessions?: number
  longest_streak?: number
  // Organizer specific fields
  is_organizer_approved?: boolean
  organizer_approved_by?: string
  organizer_approved_at?: string
  company_name?: string
  event_types?: string[]
  invited_by?: string
  social_media_links?: Record<string, string>
  website_url?: string  // This is the organizer's website
  organizer_bio?: string  // This is the organizer's description
  organizer_requested_at?: string
  organizer_rejection_reason?: string
  // Timestamps
  created_at: string
  updated_at: string
  last_active_at?: string
  // Related data (not in users table, fetched separately)
  achievements?: any[]
  stats?: {
    total_events?: number
    total_dances?: number
    total_achievements?: number
  }
  // Note: email is NOT stored in users table - it's in Privy
  // Note: events_created and total_attendees would need to be computed from events table
}

export interface UpdateProfileData {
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
  // Organizer fields for role change
  role?: 'user' | 'manager' | 'admin' | 'organizer'
  company_name?: string
  event_types?: string[]
  invited_by?: string
  social_media_links?: Record<string, string>
  website_url?: string  // Organizer's website
  organizer_bio?: string  // Organizer's description
  organizer_requested_at?: string
}

// Query Hooks

// Get current user profile
export const useUserProfile = (
  options?: Omit<UseQueryOptions<{ user: User }, Error>, 'queryKey' | 'queryFn'>,
) => {

  return useQuery({
    queryKey: queryKeys.userProfile(),
    queryFn: () => api.get<{ user: User }>('/api/users/profile'),
    staleTime: 1000 * 60 * 5, // 5 minutes
    ...options,
  })
}

// Get user by ID
export const useUser = (
  userId: string,
  options?: Omit<UseQueryOptions<{ user: User }, Error>, 'queryKey' | 'queryFn'>,
) => {

  return useQuery({
    queryKey: queryKeys.user(userId),
    queryFn: () => api.get<{ user: User }>(`/api/users/${userId}`),
    enabled: !!userId,
    staleTime: 1000 * 60 * 5, // 5 minutes
    ...options,
  })
}

// Get user by username
export const useUserByUsername = (
  username: string,
  options?: Omit<UseQueryOptions<{ user: User }, Error>, 'queryKey' | 'queryFn'>,
) => {

  return useQuery({
    queryKey: queryKeys.userByUsername(username),
    queryFn: () => api.get<{ user: User }>(`/api/users/username/${username}`),
    enabled: !!username,
    staleTime: 1000 * 60 * 5, // 5 minutes
    ...options,
  })
}

// Check username availability
export const useCheckUsername = (
  username: string,
  options?: Omit<UseQueryOptions<{ available: boolean }, Error>, 'queryKey' | 'queryFn'>,
) => {

  return useQuery({
    queryKey: queryKeys.checkUsername(username),
    queryFn: () => api.get<{ available: boolean }>(`/api/users/username/${username}/check`),
    enabled: !!username && username.length >= 3,
    staleTime: 1000 * 60 * 1, // 1 minute
    ...options,
  })
}

// Mutation Hooks

// Update user profile
export const useUpdateProfile = (
  options?: UseMutationOptions<{ user: User }, Error, UpdateProfileData>,
) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: UpdateProfileData) => api.put<{ user: User }>('/api/users/profile', data),
    onSuccess: data => {
      // Update the user profile in cache
      queryClient.setQueryData(queryKeys.userProfile(), data)

      // Invalidate user queries that might show this user
      queryClient.invalidateQueries({ queryKey: queryKeys.users() })

      // If username was updated, invalidate username queries
      if (data.user.username) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.userByUsername(data.user.username),
        })
      }

      // Invalidate feed posts by this user
      queryClient.invalidateQueries({
        queryKey: queryKeys.userFeedPosts(data.user.privy_id),
      })

      Toast.show({
        type: 'success',
        text1: 'Profile Updated',
        text2: 'Your changes have been saved',
      })
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: 'Update Failed',
        text2: error.message || 'Could not update profile',
      })
    },
    ...options,
  })
}

// Delete user account
export const useDeleteAccount = (
  options?: UseMutationOptions<{ message: string }, Error, void>,
) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => api.delete<{ message: string }>('/api/users/account'),
    onSuccess: () => {
      // Clear all user-related caches
      queryClient.removeQueries({ queryKey: queryKeys.users() })
      queryClient.removeQueries({ queryKey: queryKeys.auth() })

      Toast.show({
        type: 'success',
        text1: 'Account Deleted',
        text2: 'Your account has been permanently deleted',
      })
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: 'Deletion Failed',
        text2: error.message || 'Could not delete account',
      })
    },
    ...options,
  })
}

// Follow/Unfollow user (for future implementation)
export const useFollowUser = (options?: UseMutationOptions<{ message: string }, Error, string>) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (userId: string) => api.post<{ message: string }>(`/api/users/${userId}/follow`),
    onSuccess: (_, userId) => {
      // Invalidate user profile to update follower count
      queryClient.invalidateQueries({ queryKey: queryKeys.user(userId) })
      queryClient.invalidateQueries({ queryKey: queryKeys.userProfile() })

      Toast.show({
        type: 'success',
        text1: 'Followed',
        text2: 'You are now following this user',
      })
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: 'Follow Failed',
        text2: error.message || 'Could not follow user',
      })
    },
    ...options,
  })
}

// Unfollow user
export const useUnfollowUser = (
  options?: UseMutationOptions<{ message: string }, Error, string>,
) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (userId: string) => api.delete<{ message: string }>(`/api/users/${userId}/follow`),
    onSuccess: (_, userId) => {
      // Invalidate user profile to update follower count
      queryClient.invalidateQueries({ queryKey: queryKeys.user(userId) })
      queryClient.invalidateQueries({ queryKey: queryKeys.userProfile() })

      Toast.show({
        type: 'success',
        text1: 'Unfollowed',
        text2: 'You have unfollowed this user',
      })
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: 'Unfollow Failed',
        text2: error.message || 'Could not unfollow user',
      })
    },
    ...options,
  })
}
