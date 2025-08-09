import axios, { AxiosInstance } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';

// Types and Interfaces
export type PaymentStatus = 
  | 'waiting' 
  | 'confirming' 
  | 'confirmed' 
  | 'sending' 
  | 'partially_paid' 
  | 'finished' 
  | 'failed' 
  | 'refunded' 
  | 'expired';

export type CryptoCurrency = 'btc' | 'eth' | 'usdc' | 'usdt' | 'bnb' | 'sol';
export type SubscriptionTier = 'free' | 'mover' | 'groover' | 'legend';

export interface PaymentData {
  payment_id: string;
  payment_status: PaymentStatus;
  pay_address: string;
  price_amount: number;
  price_currency: string;
  pay_amount: number;
  pay_currency: string;
  order_id: string;
  order_description: string;
  expiry_time?: number;
  created_at?: string;
  updated_at?: string;
  payment_url?: string;
  ipn_callback_url?: string;
  invoice_id?: string;
  actually_paid?: number;
  outcome_amount?: number;
  outcome_currency?: string;
}

export interface EstimatedPrice {
  currency_from: string;
  amount_from: number;
  currency_to: string;
  estimated_amount: string;
}

export interface MinimumPaymentAmount {
  currency_from: string;
  currency_to: string;
  min_amount: number;
}

export interface AvailableCurrency {
  currency: string;
  is_available: boolean;
  is_stable: boolean;
  min_amount?: number;
  network?: string;
}

export interface CreatePaymentParams {
  priceAmount: number;
  priceCurrency: string;
  payCurrency: CryptoCurrency | string;
  orderId?: string;
  orderDescription: string;
  userId?: string;
  userEmail?: string;
  payerEmail?: string;
  subscriptionTier?: SubscriptionTier;
  facilitatorId?: string;
  supportType?: 'tip' | 'monthly' | 'event';
}

export interface PaymentWebhookData {
  payment_id: string;
  payment_status: PaymentStatus;
  pay_address: string;
  price_amount: number;
  price_currency: string;
  pay_amount: number;
  actually_paid: number;
  pay_currency: string;
  order_id: string;
  order_description: string;
  purchase_id?: string;
  outcome_amount?: number;
  outcome_currency?: string;
}

// Configuration
const NOWPAYMENTS_API_KEY = process.env.EXPO_PUBLIC_NOWPAYMENTS_API_KEY || '';
const NOWPAYMENTS_API_URL = 'https://api.nowpayments.io/v1';
const NOWPAYMENTS_SANDBOX_URL = 'https://api.sandbox.nowpayments.io/v1';
const USE_SANDBOX = process.env.EXPO_PUBLIC_USE_SANDBOX === 'true';
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'https://api.danz.app';
const IPN_SECRET = process.env.EXPO_PUBLIC_NOWPAYMENTS_IPN_SECRET || '';

// Subscription tier pricing (in USD)
const SUBSCRIPTION_PRICING = {
  free: 0,
  mover: 9.99,
  groover: 19.99,
  legend: 49.99,
};

class NOWPaymentsService {
  private api: AxiosInstance;
  private pollInterval: NodeJS.Timeout | null = null;

  constructor() {
    const baseURL = USE_SANDBOX ? NOWPAYMENTS_SANDBOX_URL : NOWPAYMENTS_API_URL;
    
    this.api = axios.create({
      baseURL,
      headers: {
        'x-api-key': NOWPAYMENTS_API_KEY,
        'Content-Type': 'application/json',
      },
    });

    // Add request interceptor for logging
    this.api.interceptors.request.use(
      (config) => {
        console.log('NOWPayments Request:', config.method?.toUpperCase(), config.url);
        return config;
      },
      (error) => {
        console.error('NOWPayments Request Error:', error);
        return Promise.reject(error);
      }
    );

    // Add response interceptor for error handling
    this.api.interceptors.response.use(
      (response) => {
        console.log('NOWPayments Response:', response.status, response.data);
        return response;
      },
      (error) => {
        console.error('NOWPayments Response Error:', error.response?.data || error.message);
        return Promise.reject(error);
      }
    );
  }

