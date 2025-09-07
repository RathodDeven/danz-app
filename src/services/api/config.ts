import axios from 'axios'
import { Platform } from 'react-native'

const ENV = process.env.NODE_ENV || 'local'

// Handle different URLs for Android emulator and physical devices
const getLocalUrl = () => {
  if (Platform.OS === 'android') {
    // Android emulator uses 10.0.2.2 to access host machine's localhost
    return 'http://10.0.2.2:8080'
  }
  // iOS simulator and web can use localhost
  return 'http://localhost:8080'
}

const API_URLS = {
  local: process.env.EXPO_PUBLIC_API_URL_LOCAL || getLocalUrl(),
  development: process.env.EXPO_PUBLIC_API_URL_DEV || '',
  production: process.env.EXPO_PUBLIC_API_URL_PROD || '',
}

export const API_BASE_URL = API_URLS[ENV as keyof typeof API_URLS] || API_URLS.local

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Store the getAccessToken function from Privy
let privyGetAccessToken: (() => Promise<string | null>) | null = null

export const setPrivyAccessToken = (getAccessToken: () => Promise<string | null>) => {
  privyGetAccessToken = getAccessToken
}

export const getPrivyAccessToken = () => privyGetAccessToken

// Configure axios interceptors
api.interceptors.request.use(
  async config => {
    try {
      // Get token directly from Privy if available
      if (privyGetAccessToken) {
        const token = await privyGetAccessToken()
        if (token) {
          config.headers.Authorization = `Bearer ${token}`
        }
      }
    } catch (error) {
      console.error('Error getting token from Privy:', error)
    }
    return config
  },
  error => {
    return Promise.reject(error)
  },
)

api.interceptors.response.use(
  response => response,
  async error => {
    if (error.response?.status === 401) {
      // Token is invalid, Privy will handle this
      console.log('Authentication failed - 401')
    }
    return Promise.reject(error)
  },
)

interface ApiConfig {
  headers?: Record<string, string | undefined>
  [key: string]: unknown
}

export const apiWithAuth = async <T = unknown>(
  method: string,
  url: string,
  data?: unknown,
  config?: ApiConfig,
): Promise<T> => {
  console.log(`API Request: ${method} ${url}`, data || '')
  // Always get token directly from Privy
  let token = null
  if (privyGetAccessToken) {
    token = await privyGetAccessToken()
  }
  if (!token) {
    throw new Error('No authentication token available')
  }

  const headers = {
    ...config?.headers,
    Authorization: `Bearer ${token}`,
  }

  console.log('Using headers:', headers)

  const response = await api.request<T>({
    method,
    url,
    data,
    ...config,
    headers,
  })

  console.log(`API Response: ${method} ${url}`, response.data)

  return response.data
}
