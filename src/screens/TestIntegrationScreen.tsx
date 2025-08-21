import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { usePrivy } from '@privy-io/expo';
import { useStripe } from '@stripe/stripe-react-native';
import { designSystem } from '../styles/designSystem';

export const TestIntegrationScreen = () => {
  const { ready: privyReady, authenticated, user } = usePrivy();
  const { initPaymentSheet } = useStripe();

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.title}>Integration Status</Text>
        
        <View style={styles.statusItem}>
          <Text style={styles.label}>Privy SDK:</Text>
          <Text style={[styles.value, privyReady ? styles.success : styles.error]}>
            {privyReady ? '✓ Ready' : '✗ Not Ready'}
          </Text>
        </View>
        
        <View style={styles.statusItem}>
          <Text style={styles.label}>Privy Auth:</Text>
          <Text style={[styles.value, authenticated ? styles.success : styles.warning]}>
            {authenticated ? '✓ Authenticated' : '⚠ Not Authenticated'}
          </Text>
        </View>
        
        <View style={styles.statusItem}>
          <Text style={styles.label}>Privy User:</Text>
          <Text style={styles.value}>
            {user ? user.id.substring(0, 10) + '...' : 'No User'}
          </Text>
        </View>
        
        <View style={styles.statusItem}>
          <Text style={styles.label}>Stripe SDK:</Text>
          <Text style={[styles.value, styles.success]}>
            {initPaymentSheet ? '✓ Ready' : '✗ Not Ready'}
          </Text>
        </View>
        
        <View style={styles.statusItem}>
          <Text style={styles.label}>Backend URL:</Text>
          <Text style={styles.value}>
            {process.env.EXPO_PUBLIC_BACKEND_URL || 'Not Set'}
          </Text>
        </View>
      </View>
      
      <View style={styles.section}>
        <Text style={styles.title}>Environment Variables</Text>
        
        <View style={styles.statusItem}>
          <Text style={styles.label}>Stripe Key:</Text>
          <Text style={styles.value}>
            {process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY ? '✓ Set' : '✗ Missing'}
          </Text>
        </View>
        
        <View style={styles.statusItem}>
          <Text style={styles.label}>Privy App ID:</Text>
          <Text style={styles.value}>
            {process.env.EXPO_PUBLIC_PRIVY_APP_ID ? '✓ Set' : '✗ Missing'}
          </Text>
        </View>
        
        <View style={styles.statusItem}>
          <Text style={styles.label}>Supabase URL:</Text>
          <Text style={styles.value}>
            {process.env.EXPO_PUBLIC_SUPABASE_URL ? '✓ Set' : '✗ Missing'}
          </Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: designSystem.colors.background,
    padding: 20,
  },
  section: {
    backgroundColor: designSystem.colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: designSystem.colors.text,
    marginBottom: 16,
  },
  statusItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: designSystem.colors.border,
  },
  label: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
  },
  value: {
    fontSize: 14,
    color: designSystem.colors.text,
    fontWeight: '500',
  },
  success: {
    color: designSystem.colors.success,
  },
  error: {
    color: designSystem.colors.error,
  },
  warning: {
    color: '#FFA500',
  },
});