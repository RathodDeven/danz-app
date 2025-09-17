import { usePrivy } from '@privy-io/expo'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import axios, { type AxiosError } from 'axios'
import type React from 'react'
import { useMemo } from 'react'
import { API_BASE_URL } from '../config/api'


// Create a custom fetch function with authentication
const createAuthenticatedFetch = (getAccessToken: () => Promise<string | null>) => {
  const axiosInstance = axios.create({
    baseURL: API_BASE_URL,
    timeout: 30000,
    headers: {
      'Content-Type': 'application/json',
    },
  })

  // Request interceptor to add auth token
  axiosInstance.interceptors.request.use(
    async config => {
      try {
        const token = await getAccessToken()
        console.log('Adding auth token to request:', token)
        if (token) {
          config.headers.Authorization = `Bearer ${token}`
        }

        // Handle FormData - check if Content-Type is already multipart
        // or if data has _parts (React Native FormData structure)
        if (config.headers['Content-Type']?.includes('multipart/form-data') ||
            config.data instanceof FormData ||
            (config.data && config.data._parts)) {
          // If Content-Type is multipart/form-data, remove it to let axios set boundary
          if (config.headers['Content-Type']?.includes('multipart/form-data')) {
            delete config.headers['Content-Type']
            console.log('Multipart form-data detected, letting axios set boundary')
          }
        }
      } catch (error) {
        console.warn('Failed to get auth token:', error)
      }
      return config
    },
    error => Promise.reject(error),
  )

  // Response interceptor for error handling
  axiosInstance.interceptors.response.use(
    response => response,
    async (error: AxiosError) => {
      if (error.response?.status === 401) {
        console.warn('Authentication error - token may be expired')
      }

      const enhancedError = {
        ...error,
        message: (error.response?.data as any)?.error || error.message,
        statusCode: error.response?.status,
        data: error.response?.data,
      }

      return Promise.reject(enhancedError)
    },
  )

  return axiosInstance
}

// Export the API client for direct use in query functions
export let apiClient: ReturnType<typeof createAuthenticatedFetch> | null = null

// Custom QueryClient provider that sets up authentication
export const QueryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { getAccessToken } = usePrivy()

  // Create the query client with default options
  const queryClient = useMemo(() => {
    // Create and store the authenticated axios instance
    apiClient = createAuthenticatedFetch(getAccessToken)

    return new QueryClient({
      defaultOptions: {
        queries: {
          retry: (failureCount, error: any) => {
            // Don't retry on 4xx errors (except 401)
            if (
              error?.statusCode &&
              error.statusCode >= 400 &&
              error.statusCode < 500 &&
              error.statusCode !== 401
            ) {
              return false
            }
            // Retry up to 3 times for other errors
            return failureCount < 3
          },
          staleTime: 1000 * 60 * 5, // 5 minutes
          gcTime: 1000 * 60 * 10, // 10 minutes (formerly cacheTime)
          refetchOnWindowFocus: false,
          refetchOnReconnect: 'always',
        },
        mutations: {
          retry: false,
        },
      },
    })
  }, [getAccessToken])

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
}

// Helper functions for making API calls
export const api = {
  get: async <T = any>(url: string, params?: any): Promise<T> => {
    if (!apiClient) throw new Error('API client not initialized')
    const response = await apiClient.get<T>(url, { params })
    return response.data
  },

  post: async <T = any>(
    url: string,
    data?: any,
    config?: { headers?: Record<string, string>; params?: any },
  ): Promise<T> => {
    if (!apiClient) throw new Error('API client not initialized')
    const response = await apiClient.post<T>(url, data, config)
    return response.data
  },

  put: async <T = any>(
    url: string,
    data?: any,
    config?: { headers?: Record<string, string>; params?: any },
  ): Promise<T> => {
    if (!apiClient) throw new Error('API client not initialized')
    const response = await apiClient.put<T>(url, data, config)
    return response.data
  },

  patch: async <T = any>(
    url: string,
    data?: any,
    config?: { headers?: Record<string, string>; params?: any },
  ): Promise<T> => {
    if (!apiClient) throw new Error('API client not initialized')
    const response = await apiClient.patch<T>(url, data, config)
    return response.data
  },

  delete: async <T = any>(url: string): Promise<T> => {
    if (!apiClient) throw new Error('API client not initialized')
    const response = await apiClient.delete<T>(url)
    return response.data
  },
}
