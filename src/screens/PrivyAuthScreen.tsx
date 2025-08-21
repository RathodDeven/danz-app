import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Dimensions,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { designSystem } from '../styles/designSystem';
import { useApp } from '../contexts/AppContext';
import { GradientButton } from '../components/ui/AnimatedComponents';
import { scale, verticalScale, moderateScale } from '../styles/responsive';
import { usePrivy, useWallets } from '@privy-io/expo';
import { PrivyAuthService } from '../services/privyAuth';

const { height } = Dimensions.get('window');

interface PrivyAuthScreenProps {
  navigation?: any;
}

export const PrivyAuthScreen: React.FC<PrivyAuthScreenProps> = ({ navigation }) => {
  const { login: appLogin } = useApp();
  const [isLoading, setIsLoading] = useState(false);
  
  const { 
    login, 
    logout, 
    ready, 
    authenticated, 
    user,
  } = usePrivy();
  
  const { wallets } = useWallets();

  // Auto-sync with Supabase when Privy auth changes
  useEffect(() => {
    if (authenticated && user) {
      handlePrivyAuthentication();
    }
  }, [authenticated, user]);

  const handlePrivyAuthentication = async () => {
    try {
      setIsLoading(true);
      
      // Sync with Supabase
      const supabaseUser = await PrivyAuthService.handlePrivyLogin(user);
      
      if (supabaseUser) {
        // Update app context with user data
        await appLogin(supabaseUser.email, '', supabaseUser);
        
        // Check for wallet
        if (wallets && wallets.length > 0) {
          const wallet = wallets[0];
          await PrivyAuthService.linkWallet(
            supabaseUser.id,
            wallet.address,
            wallet.chainType || 'ethereum'
          );
        }
        
        Alert.alert(
          'Welcome to DANZ! 🎉',
          'You\'ve received 1000 $DANZ as a welcome bonus!',
          [{ text: 'Let\'s Dance!', style: 'default' }]
        );
        
        // Navigate to main app
        if (navigation) {
          navigation.navigate('TabNavigator');
        }
      }
    } catch (error) {
      console.error('Error syncing with Supabase:', error);
      Alert.alert('Error', 'Failed to complete authentication. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async () => {
    try {
      setIsLoading(true);
      await login();
    } catch (error) {
      console.error('Login error:', error);
      Alert.alert('Login Failed', 'Please try again');
    } finally {
      setIsLoading(false);
    }
  };

  const handleWalletConnect = async () => {
    try {
      setIsLoading(true);
      // Privy will handle wallet connection through its UI
      await login();
    } catch (error) {
      console.error('Wallet connection error:', error);
      Alert.alert('Connection Failed', 'Please try again');
    } finally {
      setIsLoading(false);
    }
  };

  if (!ready) {
    return (
      <LinearGradient
        colors={[designSystem.colors.background, designSystem.colors.surface]}
        style={styles.container}
      >
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={designSystem.colors.primary} />
          <Text style={styles.loadingText}>Initializing...</Text>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={[designSystem.colors.background, designSystem.colors.surface]}
      style={styles.container}
    >
      <View style={styles.content}>
        {/* Logo and Branding */}
        <View style={styles.logoContainer}>
          <Image
            source={require('../../assets/DANZ LOGO.png')}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.title}>DANZ</Text>
          <Text style={styles.subtitle}>Move. Connect. Earn.</Text>
        </View>

        {/* Auth Options */}
        <View style={styles.authContainer}>
          <Text style={styles.sectionTitle}>Get Started</Text>
          
          {/* Primary Login Button */}
          <GradientButton
            onPress={handleLogin}
            disabled={isLoading}
            style={styles.primaryButton}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <Ionicons name="mail" size={20} color="#FFFFFF" style={styles.buttonIcon} />
                <Text style={styles.primaryButtonText}>Continue with Email</Text>
              </>
            )}
          </GradientButton>

          {/* Divider */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>OR</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Social Login Options */}
          <TouchableOpacity
            style={styles.socialButton}
            onPress={handleLogin}
            disabled={isLoading}
          >
            <Image
              source={{ uri: 'https://www.google.com/favicon.ico' }}
              style={styles.socialIcon}
            />
            <Text style={styles.socialButtonText}>Continue with Google</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.socialButton}
            onPress={handleLogin}
            disabled={isLoading}
          >
            <Ionicons name="logo-twitter" size={20} color="#1DA1F2" />
            <Text style={styles.socialButtonText}>Continue with Twitter</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.socialButton}
            onPress={handleLogin}
            disabled={isLoading}
          >
            <MaterialCommunityIcons name="discord" size={20} color="#5865F2" />
            <Text style={styles.socialButtonText}>Continue with Discord</Text>
          </TouchableOpacity>

          {/* Wallet Connect */}
          <TouchableOpacity
            style={[styles.walletButton, isLoading && styles.disabledButton]}
            onPress={handleWalletConnect}
            disabled={isLoading}
          >
            <LinearGradient
              colors={['rgba(255, 110, 199, 0.1)', 'rgba(185, 103, 255, 0.1)']}
              style={styles.walletButtonGradient}
            >
              <Ionicons name="wallet" size={20} color={designSystem.colors.primary} />
              <Text style={styles.walletButtonText}>Connect Wallet</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Benefits */}
        <View style={styles.benefitsContainer}>
          <View style={styles.benefit}>
            <Text style={styles.benefitIcon}>💃</Text>
            <Text style={styles.benefitText}>Dance & Earn</Text>
          </View>
          <View style={styles.benefit}>
            <Text style={styles.benefitIcon}>🎯</Text>
            <Text style={styles.benefitText}>Join Events</Text>
          </View>
          <View style={styles.benefit}>
            <Text style={styles.benefitIcon}>💰</Text>
            <Text style={styles.benefitText}>Get Rewards</Text>
          </View>
        </View>

        {/* Terms */}
        <Text style={styles.terms}>
          By continuing, you agree to our Terms of Service and Privacy Policy
        </Text>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: designSystem.colors.textSecondary,
    fontSize: moderateScale(14),
    marginTop: verticalScale(10),
  },
  content: {
    flex: 1,
    paddingHorizontal: scale(24),
    paddingTop: verticalScale(60),
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: verticalScale(40),
  },
  logo: {
    width: scale(80),
    height: scale(80),
    marginBottom: verticalScale(16),
  },
  title: {
    fontSize: moderateScale(32),
    fontWeight: 'bold',
    color: designSystem.colors.text,
    marginBottom: verticalScale(8),
  },
  subtitle: {
    fontSize: moderateScale(16),
    color: designSystem.colors.textSecondary,
  },
  authContainer: {
    marginBottom: verticalScale(30),
  },
  sectionTitle: {
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: designSystem.colors.text,
    marginBottom: verticalScale(20),
  },
  primaryButton: {
    marginBottom: verticalScale(16),
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: moderateScale(16),
    fontWeight: '600',
  },
  buttonIcon: {
    marginRight: scale(8),
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: verticalScale(20),
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: designSystem.colors.border,
  },
  dividerText: {
    color: designSystem.colors.textSecondary,
    fontSize: moderateScale(12),
    marginHorizontal: scale(16),
  },
  socialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: designSystem.colors.surface,
    borderRadius: scale(12),
    padding: scale(14),
    marginBottom: verticalScale(12),
    borderWidth: 1,
    borderColor: designSystem.colors.border,
  },
  socialIcon: {
    width: 20,
    height: 20,
    marginRight: scale(8),
  },
  socialButtonText: {
    color: designSystem.colors.text,
    fontSize: moderateScale(14),
    fontWeight: '500',
  },
  walletButton: {
    marginTop: verticalScale(8),
    borderRadius: scale(12),
    overflow: 'hidden',
  },
  walletButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: scale(14),
  },
  walletButtonText: {
    color: designSystem.colors.primary,
    fontSize: moderateScale(14),
    fontWeight: '600',
    marginLeft: scale(8),
  },
  disabledButton: {
    opacity: 0.5,
  },
  benefitsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: verticalScale(30),
  },
  benefit: {
    alignItems: 'center',
  },
  benefitIcon: {
    fontSize: moderateScale(24),
    marginBottom: verticalScale(4),
  },
  benefitText: {
    color: designSystem.colors.textSecondary,
    fontSize: moderateScale(12),
  },
  terms: {
    color: designSystem.colors.textSecondary,
    fontSize: moderateScale(11),
    textAlign: 'center',
    lineHeight: moderateScale(16),
  },
});