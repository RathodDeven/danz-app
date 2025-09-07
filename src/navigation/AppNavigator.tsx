import { Ionicons } from '@expo/vector-icons'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { NavigationContainer } from '@react-navigation/native'
import { createStackNavigator } from '@react-navigation/stack'
import { useEffect } from 'react'
import { LoadingScreen } from '../components/LoadingScreen'
import { AuthScreen } from '../screens/AuthScreen'
import { DashboardScreen } from '../screens/DashboardScreen'
import { EditProfileScreen } from '../screens/EditProfileScreen'
import { EventDetailsScreen } from '../screens/EventDetailsScreen'
import { EventsScreen } from '../screens/EventsScreen'
import { FeedScreen } from '../screens/FeedScreen'
import { NotificationPermissionScreen } from '../screens/NotificationPermissionScreen'
import { OnboardingScreen } from '../screens/OnboardingScreen'
import { SubscriptionScreen } from '../screens/SubscriptionScreen'
import { UserScreen } from '../screens/UserScreen'
import { WaitlistScreen } from '../screens/WaitlistScreen'
import { theme } from '../styles/theme'

export type RootStackParamList = {
  Loading: undefined
  Waitlist: undefined
  NotificationPermission: undefined
  Subscription: undefined
  CryptoPayment: { paymentData: any }
  Home: undefined
  Auth: undefined
  Onboarding: undefined
  TabNavigator: undefined
  EditProfile: undefined
  EventDetails: { eventId: string }
}

export type TabParamList = {
  Dashboard: undefined
  Feed: undefined
  Events: undefined
  Profile: undefined
}

const Stack = createStackNavigator<RootStackParamList>()
const Tab = createBottomTabNavigator<TabParamList>()

// Loading screen wrapper that auto-navigates
const LoadingScreenWrapper = ({ navigation }: any) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.navigate('Waitlist')
    }, 3000) // Show loading for 3 seconds

    return () => clearTimeout(timer)
  }, [navigation])

  return <LoadingScreen />
}

// Tab Navigator Component
const TabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home'

          if (route.name === 'Dashboard') {
            iconName = focused ? 'home' : 'home-outline'
          } else if (route.name === 'Feed') {
            iconName = focused ? 'newspaper' : 'newspaper-outline'
          } else if (route.name === 'Events') {
            iconName = focused ? 'calendar' : 'calendar-outline'
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline'
          }

          return <Ionicons name={iconName} size={size} color={color} />
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textSecondary,
        tabBarStyle: {
          backgroundColor: theme.colors.background,
          borderTopColor: theme.colors.surface,
        },
        headerShown: false,
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Feed" component={FeedScreen} />
      <Tab.Screen name="Events" component={EventsScreen} />
      <Tab.Screen name="Profile" component={UserScreen} />
    </Tab.Navigator>
  )
}

export const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Loading"
        screenOptions={{
          headerShown: false,
          cardStyle: { backgroundColor: theme.colors.background },
          gestureEnabled: true,
        }}
      >
        <Stack.Screen name="Loading" component={LoadingScreenWrapper} />
        <Stack.Screen name="Waitlist" component={WaitlistScreen} />
        <Stack.Screen name="NotificationPermission" component={NotificationPermissionScreen} />
        <Stack.Screen name="Subscription" component={SubscriptionScreen} />
        <Stack.Screen name="Auth" component={AuthScreen} />
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen name="TabNavigator" component={TabNavigator} />
        <Stack.Screen name="EditProfile" component={EditProfileScreen} />
        <Stack.Screen name="EventDetails" component={EventDetailsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  )
}
