import { nowPaymentsService, type PaymentWebhookData } from './nowPaymentsService';
import { supabase } from '../lib/supabase';

/**
 * Webhook handler for NOWPayments IPN (Instant Payment Notification)
 * This would typically be implemented on your backend server
 * Showing here for reference and testing purposes
 */
export class WebhookHandlers {
  /**
   * Handle NOWPayments IPN webhook
   * @param payload - The webhook payload from NOWPayments
   * @param signature - The HMAC signature for verification (if configured)
   */
  static async handleNOWPaymentsWebhook(
    payload: PaymentWebhookData,
    signature?: string
  ): Promise<{ success: boolean; message: string }> {
    try {
      console.log('Received NOWPayments webhook:', payload);

      // Verify signature if provided
      if (signature && !nowPaymentsService.verifyIPNSignature(payload, signature)) {
        return {
          success: false,
          message: 'Invalid webhook signature',
        };
      }

      // Process the webhook through the service
      await nowPaymentsService.processWebhook(payload, signature);

      // Log webhook event in database
      await this.logWebhookEvent('nowpayments', payload);

      return {
        success: true,
        message: 'Webhook processed successfully',
      };
    } catch (error) {
      console.error('Webhook processing error:', error);
      return {
        success: false,
        message: 'Failed to process webhook',
      };
    }
  }

  /**
   * Log webhook event in database
   */
  private static async logWebhookEvent(
    provider: string,
    payload: any
  ): Promise<void> {
    try {
      const { error } = await supabase.from('webhook_logs').insert({
        provider,
        payload,
        processed_at: new Date().toISOString(),
      });

      if (error) {
        console.error('Failed to log webhook event:', error);
      }
    } catch (error) {
      console.error('Error logging webhook:', error);
    }
  }

  /**
   * Handle successful payment completion
   * Updates user records and triggers necessary actions
   */
  static async handlePaymentSuccess(
    userId: string,
    paymentType: 'subscription' | 'facilitator_support',
    metadata: any
  ): Promise<void> {
    try {
      if (paymentType === 'subscription') {
        // Update user subscription
        const { error } = await supabase
          .from('users')
          .update({
            subscription_tier: metadata.tier,
            subscription_updated_at: new Date().toISOString(),
            subscription_payment_id: metadata.paymentId,
          })
          .eq('id', userId);

        if (error) throw error;

        // Create subscription record
        await supabase.from('subscriptions').insert({
          user_id: userId,
          tier: metadata.tier,
          payment_id: metadata.paymentId,
          amount: metadata.amount,
          currency: metadata.currency,
          status: 'active',
          started_at: new Date().toISOString(),
        });

        // Send notification
        await this.sendPaymentNotification(userId, 'subscription', metadata);
      } else if (paymentType === 'facilitator_support') {
        // Record facilitator support
        const { error } = await supabase.from('facilitator_support').insert({
          user_id: userId,
          facilitator_id: metadata.facilitatorId,
          support_type: metadata.supportType,
          amount: metadata.amount,
          currency: metadata.currency,
          payment_id: metadata.paymentId,
          created_at: new Date().toISOString(),
        });

        if (error) throw error;

        // Update facilitator stats
        await this.updateFacilitatorStats(metadata.facilitatorId, metadata.amount);

        // Send notifications
        await this.sendPaymentNotification(userId, 'support_sent', metadata);
        await this.sendPaymentNotification(
          metadata.facilitatorId,
          'support_received',
          metadata
        );
      }
    } catch (error) {
      console.error('Handle payment success error:', error);
      throw error;
    }
  }

  /**
   * Update facilitator statistics
   */
  private static async updateFacilitatorStats(
    facilitatorId: string,
    amount: number
  ): Promise<void> {
    try {
      // Get current stats
      const { data: facilitator, error: fetchError } = await supabase
        .from('facilitators')
        .select('total_support_received, supporter_count')
        .eq('id', facilitatorId)
        .single();

      if (fetchError) throw fetchError;

      // Update stats
      const { error: updateError } = await supabase
        .from('facilitators')
        .update({
          total_support_received: (facilitator?.total_support_received || 0) + amount,
          supporter_count: (facilitator?.supporter_count || 0) + 1,
        })
        .eq('id', facilitatorId);

      if (updateError) throw updateError;
    } catch (error) {
      console.error('Update facilitator stats error:', error);
    }
  }

  /**
   * Send payment notification
   */
  private static async sendPaymentNotification(
    userId: string,
    type: string,
    metadata: any
  ): Promise<void> {
    try {
      // Create notification record
      const { error } = await supabase.from('notifications').insert({
        user_id: userId,
        type: `payment_${type}`,
        title: this.getNotificationTitle(type, metadata),
        message: this.getNotificationMessage(type, metadata),
        data: metadata,
        created_at: new Date().toISOString(),
      });

      if (error) throw error;

      // TODO: Send push notification if user has enabled them
    } catch (error) {
      console.error('Send notification error:', error);
    }
  }

  /**
   * Get notification title based on type
   */
  private static getNotificationTitle(type: string, metadata: any): string {
    switch (type) {
      case 'subscription':
        return '🎉 Subscription Activated!';
      case 'support_sent':
        return '💜 Support Sent Successfully';
      case 'support_received':
        return '🎁 You Received Support!';
      default:
        return 'Payment Update';
    }
  }

  /**
   * Get notification message based on type
   */
  private static getNotificationMessage(type: string, metadata: any): string {
    switch (type) {
      case 'subscription':
        return `Your ${metadata.tier} subscription is now active. Enjoy your premium benefits!`;
      case 'support_sent':
        return `You've successfully supported ${metadata.facilitatorName} with $${metadata.amount}`;
      case 'support_received':
        return `You received $${metadata.amount} in support from a community member`;
      default:
        return 'Your payment has been processed';
    }
  }

  /**
   * Handle payment failure
   */
  static async handlePaymentFailure(
    paymentId: string,
    reason: string
  ): Promise<void> {
    try {
      // Log failure
      const { error } = await supabase.from('payment_failures').insert({
        payment_id: paymentId,
        reason,
        created_at: new Date().toISOString(),
      });

      if (error) throw error;

      console.log('Payment failure logged:', paymentId, reason);
    } catch (error) {
      console.error('Handle payment failure error:', error);
    }
  }

  /**
   * Handle payment expiration
   */
  static async handlePaymentExpiration(paymentId: string): Promise<void> {
    try {
      // Update payment status
      const { error } = await supabase
        .from('payments')
        .update({
          status: 'expired',
          expired_at: new Date().toISOString(),
        })
        .eq('payment_id', paymentId);

      if (error) throw error;

      console.log('Payment marked as expired:', paymentId);
    } catch (error) {
      console.error('Handle payment expiration error:', error);
    }
  }
}

export default WebhookHandlers;