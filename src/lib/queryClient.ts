import { QueryClient } from '@tanstack/react-query'
import { Platform } from 'react-native'

// Create a query client with optimized settings for React Native
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Stale time: how long until a query is considered stale
      staleTime: 1000 * 60 * 5, // 5 minutes
      
      // Cache time: how long to keep unused data in cache
      gcTime: 1000 * 60 * 30, // 30 minutes (formerly cacheTime)
      
      // Retry configuration
      retry: (failureCount, error: any) => {
        // Don't retry on 4xx errors (client errors)
        if (error?.response?.status >= 400 && error?.response?.status < 500) {
          return false
        }
        // Retry up to 3 times for other errors
        return failureCount < 3
      },
      
      // Retry delay
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      
      // Refetch on window focus (for web)
      refetchOnWindowFocus: Platform.OS === 'web',
      
      // Don't refetch on reconnect by default (can be overridden per query)
      refetchOnReconnect: 'always',
    },
    mutations: {
      // Retry failed mutations once
      retry: 1,
      retryDelay: 1000,
    },
  },
})

// Error handler for queries
queryClient.setMutationDefaults(['default'], {
  mutationFn: async () => {
    throw new Error('No mutation function provided')
  },
})

// Query keys factory for type safety
export const queryKeys = {
  all: ['api'] as const,
  
  // Auth queries
  auth: () => [...queryKeys.all, 'auth'] as const,
  authUser: () => [...queryKeys.auth(), 'user'] as const,
  
  // User queries
  users: () => [...queryKeys.all, 'users'] as const,
  user: (id: string) => [...queryKeys.users(), id] as const,
  userProfile: () => [...queryKeys.users(), 'profile'] as const,
  userByUsername: (username: string) => [...queryKeys.users(), 'username', username] as const,
  checkUsername: (username: string) => [...queryKeys.users(), 'check-username', username] as const,
  
  // Event queries
  events: () => [...queryKeys.all, 'events'] as const,
  eventsList: (filters?: Record<string, any>) => 
    [...queryKeys.events(), 'list', filters] as const,
  event: (id: string) => [...queryKeys.events(), id] as const,
  userEvents: (userId: string) => [...queryKeys.events(), 'user', userId] as const,
  myCreatedEvents: () => [...queryKeys.events(), 'created'] as const,
  pastEvents: () => [...queryKeys.events(), 'past'] as const,
  
  // Feed queries
  feed: () => [...queryKeys.all, 'feed'] as const,
  feedPosts: (filters?: Record<string, any>) => 
    [...queryKeys.feed(), 'posts', filters] as const,
  feedPost: (id: string) => [...queryKeys.feed(), id] as const,
  userFeedPosts: (userId: string) => [...queryKeys.feed(), 'user', userId] as const,
  
  // Achievement queries
  achievements: () => [...queryKeys.all, 'achievements'] as const,
  userAchievements: (userId: string) => 
    [...queryKeys.achievements(), 'user', userId] as const,
    
  // Notification queries
  notifications: () => [...queryKeys.all, 'notifications'] as const,
  userNotifications: () => [...queryKeys.notifications(), 'user'] as const,
  
  // Upload queries
  uploads: () => [...queryKeys.all, 'uploads'] as const,
  uploadUrl: (type: string) => [...queryKeys.uploads(), 'url', type] as const,
} as const