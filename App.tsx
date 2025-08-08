import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

// Import the new screens
import { DashboardResponsive } from './src/screens/DashboardResponsive';
import { MovementTrackingScreen } from './src/screens/MovementTrackingScreen';
import { EventsScreen } from './src/screens/EventsScreen';
import { WaitlistScreen } from './src/screens/WaitlistScreen';
import { designSystem } from './src/styles/designSystem';

const Tab = createBottomTabNavigator();

function MainApp() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: designSystem.colors.surface,
          borderTopColor: 'rgba(255, 255, 255, 0.1)',
          height: designSystem.layout.tabBarHeight,
          paddingBottom: designSystem.layout.isProMax ? 15 : 20,
          paddingTop: designSystem.layout.isProMax ? 8 : 10,
        },
        tabBarActiveTintColor: designSystem.colors.primary,
        tabBarInactiveTintColor: designSystem.colors.textSecondary,
        tabBarLabelStyle: {
          fontSize: designSystem.layout.isProMax ? 11 : 12,
        },
        tabBarIconStyle: {
          marginTop: designSystem.layout.isProMax ? 2 : 4,
        },
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardResponsive}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Dance"
        component={MovementTrackingScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="dance" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Events"
        component={EventsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="calendar" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={WaitlistScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  const [screen, setScreen] = React.useState('loading');
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);

  React.useEffect(() => {
    if (screen === 'loading') {
      const timer = setTimeout(() => setScreen('waitlist'), 3000);
      return () => clearTimeout(timer);
    }
  }, [screen]);

  if (screen === 'loading') {
    return (
      <LinearGradient colors={['#1a1a2e', '#0f0f1e']} style={styles.container}>
        <StatusBar style="light" />
        <View style={styles.loading}>
          <View style={styles.logo}>
            <Text style={styles.dollar}>$</Text>
            <Text style={styles.danz}>DANZ</Text>
          </View>
          <Text style={styles.tagline}>Move. Connect. Earn.</Text>
        </View>
      </LinearGradient>
    );
  }

  // Show main app if authenticated, otherwise show onboarding
  if (isAuthenticated) {
    return (
      <NavigationContainer>
        <MainApp />
      </NavigationContainer>
    );
  }

  return (
    <LinearGradient colors={['#1a1a2e', '#0f0f1e']} style={styles.container}>
      <StatusBar style="light" />
      <View style={styles.content}>
        <Text style={styles.title}>Join the Movement</Text>
        <Text style={styles.subtitle}>Be among the first to earn rewards for dancing</Text>
        
        <TouchableOpacity 
          style={styles.button}
          onPress={() => setIsAuthenticated(true)}
        >
          <LinearGradient
            colors={['#ff6ec7', '#b967ff']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.buttonGradient}
          >
            <Text style={styles.buttonText}>Explore Demo</Text>
          </LinearGradient>
        </TouchableOpacity>

        <View style={styles.stats}>
          <Text style={styles.statNumber}>5,234</Text>
          <Text style={styles.statLabel}>People waiting</Text>
        </View>
      </View>
    </LinearGradient>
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
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#16213e',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#ff6ec7',
    marginBottom: 20,
  },
  dollar: {
    fontSize: 24,
    color: '#ff6ec7',
    fontWeight: 'bold',
  },
  danz: {
    fontSize: 28,
    color: '#ffffff',
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  tagline: {
    fontSize: 18,
    color: '#94a3b8',
    marginTop: 20,
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    color: '#ffffff',
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#94a3b8',
    textAlign: 'center',
    marginBottom: 40,
  },
  button: {
    width: '100%',
    marginBottom: 30,
  },
  buttonGradient: {
    paddingVertical: 16,
    borderRadius: 999,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 18,
    color: '#ffffff',
    fontWeight: 'bold',
  },
  stats: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    color: '#ff6ec7',
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 4,
  },
});