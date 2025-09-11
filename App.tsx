import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { NavigationContainer } from '@react-navigation/native'
import { createStackNavigator } from '@react-navigation/stack'

const Tab = createBottomTabNavigator()

import { StatusBar } from 'expo-status-bar'
import React from 'react'
import {
  ActivityIndicator,
  Dimensions,
  Image,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { LinearGradientCompat as LinearGradient } from './src/utils/platformUtils'

const VideoView = Platform.OS === 'web' ? View : require('expo-video').VideoView
const useVideoPlayer = Platform.OS === 'web' ? () => null : require('expo-video').useVideoPlayer

import { usePrivy } from '@privy-io/expo'
// Context Providers for Auth & Payments
import { PrivyProviderWrapper } from './src/config/privy'
import { AccessibilityProvider } from './src/contexts/AccessibilityContext'
// Context Providers
import { AuthProvider, useAuth } from './src/contexts/AuthContext'
import { LocationProvider } from './src/contexts/LocationContext'
import { ThemeProvider, useTheme } from './src/contexts/ThemeContext'
import { QueryProvider } from './src/providers/QueryProvider'

// import { StripeProviderWrapper } from './src/config/stripe';

import { CustomTabBar } from './src/components/CustomTabBar'
import { DanceStartModal } from './src/components/DanceStartModal'
import { ThemePreviewOverlay } from './src/components/ThemePreviewOverlay'
import { AppProvider } from './src/contexts/AppContext'
import { AccessibilitySettingsScreen } from './src/screens/AccessibilitySettingsScreen'
import { AuthScreen } from './src/screens/AuthScreen'
import { CreateEventScreen } from './src/screens/CreateEventScreen'
import { CryptoPaymentScreen } from './src/screens/CryptoPaymentScreen'
import { DanceScreen } from './src/screens/DanceScreen'
import { EditEventScreen } from './src/screens/EditEventScreen'
import { EditProfileScreen } from './src/screens/EditProfileScreen'
import { EventDetailsScreen } from './src/screens/EventDetailsScreen'
import { EventsScreen } from './src/screens/EventsScreen'
// import { StripeSubscriptionScreen } from './src/screens/StripeSubscriptionScreen'; // Disabled for Expo Go
import { FacilitatorSupportScreen } from './src/screens/FacilitatorSupportScreen'
import { FeedScreen } from './src/screens/FeedScreen'
import { FindEventsNearYouScreen } from './src/screens/FindEventsNearYouScreen'
import { HomeScreen } from './src/screens/HomeScreen'
import { NotificationScreen } from './src/screens/NotificationScreen'
import { NotificationSettingsScreen } from './src/screens/NotificationSettingsScreen'
import { OnboardingScreen } from './src/screens/OnboardingScreen'
import { TestMapScreen } from './src/screens/TestMapScreen'
import { UserProfileScreen } from './src/screens/UserProfileScreen'
import { OrganizerEventsScreen } from './src/screens/OrganizerEventsScreen'
import { UserEventsScreen } from './src/screens/UserEventsScreen'
import { UserScreen } from './src/screens/UserScreen'
import { WalletScreen } from './src/screens/WalletScreen'

const Stack = createStackNavigator()

function MainTabs() {
  const [showDanceModal, setShowDanceModal] = React.useState(false)

  return (
    <>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
        }}
        tabBar={props => <CustomTabBar {...props} onDanzPress={() => setShowDanceModal(true)} />}
      >
        <Tab.Screen name="Home" component={HomeScreen} />
        <Tab.Screen name="Events" component={EventsScreen} />
        <Tab.Screen name="Feed" component={FeedScreen} />
        <Tab.Screen name="Profile" component={UserScreen} />
      </Tab.Navigator>
      <DanceStartModal visible={showDanceModal} onClose={() => setShowDanceModal(false)} />
    </>
  )
}

