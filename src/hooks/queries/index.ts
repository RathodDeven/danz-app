// Central export for all TanStack Query hooks

// Event hooks
export * from './useEventQueries'

// User hooks
export * from './useUserQueries'

// Feed hooks
export * from './useFeedQueries'

// Upload hooks
export * from './useUploadQueries'

// Export specific upload hooks for convenience
export { useUploadImage } from './useUploadQueries'

// Re-export query keys for convenience
export { queryKeys } from '@/lib/queryClient'

// Re-export API client hook
export { useApiClient } from '../useApiClient'