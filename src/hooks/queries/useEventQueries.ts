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

// Types
export interface Event {
  id: string
  title: string
  description?: string
  category?: string
  image_url?: string
  location_name: string
  location_address?: string
  location_city?: string
  location_latitude?: number
  location_longitude?: number
  facilitator_id?: string
  facilitator_name?: string
  facilitator?: {
    privy_id: string
    username?: string
    display_name?: string
    avatar_url?: string
    bio?: string
    role?: string
    is_organizer_approved?: boolean
    company_name?: string
    organizer_bio?: string
    event_types?: string[]
    website_url?: string
    location?: string
    city?: string
    dance_styles?: string[]
    skill_level?: string
  }
  max_capacity?: number
  current_capacity?: number
  price_usd?: number
  price_danz?: number
  is_featured?: boolean
  skill_level?: string
  is_virtual?: boolean
  virtual_link?: string
  requirements?: string
  tags?: string[]
  dance_styles?: string[]
  currency?: string
  start_date_time: string
  end_date_time: string
  created_at: string
  updated_at: string
  status?: 'upcoming' | 'ongoing' | 'past'
  is_registered?: boolean
  user_registration_status?: string
  distance?: number // Distance in km when using location-based queries
  registration_count?: number
  participants?: any[]
}

export interface EventFilters {
  category?: string
  skill_level?: string
  city?: string
  dance_style?: string
  is_virtual?: boolean
}

export interface CreateEventData {
  title: string
  description?: string
  category?: string
  image_url?: string
  location_name: string
  location_address?: string
  location_city?: string
  location_latitude?: number
  location_longitude?: number
  facilitator_name?: string
  max_capacity?: number
  price_usd?: number
  price_danz?: number
  skill_level?: string
  is_virtual?: boolean
  virtual_link?: string
  requirements?: string
  tags?: string[]
  dance_styles?: string[]
  currency?: string
  start_date_time: string
  end_date_time: string
  is_featured?: boolean
}

export interface EventRegistration {
  id: string
  event_id: string
  user_id: string
  status: string
  registration_date: string
  payment_status?: string
  payment_amount?: number
}

// Note: API functions use the authenticated client from QueryProvider

// Query Hooks

// Get events near a location
export const useEventsNearLocation = (
  latitude?: number,
  longitude?: number,
  radius?: number,
  options?: Omit<UseQueryOptions<{ events: Event[] }, Error>, 'queryKey' | 'queryFn'>,
) => {
  return useQuery({
    queryKey: ['events', 'near', latitude, longitude, radius],
    queryFn: () => {
      if (!latitude || !longitude) {
        return Promise.resolve({ events: [] })
      }
      return api.get<{ events: Event[] }>('/api/events/near', {
        latitude,
        longitude,
        radius: radius !== undefined ? radius : 10,
      })
    },
    enabled: !!latitude && !!longitude,
    staleTime: 1000 * 60 * 5, // 5 minutes - data stays fresh longer
    gcTime: 1000 * 60 * 10, // 10 minutes - keep in cache longer
    refetchOnWindowFocus: false, // Don't refetch on window focus
    refetchOnMount: false, // Don't refetch if data exists
    ...options,
  })
}

// Get all events with filters
export const useEvents = (
  filters?: EventFilters,
  options?: Omit<UseQueryOptions<{ events: Event[] }, Error>, 'queryKey' | 'queryFn'>,
) => {
  return useQuery({
    queryKey: queryKeys.eventsList(filters),
    queryFn: () => api.get<{ events: Event[] }>('/api/events', filters),
    staleTime: 1000 * 60 * 2, // 2 minutes
    ...options,
  })
}

// Get single event
export const useEvent = (
  eventId: string,
  options?: Omit<UseQueryOptions<{ event: Event }, Error>, 'queryKey' | 'queryFn'>,
) => {
  return useQuery({
    queryKey: queryKeys.event(eventId),
    queryFn: () => api.get<{ event: Event }>(`/api/events/${eventId}`),
    enabled: !!eventId,
    staleTime: 1000 * 60 * 5, // 5 minutes
    ...options,
  })
}

// Get user's registered events
export const useUserEvents = (
  options?: Omit<UseQueryOptions<{ events: Event[] }, Error>, 'queryKey' | 'queryFn'>,
) => {
  return useQuery({
    queryKey: queryKeys.userEvents('me'),
    queryFn: () => api.get<{ events: Event[] }>('/api/events/user/events'),
    staleTime: 1000 * 60 * 2, // 2 minutes
    ...options,
  })
}

// Get user's created events
export const useMyCreatedEvents = (
  options?: Omit<UseQueryOptions<{ events: Event[] }, Error>, 'queryKey' | 'queryFn'>,
) => {
  return useQuery({
    queryKey: queryKeys.myCreatedEvents(),
    queryFn: () => api.get<{ events: Event[] }>('/api/events/user/created-events'),
    staleTime: 1000 * 60 * 2, // 2 minutes
    ...options,
  })
}

