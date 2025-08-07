# DANZ Mobile App

Move. Connect. Earn. - The first move-to-earn platform that rewards you for dancing.

## Features

- 💃 **Waitlist & Early Access**: Join the movement and get exclusive founder benefits
- 🔔 **Push Notifications**: Stay updated on rewards, challenges, and events
- 💳 **Dual Payment System**: Pay with credit card (Stripe) or cryptocurrency (NOWPayments)
- 💎 **Subscription Tiers**: Monthly, Yearly, and Lifetime Founder options
- 🎨 **Beautiful UI**: Neon aesthetic with purple/pink gradients

## Tech Stack

- **Framework**: React Native with Expo SDK
- **Language**: TypeScript
- **Navigation**: React Navigation
- **State Management**: Zustand
- **API Calls**: TanStack Query (React Query)
- **Payments**: Stripe & NOWPayments.io
- **Styling**: Custom theme system with neon aesthetics

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (Mac only) or Android Emulator
- Expo Go app on your physical device (optional)

### Installation

```bash
# Install dependencies
npm install

# Start the development server
npx expo start --clear

# Or use the start script
./start.sh

# Run on specific platform (after Expo starts):
# Press 'i' for iOS simulator (Mac only)
# Press 'a' for Android emulator
# Press 'w' for Web browser
# Or scan QR code with Expo Go app on your phone
```

### Environment Setup

Create a `.env` file in the root directory:

```env
EXPO_PUBLIC_API_URL=https://api.danz.app
EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_YOUR_STRIPE_KEY
EXPO_PUBLIC_NOWPAYMENTS_API_KEY=YOUR_NOWPAYMENTS_KEY
```

## Project Structure

```
danz-mobile/
├── src/
│   ├── components/        # Reusable components
│   │   └── LoadingScreen.tsx  # $DANZ spinner loading
│   ├── screens/           # App screens
│   │   ├── WaitlistScreen.tsx
│   │   ├── NotificationPermissionScreen.tsx
│   │   └── SubscriptionScreen.tsx
│   ├── navigation/        # Navigation setup
│   │   └── AppNavigator.tsx
│   ├── services/          # API services
│   │   └── payment.ts     # Payment integrations
│   ├── styles/            # Theme and styling
│   │   └── theme.ts       # Color palette and design tokens
│   └── types/             # TypeScript definitions
├── App.tsx               # Main app entry point
└── app.json             # Expo configuration
```

## App Flow

1. **Loading Screen**: Shows $DANZ spinner logo with animations
2. **Waitlist Screen**: Collects user name and email for early access
3. **Notification Permission**: Requests push notification permissions
4. **Subscription Screen**: Offers three tiers with card/crypto payment options

## Payment Integration

### Stripe (Credit/Debit Cards) - Coming Soon!
- Will be integrated in the next update
- Will support all major card networks
- PCI compliant payment flow

### NOWPayments (Cryptocurrency)
- Supports 100+ cryptocurrencies
- BTC, ETH, USDT, and more
- Real-time exchange rates

## Subscription Plans

| Plan | Price | Features |
|------|-------|----------|
| **Monthly** | $9.99 | Basic features, 100 $DANZ/day |
| **Yearly** | $79.99 | Everything + 200 $DANZ/day + 1000 bonus |
| **Lifetime Founder** | $199.99 | Unlimited earning + 5000 bonus + Founder perks |

## Building for Production

### iOS

```bash
# Install EAS CLI
npm install -g eas-cli

# Configure your project
eas build:configure

# Build for iOS
eas build --platform ios
```

### Android

```bash
# Build for Android
eas build --platform android
```

## Testing

```bash
# Run on iOS Simulator
npm run ios

# Run on Android Emulator
npm run android

# Run on physical device
# 1. Install Expo Go app
# 2. Scan QR code from terminal
```

## Deployment

1. Update version in `app.json`
2. Build production version with EAS
3. Submit to App Store / Google Play
4. Monitor with Expo Updates

## Color Palette

- **Primary**: `#ff6ec7` (Neon Pink)
- **Secondary**: `#b967ff` (Neon Purple)
- **Background**: `#1a1a2e` (Dark)
- **Surface**: `#16213e` (Card Background)

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## License

Copyright © 2024 DANZ. All rights reserved.