import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';

// Context Providers
import { AppProvider, useApp } from './src/contexts/AppContext';
import { ThemeProvider, useTheme } from './src/contexts/ThemeContext';
import { AccessibilityProvider, useAccessibility } from './src/contexts/AccessibilityContext';

// Import screens
import { AuthScreen } from './src/screens/AuthScreen';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { ExploreScreen } from './src/screens/ExploreScreen';
import { MapScreen } from './src/screens/MapScreen';
import { FeedScreen } from './src/screens/FeedScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { CreateEventScreen } from './src/screens/CreateEventScreen';
import { EventDetailsModal } from './src/screens/EventDetailsModal';
import { SubscriptionScreen } from './src/screens/SubscriptionScreen';
import { FacilitatorSupportScreen } from './src/screens/FacilitatorSupportScreen';
import { CryptoPaymentScreen } from './src/screens/CryptoPaymentScreen';
import { AccessibilitySettingsScreen } from './src/screens/AccessibilitySettingsScreen';
import { DanceScreen } from './src/screens/DanceScreen';
import { DanceSessionScreen } from './src/screens/DanceSessionScreen';
import { ThemePreviewOverlay } from './src/components/ThemePreviewOverlay';
import { designSystem } from './src/styles/designSystem';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

function MainTabs() {
  const { state } = useApp();
  const { theme } = useTheme();
  const { fontSizes } = useAccessibility();
  const userRole = state.user?.role;

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          height: designSystem.layout.tabBarHeight,
          paddingBottom: designSystem.layout.isProMax ? 15 : 20,
          paddingTop: designSystem.layout.isProMax ? 8 : 10,
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textSecondary,
        tabBarLabelStyle: {
          fontSize: fontSizes.caption,
        },
        tabBarIconStyle: {
          marginTop: designSystem.layout.isProMax ? 2 : 4,
        },
      }}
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
        name="Explore"
        component={ExploreScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="search" size={size} color={color} />
          ),
          tabBarLabel: 'Explore',
        }}
      />
      <Tab.Screen
        name="Map"
        component={MapScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="location" size={size} color={color} />
          ),
          tabBarLabel: 'Map',
        }}
      />
      <Tab.Screen
        name="Feed"
        component={FeedScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="heart" size={size} color={color} />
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
          component={CreateEventScreen}
          options={{
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="add-circle" size={size} color={color} />
            ),
            tabBarLabel: 'Create',
          }}
        />
      )}
    </Tab.Navigator>
  );
}

function MainApp() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        presentation: 'modal',
      }}
    >
      <Stack.Screen name="MainTabs" component={MainTabs} />
      <Stack.Screen 
        name="EventDetails" 
        component={EventDetailsModal}
        options={{
          presentation: 'modal',
          gestureEnabled: true,
        }}
      />
      <Stack.Screen 
        name="Subscription" 
        component={SubscriptionScreen}
        options={{
          presentation: 'modal',
          gestureEnabled: true,
        }}
      />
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
        component={DanceSessionScreen}
        options={{
          presentation: 'fullScreenModal',
          gestureEnabled: false,
          animation: 'slide_from_bottom',
        }}
      />
    </Stack.Navigator>
  );
}

function AppContent() {
  const { state } = useApp();
  const { theme } = useTheme();
  const [showSplash, setShowSplash] = React.useState(true);

  React.useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 2500);
    return () => clearTimeout(timer);
  }, []);

  // Show splash screen
  if (showSplash) {
    return (
      <LinearGradient colors={[theme.colors.background, theme.colors.surface]} style={styles.container}>
        <StatusBar style="light" />
        <View style={styles.loading}>
          <View style={[styles.logo, { borderColor: theme.colors.primary, backgroundColor: theme.colors.primary + '20' }]}>
            <Text style={[styles.dollar, { color: theme.colors.primary }]}>$</Text>
            <Text style={[styles.danz, { color: theme.colors.text }]}>DANZ</Text>
          </View>
          <Text style={[styles.tagline, { color: theme.colors.textSecondary }]}>Move. Connect. Earn.</Text>
          <View style={[styles.pulseDot, { backgroundColor: theme.colors.primary }]} />
        </View>
      </LinearGradient>
    );
  }

  // Show loading state
  if (state.isLoading) {
    return (
      <LinearGradient colors={[theme.colors.background, theme.colors.surface]} style={styles.container}>
        <StatusBar style="light" />
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>Loading your dance journey...</Text>
        </View>
      </LinearGradient>
    );
  }

  return (
    <NavigationContainer>
      <StatusBar style="light" />
      {!state.isAuthenticated ? (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Auth" component={AuthScreen} />
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        </Stack.Navigator>
      ) : (
        <MainApp />
      )}
      <ThemePreviewOverlay />
    </NavigationContainer>
  );
}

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
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: 140,
    height: 140,
    borderRadius: 70,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    marginBottom: 32,
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 20,
  },
  dollar: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  danz: {
    fontSize: 36,
    fontWeight: 'bold',
    letterSpacing: 3,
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