  // Get API status
  async getAPIStatus(): Promise<{ message: string }> {
    try {
      const response = await this.api.get('/status');
      return response.data;
    } catch (error) {
      console.error('Get API status error:', error);
      throw error;
    }
  }

  // Get available currencies
  async getAvailableCurrencies(): Promise<string[]> {
    try {
      const response = await this.api.get('/currencies');
      return response.data.currencies || [];
    } catch (error) {
      console.error('Get currencies error:', error);
      throw error;
    }
  }

  // Get full currency info with availability and minimum amounts
  async getFullCurrenciesInfo(): Promise<AvailableCurrency[]> {
    try {
      const response = await this.api.get('/full-currencies');
      return response.data.currencies || [];
    } catch (error) {
      console.error('Get full currencies info error:', error);
      throw error;
    }
  }

  // Get minimum payment amount
  async getMinimumPaymentAmount(
    currencyFrom: string,
    currencyTo: string
  ): Promise<MinimumPaymentAmount> {
    try {
      const response = await this.api.get('/min-amount', {
        params: {
          currency_from: currencyFrom,
          currency_to: currencyTo,
        },
      });
      return response.data;
    } catch (error) {
      console.error('Get minimum amount error:', error);
      throw error;
    }
  }

  // Get estimated price
  async getEstimatedPrice(
    amount: number,
    currencyFrom: string,
    currencyTo: string
  ): Promise<EstimatedPrice> {
    try {
      const response = await this.api.get('/estimate', {
        params: {
          amount,
          currency_from: currencyFrom,
          currency_to: currencyTo,
        },
      });
      return response.data;
    } catch (error) {
      console.error('Get estimated price error:', error);
      throw error;
    }
  }

  // Create payment for subscription
  async createSubscriptionPayment(
    tier: SubscriptionTier,
    payCurrency: CryptoCurrency | string,
    userId: string,
    userEmail?: string
  ): Promise<PaymentData> {
    const priceAmount = SUBSCRIPTION_PRICING[tier];
    if (priceAmount === 0) {
      throw new Error('Cannot create payment for free tier');
    }

    const orderId = `sub_${tier}_${userId}_${Date.now()}`;
    const orderDescription = `DANZ ${tier.charAt(0).toUpperCase() + tier.slice(1)} Subscription`;

    return this.createPayment({
      priceAmount,
      priceCurrency: 'usd',
      payCurrency,
      orderId,
      orderDescription,
      userId,
      userEmail,
      subscriptionTier: tier,
    });
  }

  // Create payment for facilitator support
  async createFacilitatorPayment(
    amount: number,
    payCurrency: CryptoCurrency | string,
    facilitatorId: string,
    supportType: 'tip' | 'monthly' | 'event',
    userId: string,
    userEmail?: string
  ): Promise<PaymentData> {
    const orderId = `support_${supportType}_${facilitatorId}_${Date.now()}`;
    const orderDescription = `Facilitator Support - ${supportType}`;

    return this.createPayment({
      priceAmount: amount,
      priceCurrency: 'usd',
      payCurrency,
      orderId,
      orderDescription,
      userId,
      userEmail,
      facilitatorId,
      supportType,
    });
  }

  // Main create payment method
  async createPayment(params: CreatePaymentParams): Promise<PaymentData> {
    try {
      // Store payment metadata locally for webhook processing
      const metadata = {
        userId: params.userId,
        subscriptionTier: params.subscriptionTier,
        facilitatorId: params.facilitatorId,
        supportType: params.supportType,
        timestamp: Date.now(),
      };

      const response = await this.api.post('/payment', {
        price_amount: params.priceAmount,
        price_currency: params.priceCurrency,
        pay_currency: params.payCurrency,
        order_id: params.orderId || `danz_${Date.now()}`,
        order_description: params.orderDescription,
        ipn_callback_url: `${API_BASE_URL}/webhooks/nowpayments`,
        success_url: 'danz://payment/success',
        cancel_url: 'danz://payment/cancel',
        payer_email: params.payerEmail || params.userEmail,
        fixed_rate: true,
        is_fee_paid_by_user: false,
      });

      const paymentData: PaymentData = {
        ...response.data,
        expiry_time: Date.now() + 1800000, // 30 minutes from now
      };

      // Store payment data locally for tracking
      await this.storePaymentLocally(paymentData, metadata);

      return paymentData;
    } catch (error) {
      console.error('Create payment error:', error);
      throw error;
    }
  }

