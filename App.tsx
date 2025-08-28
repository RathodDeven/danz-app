import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { View, Text, StyleSheet, ActivityIndicator, Image, Dimensions } from 'react-native';
import { LinearGradientCompat as LinearGradient } from './src/utils/platformUtils';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import { Platform } from 'react-native';
const VideoView = Platform.OS === 'web' ? View : require('expo-video').VideoView;
const useVideoPlayer = Platform.OS === 'web' ? () => null : require('expo-video').useVideoPlayer;

// Context Providers
import { AppProvider, useApp } from './src/contexts/AppContext';
import { ThemeProvider, useTheme } from './src/contexts/ThemeContext';
import { AccessibilityProvider, useAccessibility } from './src/contexts/AccessibilityContext';
// Temporarily disabled for Expo Go compatibility
// import { PrivyProviderWrapper } from './src/config/privy';
// import { StripeProviderWrapper } from './src/config/stripe';

// Import screens
// import { PrivyAuthScreen } from './src/screens/PrivyAuthScreen'; // Disabled for Expo Go
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { DiscoverScreen } from './src/screens/DiscoverScreen';
import { FeedScreen } from './src/screens/FeedScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { CreateEventScreen } from './src/screens/CreateEventScreen';
import { EventTemplateScreen } from './src/screens/EventTemplateScreen';
import { EventDetailsModal } from './src/screens/EventDetailsModal';
// import { StripeSubscriptionScreen } from './src/screens/StripeSubscriptionScreen'; // Disabled for Expo Go
import { FacilitatorSupportScreen } from './src/screens/FacilitatorSupportScreen';
import { CryptoPaymentScreen } from './src/screens/CryptoPaymentScreen';
import { AccessibilitySettingsScreen } from './src/screens/AccessibilitySettingsScreen';
import { DanceScreen } from './src/screens/DanceScreen';
import { WalletScreen } from './src/screens/WalletScreen';
import { NotificationSettingsScreen } from './src/screens/NotificationSettingsScreen';
import { NotificationScreen } from './src/screens/NotificationScreen';
import { EventRegistrationScreen } from './src/screens/EventRegistrationScreen';
import { ThemePreviewOverlay } from './src/components/ThemePreviewOverlay';
import { CustomTabBar } from './src/components/CustomTabBar';
import { DanceStartModal } from './src/components/DanceStartModal';
import { StreakRewardModal } from './src/components/StreakRewardModal';
import { designSystem } from './src/styles/designSystem';
import notificationService from './src/services/notificationService';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

function MainTabs() {
  const { state } = useApp();
  const { theme } = useTheme();
  const { fontSizes } = useAccessibility();
  const userRole = state.user?.role;
  const [showDanceModal, setShowDanceModal] = React.useState(false);

  return (
    <>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
        }}
        tabBar={(props) => (
          <CustomTabBar 
            {...props} 
            onDanzPress={() => setShowDanceModal(true)}
          />
        )}
      >
        <Tab.Screen
          name="Home"
          component={DashboardScreen}
          options={{
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="home" size={size} color={color} />
            ),
          }}
        />
        <Tab.Screen
          name="Discover"
          component={DiscoverScreen}
          options={{
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="compass" size={size} color={color} />
            ),
            tabBarLabel: 'Discover',
          }}
        />
        <Tab.Screen
          name="Feed"
          component={FeedScreen}
          options={{
            tabBarIcon: ({ color, size }) => (
              <MaterialCommunityIcons name="view-grid" size={size} color={color} />
            ),
            tabBarLabel: 'Feed',
          }}
        />
        <Tab.Screen
          name="Profile"
          component={ProfileScreen}
          options={{
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="person" size={size} color={color} />
            ),
            tabBarLabel: 'My DANZ',
          }}
        />
        {userRole === 'facilitator' && (
          <Tab.Screen
            name="Create"
            component={EventTemplateScreen}
            options={{
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="add-circle" size={size} color={color} />
              ),
              tabBarLabel: 'Create',
            }}
          />
        )}
      </Tab.Navigator>
      <DanceStartModal 
        visible={showDanceModal} 
        onClose={() => setShowDanceModal(false)}
      />
    </>
  );
}

