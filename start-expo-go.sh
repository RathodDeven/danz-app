#!/bin/bash

echo "🚀 Starting DANZ Mobile for Expo Go..."
echo ""
echo "This will start the app in Expo Go mode (not development build)"
echo ""

# Kill any existing Expo processes
pkill -f expo 2>/dev/null
pkill -f metro 2>/dev/null
pkill -f react-native 2>/dev/null

echo "Clearing caches..."
rm -rf .expo
rm -rf node_modules/.cache
rm -rf $TMPDIR/metro-*
rm -rf $TMPDIR/expo-*

echo ""
echo "Starting Expo for Expo Go app..."
echo ""
echo "📱 To test:"
echo "1. Make sure your phone is on the same WiFi network"
echo "2. Open Expo Go app"
echo "3. Scan the QR code below"
echo ""

# Start Expo without development client
EXPO_NO_DEV_CLIENT=true npx expo start --clear