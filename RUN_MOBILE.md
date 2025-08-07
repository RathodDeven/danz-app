# DANZ Mobile App - Running Instructions

## ✅ Setup Complete

The app is now properly configured for iOS and Android only (no web).

## 📱 How to Run

### Option 1: Using Expo Go (Easiest)

```bash
# Start the development server
npx expo start

# You'll see a QR code in the terminal
```

Then:
1. Install **Expo Go** app on your phone:
   - iOS: App Store
   - Android: Google Play Store

2. Scan the QR code:
   - iOS: Use Camera app
   - Android: Use Expo Go app's scanner

### Option 2: iOS Simulator (Mac only)

```bash
# Start Expo
npx expo start

# Press 'i' to open iOS simulator
```

### Option 3: Android Emulator

```bash
# Start Expo
npx expo start

# Press 'a' to open Android emulator
```

## 🎯 What Was Fixed

1. ✅ **Deep linking scheme** - Added proper scheme configuration
2. ✅ **Stripe "Coming Soon"** - Card payments show as coming soon
3. ✅ **Dependencies** - Cleaned up and properly configured
4. ✅ **expo-dev-client** - Installed for development builds

## 🚀 App Features

- **$DANZ Loading Screen** - Beautiful animated logo
- **Waitlist Signup** - Collect early access users
- **Push Notifications** - Permission request flow
- **Subscription Tiers**:
  - Monthly: $9.99
  - Yearly: $79.99 (Popular)
  - Lifetime: $199.99 (50% OFF)
- **Payment Options**:
  - Crypto: Ready with NOWPayments
  - Card: Coming Soon (Stripe)

## ⚠️ Important Notes

- The app is configured for **mobile only** (iOS/Android)
- Web support has been removed as requested
- Use Expo Go for quick testing
- For production, you'll need to create a development build with EAS

## 🔧 Troubleshooting

If you see any errors:

```bash
# Clear cache and restart
npx expo start --clear

# Or reinstall dependencies
rm -rf node_modules
npm install --legacy-peer-deps
```