function MainApp() {
  const { state } = useApp();
  const isAuthenticated = state.isAuthenticated && state.user?.id;
  
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        presentation: 'modal',
      }}
    >
      {!isAuthenticated ? (
        <Stack.Screen name="Login" component={LoginScreen} />
      ) : (
        <Stack.Screen name="TabNavigator" component={MainTabs} />
      )}
      <Stack.Screen 
        name="EventDetails" 
        component={EventDetailsModal}
        options={{
          presentation: 'modal',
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
          presentation: 'fullScreenModal',
          gestureEnabled: false,
          animation: 'slide_from_bottom',
        }}
      />
      <Stack.Screen 
        name="EventTemplate" 
        component={EventTemplateScreen}
        options={{
          presentation: 'modal',
          gestureEnabled: true,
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
        name="EventRegistration" 
        component={EventRegistrationScreen}
        options={{
          presentation: 'modal',
          gestureEnabled: true,
        }}
      />
    </Stack.Navigator>
  );
}

function AppContent() {
  const { state, checkAndUpdateStreak, clearStreakModal } = useApp();
  const { theme } = useTheme();
  const [showSplash, setShowSplash] = React.useState(true);
  const [hasCheckedStreak, setHasCheckedStreak] = React.useState(false);
  
  // Initialize video player for splash screen (mobile only)
  const videoPlayer = Platform.OS === 'web' ? null : useVideoPlayer(require('./assets/DancingDanz.mp4'), (player) => {
    player.loop = true;
    player.muted = true;
    player.play();
  });

  React.useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 2500);
    
    // Initialize notifications
    notificationService.initialize().then((granted) => {
      console.log('Notifications initialized:', granted);
    });
    
    return () => clearTimeout(timer);
  }, []);

  // Check streak after splash screen and user is authenticated
  React.useEffect(() => {
    const hasUser = state.user?.id && state.user?.id !== 'demo-user';
    if (!showSplash && hasUser && !hasCheckedStreak && !state.isLoading) {
      // Delay streak check slightly to ensure smooth transition
      const streakTimer = setTimeout(() => {
        checkAndUpdateStreak();
        setHasCheckedStreak(true);
      }, 500);
      return () => clearTimeout(streakTimer);
    }
  }, [showSplash, state.user, hasCheckedStreak, state.isLoading, checkAndUpdateStreak]);

  // Show splash screen
  if (showSplash) {
    return (
      <View style={styles.splashContainer}>
        {Platform.OS === 'web' ? (
          <View style={StyleSheet.absoluteFill} />
        ) : (
          <VideoView
            player={videoPlayer}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
          />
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
          <Text style={[styles.tagline, { color: '#ffffff' }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
            Move. Connect. Earn.
          </Text>
          <View style={[styles.pulseDot, { backgroundColor: theme.colors.primary }]} />
        </View>
      </View>
    );
  }

  // Show loading state
  if (state.isLoading) {
    return (
      <LinearGradient colors={[theme.colors.background, theme.colors.surface]} style={styles.container}>
        <StatusBar style="light" />
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
            Loading your dance journey...
          </Text>
        </View>
      </LinearGradient>
    );
  }

  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <MainApp />
      <ThemePreviewOverlay />
      {state.streakModalData && (
        <StreakRewardModal
          visible={!!state.streakModalData}
          onClose={clearStreakModal}
          streakData={state.streakModalData}
        />
      )}
    </NavigationContainer>
  );
}

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export default function App() {
  return (
    <ThemeProvider>
      <AccessibilityProvider>
        <AppProvider>
          <AppContent />
        </AppProvider>
      </AccessibilityProvider>
    </ThemeProvider>
  );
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
});