import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { hs, vs, fs, ms } from '../utils/responsive';
import { authService } from '../services/supabase';
import { useApp } from '../contexts/AppContext';

export const LoginScreen: React.FC = () => {
  const navigation = useNavigation();
  const { login, register } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleAuth = async () => {
    if (!email || !password || (isSignUp && !name)) {
      Alert.alert('Missing Info', 'Please fill in all fields');
      return;
    }

    setIsLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    
    try {
      let result;
      if (isSignUp) {
        result = await register(name, email, password);
        if (result.success) {
          Alert.alert('Welcome to DANZ!', 'Your account has been created successfully.');
          setIsSignUp(false);
          // Auto-login after signup
          const loginResult = await login(email, password);
          if (loginResult.success) {
            // Navigation will be handled by AppContext state change
          }
        } else {
          Alert.alert('Registration Failed', result.error || 'Please try again');
        }
      } else {
        result = await login(email, password);
        if (result.success) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          // Navigation will be handled by AppContext state change
        } else {
          Alert.alert('Login Failed', result.error || 'Invalid email or password');
        }
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  // Remove skip/demo functionality - require real authentication
  // If you want to keep a demo mode, you can uncomment this:
  /*
  const handleSkip = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // Use demo credentials
    login('demo@danz.app', 'demo123');
  };
  */

  return (
    <LinearGradient
      colors={['#1A0033', '#2D1B69', '#0A0033']}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <View style={styles.header}>
            <Text style={styles.title}>DANZ</Text>
            <Text style={styles.subtitle}>Move to Earn</Text>
          </View>

          <BlurView intensity={20} tint="dark" style={styles.formContainer}>
            <Text style={styles.formTitle}>
              {isSignUp ? 'Create Account' : 'Welcome Back'}
            </Text>

            {isSignUp && (
              <View style={styles.inputContainer}>
                <Ionicons name="person-outline" size={20} color="rgba(255,255,255,0.5)" />
                <TextInput
                  style={styles.input}
                  placeholder="Name"
                  placeholderTextColor="rgba(255,255,255,0.3)"
                  value={name}
                  onChangeText={setName}
                  autoCapitalize="words"
                />
              </View>
            )}

            <View style={styles.inputContainer}>
              <Ionicons name="mail-outline" size={20} color="rgba(255,255,255,0.5)" />
              <TextInput
                style={styles.input}
                placeholder="Email"
                placeholderTextColor="rgba(255,255,255,0.3)"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputContainer}>
              <Ionicons name="lock-closed-outline" size={20} color="rgba(255,255,255,0.5)" />
              <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor="rgba(255,255,255,0.3)"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Ionicons 
                  name={showPassword ? "eye-outline" : "eye-off-outline"} 
                  size={20} 
                  color="rgba(255,255,255,0.5)" 
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.authButton}
              onPress={handleAuth}
              disabled={isLoading}
            >
              <LinearGradient
                colors={['#FF6B6B', '#FF1493', '#B967FF']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.authButtonGradient}
              >
                {isLoading ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text style={styles.authButtonText}>
                    {isSignUp ? 'Sign Up' : 'Sign In'}
                  </Text>
                )}
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.switchButton}
              onPress={() => setIsSignUp(!isSignUp)}
            >
              <Text style={styles.switchText}>
                {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
                <Text style={styles.switchTextBold}>
                  {isSignUp ? 'Sign In' : 'Sign Up'}
                </Text>
              </Text>
            </TouchableOpacity>
          </BlurView>
          
          {/* Guest mode removed - authentication required */}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: hs(24),
  },
  header: {
    alignItems: 'center',
    marginBottom: vs(40),
  },
  title: {
    fontSize: fs(48),
    fontWeight: '900',
    color: 'white',
    letterSpacing: 4,
  },
  subtitle: {
    fontSize: fs(16),
    color: 'rgba(255,255,255,0.6)',
    marginTop: vs(8),
    letterSpacing: 2,
  },
  formContainer: {
    borderRadius: ms(24),
    padding: ms(24),
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  formTitle: {
    fontSize: fs(24),
    fontWeight: '700',
    color: 'white',
    marginBottom: vs(24),
    textAlign: 'center',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: ms(12),
    paddingHorizontal: hs(16),
    marginBottom: vs(16),
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  input: {
    flex: 1,
    paddingVertical: vs(16),
    paddingHorizontal: hs(12),
    fontSize: fs(16),
    color: 'white',
  },
  authButton: {
    marginTop: vs(8),
    borderRadius: ms(12),
    overflow: 'hidden',
  },
  authButtonGradient: {
    paddingVertical: vs(16),
    alignItems: 'center',
  },
  authButtonText: {
    fontSize: fs(16),
    fontWeight: '700',
    color: 'white',
    letterSpacing: 1,
  },
  switchButton: {
    marginTop: vs(16),
    alignItems: 'center',
  },
  switchText: {
    fontSize: fs(14),
    color: 'rgba(255,255,255,0.6)',
  },
  switchTextBold: {
    fontWeight: '700',
    color: '#FF1493',
  },
  skipButton: {
    marginTop: vs(32),
    alignItems: 'center',
  },
  skipText: {
    fontSize: fs(14),
    color: 'rgba(255,255,255,0.4)',
    textDecorationLine: 'underline',
  },
});