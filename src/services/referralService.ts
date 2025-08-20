import { supabase } from './supabase';
import { 
  ReferralCode, 
  ReferralRedemption, 
  ReferralStats, 
  ReferralUser 
} from '../types/referral';

export class ReferralService {
  /**
   * Generate a unique referral code for a user (now returns username)
   */
  static async generateReferralCode(userId: string): Promise<string> {
    // Since we're using username-based invites, we need to get the username
    // This will be the user's username from their profile
    try {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('username')
        .eq('id', userId)
        .single();
      
      if (error || !profile?.username) {
        // Fallback to safe alphanumeric code generation
        return this.generateSafeRandomCode();
      }
      
      // Return the username as the "code"
      return profile.username;
    } catch (error) {
      console.error('Error getting username for referral:', error);
      // Fallback to safe random code
      return this.generateSafeRandomCode();
    }
  }

  /**
   * Generate a safe alphanumeric referral code
   * Uses only uppercase letters and numbers, no special characters
   */
  private static generateSafeRandomCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = 'DANZ';
    
    // Add 6 random alphanumeric characters
    for (let i = 0; i < 6; i++) {
      const randomIndex = Math.floor(Math.random() * chars.length);
      code += chars[randomIndex];
    }
    
    return code;
  }

  /**
   * Create a referral code for a user
   */
  static async createReferralCode(
    userId: string,
    options: {
      maxUses?: number;
      rewardAmount?: number;
      referrerRewardAmount?: number;
      expiresAt?: string;
    } = {}
  ): Promise<ReferralCode | null> {
    try {
      const code = await this.generateReferralCode(userId);
      
      const { data, error } = await supabase
        .from('referral_codes')
        .insert({
          user_id: userId,
          code,
          max_uses: options.maxUses || null,
          current_uses: 0,
          reward_amount: options.rewardAmount || 50, // Default $50 DANZ for referee
          referrer_reward_amount: options.referrerRewardAmount || 25, // Default $25 DANZ for referrer
          expires_at: options.expiresAt || null,
          is_active: true,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error creating referral code:', error);
      return null;
    }
  }

  /**
   * Get user's referral code (creates one if doesn't exist)
   */
  static async getUserReferralCode(userId: string): Promise<ReferralCode | null> {
    try {
      // First, try to get existing code
      const { data: existingCode, error: fetchError } = await supabase
        .from('referral_codes')
        .select('*')
        .eq('user_id', userId)
        .eq('is_active', true)
        .single();

      if (existingCode && !fetchError) {
        return existingCode;
      }

      // If no code exists, create one
      return await this.createReferralCode(userId);
    } catch (error) {
      console.error('Error getting user referral code:', error);
      return null;
    }
  }

  /**
   * Validate a username for referral (check if user exists)
   */
  static async validateReferralUsername(username: string, excludeUserId?: string): Promise<{
    valid: boolean;
    userId?: string;
    error?: string;
  }> {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, username')
        .eq('username', username.toLowerCase())
        .single();

      if (error || !data) {
        return { valid: false, error: 'Username not found' };
      }

      // Check if user is trying to use their own username
      if (excludeUserId && data.id === excludeUserId) {
        return { valid: false, error: 'Cannot refer yourself' };
      }

      return { valid: true, userId: data.id };
    } catch (error) {
      console.error('Error validating referral username:', error);
      return { valid: false, error: 'Error validating username' };
    }
  }

  /**
   * Validate a referral code (legacy support)
   */
  static async validateReferralCode(code: string, excludeUserId?: string): Promise<{
    valid: boolean;
    referralCode?: ReferralCode;
    error?: string;
  }> {
    try {
      const { data, error } = await supabase
        .from('referral_codes')
        .select('*')
        .eq('code', code.toUpperCase())
        .eq('is_active', true)
        .single();

      if (error || !data) {
        return { valid: false, error: 'Invalid referral code' };
      }

      // Check if user is trying to use their own code
      if (excludeUserId && data.user_id === excludeUserId) {
        return { valid: false, error: 'Cannot use your own referral code' };
      }

      // Check if code has reached max uses
      if (data.max_uses && data.current_uses >= data.max_uses) {
        return { valid: false, error: 'Referral code has reached its usage limit' };
      }

      // Check if code has expired
      if (data.expires_at && new Date(data.expires_at) < new Date()) {
        return { valid: false, error: 'Referral code has expired' };
      }

      return { valid: true, referralCode: data };
    } catch (error) {
      console.error('Error validating referral code:', error);
      return { valid: false, error: 'Error validating referral code' };
    }
  }

  /**
   * Redeem referral by username during signup
   */
  static async redeemReferralByUsername(
    referrerUsername: string,
    refereeId: string
  ): Promise<{ success: boolean; error?: string }> {
    try {
      // Validate the username first
      const validation = await this.validateReferralUsername(referrerUsername, refereeId);
      if (!validation.valid || !validation.userId) {
        return { success: false, error: validation.error };
      }

      const referrerId = validation.userId;

      // Get or create referral code for the referrer
      let referralCode = await this.getUserReferralCode(referrerId);
      if (!referralCode) {
        return { success: false, error: 'Failed to get referrer code' };
      }

      // Check if code has reached max uses
      if (referralCode.max_uses && referralCode.current_uses >= referralCode.max_uses) {
        return { success: false, error: 'Referral limit reached' };
      }

      // Start a transaction-like operation
      const { data: redemption, error: redemptionError } = await supabase
        .from('referral_redemptions')
        .insert({
          referral_code_id: referralCode.id,
          referrer_id: referrerId,
          referee_id: refereeId,
          referral_code: referralCode.code,
          reward_amount: referralCode.reward_amount,
          referrer_reward_amount: referralCode.referrer_reward_amount,
          status: 'completed',
          completed_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (redemptionError) throw redemptionError;

      // Update referral code usage count
      const { error: updateError } = await supabase
        .from('referral_codes')
        .update({ current_uses: referralCode.current_uses + 1 })
        .eq('id', referralCode.id);

      if (updateError) throw updateError;

      // Add rewards to both users' wallets
      await this.addReferralRewards(referrerId, refereeId, referralCode);

      return { success: true };
    } catch (error) {
      console.error('Error redeeming referral by username:', error);
      return { success: false, error: 'Failed to redeem referral' };
    }
  }

  /**
   * Redeem a referral code during signup (legacy support)
   */
  static async redeemReferralCode(
    referralCode: string,
    refereeId: string
  ): Promise<{ success: boolean; error?: string }> {
    try {
      // Validate the code first
      const validation = await this.validateReferralCode(referralCode, refereeId);
      if (!validation.valid || !validation.referralCode) {
        return { success: false, error: validation.error };
      }

      const code = validation.referralCode;

      // Start a transaction-like operation
      const { data: redemption, error: redemptionError } = await supabase
        .from('referral_redemptions')
        .insert({
          referral_code_id: code.id,
          referrer_id: code.user_id,
          referee_id: refereeId,
          referral_code: code.code,
          reward_amount: code.reward_amount,
          referrer_reward_amount: code.referrer_reward_amount,
          status: 'completed',
          completed_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (redemptionError) throw redemptionError;

      // Update referral code usage count
      const { error: updateError } = await supabase
        .from('referral_codes')
        .update({ current_uses: code.current_uses + 1 })
        .eq('id', code.id);

      if (updateError) throw updateError;

      // Add rewards to both users' wallets
      await this.addReferralRewards(code.user_id, refereeId, code);

      return { success: true };
    } catch (error) {
      console.error('Error redeeming referral code:', error);
      return { success: false, error: 'Failed to redeem referral code' };
    }
  }

  /**
   * Add referral rewards to users' wallets
   */
  private static async addReferralRewards(
    referrerId: string,
    refereeId: string,
    code: ReferralCode
  ): Promise<void> {
    // Add reward to referee (new user)
    const { error: refereeError } = await supabase.rpc('add_referral_reward', {
      user_id: refereeId,
      amount: code.reward_amount,
      description: `Referral bonus: Welcome to DANZ!`,
      transaction_type: 'reward'
    });

    if (refereeError) {
      console.error('Error adding referee reward:', refereeError);
    }

    // Add reward to referrer
    const { error: referrerError } = await supabase.rpc('add_referral_reward', {
      user_id: referrerId,
      amount: code.referrer_reward_amount,
      description: `Referral bonus: Friend joined DANZ`,
      transaction_type: 'reward'
    });

    if (referrerError) {
      console.error('Error adding referrer reward:', referrerError);
    }
  }

  /**
   * Get referral statistics for a user
   */
  static async getReferralStats(userId: string): Promise<ReferralStats | null> {
    try {
      const { data, error } = await supabase
        .from('referral_redemptions')
        .select('*')
        .eq('referrer_id', userId);

      if (error) throw error;

      const redemptions = data || [];
      const stats: ReferralStats = {
        total_referrals: redemptions.length,
        successful_referrals: redemptions.filter(r => r.status === 'completed').length,
        pending_referrals: redemptions.filter(r => r.status === 'pending').length,
        total_rewards_earned: redemptions
          .filter(r => r.status === 'completed')
          .reduce((sum, r) => sum + r.referrer_reward_amount, 0),
        total_rewards_given: redemptions
          .filter(r => r.status === 'completed')
          .reduce((sum, r) => sum + r.reward_amount, 0),
      };

      return stats;
    } catch (error) {
      console.error('Error getting referral stats:', error);
      return null;
    }
  }

  /**
   * Get list of referred users
   */
  static async getReferredUsers(userId: string): Promise<ReferralUser[]> {
    try {
      const { data, error } = await supabase
        .from('referral_redemptions')
        .select(`
          *,
          referee:profiles!referee_id (
            id,
            name,
            avatar_url,
            created_at
          )
        `)
        .eq('referrer_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      return (data || []).map((redemption: any) => ({
        id: redemption.referee.id,
        name: redemption.referee.name,
        avatar_url: redemption.referee.avatar_url,
        joined_at: redemption.referee.created_at,
        reward_amount: redemption.referrer_reward_amount,
        status: redemption.status,
      }));
    } catch (error) {
      console.error('Error getting referred users:', error);
      return [];
    }
  }

  /**
   * Get username from deep link
   */
  static extractUsernameFromUrl(url: string): string | null {
    try {
      const urlObj = new URL(url);
      const pathSegments = urlObj.pathname.split('/');
      
      // Handle formats like: 
      // danz.now://invite/USERNAME
      // https://danz.now/invite/USERNAME
      if (pathSegments.includes('invite') && pathSegments.length > 1) {
        const usernameIndex = pathSegments.indexOf('invite') + 1;
        return pathSegments[usernameIndex] || null;
      }

      // Handle legacy referral code format
      if (pathSegments.includes('referral') && pathSegments.length > 1) {
        const codeIndex = pathSegments.indexOf('referral') + 1;
        return pathSegments[codeIndex] || null;
      }

      // Handle query parameter: ?ref=CODE (legacy)
      return urlObj.searchParams.get('ref');
    } catch (error) {
      console.error('Error extracting username from URL:', error);
      return null;
    }
  }
}