  // Get payment status
  async getPaymentStatus(paymentId: string): Promise<PaymentData> {
    try {
      const response = await this.api.get(`/payment/${paymentId}`);
      return response.data;
    } catch (error) {
      console.error('Get payment status error:', error);
      throw error;
    }
  }

  // Get list of payments
  async getPaymentsList(
    limit = 10,
    page = 0,
    sortBy = 'created_at',
    orderBy: 'asc' | 'desc' = 'desc'
  ): Promise<{ data: PaymentData[]; total: number }> {
    try {
      const response = await this.api.get('/payments', {
        params: {
          limit,
          page,
          sortBy,
          orderBy,
        },
      });
      return response.data;
    } catch (error) {
      console.error('Get payments list error:', error);
      throw error;
    }
  }

  // Start polling for payment status
  startPaymentStatusPolling(
    paymentId: string,
    onStatusUpdate: (status: PaymentData) => void,
    pollIntervalMs = 5000
  ): void {
    this.stopPaymentStatusPolling(); // Clear any existing polling

    const poll = async () => {
      try {
        const status = await this.getPaymentStatus(paymentId);
        onStatusUpdate(status);

        // Stop polling if payment is in final state
        if (this.isPaymentFinalState(status.payment_status)) {
          this.stopPaymentStatusPolling();
          await this.handlePaymentCompletion(status);
        }
      } catch (error) {
        console.error('Polling error:', error);
      }
    };

    // Initial poll
    poll();

    // Set up interval
    this.pollInterval = setInterval(poll, pollIntervalMs);
  }

