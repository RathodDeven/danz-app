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

  // Login methods for mobile
  loginMethods: [
    'email',
    'sms', // SMS is important for mobile
    'google',
    'twitter',
    'discord',
    'wallet', // Mobile wallet support
  ],

  // Embedded wallets configuration
  embeddedWallets: {
    createOnLogin: 'users-without-wallets' as const,
    noPromptOnSignature: false,
  },

  // Mobile-specific settings
  supportedChains: ['ethereum', 'polygon', 'solana'],
}

// Export a configured PrivyProvider component for easy wrapping
export const PrivyProviderWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <PrivyProvider
      appId={privyConfig.appId!}
      clientId={privyConfig.clientId}
    >
      {children}
    </PrivyProvider>
  )
}
