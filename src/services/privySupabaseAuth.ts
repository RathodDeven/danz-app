import AsyncStorage from '@react-native-async-storage/async-storage';
import { createHash } from 'crypto';
import { profileAPI, walletAPI, authAPI } from './api';

interface PrivyUser {
  id: string;
  email?: {
    address: string;
  };
  google?: {
    email: string;
    name: string;
    picture?: string;
  };
  twitter?: {
    username: string;
    name?: string;
    profilePictureUrl?: string;
  };
  discord?: {
    username: string;
    email?: string;
  };
  wallet?: {
    address: string;
    chainType: string;
  };
}

interface BackendProfile {
  id: string;
  email: string;
  name: string;
  privy_id: string;
  avatar_url?: string;
  provider?: string;
  role: string;
  level: string;
  xp: number;
}

export class PrivySupabaseAuthService {
  /**
   * Creates a secure deterministic UUID from Privy ID
   * This ensures the same Privy user always maps to the same backend UUID
   */
  private static generateBackendId(privyId: string): string {
    // Create a deterministic UUID v5 from Privy ID
    // This ensures consistent mapping between Privy and backend
    const namespace = '6ba7b810-9dad-11d1-80b4-00c04fd430c8'; // UUID v5 namespace
    const hash = createHash('sha256').update(namespace + privyId).digest('hex');
    
    // Format as UUID v5
    return [
      hash.substring(0, 8),
      hash.substring(8, 12),
      '5' + hash.substring(13, 16), // Version 5
      ((parseInt(hash.substring(16, 18), 16) & 0x3f) | 0x80).toString(16) + hash.substring(18, 20),
      hash.substring(20, 32)
    ].join('-');
  }

  /**
   * Extract user info from Privy user object
   */
  private static extractUserInfo(privyUser: PrivyUser) {
    let email = '';
    let name = '';
    let avatarUrl = '';
    let provider = 'privy';

    // Extract from Google
    if (privyUser.google) {
      email = privyUser.google.email;
      name = privyUser.google.name;
      avatarUrl = privyUser.google.picture || '';
      provider = 'google';
    }
    // Extract from email
    else if (privyUser.email) {
      email = privyUser.email.address;
      name = email.split('@')[0];
      provider = 'email';
    }
    // Extract from Twitter
    else if (privyUser.twitter) {
      name = privyUser.twitter.name || privyUser.twitter.username;
      avatarUrl = privyUser.twitter.profilePictureUrl || '';
      provider = 'twitter';
    }
    // Extract from Discord
    else if (privyUser.discord) {
      email = privyUser.discord.email || '';
      name = privyUser.discord.username;
      provider = 'discord';
    }
    // Extract from wallet
    else if (privyUser.wallet) {
      name = `${privyUser.wallet.address.slice(0, 6)}...${privyUser.wallet.address.slice(-4)}`;
      provider = 'wallet';
    }

    return { email, name, avatarUrl, provider };
  }

  /**
   * Authenticate with Privy and sync with backend
   */
  static async authenticateWithPrivy(privyUser: PrivyUser) {
    try {
      const backendId = this.generateBackendId(privyUser.id);
      const { email, name, avatarUrl, provider } = this.extractUserInfo(privyUser);

      // Check if profile exists in backend
      let profile;
      let isNewUser = false;
      
      try {
        const profileResult = await profileAPI.getProfile(backendId);
        profile = profileResult.data;
      } catch (error) {
        // Profile doesn't exist, create it
        isNewUser = true;
        
        // Create profile via API
        const createResult = await profileAPI.createProfile({
          id: backendId,
          email: email,
          full_name: name,
          username: `dancer_${backendId.substring(0, 8)}`,
          avatar_url: avatarUrl,
          privy_id: privyUser.id,
          provider: provider,
          role: 'dancer',
          level: 1,
          xp: 0,
          dance_styles: [],
          bio: '',
          location: '',
        });
        
        profile = createResult.data;
        
        // Create wallet for new user
        if (profile) {
          await walletAPI.createWallet({
            user_id: backendId,
            danz_balance: 1000, // Welcome bonus
            total_earned: 1000,
            total_spent: 0,
            streak_days: 0,
            last_active: new Date().toISOString(),
          });
        }
      }

      // Store the Privy session
      await this.storePrivySession(privyUser.id, backendId);

      // Get wallet info if user has connected wallet
      let wallet = null;
      if (privyUser.wallet) {
        wallet = {
          address: privyUser.wallet.address,
          chainType: privyUser.wallet.chainType,
        };
      }

      return { profile, isNewUser, wallet };
    } catch (error) {
      console.error('Error authenticating with Privy:', error);
      throw error;
    }
  }

