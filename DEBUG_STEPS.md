# DANZ Mobile App - Debugging Steps

## 🔍 Current Status

The app has been set up and configured, but you're having trouble loading it. Let's debug step by step.

## Step 1: Clean Everything

```bash
# Kill all Expo processes
pkill -f expo
pkill -f react-native

# Clear all caches
rm -rf node_modules
rm -rf .expo
npm cache clean --force

# Reinstall dependencies
npm install --legacy-peer-deps
```

## Step 2: Start Fresh

```bash
# Start Expo with verbose logging
EXPO_DEBUG=true npx expo start --clear
```

## Step 3: Check for Specific Errors

When you run the above command, look for:

1. **Port conflicts**: If you see "port already in use", try:
   ```bash
   npx expo start --port 19000
   ```

2. **Bundle errors**: If you see bundling errors, note the specific file/module

3. **Missing dependencies**: If you see "module not found", install it:
   ```bash
   npm install [module-name] --legacy-peer-deps
   ```

## Step 4: Test with Expo Go

1. Make sure your phone is on the same WiFi network as your computer
2. Open Expo Go app
3. Scan the QR code that appears in the terminal
4. Note any error messages that appear

## Common Issues & Solutions

### Issue: "Unable to resolve module"
```bash
# Clear Metro cache
npx expo start --clear
```

### Issue: "Network response timed out"
- Check firewall settings
- Ensure phone and computer are on same network
- Try using tunnel mode:
```bash
npx expo start --tunnel
```

### Issue: "Development build required"
This means the app needs native modules. For now, remove any that require a development build.

### Issue: App crashes immediately
Check the terminal for error messages. Common causes:
- Missing required props
- Navigation configuration issues
- Import errors

## Step 5: Minimal Test

If nothing else works, let's test with a minimal app:

1. Temporarily replace App.tsx with:

```tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function App() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>DANZ App is Running!</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: '#ff6ec7',
    fontSize: 24,
    fontWeight: 'bold',
  },
});
```

2. If this works, the issue is in the navigation or screens
3. Gradually add back components to find the issue

## Step 6: Share the Error

If you're still stuck, please share:
1. The exact error message you see
2. Where it appears (terminal, phone screen, etc.)
3. What step causes the error

## Quick Commands Reference

```bash
# Start normally
npx expo start

# Start with clear cache
npx expo start --clear

# Start with different port
npx expo start --port 19001

# Start with tunnel (for network issues)
npx expo start --tunnel

# Start with verbose logging
EXPO_DEBUG=true npx expo start
```

## What Should Happen

When working correctly:
1. Terminal shows QR code
2. Scanning QR opens app in Expo Go
3. You see the loading screen with $DANZ logo
4. After 3 seconds, it navigates to the waitlist screen