  // Stop polling for payment status
  stopPaymentStatusPolling(): void {
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
      this.pollInterval = null;
    }
  }

  // Check if payment is in final state
  private isPaymentFinalState(status: PaymentStatus): boolean {
    return ['confirmed', 'finished', 'failed', 'refunded', 'expired'].includes(status);
  }

  // Handle payment completion
  private async handlePaymentCompletion(paymentData: PaymentData): Promise<void> {
    try {
      // Get stored metadata
      const metadata = await this.getStoredPaymentMetadata(paymentData.payment_id);
      
      if (!metadata) {
        console.warn('No metadata found for payment:', paymentData.payment_id);
        return;
      }

      // Update based on payment type
      if (metadata.subscriptionTier && paymentData.payment_status === 'finished') {
        await this.updateUserSubscription(metadata.userId, metadata.subscriptionTier);
      } else if (metadata.facilitatorId && paymentData.payment_status === 'finished') {
        await this.recordFacilitatorSupport(
          metadata.userId,
          metadata.facilitatorId,
          metadata.supportType,
          paymentData.price_amount
        );
      }

      // Clear stored payment data
      await this.clearStoredPayment(paymentData.payment_id);
    } catch (error) {
      console.error('Handle payment completion error:', error);
    }
  }

  // Store payment data locally
  private async storePaymentLocally(
    paymentData: PaymentData,
    metadata: any
  ): Promise<void> {
    try {
      const key = `payment_${paymentData.payment_id}`;
      const data = {
        paymentData,
        metadata,
        createdAt: Date.now(),
      };
      await AsyncStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error('Store payment locally error:', error);
    }
  }

  // Get stored payment metadata
  private async getStoredPaymentMetadata(paymentId: string): Promise<any> {
    try {
      const key = `payment_${paymentId}`;
      const data = await AsyncStorage.getItem(key);
      if (data) {
        const parsed = JSON.parse(data);
        return parsed.metadata;
      }
      return null;
    } catch (error) {
      console.error('Get stored payment metadata error:', error);
      return null;
    }
  }

  // Clear stored payment
  private async clearStoredPayment(paymentId: string): Promise<void> {
    try {
      const key = `payment_${paymentId}`;
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error('Clear stored payment error:', error);
    }
  }

  // Update user subscription in Supabase
  private async updateUserSubscription(
    userId: string,
    tier: SubscriptionTier
  ): Promise<void> {
    try {
      const { error } = await supabase
        .from('users')
        .update({
          subscription_tier: tier,
          subscription_updated_at: new Date().toISOString(),
        })
        .eq('id', userId);

      if (error) throw error;

      console.log('User subscription updated successfully');
    } catch (error) {
      console.error('Update user subscription error:', error);
      throw error;
    }
  }

  // Record facilitator support in Supabase
  private async recordFacilitatorSupport(
    userId: string,
    facilitatorId: string,
    supportType: string,
    amount: number
  ): Promise<void> {
    try {
      const { error } = await supabase.from('facilitator_support').insert({
        user_id: userId,
        facilitator_id: facilitatorId,
        support_type: supportType,
        amount,
        created_at: new Date().toISOString(),
      });

      if (error) throw error;

      console.log('Facilitator support recorded successfully');
    } catch (error) {
      console.error('Record facilitator support error:', error);
      throw error;
    }
  }

  // Verify IPN signature for webhook security
  verifyIPNSignature(payload: any, signature: string): boolean {
    if (!IPN_SECRET) {
      console.warn('IPN secret not configured');
      return false;
    }

    // NOWPayments uses HMAC-SHA512 for IPN signatures
    const crypto = require('crypto');
    const hmac = crypto.createHmac('sha512', IPN_SECRET);
    
    // Sort object keys and create string
    const sortedPayload = Object.keys(payload)
      .sort()
      .reduce((result: any, key) => {
        result[key] = payload[key];
        return result;
      }, {});
    
    hmac.update(JSON.stringify(sortedPayload));
    const calculatedSignature = hmac.digest('hex');
    
    return calculatedSignature === signature;
  }

  // Process webhook from NOWPayments
  async processWebhook(
    payload: PaymentWebhookData,
    signature?: string
  ): Promise<void> {
    try {
      // Verify signature if provided
      if (signature && !this.verifyIPNSignature(payload, signature)) {
        throw new Error('Invalid webhook signature');
      }

      // Get stored metadata
      const metadata = await this.getStoredPaymentMetadata(payload.payment_id);
      
      if (!metadata) {
        console.warn('No metadata found for webhook payment:', payload.payment_id);
        return;
      }

      // Process based on payment status
      if (payload.payment_status === 'finished' || payload.payment_status === 'confirmed') {
        const paymentData: PaymentData = {
          ...payload,
          expiry_time: undefined,
        };
        await this.handlePaymentCompletion(paymentData);
      }
    } catch (error) {
      console.error('Process webhook error:', error);
      throw error;
    }
  }

  // Clean up expired payments
  async cleanupExpiredPayments(): Promise<void> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const paymentKeys = keys.filter(key => key.startsWith('payment_'));
      
      for (const key of paymentKeys) {
        const data = await AsyncStorage.getItem(key);
        if (data) {
          const parsed = JSON.parse(data);
          const age = Date.now() - parsed.createdAt;
          
          // Remove payments older than 24 hours
          if (age > 86400000) {
            await AsyncStorage.removeItem(key);
          }
        }
      }
    } catch (error) {
      console.error('Cleanup expired payments error:', error);
    }
  }
}

// Export singleton instance
export const nowPaymentsService = new NOWPaymentsService();

// Export crypto currency configurations
export const CRYPTO_CONFIGS = {
  btc: { name: 'Bitcoin', symbol: 'BTC', icon: '₿', color: '#f7931a', decimals: 8 },
  eth: { name: 'Ethereum', symbol: 'ETH', icon: 'Ξ', color: '#627eea', decimals: 18 },
  usdc: { name: 'USD Coin', symbol: 'USDC', icon: '$', color: '#2775ca', decimals: 6 },
  usdt: { name: 'Tether', symbol: 'USDT', icon: '₮', color: '#26a17b', decimals: 6 },
  bnb: { name: 'BNB', symbol: 'BNB', icon: 'B', color: '#f3ba2f', decimals: 18 },
  sol: { name: 'Solana', symbol: 'SOL', icon: 'S', color: '#14f195', decimals: 9 },
};

export default nowPaymentsService;