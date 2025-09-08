import { api, apiWithAuth } from './config'

export interface Event {
  id: string
  title: string
  description?: string
  facilitator_id: string
  facilitator_name: string
  start_date_time: string     // ISO 8601 format: YYYY-MM-DDTHH:mm:ss
  end_date_time: string       // ISO 8601 format: YYYY-MM-DDTHH:mm:ss
  location_name: string
  location_address?: string  
  location_city?: string     
  location_latitude?: number  
  location_longitude?: number 
  is_virtual?: boolean        // Virtual event flag
  virtual_link?: string       // Link for virtual events
  max_capacity?: number       
  current_capacity: number    
  price_usd?: number          
  price_danz?: number         
  currency?: string           // Currency (default USD)
  category?: string
  skill_level?: string        // all, beginner, intermediate, advanced
  dance_styles?: string[]     // Array of dance styles
  image_url?: string          
  tags?: string[]             // Event tags
  requirements?: string       // What participants should bring/know
  is_featured?: boolean
  created_at: string
  updated_at: string
  // Added by API
  is_registered?: boolean
  user_registration_status?: string | null
  registration_count?: number
  facilitator?: {
    privy_id: string
    username?: string
    display_name?: string
    avatar_url?: string
    bio?: string
  }
  participants?: Array<{
    privy_id: string
    username?: string
    display_name?: string
    avatar_url?: string
  }>
}

export interface CreateEventData {
  title: string
  description?: string
  start_date_time: string      // ISO 8601 format: YYYY-MM-DDTHH:mm:ss
  end_date_time: string        // ISO 8601 format: YYYY-MM-DDTHH:mm:ss
  location_name: string
  location_address?: string  
  location_city?: string     
  location_latitude?: number  
  location_longitude?: number 
  is_virtual?: boolean
  virtual_link?: string
  max_capacity?: number       
  price_usd?: number          
  currency?: string
  category?: string
  skill_level?: string
  dance_styles?: string[]
  image_url?: string          
  tags?: string[]
  requirements?: string
}

export interface EventFilters {
  category?: string
  skill_level?: string
  location_city?: string
  dance_style?: string
  is_virtual?: boolean
}

export const eventAPI = {
  // Get all published events with optional filters
  getEvents: async (filters?: EventFilters): Promise<{ events: Event[] }> => {
    try {
      const queryParams = new URLSearchParams()
      if (filters?.category) queryParams.append('category', filters.category)
      if (filters?.skill_level) queryParams.append('skill_level', filters.skill_level)
      if (filters?.location_city) queryParams.append('city', filters.location_city)
      if (filters?.dance_style) queryParams.append('dance_style', filters.dance_style)
      if (filters?.is_virtual !== undefined) queryParams.append('is_virtual', filters.is_virtual.toString())

      const queryString = queryParams.toString()
      const url = `/api/events${queryString ? `?${queryString}` : ''}`

      // Use regular api call without auth (optional auth handled by backend)
      const response = await api.get(url)
      return response.data
    } catch (error) {
      console.error('Error fetching events:', error)
      throw error
    }
  },

  // Get past events (completed, cancelled, or date passed)
  getPastEvents: async (filters?: EventFilters): Promise<{ events: Event[] }> => {
    try {
      const queryParams = new URLSearchParams()
      if (filters?.category) queryParams.append('category', filters.category)
      if (filters?.skill_level) queryParams.append('skill_level', filters.skill_level)
      if (filters?.location_city) queryParams.append('city', filters.location_city)
      if (filters?.dance_style) queryParams.append('dance_style', filters.dance_style)

        console.log("hit get past events api")

      const queryString = queryParams.toString()
      const url = `/api/events/past${queryString ? `?${queryString}` : ''}`

      console.log("url", url)

      // Use regular api call without auth (optional auth handled by backend)
      const response = await api.get(url)
      return response.data
    } catch (error) {
      console.error('Error fetching past events:', error)
      throw error
    }
  },

  // Get single event by ID
  getEvent: async (eventId: string): Promise<{ event: Event }> => {
    try {
      const response = await api.get(`/api/events/${eventId}`)
      return response.data
    } catch (error) {
      console.error('Error fetching event:', error)
      throw error
    }
  },

  // Create a new event (managers and admins only)
  createEvent: async (eventData: CreateEventData): Promise<{ event: Event }> => {
    return apiWithAuth<{ event: Event }>('POST', '/api/events', eventData)
  },

  // Update an event
  updateEvent: async (eventId: string, updates: Partial<CreateEventData>): Promise<{ event: Event }> => {
    return apiWithAuth<{ event: Event }>('PUT', `/api/events/${eventId}`, updates)
  },

  // Delete an event
  deleteEvent: async (eventId: string): Promise<{ message: string }> => {
    return apiWithAuth<{ message: string }>('DELETE', `/api/events/${eventId}`)
  },

  // Register for an event
  registerForEvent: async (eventId: string, notes?: string): Promise<{ registration: any }> => {
    const body = notes ? { notes } : {}
    console.log("Register for event API call", eventId, body)
    return apiWithAuth<{ registration: any }>('POST', `/api/events/${eventId}/register`, body)
  },

  // Cancel event registration
  cancelRegistration: async (eventId: string): Promise<{ message: string; registration: any }> => {
    return apiWithAuth<{ message: string; registration: any }>('DELETE', `/api/events/${eventId}/register`)
  },

  // Get user's registered events
  getUserEvents: async (): Promise<{ events: Event[] }> => {
    return apiWithAuth<{ events: Event[] }>('GET', '/api/events/user/events')
  },

  // Get events created by the user (for managers/admins)
  getMyCreatedEvents: async (): Promise<{ events: Event[] }> => {
    return apiWithAuth<{ events: Event[] }>('GET', '/api/events/user/created-events')
  },

  // Join event (alias for registerForEvent)
  joinEvent: async (eventId: string, notes?: string): Promise<{ registration: any }> => {
    const body = notes ? { notes } : {}
    return apiWithAuth<{ registration: any }>('POST', `/api/events/${eventId}/register`, body)
  },

  // Leave event (alias for cancelRegistration)
  leaveEvent: async (eventId: string): Promise<{ message: string; registration: any }> => {
    return apiWithAuth<{ message: string; registration: any }>('DELETE', `/api/events/${eventId}/register`)
  },

  // Upload event cover image (special case - uses FormData)
  uploadEventImage: async (file: any): Promise<{ url: string }> => {
    try {
      const formData = new FormData()
      formData.append('image', {
        uri: file.uri,
        type: file.type || 'image/jpeg',
        name: file.name || 'event-image.jpg',
      } as any)

      // For FormData, we need to handle auth manually
      const response = await apiWithAuth<{ url: string }>(
        'POST',
        '/api/upload/image?type=event',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      )
      
      return response
    } catch (error) {
      console.error('Error uploading event image:', error)
      throw error
    }
  },
}