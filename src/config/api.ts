// API Configuration
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8080'

// API Endpoints
export const API_ENDPOINTS = {
  // User endpoints
  users: {
    profile: '/api/users/profile',
    update: '/api/users/profile',
    register: '/api/users/register',
    login: '/api/users/login',
    logout: '/api/users/logout',
  },
  
  // Event endpoints
  events: {
    list: '/api/events',
    create: '/api/events',
    details: (id: string) => `/api/events/${id}`,
    update: (id: string) => `/api/events/${id}`,
    delete: (id: string) => `/api/events/${id}`,
    register: (id: string) => `/api/events/${id}/register`,
    unregister: (id: string) => `/api/events/${id}/register`,
  },
  
  // Organizer endpoints
  organizers: {
    pending: '/api/organizers/pending',
    approved: '/api/organizers',
    details: (id: string) => `/api/organizers/${id}`,
    request: '/api/organizers/request',
    update: '/api/organizers/update',
    approve: (id: string) => `/api/organizers/${id}/approve`,
    reject: (id: string) => `/api/organizers/${id}/reject`,
  },
  
  // Upload endpoints
  upload: {
    image: '/api/upload',
  },
  
  // Admin endpoints
  admin: {
    dashboard: '/api/admin/dashboard',
    users: '/api/admin/users',
    events: '/api/admin/events',
  },
}