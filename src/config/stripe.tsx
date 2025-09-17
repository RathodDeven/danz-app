import { StripeProvider } from '@stripe/stripe-react-native'
import type React from 'react'

// Stripe configuration for React Native
export const stripeConfig = {
  publishableKey: process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY || '',
  merchantIdentifier: 'merchant.com.danz.app', // For Apple Pay
  urlScheme: 'danz', // For returning from payment screens
  setReturnUrlSchemeOnAndroid: true, // Android deep linking
}

// Stripe theme configuration to match DANZ branding
export const stripeTheme = {
  colors: {
    primary: '#FF6EC7', // DANZ pink
    background: '#0a0a0f', // Dark background
    componentBackground: '#1a0a1a',
    componentBorder: 'rgba(255, 110, 199, 0.2)',
    componentDivider: 'rgba(255, 110, 199, 0.1)',
    primaryText: '#ffffff',
    secondaryText: '#b8b8b8',
    componentText: '#ffffff',
    placeholderText: '#666666',
    icon: '#FF6EC7',
    error: '#ff6b6b',
    success: '#4caf50',
  },
  shapes: {
    borderRadius: 12,
    borderWidth: 1,
  },
  primaryButton: {
    colors: {
      background: '#FF6EC7',
      text: '#ffffff',
      border: '#FF6EC7',
    },
  },
}

// Export a configured StripeProvider component
export const StripeProviderWrapper: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  return (
    <StripeProvider
      publishableKey={stripeConfig.publishableKey}
      merchantIdentifier={stripeConfig.merchantIdentifier}
      urlScheme={stripeConfig.urlScheme}
      setReturnUrlSchemeOnAndroid={stripeConfig.setReturnUrlSchemeOnAndroid}
    >
      {children as React.ReactElement || <></>}
    </StripeProvider>
  )
}

// Subscription tier configuration (matching landing page)
export const subscriptionTiers = {
  free: {
    name: 'Free',
    price: 0,
    priceId: null, // No Stripe price ID for free tier
    features: ['Basic dance tracking', 'Community access', 'Earn up to 100 DANZ/month'],
  },
  mover: {
    name: 'Mover',
    price: 9.99,
    priceId: 'price_mover_monthly', // Replace with actual Stripe price ID
    features: [
      'Everything in Free',
      'Advanced analytics',
      'Earn up to 500 DANZ/month',
      'Priority support',
    ],
  },
  groover: {
    name: 'Groover',
    price: 19.99,
    priceId: 'price_groover_monthly', // Replace with actual Stripe price ID
    features: [
      'Everything in Mover',
      'Exclusive events',
      'Earn up to 1500 DANZ/month',
      'NFT rewards',
      'VIP community access',
    ],
  },
  legend: {
    name: 'Legend',
    price: 49.99,
    priceId: 'price_legend_monthly', // Replace with actual Stripe price ID
    features: [
      'Everything in Groover',
      'Unlimited DANZ earning',
      'Early access to features',
      'Custom avatar',
      'Legend badge',
      'Direct team access',
    ],
  },
}
