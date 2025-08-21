import { 
  useStripe, 
  useApplePay,
  useGooglePay,
  CardDetails,
  PaymentIntent,
} from '@stripe/stripe-react-native';
import { supabase } from './supabase';
import { subscriptionTiers } from '../config/stripe';
import { Platform } from 'react-native';

// Stripe payment service for mobile
export class StripePaymentService {
  /**
   * Create a payment intent on the server
   */
  static async createPaymentIntent(amount: number, currency = 'usd') {
    try {
      // Call your backend to create a payment intent
      const response = await fetch(`${process.env.EXPO_PUBLIC_BACKEND_URL}/api/create-payment-intent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: Math.round(amount * 100), // Convert to cents
          currency,
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to create payment intent');
      }

      return data.clientSecret;
    } catch (error) {
      console.error('Error creating payment intent:', error);
      throw error;
    }
  }

  /**
   * Create a subscription
   */
  static async createSubscription(userId: string, priceId: string) {
    try {
      // Call your backend to create a subscription
      const response = await fetch(`${process.env.EXPO_PUBLIC_BACKEND_URL}/api/create-subscription`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          priceId,
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to create subscription');
      }

      // Update user's subscription status in Supabase
      await supabase
        .from('profiles')
        .update({
          subscription_tier: data.tier,
          subscription_status: 'active',
          subscription_id: data.subscriptionId,
        })
        .eq('id', userId);

      return data;
    } catch (error) {
      console.error('Error creating subscription:', error);
      throw error;
    }
  }

  /**
   * Cancel a subscription
   */
  static async cancelSubscription(subscriptionId: string) {
    try {
      const response = await fetch(`${process.env.EXPO_PUBLIC_BACKEND_URL}/api/cancel-subscription`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subscriptionId,
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to cancel subscription');
      }

      return data;
    } catch (error) {
      console.error('Error canceling subscription:', error);
      throw error;
    }
  }

  /**
   * Process one-time DANZ token purchase
   */
  static async purchaseDANZTokens(userId: string, amount: number, tokenAmount: number) {
    try {
      // Create payment intent
      const clientSecret = await this.createPaymentIntent(amount);

      // Return the client secret for the payment sheet
      return {
        clientSecret,
        amount,
        tokenAmount,
      };
    } catch (error) {
      console.error('Error purchasing DANZ tokens:', error);
      throw error;
    }
  }

  /**
   * Handle successful payment
   */
  static async handlePaymentSuccess(userId: string, tokenAmount: number, paymentIntentId: string) {
    try {
      // Record the transaction
      const { error: transactionError } = await supabase
        .from('transactions')
        .insert({
          user_id: userId,
          amount: tokenAmount,
          type: 'purchase',
          status: 'completed',
          payment_intent_id: paymentIntentId,
          description: `Purchased ${tokenAmount} DANZ tokens`,
        });

      if (transactionError) throw transactionError;

      // Update wallet balance
      const { data: wallet } = await supabase
        .from('wallets')
        .select('balance')
        .eq('user_id', userId)
        .single();

      if (wallet) {
        await supabase
          .from('wallets')
          .update({
            balance: wallet.balance + tokenAmount,
            total_earned: wallet.total_earned + tokenAmount,
          })
          .eq('user_id', userId);
      }

      return true;
    } catch (error) {
      console.error('Error handling payment success:', error);
      throw error;
    }
  }
}

// Custom hook for Stripe payments in components
export const useStripePayments = () => {
  const {
    initPaymentSheet,
    presentPaymentSheet,
    confirmPayment,
  } = useStripe();
  
  const {
    isApplePaySupported,
    presentApplePay,
    confirmApplePayPayment,
  } = useApplePay();
  
  const {
    isGooglePaySupported,
    presentGooglePay,
    createGooglePayPaymentMethod,
  } = useGooglePay();

  const processPayment = async (amount: number, currency = 'usd') => {
    try {
      // Create payment intent
      const clientSecret = await StripePaymentService.createPaymentIntent(amount, currency);

      // Initialize payment sheet
      const { error: initError } = await initPaymentSheet({
        paymentIntentClientSecret: clientSecret,
        merchantDisplayName: 'DANZ',
        style: 'dark',
        googlePay: {
          merchantCountryCode: 'US',
          testEnv: __DEV__,
        },
        applePay: {
          merchantCountryCode: 'US',
        },
        returnURL: 'danz://payment-complete',
        allowsDelayedPaymentMethods: false,
      });

      if (initError) {
        throw initError;
      }

      // Present payment sheet
      const { error: presentError } = await presentPaymentSheet();

      if (presentError) {
        throw presentError;
      }

      return { success: true };
    } catch (error) {
      console.error('Payment error:', error);
      return { success: false, error };
    }
  };

  const processApplePay = async (amount: number, currency = 'usd') => {
    if (!isApplePaySupported) {
      throw new Error('Apple Pay is not supported on this device');
    }

    try {
      // Create payment intent
      const clientSecret = await StripePaymentService.createPaymentIntent(amount, currency);

      // Present Apple Pay
      const { error } = await presentApplePay({
        cartItems: [
          {
            label: 'DANZ Tokens',
            amount: amount.toString(),
            paymentType: 'Immediate',
          },
        ],
        country: 'US',
        currency: currency.toUpperCase(),
        requiredShippingAddressFields: [],
        requiredBillingContactFields: ['emailAddress'],
      });

      if (error) {
        throw error;
      }

      // Confirm payment
      const { error: confirmError } = await confirmApplePayPayment(clientSecret);

      if (confirmError) {
        throw confirmError;
      }

      return { success: true };
    } catch (error) {
      console.error('Apple Pay error:', error);
      return { success: false, error };
    }
  };

  const processGooglePay = async (amount: number, currency = 'usd') => {
    if (!isGooglePaySupported) {
      throw new Error('Google Pay is not supported on this device');
    }

    try {
      // Create payment intent
      const clientSecret = await StripePaymentService.createPaymentIntent(amount, currency);

      // Present Google Pay
      const { error } = await presentGooglePay({
        clientSecret,
        forSetupIntent: false,
      });

      if (error) {
        throw error;
      }

      return { success: true };
    } catch (error) {
      console.error('Google Pay error:', error);
      return { success: false, error };
    }
  };

  const processNativePayment = async (amount: number, currency = 'usd') => {
    // Use platform-specific payment method
    if (Platform.OS === 'ios' && isApplePaySupported) {
      return await processApplePay(amount, currency);
    } else if (Platform.OS === 'android' && isGooglePaySupported) {
      return await processGooglePay(amount, currency);
    } else {
      return await processPayment(amount, currency);
    }
  };

  const subscribe = async (userId: string, tier: keyof typeof subscriptionTiers) => {
    try {
      const tierConfig = subscriptionTiers[tier];
      
      if (!tierConfig.priceId) {
        throw new Error('Invalid subscription tier');
      }

      const result = await StripePaymentService.createSubscription(userId, tierConfig.priceId);
      return result;
    } catch (error) {
      console.error('Subscription error:', error);
      throw error;
    }
  };

  const cancelSubscription = async (subscriptionId: string) => {
    try {
      const result = await StripePaymentService.cancelSubscription(subscriptionId);
      return result;
    } catch (error) {
      console.error('Cancel subscription error:', error);
      throw error;
    }
  };

  return {
    processPayment,
    processApplePay,
    processGooglePay,
    processNativePayment,
    subscribe,
    cancelSubscription,
    isApplePaySupported,
    isGooglePaySupported,
  };
};