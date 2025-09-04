import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { LinearGradientCompat as LinearGradient } from '../utils/platformUtils';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../contexts/ThemeContext';
import { designSystem } from '../styles/designSystem';

export const AuthScreen = ({ navigation }: any) => {
  const { theme } = useTheme();
  const {
    authenticated,
    loading,
    error,
    loginWithEmail,
    loginWithGoogle,
    loginWithWallet,
  } = useAuth();

  const [email, setEmail] = useState('');
  const [isEmailSent, setIsEmailSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (authenticated) {
      navigation.replace('Main');
    }
  }, [authenticated, navigation]);

  const handleEmailLogin = async () => {
    if (!email || !email.includes('@')) {
      Alert.alert('Invalid Email', 'Please enter a valid email address');
      return;
    }

    setIsLoading(true);
    try {
      await loginWithEmail(email);
      setIsEmailSent(true);
      Alert.alert(
        'Check Your Email',
        'We sent you a login link. Please check your email and click the link to continue.'
      );
    } catch (err) {
      Alert.alert('Login Failed', error || 'Failed to send login email');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      Alert.alert('Login Failed', error || 'Failed to login with Google');
    } finally {
      setIsLoading(false);
    }
  };

  const handleWalletLogin = async () => {
    setIsLoading(true);
    try {
      await loginWithWallet();
    } catch (err) {
      Alert.alert('Login Failed', error || 'Failed to connect wallet');
    } finally {
      setIsLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  return (
    <LinearGradient
      colors={[theme.background, theme.surface, theme.background]}
      style={styles.container}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.logoContainer}>
            <Text style={[styles.logo, { color: theme.primary }]}>DANZ</Text>
            <Text style={[styles.tagline, { color: theme.textSecondary }]}>
              Move. Connect. Earn.
            </Text>
          </View>

          <View style={styles.authContainer}>
            <Text style={[styles.title, { color: theme.text }]}>
              Welcome to DANZ
            </Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              Choose your login method
            </Text>

            {/* Google Login */}
            <TouchableOpacity
              style={[styles.authButton, { backgroundColor: theme.surface }]}
              onPress={handleGoogleLogin}
              disabled={isLoading}
            >
              <Ionicons name="logo-google" size={24} color="#DB4437" />
              <Text style={[styles.authButtonText, { color: theme.text }]}>
                Continue with Google
              </Text>
            </TouchableOpacity>

            {/* Email Login */}
            <View style={styles.emailSection}>
              <View style={styles.divider}>
                <View style={[styles.dividerLine, { backgroundColor: theme.border }]} />
                <Text style={[styles.dividerText, { color: theme.textSecondary }]}>
                  OR
                </Text>
                <View style={[styles.dividerLine, { backgroundColor: theme.border }]} />
              </View>

              {!isEmailSent ? (
                <>
                  <TextInput
                    style={[
                      styles.emailInput,
                      {
                        backgroundColor: theme.surface,
                        color: theme.text,
                        borderColor: theme.border,
                      },
                    ]}
                    placeholder="Enter your email"
                    placeholderTextColor={theme.textSecondary}
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />

                  <TouchableOpacity
                    style={[
                      styles.emailButton,
                      { backgroundColor: theme.primary },
                      isLoading && styles.disabledButton,
                    ]}
                    onPress={handleEmailLogin}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <ActivityIndicator size="small" color="#fff" />
                    ) : (
                      <>
                        <Ionicons name="mail-outline" size={20} color="#fff" />
                        <Text style={styles.emailButtonText}>
                          Continue with Email
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                </>
              ) : (
                <View style={[styles.successMessage, { backgroundColor: theme.surface }]}>
                  <Ionicons name="checkmark-circle" size={48} color={theme.success} />
                  <Text style={[styles.successTitle, { color: theme.text }]}>
                    Check Your Email!
                  </Text>
                  <Text style={[styles.successText, { color: theme.textSecondary }]}>
                    We've sent a login link to {email}
                  </Text>
                  <TouchableOpacity
                    style={[styles.resendButton, { borderColor: theme.primary }]}
                    onPress={() => {
                      setIsEmailSent(false);
                      setEmail('');
                    }}
                  >
                    <Text style={[styles.resendButtonText, { color: theme.primary }]}>
                      Try Different Email
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* Wallet Login (Future) */}
            <TouchableOpacity
              style={[styles.walletButton, { borderColor: theme.border }]}
              onPress={handleWalletLogin}
              disabled={isLoading}
            >
              <Ionicons name="wallet-outline" size={24} color={theme.textSecondary} />
              <Text style={[styles.walletButtonText, { color: theme.textSecondary }]}>
                Connect Wallet
              </Text>
              <View style={[styles.comingSoonBadge, { backgroundColor: theme.primary }]}>
                <Text style={styles.comingSoonText}>Soon</Text>
              </View>
            </TouchableOpacity>

            <Text style={[styles.terms, { color: theme.textSecondary }]}>
              By continuing, you agree to our Terms of Service and Privacy Policy
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 40,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logo: {
    fontSize: 48,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  tagline: {
    fontSize: 16,
    marginTop: 8,
  },
  authContainer: {
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 32,
  },
  authButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginBottom: 16,
  },
  authButtonText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 12,
  },
  emailSection: {
    marginTop: 8,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    marginHorizontal: 12,
    fontSize: 14,
  },
  emailInput: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    fontSize: 16,
    marginBottom: 12,
  },
  emailButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 16,
  },
  emailButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  disabledButton: {
    opacity: 0.6,
  },
  walletButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 8,
    position: 'relative',
  },
  walletButtonText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 12,
  },
  comingSoonBadge: {
    position: 'absolute',
    right: 16,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  comingSoonText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  successMessage: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 24,
    borderRadius: 16,
    marginVertical: 20,
  },
  successTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  successText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
  resendButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderRadius: 8,
  },
  resendButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  terms: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 24,
    lineHeight: 18,
  },
});