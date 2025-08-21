import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { LoadingScreen } from '../components/LoadingScreen';
import { WaitlistScreen } from '../screens/WaitlistScreen';
import { NotificationPermissionScreen } from '../screens/NotificationPermissionScreen';
import { SubscriptionScreen } from '../screens/SubscriptionScreen';
import { AuthScreen } from '../screens/AuthScreen';
import { theme } from '../styles/theme';

export type RootStackParamList = {
  Loading: undefined;
  Waitlist: undefined;
  NotificationPermission: undefined;
  Subscription: undefined;
  CryptoPayment: { paymentData: any };
  Home: undefined;
  Auth: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

// Loading screen wrapper that auto-navigates
const LoadingScreenWrapper = ({ navigation }: any) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.navigate('Waitlist');
    }, 3000); // Show loading for 3 seconds

    return () => clearTimeout(timer);
  }, [navigation]);

  return <LoadingScreen />;
};

export const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Loading"
        screenOptions={{
          headerShown: false,
          cardStyle: { backgroundColor: theme.colors.background },
          animationEnabled: true,
          gestureEnabled: true,
        }}
      >
        <Stack.Screen name="Loading" component={LoadingScreenWrapper} />
        <Stack.Screen name="Waitlist" component={WaitlistScreen} />
        <Stack.Screen name="NotificationPermission" component={NotificationPermissionScreen} />
        <Stack.Screen name="Subscription" component={SubscriptionScreen} />
        <Stack.Screen name="Auth" component={AuthScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};