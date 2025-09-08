import { usePrivy } from '@privy-io/expo'

// Store reference to Privy instance for use outside of React components
let privyInstance: ReturnType<typeof usePrivy> | null = null

// Set the Privy instance (should be called from AuthContext)
export const setPrivyInstance = (privy: ReturnType<typeof usePrivy>) => {
  privyInstance = privy
}

// Get the current access token
export const getPrivyAccessToken = async (): Promise<string | null> => {
  if (!privyInstance) {
    console.warn('Privy instance not initialized')
    return null
  }
  
  try {
    const token = await privyInstance.getAccessToken()
    return token
  } catch (error) {
    console.error('Error getting Privy access token:', error)
    return null
  }
}

// Check if user is authenticated
export const isAuthenticated = (): boolean => {
  if (!privyInstance) {
    return false
  }
  return privyInstance.isReady && !!privyInstance.user
}

// Get current user
export const getCurrentPrivyUser = () => {
  if (!privyInstance) {
    return null
  }
  return privyInstance.user
}