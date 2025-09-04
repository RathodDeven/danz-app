import { useState, useEffect } from 'react';
import { usePrivy } from '@privy-io/expo';
import { PrivySupabaseAuthService } from '../services/privySupabaseAuth';
import { useApp } from '../contexts/AppContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authAPI, profileAPI, walletAPI } from '../services/api';

interface UnifiedAuthHook {
  // Auth states
  isAuthenticated: boolean;
  isLoading: boolean;
  user: any;
  
  // Auth methods
  loginWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  loginWithWallet: () => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  
  // Wallet info
  wallets: any[];
  primaryWallet: any;
}

/**
 * Unified authentication hook that combines Privy and backend API
 * Handles all authentication flows and ensures data consistency
 */
export const useUnifiedAuth = (): UnifiedAuthHook => {
  const { state, dispatch } = useApp();
  const [isLoading, setIsLoading] = useState(false);
  
  // Privy hooks
  const privy = usePrivy();
  const privyUser = privy.user;
  const privyLogin = async () => {
    console.log('Privy login should be handled by Privy UI');
  };
  const privyLogout = async () => {
    console.log('Privy logout should be handled by Privy UI');
  };
  const privyAuthenticated = !!privyUser;
  const privyReady = true;
  
  // Wallets are managed by Privy
  const wallets: any[] = [];
  
  // Check for existing session on mount
  useEffect(() => {
    checkExistingSession();
  }, []);
  
  // Handle Privy authentication changes
  useEffect(() => {
    if (privyReady && privyAuthenticated && privyUser) {
      handlePrivyAuth();
    }
  }, [privyReady, privyAuthenticated, privyUser]);
  
  /**
   * Check for existing session (Privy token)
   */
  const checkExistingSession = async () => {
    try {
      // Check for Privy session
      const privySession = await PrivySupabaseAuthService.getCurrentSession();
      if (privySession) {
        // Restore user from stored session
        const userStr = await AsyncStorage.getItem('@danz_user');
        if (userStr) {
          const user = JSON.parse(userStr);
          dispatch({ type: 'SET_USER', payload: user });
          dispatch({ type: 'SET_AUTHENTICATED', payload: true });
          return;
        }
      }
      
      // Check for stored token
      const privyToken = await AsyncStorage.getItem('privy_token');
      if (privyToken) {
        try {
          // Verify token with backend
          const result = await authAPI.verifyToken(privyToken);
          if (result.success && result.user) {
            dispatch({ type: 'SET_USER', payload: result.user });
            dispatch({ type: 'SET_AUTHENTICATED', payload: true });
          }
        } catch (error) {
          // Token invalid, remove it
          await AsyncStorage.removeItem('privy_token');
        }
      }
    } catch (error) {
      console.error('Session check error:', error);
    }
  };
  
  /**
   * Handle Privy authentication and sync with backend
   */
  const handlePrivyAuth = async () => {
    try {
      setIsLoading(true);
      
      // Sync with backend via Privy service
      const { profile, isNewUser, wallet } = await PrivySupabaseAuthService.authenticateWithPrivy(privyUser!);
      
      // Transform profile to user object
      const user = transformProfileToUser(profile);
      
      // Update app state
      dispatch({ type: 'SET_USER', payload: user });
      dispatch({ type: 'SET_AUTHENTICATED', payload: true });
      
      // Store user data
      await AsyncStorage.setItem('@danz_user', JSON.stringify(user));
      
      // Load wallet data
      await loadWalletData(profile.id);
      
      // Show welcome message for new users
      if (isNewUser) {
        dispatch({ 
          type: 'ADD_NOTIFICATION', 
          payload: {
            id: Date.now().toString(),
            title: 'Welcome to DANZ! 🎉',
            message: 'You\'ve received 1000 $DANZ as a welcome bonus!',
            type: 'reward',
            read: false,
          }
        });
      }
    } catch (error) {
      console.error('Privy auth sync error:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  /**
   * Login with Google via Privy
   */
  const loginWithGoogle = async () => {
    try {
      setIsLoading(true);
      await privyLogin();
      // The useEffect will handle the rest when privyUser updates
    } catch (error) {
      console.error('Google login error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };
  
  /**
   * Login with email/password (handled via Privy)
   */
  const loginWithEmail = async (email: string, password: string) => {
    try {
      setIsLoading(true);
      
      // For now, use Privy login
      // In the future, you might want to implement custom email/password auth
      await privyLogin();
      
    } catch (error) {
      console.error('Email login error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };
  
  /**
   * Login with wallet via Privy
   */
  const loginWithWallet = async () => {
    try {
      setIsLoading(true);
      await privyLogin();
    } catch (error) {
      console.error('Wallet login error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };
  
  /**
   * Register new user
   */
  const register = async (email: string, password: string, name: string) => {
    try {
      setIsLoading(true);
      
      // For now, use Privy login which handles registration
      await privyLogin();
      
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };
  
  /**
   * Logout user
   */
  const logout = async () => {
    try {
      setIsLoading(true);
      
      // Logout from Privy
      await privyLogout();
      
      // Clear backend session
      await authAPI.logout();
      
      // Clear local storage
      await AsyncStorage.multiRemove([
        '@danz_user',
        'privy_token',
        '@danz_wallet',
      ]);
      
      // Reset app state
      dispatch({ type: 'RESET_STATE' });
      
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  /**
   * Load wallet data for user
   */
  const loadWalletData = async (userId: string) => {
    try {
      const result = await walletAPI.getWallet(userId);
      if (result.success && result.data) {
        dispatch({ 
          type: 'UPDATE_WALLET', 
          payload: {
            balance: result.data.danz_balance,
            totalEarned: result.data.total_earned,
            totalSpent: result.data.total_spent,
            streakDays: result.data.streak_days,
          }
        });
        
        // Store wallet data
        await AsyncStorage.setItem('@danz_wallet', JSON.stringify(result.data));
      }
    } catch (error) {
      console.error('Load wallet error:', error);
    }
  };
  
  /**
   * Transform profile data to user object
   */
  const transformProfileToUser = (profile: any) => {
    return {
      id: profile.id,
      email: profile.email,
      name: profile.full_name || profile.username || 'Dancer',
      username: profile.username,
      avatar: profile.avatar_url,
      bio: profile.bio,
      role: profile.role || 'dancer',
      danceStyles: profile.dance_styles || [],
      location: profile.location,
      level: profile.level || 1,
      xp: profile.xp || 0,
      createdAt: profile.created_at,
      joinedAt: new Date(profile.created_at || Date.now()),
      isVerified: profile.is_verified || false,
      achievements: profile.achievements || [],
      bonds: profile.bonds || [],
      metadata: {
        privyId: profile.privy_id,
        walletAddress: profile.wallet_address,
      },
    };
  };
  
  return {
    isAuthenticated: state.isAuthenticated,
    isLoading: isLoading || state.isLoading,
    user: state.user,
    loginWithGoogle,
    loginWithEmail,
    loginWithWallet,
    register,
    logout,
    wallets,
    primaryWallet: wallets?.[0] || null,
  };
};