import { PrivyProvider } from '@privy-io/expo'
import type React from 'react'

// Privy configuration for React Native/Expo
export const privyConfig = {
  appId: process.env.EXPO_PUBLIC_PRIVY_APP_ID,
  clientId: process.env.EXPO_PUBLIC_PRIVY_CLIENT_ID,
  // Appearance customization for mobile
  appearance: {
    theme: 'dark' as const,
    accentColor: '#FF6EC7', // DANZ pink color
    logo: 'https://danz.now/danz-icon-pink.png', // DANZ logo URL
    loginMessage: 'Move. Connect. Earn.',
  },

}

// Export a configured PrivyProvider component for easy wrapping
export const PrivyProviderWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <PrivyProvider config={{
      embedded: {
        ethereum: {
          createOnLogin: 'all-users'
        },
        solana: {
          createOnLogin: 'all-users'
        }
      }
    }} appId={privyConfig.appId!} clientId={privyConfig.clientId}>
      {children}
    </PrivyProvider>
  )
}
