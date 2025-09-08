import { usePrivy } from '@privy-io/expo'
import axios, { type AxiosError, type AxiosRequestConfig } from 'axios'
import { useMemo } from 'react'
import { Platform } from 'react-native'

// API base URL configuration
const getBaseURL = () => {
  if (__DEV__) {
    if (Platform.OS === 'android') {
      return 'http://10.0.2.2:8080' // Android emulator
    } else if (Platform.OS === 'ios') {
      return 'http://localhost:8080' // iOS simulator
    } else {
      return 'http://localhost:8080' // Web
    }
  }
  return process.env.EXPO_PUBLIC_API_URL || 'https://api.danz.app'
}

// Custom hook to create an authenticated API client
export const useApiClient = () => {
  const { getAccessToken } = usePrivy()

  // Create axios instance
  const axiosInstance = useMemo(() => {
    const instance = axios.create({
      baseURL: getBaseURL(),
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    })

    // Request interceptor to add auth token
    instance.interceptors.request.use(
      async config => {
        try {
          // Get the access token from Privy
          const token = await getAccessToken()
          if (token) {
            config.headers.Authorization = `Bearer ${token}`
          }
        } catch (error) {
          console.warn('Failed to get auth token:', error)
          // Continue without token for public endpoints
        }
        return config
      },
      error => {
        return Promise.reject(error)
      },
    )

    // Response interceptor for error handling
    instance.interceptors.response.use(
      response => response,
      async (error: AxiosError) => {
        if (error.response?.status === 401) {
          console.warn('Authentication error - token may be expired')
        }

        // Enhanced error object
        const enhancedError = {
          ...error,
          message: (error.response?.data as any)?.error || error.message,
          statusCode: error.response?.status,
          data: error.response?.data,
        }

        return Promise.reject(enhancedError)
      },
    )

    return instance
  }, [getAccessToken])

  // API methods
  const api = useMemo(
    () => ({
      get: async <T = any>(url: string, config?: AxiosRequestConfig): Promise<T> => {
        const response = await axiosInstance.get<T>(url, config)
        return response.data
      },

      post: async <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => {
        const response = await axiosInstance.post<T>(url, data, config)
        return response.data
      },

      put: async <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => {
        const response = await axiosInstance.put<T>(url, data, config)
        return response.data
      },

      patch: async <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => {
        const response = await axiosInstance.patch<T>(url, data, config)
        return response.data
      },

      delete: async <T = any>(url: string, config?: AxiosRequestConfig): Promise<T> => {
        const response = await axiosInstance.delete<T>(url, config)
        return response.data
      },
    }),
    [axiosInstance],
  )

  return api
}

// For use in query/mutation functions
export const createApiFunction = <TData = any, TVariables = any>(
  fn: (api: ReturnType<typeof useApiClient>, variables: TVariables) => Promise<TData>,
) => {
  return (api: ReturnType<typeof useApiClient>) => (variables: TVariables) => fn(api, variables)
}