// Get events by a specific organizer
export const useOrganizerEvents = (
  organizerId: string,
  options?: Omit<UseQueryOptions<{ events: Event[]; organizer: { privy_id: string; company_name?: string } }, Error>, 'queryKey' | 'queryFn'>,
) => {
  return useQuery({
    queryKey: queryKeys.organizerEvents(organizerId),
    queryFn: () => api.get<{ events: Event[]; organizer: { privy_id: string; company_name?: string } }>(`/api/events/organizer/${organizerId}`),
    enabled: !!organizerId,
    staleTime: 1000 * 60 * 2, // 2 minutes
    ...options,
  })
}

// Get past events
export const usePastEvents = (
  options?: Omit<UseQueryOptions<{ events: Event[] }, Error>, 'queryKey' | 'queryFn'>,
) => {
  return useQuery({
    queryKey: queryKeys.pastEvents(),
    queryFn: () => api.get<{ events: Event[] }>('/api/events/past'),
    staleTime: 1000 * 60 * 5, // 5 minutes
    ...options,
  })
}

// Mutation Hooks

// Create event
export const useCreateEvent = (
  options?: UseMutationOptions<{ event: Event }, Error, CreateEventData>,
) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateEventData) => api.post<{ event: Event }>('/api/events', data),
    onSuccess: () => {
      // Invalidate and refetch events list
      queryClient.invalidateQueries({ queryKey: queryKeys.events() })
      queryClient.invalidateQueries({ queryKey: queryKeys.myCreatedEvents() })

      // Show success toast
      Toast.show({
        type: 'success',
        text1: 'Event Created',
        text2: 'Your event has been created successfully',
      })
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: 'Failed to create event',
        text2: error.message || 'Something went wrong',
      })
    },
    ...options,
  })
}

// Update event
export const useUpdateEvent = (
  options?: UseMutationOptions<
    { event: Event },
    Error,
    { id: string; data: Partial<CreateEventData> }
  >,
) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }) => api.put<{ event: Event }>(`/api/events/${id}`, data),
    onSuccess: (data, variables) => {
      // Update the specific event in cache
      queryClient.setQueryData(queryKeys.event(variables.id), data)

      // Invalidate lists that might contain this event
      queryClient.invalidateQueries({ queryKey: queryKeys.eventsList() })
      queryClient.invalidateQueries({ queryKey: queryKeys.myCreatedEvents() })

      Toast.show({
        type: 'success',
        text1: 'Event Updated',
        text2: 'Your changes have been saved',
      })
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: 'Failed to update event',
        text2: error.message || 'Something went wrong',
      })
    },
    ...options,
  })
}

// Delete event
export const useDeleteEvent = (
  options?: UseMutationOptions<{ message: string }, Error, string>,
) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => api.delete<{ message: string }>(`/api/events/${id}`),
    onSuccess: (_, eventId) => {
      // Remove from cache
      queryClient.removeQueries({ queryKey: queryKeys.event(eventId) })

      // Invalidate lists
      queryClient.invalidateQueries({ queryKey: queryKeys.events() })
      queryClient.invalidateQueries({ queryKey: queryKeys.myCreatedEvents() })

      Toast.show({
        type: 'success',
        text1: 'Event Deleted',
        text2: 'The event has been deleted successfully',
      })
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: 'Failed to delete event',
        text2: error.message || 'Something went wrong',
      })
    },
    ...options,
  })
}

// Register for event
export const useRegisterForEvent = (
  options?: UseMutationOptions<{ registration: EventRegistration }, Error, string>,
) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (eventId: string) =>
      api.post<{ registration: EventRegistration }>(`/api/events/${eventId}/register`, {}),
    onSuccess: (_, eventId) => {
      // Invalidate the specific event to refresh registration status
      queryClient.invalidateQueries({ queryKey: queryKeys.event(eventId) })

      // Invalidate user's events list
      queryClient.invalidateQueries({ queryKey: queryKeys.userEvents('me') })

      // Invalidate events list to update registration counts
      queryClient.invalidateQueries({ queryKey: queryKeys.eventsList() })

      Toast.show({
        type: 'success',
        text1: 'Registered Successfully',
        text2: 'You have been registered for this event',
      })
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: 'Registration Failed',
        text2: error.message || 'Could not register for event',
      })
    },
    ...options,
  })
}

// Cancel registration
export const useCancelRegistration = (
  options?: UseMutationOptions<{ message: string }, Error, string>,
) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (eventId: string) =>
      api.delete<{ message: string }>(`/api/events/${eventId}/register`),
    onSuccess: (_, eventId) => {
      // Invalidate the specific event
      queryClient.invalidateQueries({ queryKey: queryKeys.event(eventId) })

      // Invalidate user's events list
      queryClient.invalidateQueries({ queryKey: queryKeys.userEvents('me') })

      // Invalidate events list to update registration counts
      queryClient.invalidateQueries({ queryKey: queryKeys.eventsList() })

      Toast.show({
        type: 'success',
        text1: 'Registration Cancelled',
        text2: 'Your registration has been cancelled',
      })
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: 'Cancellation Failed',
        text2: error.message || 'Could not cancel registration',
      })
    },
    ...options,
  })
}
