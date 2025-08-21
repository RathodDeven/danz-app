import { usePrivy, useWallets } from '@privy-io/expo';
import { supabase } from './supabase';

// Privy authentication service for mobile
export class PrivyAuthService {
  /**
   * Handle Privy login and sync with Supabase
   */
  static async handlePrivyLogin(user: any) {
    try {
      // Extract user information from Privy
      const email = user.email?.address || user.google?.email || user.twitter?.email;
      const name = user.google?.name || user.twitter?.name || email?.split('@')[0];
      const privyId = user.id;
      
      if (!email) {
        throw new Error('No email found in Privy user data');
      }

      // Check if user exists in Supabase
      const { data: existingUser, error: fetchError } = await supabase
        .from('profiles')
        .select('*')
        .eq('email', email)
        .single();

      if (fetchError && fetchError.code !== 'PGRST116') {
        // Error other than "not found"
        throw fetchError;
      }

      if (existingUser) {
        // User exists, update with Privy ID if needed
        if (!existingUser.privy_id) {
          await supabase
            .from('profiles')
            .update({ privy_id: privyId })
            .eq('id', existingUser.id);
        }
        return existingUser;
      } else {
        // Create new user in Supabase
        const { data: newUser, error: createError } = await supabase
          .from('profiles')
          .insert({
            email,
            name,
            privy_id: privyId,
            level: 'Beginner',
            xp: 0,
            role: 'dancer',
            created_at: new Date().toISOString(),
          })
          .select()
          .single();

        if (createError) throw createError;

        // Create wallet for new user
        await supabase
          .from('wallets')
          .insert({
            user_id: newUser.id,
            balance: 1000, // Welcome bonus
            total_earned: 1000,
            total_spent: 0,
          });

        return newUser;
      }
    } catch (error) {
      console.error('Error handling Privy login:', error);
      throw error;
    }
  }

  /**
   * Get or create embedded wallet address
   */
  static async getWalletAddress(wallets: any[]) {
    try {
      // Check for connected wallets
      const connectedWallet = wallets.find(w => w.connected);
      
      if (connectedWallet) {
        return {
          address: connectedWallet.address,
          chainType: connectedWallet.chainType,
          walletClient: connectedWallet.walletClient,
        };
      }

      // If no wallet connected, embedded wallet should be available
      const embeddedWallet = wallets.find(w => w.walletClientType === 'privy');
      
      if (embeddedWallet) {
        return {
          address: embeddedWallet.address,
          chainType: embeddedWallet.chainType,
          walletClient: embeddedWallet.walletClient,
        };
      }

      return null;
    } catch (error) {
      console.error('Error getting wallet address:', error);
      return null;
    }
  }

  /**
   * Link external wallet to user account
   */
  static async linkWallet(userId: string, walletAddress: string, chainType: string) {
    try {
      const { data, error } = await supabase
        .from('user_wallets')
        .upsert({
          user_id: userId,
          wallet_address: walletAddress,
          chain_type: chainType,
          is_primary: true,
          linked_at: new Date().toISOString(),
        });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error linking wallet:', error);
      throw error;
    }
  }

  /**
   * Handle logout and cleanup
   */
  static async logout() {
    try {
      // Privy logout is handled by the usePrivy hook
      // Just need to clear any local data if needed
      return true;
    } catch (error) {
      console.error('Error during logout:', error);
      return false;
    }
  }
}

// Custom hook for Privy authentication in components
export const usePrivyAuth = () => {
  const { 
    login, 
    logout, 
    ready, 
    authenticated, 
    user,
    linkEmail,
    linkGoogle,
    linkTwitter,
    linkDiscord,
    linkWallet,
  } = usePrivy();
  
  const { wallets, ready: walletsReady } = useWallets();

  const handleLogin = async () => {
    try {
      await login();
      if (user) {
        const supabaseUser = await PrivyAuthService.handlePrivyLogin(user);
        return supabaseUser;
      }
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      await PrivyAuthService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const getWalletInfo = async () => {
    if (!walletsReady || !wallets.length) return null;
    return await PrivyAuthService.getWalletAddress(wallets);
  };

  return {
    login: handleLogin,
    logout: handleLogout,
    ready,
    authenticated,
    user,
    wallets,
    walletsReady,
    getWalletInfo,
    linkEmail,
    linkGoogle,
    linkTwitter,
    linkDiscord,
    linkWallet,
  };
};