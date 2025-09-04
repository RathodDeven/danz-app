import { usePrivy } from '@privy-io/expo';
import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authAPI, userAPI } from '../services/api';

export interface User {
  id: string;
  privy_id: string;
  email?: string;
  wallet_address?: string;
  google_id?: string;
  username?: string;
  display_name?: string;
  bio?: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export const useAuth = () => {
  const privy = usePrivy();
  
  // Extract available properties from privy
  const privyUser = privy.user;
  const getAccessToken = privy.getAccessToken;
  
  // Set default values for properties that might not exist
  const ready = true; // Assume ready
  const authenticated = !!privyUser;
  
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const syncUserWithBackend = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      if (!privyUser) {
        setUser(null);
        return;
      }

      const token = await getAccessToken();
      if (token) {
        await AsyncStorage.setItem('privy_token', token);
        const result = await authAPI.login(token);
        if (result.success && result.user) {
          setUser(result.user);
          await AsyncStorage.setItem('user', JSON.stringify(result.user));
        }
      }
    } catch (err) {
      console.error('Error syncing user:', err);
      setError(err instanceof Error ? err.message : 'Failed to sync user');
    } finally {
      setLoading(false);
    }
  }, [privyUser, getAccessToken]);

  const checkExistingUser = useCallback(async () => {
    try {
      setLoading(true);
      const storedUser = await AsyncStorage.getItem('user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (err) {
      console.error('Error loading user:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (ready && authenticated && privyUser) {
      syncUserWithBackend();
    } else {
      checkExistingUser();
    }
  }, [ready, authenticated, privyUser, syncUserWithBackend, checkExistingUser]);

  const login = async () => {
    // Privy login is handled by the Privy SDK directly
    // This is just a placeholder
    console.log('Please use Privy UI for login');
  };

  const logout = async () => {
    await AsyncStorage.multiRemove(['privy_token', 'user']);
    setUser(null);
  };

  const updateUser = useCallback(async (updates: Partial<User>) => {
    if (!user) return;

    try {
      setLoading(true);
      const result = await userAPI.updateProfile({
        username: updates.username,
        display_name: updates.display_name,
        bio: updates.bio,
        avatar_url: updates.avatar_url,
      });
      
      if (result.success && result.user) {
        setUser(result.user);
        await AsyncStorage.setItem('user', JSON.stringify(result.user));
      }
    } catch (err) {
      console.error('Error updating user:', err);
      setError(err instanceof Error ? err.message : 'Failed to update user');
    } finally {
      setLoading(false);
    }
  }, [user]);

  const deleteAccount = useCallback(async () => {
    try {
      setLoading(true);
      const result = await userAPI.deleteAccount();
      
      if (result.success) {
        await AsyncStorage.multiRemove(['privy_token', 'user']);
        setUser(null);
      }
    } catch (err) {
      console.error('Error deleting account:', err);
      setError(err instanceof Error ? err.message : 'Failed to delete account');
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    // Auth state
    ready,
    authenticated,
    loading,
    error,
    
    // User data
    user,
    privyUser,
    
    // Auth methods
    login,
    logout,
    
    // User methods
    updateUser,
    deleteAccount,
    
    // Token method
    getAccessToken,
    
    // Placeholder methods for compatibility
    linkEmail: async () => console.log('Link email not implemented'),
    linkGoogle: async () => console.log('Link Google not implemented'),
    linkWallet: async () => console.log('Link wallet not implemented'),
  };
};