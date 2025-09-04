import { usePrivy } from '@privy-io/expo';

// Privy authentication service for mobile
export class PrivyAuthService {
  /**
   * Handle Privy login and sync with Supabase
   */
  static async handlePrivyLogin(user: any, getAccessToken: () => Promise<string | null>) {
    try {
      // Extract user information from Privy
      const email = user.email?.address || user.google?.email || user.twitter?.email;
      const name = user.google?.name || user.twitter?.name || email?.split('@')[0];
      const privyId = user.id;
      
      if (!email) {
        throw new Error('No email found in Privy user data');
      }

      console.log('Handling Privy login:', {
        email,
        name,
        privyId,
      });
      
      // Get the Privy auth token and call backend
      const privyToken = await getAccessToken();
      if (!privyToken) {
        throw new Error('Failed to get authentication token');
      }
      
      // Call backend API with Privy token
      const { authAPI } = require('./api');
      const response = await authAPI.login(privyToken);
      
      if (response && response.user) {
        return response.user;
      } else {
        throw new Error('Failed to authenticate with backend');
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
      // TODO: Link wallet via backend API
      console.log('Linking wallet:', {
        userId,
        walletAddress,
        chainType,
      });
      return { success: true };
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