# DANZ Mobile App - Testing Guide

## 🚀 Quick Start

```bash
# Start the development server
npx expo start --web

# The server will run on http://localhost:8081
```

## 📱 Testing Options

### 1. Web Browser (Easiest)
- Open http://localhost:8081 in your browser
- The app will load as a web application
- Best for quick testing of UI and flow

### 2. Expo Go App (Mobile Device)
- Install "Expo Go" from App Store or Google Play
- Scan the QR code shown in terminal
- Test on actual device

### 3. iOS Simulator (Mac Only)
- Press `i` in the terminal after starting server
- Requires Xcode installed

### 4. Android Emulator
- Press `a` in the terminal after starting server
- Requires Android Studio installed

## 🧪 Test Flow

### Expected User Journey:

1. **Loading Screen** (3 seconds)
   - Animated $DANZ logo with spinning effect
   - Purple/pink gradient colors
   - "Move. Connect. Earn." tagline

2. **Waitlist Screen**
   - Enter name and email
   - Shows early access benefits
   - Live counter showing 5,234 people waiting
   - "Join Waitlist" button

3. **Notification Permission**
   - Bell icon with gradient background
   - Lists notification benefits
   - "Enable Notifications" or "Maybe Later"

4. **Subscription Screen**
   - Three pricing tiers:
     - Monthly: $9.99
     - Yearly: $79.99 (Most Popular)
     - Lifetime: $199.99 (50% OFF)
   - Payment methods:
     - Card: Shows "SOON" badge (coming soon)
     - Crypto: Ready for integration
   - "Subscribe Now" button

## ⚠️ Known Issues & Solutions

### Issue: Server won't start
```bash
# Kill any existing Expo processes
pkill -f expo

# Clear cache and restart
npx expo start --clear
```

### Issue: Bundle error
```bash
# Clear Metro bundler cache
npx expo start --clear
```

### Issue: Port already in use
```bash
# Use a different port
npx expo start --web --port 19007
```

## 🎨 Visual Elements to Test

- [ ] Loading spinner animation
- [ ] Gradient backgrounds
- [ ] Form inputs and validation
- [ ] Button hover/press states
- [ ] Modal transitions
- [ ] "Coming Soon" badge on Card payment
- [ ] Responsive layout on different screen sizes

## 💳 Payment Testing

### Crypto Payment (NOWPayments)
- Currently shows integration ready
- Will redirect to NOWPayments when backend is connected
- Supports BTC, ETH, USDT, and 100+ cryptocurrencies

### Card Payment (Stripe)
- Shows "Coming Soon" badge
- Clicking shows alert to use crypto instead
- Will be added in future update

## 📊 Test Checklist

- [ ] Loading screen displays for 3 seconds
- [ ] Can enter name and email on waitlist
- [ ] Email validation works (requires @ symbol)
- [ ] Notification permission modal appears
- [ ] Can skip notifications
- [ ] All subscription tiers display correctly
- [ ] Payment method toggle works
- [ ] "Coming Soon" badge appears on Card option
- [ ] Crypto payment option is selectable
- [ ] Navigation between screens works
- [ ] Back navigation works (if applicable)

## 🔍 Debug Mode

To see console logs while testing:

```bash
# In the terminal running Expo
# Press 'j' to open JavaScript debugger
```

## 📝 Reporting Issues

When reporting issues, please include:
1. Device/Browser used
2. Step where issue occurred
3. Error message (if any)
4. Screenshot (if possible)

## 🎉 Success Indicators

The app is working correctly if:
- All screens load without errors
- Animations are smooth
- Forms validate input
- Navigation flows smoothly
- Payment options display correctly
- "Coming Soon" appears on Card payment