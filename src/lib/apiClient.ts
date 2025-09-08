import axios, { AxiosError, AxiosInstance, AxiosRequestConfig } from 'axios'
import { Platform } from 'react-native'
import { getPrivyAccessToken } from '@/utils/privyUtils'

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

// Create axios instance
const axiosInstance: AxiosInstance = axios.create({
  baseURL: getBaseURL(),
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
axiosInstance.interceptors.request.use(
  async (config) => {
    try {
      // Get the access token from Privy
      const token = await getPrivyAccessToken()
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
    } catch (error) {
      console.warn('Failed to get auth token:', error)
      // Continue without token for public endpoints
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor for error handling
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      // The Privy SDK should handle token refresh automatically
      // If not, we can trigger a re-authentication here
      console.warn('Authentication error - token may be expired')
    }
    
    // Enhanced error object
    const enhancedError = {
      ...error,
      message: error.response?.data?.error || error.message,
      statusCode: error.response?.status,
      data: error.response?.data,
    }
    
    return Promise.reject(enhancedError)
  }
)

// Type-safe API client
export class ApiClient {
  private instance: AxiosInstance
  
  constructor() {
    this.instance = axiosInstance
  }
  
  // GET request
  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.instance.get<T>(url, config)
    return response.data
  }
  
  // POST request
  async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.instance.post<T>(url, data, config)
    return response.data
  }
  
  // PUT request
  async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.instance.put<T>(url, data, config)
    return response.data
  }
  
  // PATCH request
  async patch<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.instance.patch<T>(url, data, config)
    return response.data
  }
  
  // DELETE request
  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.instance.delete<T>(url, config)
    return response.data
  }
}

// Export singleton instance
export const apiClient = new ApiClient()

// Export the axios instance for advanced use cases
export { axiosInstance }