function MainApp() {
  const { user } = usePrivy()
  const { user: authUser } = useAuth()
  const isAuthenticated = !!user
  const needsOnboarding = isAuthenticated && authUser && !authUser.username

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        presentation: 'modal',
      }}
    >
      {!isAuthenticated ? (
        <Stack.Screen name="Login" component={AuthScreen} />
      ) : needsOnboarding ? (
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      ) : (
        <Stack.Screen name="TabNavigator" component={MainTabs} />
      )}
      <Stack.Screen
        name="EventDetails"
        component={EventDetailsScreen}
        options={{
          headerShown: false,
          gestureEnabled: true,
        }}
      />
      <Stack.Screen
        name="EditEvent"
        component={EditEventScreen}
        options={{
          headerShown: false,
          gestureEnabled: true,
        }}
      />
      {/* Temporarily disabled for Expo Go compatibility
      <Stack.Screen 
        name="Subscription" 
        component={StripeSubscriptionScreen}
        options={{
          presentation: 'modal',
          gestureEnabled: true,
        }}
      />
      */}
      <Stack.Screen
        name="FacilitatorSupport"
        component={FacilitatorSupportScreen}
        options={{
          presentation: 'modal',
          gestureEnabled: true,
        }}
      />
      <Stack.Screen
        name="CryptoPayment"
        component={CryptoPaymentScreen}
        options={{
          presentation: 'modal',
          gestureEnabled: true,
        }}
      />
      <Stack.Screen
        name="AccessibilitySettings"
        component={AccessibilitySettingsScreen}
        options={{
          presentation: 'modal',
          gestureEnabled: true,
        }}
      />
      <Stack.Screen
        name="DanceScreen"
        component={DanceScreen}
        options={{
          presentation: 'modal',
          gestureEnabled: false,
          animation: 'slide_from_bottom',
        }}
      />
      <Stack.Screen
        name="CreateEvent"
        component={CreateEventScreen}
        options={{
          presentation: 'modal',
          gestureEnabled: true,
        }}
      />
      <Stack.Screen
        name="Wallet"
        component={WalletScreen}
        options={{
          presentation: 'modal',
          gestureEnabled: true,
        }}
      />
      <Stack.Screen
        name="Notifications"
        component={NotificationScreen}
        options={{
          presentation: 'modal',
          gestureEnabled: true,
        }}
      />
      <Stack.Screen
        name="NotificationSettings"
        component={NotificationSettingsScreen}
        options={{
          presentation: 'modal',
          gestureEnabled: true,
        }}
      />
      <Stack.Screen
        name="EditProfile"
        component={EditProfileScreen}
        options={{
          presentation: 'modal',
          gestureEnabled: true,
        }}
      />
      <Stack.Screen
        name="UserProfile"
        component={UserProfileScreen}
        options={{
          headerShown: false,
          gestureEnabled: true,
        }}
      />
      <Stack.Screen
        name="OrganizerEvents"
        component={OrganizerEventsScreen}
        options={{
          headerShown: false,
          gestureEnabled: true,
        }}
      />
      <Stack.Screen
        name="UserEvents"
        component={UserEventsScreen}
        options={{
          headerShown: false,
          gestureEnabled: true,
        }}
      />
      <Stack.Screen
        name="FindEventsNearYou"
        component={FindEventsNearYouScreen}
        options={{
          headerShown: false,
          gestureEnabled: true,
        }}
      />
      <Stack.Screen
        name="TestMap"
        component={TestMapScreen}
        options={{
          headerShown: false,
          gestureEnabled: true,
        }}
      />
    </Stack.Navigator>
  )
}

function AppContent() {
  const { isLoading } = useAuth()
  const { theme } = useTheme()
  const [showSplash, setShowSplash] = React.useState(true)

  // Initialize video player for splash screen (mobile only)
  interface VideoPlayer {
    loop: boolean
    muted: boolean
    play: () => void
  }

  type UseVideoPlayer = (source: any, onReady: (player: VideoPlayer) => void) => VideoPlayer | null

  const videoPlayer: VideoPlayer | null =
    Platform.OS === 'web'
      ? null
      : (useVideoPlayer as UseVideoPlayer)(
          require('./assets/DancingDanz.mp4'),
          (player: VideoPlayer) => {
            player.loop = true
            player.muted = true
            player.play()
          },
        )

  React.useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 2500)

    // Notifications disabled by default - user can enable in settings
    // notificationService.initialize().then(granted => {
    //   console.log('Notifications initialized:', granted)
    // })

    return () => clearTimeout(timer)
  }, [])

  // Removed streak checking - can be added back if needed

  // Show splash screen
  if (showSplash) {
    return (
      <View style={styles.splashContainer}>
        {Platform.OS === 'web' ? (
          <View style={StyleSheet.absoluteFill} />
        ) : (
          <VideoView player={videoPlayer} style={StyleSheet.absoluteFill} contentFit="cover" />
        )}
        <LinearGradient
          colors={['rgba(26, 0, 51, 0.7)', 'rgba(45, 27, 105, 0.8)', 'rgba(10, 0, 51, 0.9)']}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.loading}>
          <Image
            source={require('./assets/DANZ LOGO.png')}
            style={styles.splashLogo}
            resizeMode="contain"
          />
          <Text
            style={[styles.tagline, { color: '#ffffff' }]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
          >
            Move. Connect. Earn.
          </Text>
          <View style={[styles.pulseDot, { backgroundColor: theme.colors.primary }]} />
        </View>
      </View>
    )
  }

  // Show loading state
  if (isLoading) {
    return (
      <LinearGradient
        colors={[theme.colors.background, theme.colors.surface]}
        style={styles.container}
      >
        <StatusBar style="light" />
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text
            style={[styles.loadingText, { color: theme.colors.textSecondary }]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.8}
          >
            Loading your dance journey...
          </Text>
        </View>
      </LinearGradient>
    )
  }

  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <MainApp />
      <ThemePreviewOverlay />
      {/* Streak modal removed - can be added back if needed */}
    </NavigationContainer>
  )
}

const { width: screenWidth } = Dimensions.get('window')

export default function App() {
  return (
    <PrivyProviderWrapper>
      <QueryProvider>
        <ThemeProvider>
          <AccessibilityProvider>
            <AuthProvider>
              <LocationProvider>
                {/* this app provider is temp, will be removed soon */}
                <AppProvider>
                  <AppContent />
                </AppProvider>
              </LocationProvider>
            </AuthProvider>
          </AccessibilityProvider>
        </ThemeProvider>
      </QueryProvider>
    </PrivyProviderWrapper>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  splashContainer: {
    flex: 1,
    backgroundColor: '#0A0A0F',
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  splashLogo: {
    width: Math.min(screenWidth * 0.6, 250),
    height: Math.min(screenWidth * 0.6, 250),
    marginBottom: 32,
  },
  tagline: {
    fontSize: 22,
    marginTop: 24,
    fontWeight: '500',
  },
  pulseDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginTop: 32,
    opacity: 0.8,
  },
  loadingText: {
    fontSize: 16,
    marginTop: 20,
    fontWeight: '400',
  },
})
