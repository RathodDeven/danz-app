import axios from 'axios';

// Configuration
const NOWPAYMENTS_API_KEY = process.env.EXPO_PUBLIC_NOWPAYMENTS_API_KEY || '';
const STRIPE_PUBLISHABLE_KEY = process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY || '';
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'https://api.danz.app';

interface CreatePaymentIntentParams {
  amount: number;
  currency: string;
  planId: string;
  userId?: string;
}

interface CreateCryptoPaymentParams {
  priceAmount: number;
  priceCurrency: string;
  payCurrency: string;
  orderId: string;
  orderDescription: string;
  userId?: string;
}

export class PaymentService {
  // Stripe Payment Methods
  static async createPaymentIntent(params: CreatePaymentIntentParams) {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/payments/create-intent`,
        params,
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
      
      return response.data;
    } catch (error) {
      console.error('Create payment intent error:', error);
      throw error;
    }
  }

  static async confirmPayment(clientSecret: string, paymentMethodId: string) {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/payments/confirm`,
        {
          clientSecret,
          paymentMethodId,
        }
      );
      
      return response.data;
    } catch (error) {
      console.error('Confirm payment error:', error);
      throw error;
    }
  }

  // NOWPayments Crypto Methods
  static async createCryptoPayment(params: CreateCryptoPaymentParams) {
    try {
      const response = await axios.post(
        'https://api.nowpayments.io/v1/payment',
        {
          price_amount: params.priceAmount,
          price_currency: params.priceCurrency,
          pay_currency: params.payCurrency,
          order_id: params.orderId,
          order_description: params.orderDescription,
          ipn_callback_url: `${API_BASE_URL}/webhooks/nowpayments`,
          success_url: 'danz://payment/success',
          cancel_url: 'danz://payment/cancel',
        },
        {
          headers: {
            'x-api-key': NOWPAYMENTS_API_KEY,
            'Content-Type': 'application/json',
          },
        }
      );
      
      return response.data;
    } catch (error) {
      console.error('Create crypto payment error:', error);
      throw error;
    }
  }

  static async getPaymentStatus(paymentId: string) {
    try {
      const response = await axios.get(
        `https://api.nowpayments.io/v1/payment/${paymentId}`,
        {
          headers: {
            'x-api-key': NOWPAYMENTS_API_KEY,
          },
        }
      );
      
      return response.data;
    } catch (error) {
      console.error('Get payment status error:', error);
      throw error;
    }
  }

  static async getAvailableCurrencies() {
    try {
      const response = await axios.get(
        'https://api.nowpayments.io/v1/currencies',
        {
          headers: {
            'x-api-key': NOWPAYMENTS_API_KEY,
          },
        }
      );
      
      return response.data.currencies;
    } catch (error) {
      console.error('Get currencies error:', error);
      throw error;
    }
  }

  static async getEstimatedPrice(amount: number, fromCurrency: string, toCurrency: string) {
    try {
      const response = await axios.get(
        'https://api.nowpayments.io/v1/estimate',
        {
          params: {
            amount,
            currency_from: fromCurrency,
            currency_to: toCurrency,
          },
          headers: {
            'x-api-key': NOWPAYMENTS_API_KEY,
          },
        }
      );
      
      return response.data;
    } catch (error) {
      console.error('Get estimated price error:', error);
      throw error;
    }
  }

  // Subscription Management
  static async createSubscription(planId: string, paymentMethodId: string, userId: string) {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/subscriptions/create`,
        {
          planId,
          paymentMethodId,
          userId,
        }
      );
      
      return response.data;
    } catch (error) {
      console.error('Create subscription error:', error);
      throw error;
    }
  }

  static async cancelSubscription(subscriptionId: string) {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/subscriptions/${subscriptionId}/cancel`
      );
      
      return response.data;
    } catch (error) {
      console.error('Cancel subscription error:', error);
      throw error;
    }
  }

  static async getSubscriptionStatus(userId: string) {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/subscriptions/status/${userId}`
      );
      
      return response.data;
    } catch (error) {
      console.error('Get subscription status error:', error);
      throw error;
    }
  }
}

export default PaymentService;