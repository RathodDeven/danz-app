# Authentication & Web Support Guide

## 🔐 Authentication System

### Overview
The app now requires real authentication - no more demo/guest mode. Users must sign in or sign up to access the app.

### Sign In Flow
1. User enters email and password
2. App validates credentials (currently mock, ready for real API)
3. User data stored in AsyncStorage for persistence
4. User role determined by email:
   - Emails containing "facilitator" → Facilitator role (sees Create tab)
   - All other emails → Dancer role (standard tabs only)

### Testing Accounts
For testing, any email/password combination will work:
- **Dancer**: user@example.com / any-password
- **Facilitator**: facilitator@example.com / any-password

### Persistence
- User session persists across app restarts
- Stored in AsyncStorage
- Logout clears all stored data

## 🌐 Web Support

### Running on Web
```bash
# Default web command (port 19006)
npm run web

# Custom port if default is busy
npx expo start --web --port 8084
```

### Access Points
- **Web**: http://localhost:19006 (or custom port)
- **iOS**: Run `npm run ios`
- **Android**: Run `npm run android`

### Web Features
- Full responsive design
- Touch-friendly interface
- Progressive Web App ready
- Same codebase for all platforms

### Web Configuration
- **webpack.config.js**: Custom webpack configuration
- **app.json**: Web-specific settings (favicon, theme, etc.)

## 🚀 Platform-Specific Notes

### iOS
- Requires Expo Go app or development build
- Touch ID/Face ID ready (not implemented yet)

### Android
- Requires Expo Go app or development build
- Biometric authentication ready (not implemented yet)

### Web
- Works in all modern browsers
- Best experience in Chrome/Edge/Firefox
- Safari has some limitations with video autoplay

## 🔧 Development Tips

### Hot Reload
All platforms support hot reload during development:
- Save file → See changes immediately
- State persists during reload

### Debugging
- **Web**: Use browser DevTools (F12)
- **Mobile**: Use React Native Debugger or Flipper
- **Console logs**: Visible in terminal

### Cross-Platform Testing
Always test on:
1. iOS Simulator
2. Android Emulator
3. Web Browser
4. Physical devices (when possible)

## 📝 Environment Variables
Authentication can be configured via environment variables:
```env
# Future implementation
EXPO_PUBLIC_API_URL=https://api.danz.app
EXPO_PUBLIC_AUTH_ENABLED=true
```

## 🔮 Future Enhancements

### Authentication
- [ ] Real API integration (Supabase/Firebase)
- [ ] OAuth providers (Google, Apple, Facebook)
- [ ] Biometric authentication
- [ ] Password reset flow
- [ ] Email verification

### Web
- [ ] PWA manifest optimization
- [ ] Offline support with service workers
- [ ] Push notifications for web
- [ ] Responsive improvements for tablets

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Kill process on port 8081
lsof -ti:8081 | xargs kill -9

# Use different port
npx expo start --web --port 8084
```

### Web Build Issues
```bash
# Clear cache
npx expo start --clear

# Reinstall dependencies
rm -rf node_modules
npm install --legacy-peer-deps
```

### Authentication Issues
- Check AsyncStorage is working
- Verify user object structure
- Check AppContext state updates