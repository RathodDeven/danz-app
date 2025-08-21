// Authentication Screen - Login & Registration
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
  Dimensions,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { designSystem } from '../styles/designSystem';
import { useApp } from '../contexts/AppContext';
import { GradientButton } from '../components/ui/AnimatedComponents';
import { scale, verticalScale, moderateScale } from '../styles/responsive';

const { height } = Dimensions.get('window');

interface AuthScreenProps {
  navigation?: any;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ navigation }) => {
  const { login, register, state } = useApp();

  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };


  const handleSubmit = async () => {
    // Validation
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (!validateEmail(email)) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    if (!isLogin) {
      if (!name) {
        Alert.alert('Error', 'Please enter your name');
        return;
      }
      if (password !== confirmPassword) {
        Alert.alert('Error', 'Passwords do not match');
        return;
      }
      if (password.length < 6) {
        Alert.alert('Error', 'Password must be at least 6 characters');
        return;
      }
    }

    try {
      if (isLogin) {
        await login(email, password);
        // User will be redirected to main app automatically via AppContext
      } else {
        // Register the user first
        const result = await register(name, email, password);
        
        // Check if registration was successful
        if (!result || !result.user) {
          Alert.alert('Registration Error', 'Failed to create account. Please try again.');
          return;
        }
        
        // Show welcome message
        Alert.alert(
          'Welcome to DANZ! 🎉',
          'You\'ve received 1000 $DANZ as a welcome bonus!',
          [{ text: 'Let\'s Dance!', style: 'default' }]
        );
        
        // Navigate to onboarding for new users
        if (navigation) {
          navigation.navigate('Onboarding');
        }
      }
    } catch (error) {
      Alert.alert('Error', isLogin ? 'Login failed' : 'Registration failed');
    }
  };

  return (
    <LinearGradient
      colors={designSystem.colors.gradients.dark}
      style={styles.container}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.content}>
          {/* Logo */}
          <View style={styles.logoContainer}>
            <Image 
              source={require('../../assets/DANZ LOGO.png')}
              style={styles.logoImage}
              resizeMode="contain"
            />
            <Text style={styles.tagline}>Move. Connect. Earn.</Text>
          </View>

          {/* Form Container */}
          <View style={styles.formContainer}>
            {/* Tabs */}
            <View style={styles.tabs}>
              <TouchableOpacity
                style={[styles.tab, isLogin && styles.activeTab]}
                onPress={() => setIsLogin(true)}
              >
                <Text style={[styles.tabText, isLogin && styles.activeTabText]}>
                  Login
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.tab, !isLogin && styles.activeTab]}
                onPress={() => setIsLogin(false)}
              >
                <Text style={[styles.tabText, !isLogin && styles.activeTabText]}>
                  Sign Up
                </Text>
              </TouchableOpacity>
            </View>

            {/* Form Fields */}
            <View style={styles.form}>
              {!isLogin && (
                <View style={styles.inputContainer}>
                  <Ionicons
                    name="person-outline"
                    size={20}
                    color={designSystem.colors.textSecondary}
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Full Name"
                    placeholderTextColor={designSystem.colors.textSecondary}
                    value={name}
                    onChangeText={setName}
                    autoCapitalize="words"
                  />
                </View>
              )}

              <View style={styles.inputContainer}>
                <Ionicons
                  name="mail-outline"
                  size={20}
                  color={designSystem.colors.textSecondary}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Email Address"
                  placeholderTextColor={designSystem.colors.textSecondary}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>

              <View style={styles.inputContainer}>
                <Ionicons
                  name="lock-closed-outline"
                  size={20}
                  color={designSystem.colors.textSecondary}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Password"
                  placeholderTextColor={designSystem.colors.textSecondary}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  style={styles.eyeIcon}
                >
                  <Ionicons
                    name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                    size={20}
                    color={designSystem.colors.textSecondary}
                  />
                </TouchableOpacity>
              </View>

              {!isLogin && (
                <View style={styles.inputContainer}>
                  <Ionicons
                    name="lock-closed-outline"
                    size={20}
                    color={designSystem.colors.textSecondary}
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Confirm Password"
                    placeholderTextColor={designSystem.colors.textSecondary}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry={!showPassword}
                  />
                </View>
              )}


              {isLogin && (
                <TouchableOpacity style={styles.forgotPassword}>
                  <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
                </TouchableOpacity>
              )}

              {/* Submit Button */}
              <TouchableOpacity
                onPress={handleSubmit}
                disabled={state.isLoading}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={designSystem.colors.gradients.primary}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.submitButton}
                >
                  {state.isLoading ? (
                    <ActivityIndicator color={designSystem.colors.text} />
                  ) : (
                    <Text style={styles.submitButtonText}>
                      {isLogin ? 'Login' : 'Create Account'}
                    </Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>

              {/* Social Login - Simplified */}
              {isLogin && (
                <>
                  <View style={styles.divider}>
                    <View style={styles.dividerLine} />
                    <Text style={styles.dividerText}>OR</Text>
                    <View style={styles.dividerLine} />
                  </View>

                  <View style={styles.socialButtons}>
                    <TouchableOpacity style={styles.socialButton}>
                      <Ionicons name="logo-google" size={20} color={designSystem.colors.text} />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.socialButton}>
                      <Ionicons name="logo-apple" size={20} color={designSystem.colors.text} />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.socialButton}>
                      <Ionicons name="logo-facebook" size={20} color={designSystem.colors.text} />
                    </TouchableOpacity>
                  </View>
                </>
              )}
            </View>
          </View>

          {/* Compact Benefits for Sign Up */}
          {!isLogin && (
            <View style={styles.benefitsCompact}>
              <Text style={styles.benefitCompact}>
                <Ionicons name="checkmark-circle" size={14} color={designSystem.colors.success} />
                {' '}1000 $DANZ bonus • Full access • Exclusive rewards
              </Text>
            </View>
          )}

          {/* Terms - Smaller */}
          <Text style={styles.termsCompact}>
            By continuing, you agree to our Terms & Privacy
          </Text>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: scale(20),
    paddingTop: Platform.OS === 'ios' ? verticalScale(50) : verticalScale(30),
    justifyContent: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: verticalScale(20),
  },
  logoImage: {
    width: scale(100),
    height: scale(100),
    marginBottom: verticalScale(10),
  },
  tagline: {
    fontSize: moderateScale(14),
    color: designSystem.colors.textSecondary,
  },
  formContainer: {
    backgroundColor: designSystem.colors.surface,
    borderRadius: scale(20),
    padding: scale(16),
    marginBottom: verticalScale(10),
  },
  tabs: {
    flexDirection: 'row',
    marginBottom: verticalScale(12),
    backgroundColor: designSystem.colors.background,
    borderRadius: scale(25),
    padding: scale(3),
  },
  tab: {
    flex: 1,
    paddingVertical: verticalScale(10),
    alignItems: 'center',
    borderRadius: scale(25),
  },
  activeTab: {
    backgroundColor: designSystem.colors.surface,
  },
  tabText: {
    fontSize: moderateScale(14),
    color: designSystem.colors.textSecondary,
    fontWeight: '600',
  },
  activeTabText: {
    color: designSystem.colors.text,
  },
  form: {
    gap: verticalScale(8),
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: designSystem.colors.background,
    borderRadius: scale(12),
    paddingHorizontal: scale(12),
    height: verticalScale(45),
    marginBottom: verticalScale(8),
  },
  inputIcon: {
    marginRight: scale(8),
  },
  input: {
    flex: 1,
    fontSize: moderateScale(14),
    color: designSystem.colors.text,
  },
  eyeIcon: {
    padding: scale(8),
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: verticalScale(8),
  },
  forgotPasswordText: {
    fontSize: moderateScale(12),
    color: designSystem.colors.primary,
  },
  submitButton: {
    paddingVertical: verticalScale(12),
    borderRadius: scale(25),
    alignItems: 'center',
    marginTop: verticalScale(8),
  },
  submitButtonText: {
    fontSize: moderateScale(16),
    color: designSystem.colors.text,
    fontWeight: 'bold',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: verticalScale(12),
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: designSystem.colors.textTertiary,
    opacity: 0.3,
  },
  dividerText: {
    marginHorizontal: scale(10),
    fontSize: moderateScale(11),
    color: designSystem.colors.textSecondary,
  },
  socialButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: scale(15),
  },
  socialButton: {
    width: scale(42),
    height: scale(42),
    borderRadius: scale(21),
    backgroundColor: designSystem.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  benefitsCompact: {
    backgroundColor: `${designSystem.colors.primary}10`,
    borderRadius: scale(12),
    paddingVertical: verticalScale(8),
    paddingHorizontal: scale(12),
    marginBottom: verticalScale(10),
  },
  benefitCompact: {
    fontSize: moderateScale(11),
    color: designSystem.colors.textSecondary,
    textAlign: 'center',
  },
  termsCompact: {
    fontSize: moderateScale(10),
    color: designSystem.colors.textSecondary,
    textAlign: 'center',
    marginTop: verticalScale(5),
  },
});