  /**
   * Store Privy session locally
   */
  static async storePrivySession(privyId: string, backendId: string) {
    try {
      const session = {
        privyId,
        backendId,
        timestamp: Date.now(),
      };
      await AsyncStorage.setItem('@privy_session', JSON.stringify(session));
    } catch (error) {
      console.error('Error storing Privy session:', error);
    }
  }

  /**
   * Get current Privy session
   */
  static async getCurrentSession() {
    try {
      const sessionStr = await AsyncStorage.getItem('@privy_session');
      if (!sessionStr) return null;
      
      const session = JSON.parse(sessionStr);
      
      // Check if session is still valid (24 hours)
      const now = Date.now();
      const sessionAge = now - session.timestamp;
      const maxAge = 24 * 60 * 60 * 1000; // 24 hours
      
      if (sessionAge > maxAge) {
        await AsyncStorage.removeItem('@privy_session');
        return null;
      }
      
      return session;
    } catch (error) {
      console.error('Error getting Privy session:', error);
      return null;
    }
  }

  /**
   * Clear Privy session
   */
  static async clearSession() {
    try {
      await AsyncStorage.removeItem('@privy_session');
    } catch (error) {
      console.error('Error clearing Privy session:', error);
    }
  }

  /**
   * Link additional auth methods
   */
  static async linkAuthMethod(backendId: string, method: string, data: any) {
    try {
      const updates: any = {};
      
      switch (method) {
        case 'email':
          updates.email = data.email;
          break;
        case 'google':
          updates.google_id = data.googleId;
          updates.email = updates.email || data.email;
          break;
        case 'twitter':
          updates.twitter_username = data.username;
          break;
        case 'discord':
          updates.discord_username = data.username;
          break;
        case 'wallet':
          updates.wallet_address = data.address;
          break;
      }
      
      const result = await profileAPI.updateProfile(backendId, updates);
      return result.data;
    } catch (error) {
      console.error('Error linking auth method:', error);
      throw error;
    }
  }

  /**
   * Update profile from Privy user data
   */
  static async updateProfileFromPrivy(privyUser: PrivyUser) {
    try {
      const backendId = this.generateBackendId(privyUser.id);
      const { email, name, avatarUrl } = this.extractUserInfo(privyUser);
      
      const updates = {
        email: email,
        full_name: name,
        avatar_url: avatarUrl,
      };
      
      const result = await profileAPI.updateProfile(backendId, updates);
      return result.data;
    } catch (error) {
      console.error('Error updating profile from Privy:', error);
      throw error;
    }
  }

  /**
   * Handle wallet connection
   */
  static async handleWalletConnection(privyUser: PrivyUser, walletAddress: string, chainType: string) {
    try {
      const backendId = this.generateBackendId(privyUser.id);
      
      // Update profile with wallet info
      const result = await profileAPI.updateProfile(backendId, {
        wallet_address: walletAddress,
        wallet_chain: chainType,
      });
      
      return result.data;
    } catch (error) {
      console.error('Error handling wallet connection:', error);
      throw error;
    }
  }

  /**
   * Get or create user profile
   */
  static async getOrCreateProfile(privyUser: PrivyUser) {
    const backendId = this.generateBackendId(privyUser.id);
    
    try {
      // Try to get existing profile
      const result = await profileAPI.getProfile(backendId);
      return { profile: result.data, isNewUser: false };
    } catch (error) {
      // Create new profile
      return this.authenticateWithPrivy(privyUser);
    }
  }

  /**
   * Verify backend session
   */
  static async verifySession(token: string): Promise<boolean> {
    try {
      const result = await authAPI.verifyToken(token);
      return result.success;
    } catch (error) {
      console.error('Error verifying session:', error);
      return false;
    }
  }
}