import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { LoadingScreen } from './src/components/LoadingScreen';
import { WaitlistScreen } from './src/screens/WaitlistScreen';
import { NotificationPermissionScreen } from './src/screens/NotificationPermissionScreen';
import { SubscriptionScreen } from './src/screens/SubscriptionScreen';
import { theme } from './src/styles/theme';

const Stack = createStackNavigator();

export default function App() {
  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Loading"
          screenOptions={{
            headerShown: false,
            cardStyle: { backgroundColor: theme.colors.background },
          }}
        >
          <Stack.Screen 
            name="Loading" 
            component={LoadingScreen}
            options={{
              animationEnabled: false,
            }}
          />
          <Stack.Screen 
            name="Waitlist" 
            component={WaitlistScreen}
          />
          <Stack.Screen 
            name="NotificationPermission" 
            component={NotificationPermissionScreen}
          />
          <Stack.Screen 
            name="Subscription" 
            component={SubscriptionScreen}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
});