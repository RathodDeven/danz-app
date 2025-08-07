import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../styles/theme';
import { useNavigation } from '@react-navigation/native';
// Stripe will be added in future update
// import { initStripe, presentPaymentSheet } from '@stripe/stripe-react-native';

type PaymentMethod = 'crypto' | 'card';
type PlanType = 'monthly' | 'yearly' | 'lifetime';

interface Plan {
  id: PlanType;
  name: string;
  price: number;
  originalPrice?: number;
  discount?: string;
  features: string[];
  popular?: boolean;
}

const plans: Plan[] = [
  {
    id: 'monthly',
    name: 'Monthly',
    price: 9.99,
    features: [
      '✨ Unlimited dance tracking',
      '💰 Earn up to 100 $DANZ/day',
      '🎯 Access to all challenges',
      '📊 Basic analytics',
    ],
  },
  {
    id: 'yearly',
    name: 'Yearly',
    price: 79.99,
    originalPrice: 119.88,
    discount: 'Save 33%',
    popular: true,
    features: [
      '✨ Everything in Monthly',
      '💎 Earn up to 200 $DANZ/day',
      '🏆 Exclusive yearly challenges',
      '📈 Advanced analytics',
      '🎁 Bonus 1000 $DANZ tokens',
    ],
  },
  {
    id: 'lifetime',
    name: 'Lifetime Founder',
    price: 199.99,
    originalPrice: 399.99,
    discount: '50% OFF - Early Bird',
    features: [
      '✨ Everything in Yearly',
      '♾️ Unlimited $DANZ earning',
      '👑 Founder badge & perks',
      '🚀 Early access to features',
      '💜 Priority support',
      '🎁 5000 $DANZ bonus',
    ],
  },
];

export const SubscriptionScreen = () => {
  const navigation = useNavigation();
  const [selectedPlan, setSelectedPlan] = useState<PlanType>('yearly');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [isLoading, setIsLoading] = useState(false);

  const handlePayment = async () => {
    const plan = plans.find(p => p.id === selectedPlan);
    if (!plan) return;

    setIsLoading(true);

    try {
      if (paymentMethod === 'card') {
        await handleStripePayment(plan);
      } else {
        await handleCryptoPayment(plan);
      }
    } catch (error) {
      console.error('Payment error:', error);
      Alert.alert('Payment Failed', 'Please try again or use a different payment method');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStripePayment = async (plan: Plan) => {
    // Stripe payment coming soon
    Alert.alert(
      'Coming Soon!',
      'Credit card payments will be available in the next update. Please use cryptocurrency payment for now.',
      [
        { text: 'Use Crypto', onPress: () => setPaymentMethod('crypto') },
        { text: 'OK', style: 'cancel' }
      ]
    );
  };

  const handleCryptoPayment = async (plan: Plan) => {
    try {
      // TODO: Implement NOWPayments integration
      const response = await fetch('https://api.nowpayments.io/v1/payment', {
        method: 'POST',
        headers: {
          'x-api-key': 'YOUR_NOWPAYMENTS_API_KEY', // Replace with your key
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          price_amount: plan.price,
          price_currency: 'usd',
          pay_currency: 'btc', // or other crypto
          order_id: `danz_${Date.now()}`,
          order_description: `DANZ ${plan.name} Subscription`,
        }),
      });

      const paymentData = await response.json();
      
      // Navigate to crypto payment screen
      navigation.navigate('CryptoPayment', { paymentData } as never);
    } catch (error) {
      throw error;
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <LinearGradient
        colors={[theme.colors.background, '#0f0f1e']}
        style={styles.gradient}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Choose Your Plan</Text>
          <Text style={styles.subtitle}>
            Start earning $DANZ tokens today
          </Text>
        </View>

        {/* Plans */}
        <View style={styles.plans}>
          {plans.map((plan) => (
            <TouchableOpacity
              key={plan.id}
              onPress={() => setSelectedPlan(plan.id)}
              activeOpacity={0.8}
            >
              <View
                style={[
                  styles.planCard,
                  selectedPlan === plan.id && styles.planCardSelected,
                  plan.popular && styles.planCardPopular,
                ]}
              >
                {plan.popular && (
                  <View style={styles.popularBadge}>
                    <Text style={styles.popularText}>MOST POPULAR</Text>
                  </View>
                )}

                <Text style={styles.planName}>{plan.name}</Text>
                
                <View style={styles.priceContainer}>
                  <Text style={styles.price}>${plan.price}</Text>
                  {plan.originalPrice && (
                    <Text style={styles.originalPrice}>${plan.originalPrice}</Text>
                  )}
                </View>

                {plan.discount && (
                  <View style={styles.discountBadge}>
                    <Text style={styles.discountText}>{plan.discount}</Text>
                  </View>
                )}

                <View style={styles.features}>
                  {plan.features.map((feature, index) => (
                    <Text key={index} style={styles.feature}>
                      {feature}
                    </Text>
                  ))}
                </View>

                <View style={[
                  styles.radio,
                  selectedPlan === plan.id && styles.radioSelected,
                ]}>
                  {selectedPlan === plan.id && (
                    <View style={styles.radioInner} />
                  )}
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Payment Methods */}
        <View style={styles.paymentMethods}>
          <Text style={styles.sectionTitle}>Payment Method</Text>
          
          <View style={styles.methodButtons}>
            <TouchableOpacity
              onPress={() => setPaymentMethod('card')}
              style={[
                styles.methodButton,
                paymentMethod === 'card' && styles.methodButtonSelected,
              ]}
            >
              <View style={styles.comingSoonBadge}>
                <Text style={styles.comingSoonText}>SOON</Text>
              </View>
              <Text style={styles.methodIcon}>💳</Text>
              <Text style={[
                styles.methodText,
                paymentMethod === 'card' && styles.methodTextSelected,
              ]}>
                Card
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setPaymentMethod('crypto')}
              style={[
                styles.methodButton,
                paymentMethod === 'crypto' && styles.methodButtonSelected,
              ]}
            >
              <Text style={styles.methodIcon}>₿</Text>
              <Text style={[
                styles.methodText,
                paymentMethod === 'crypto' && styles.methodTextSelected,
              ]}>
                Crypto
              </Text>
            </TouchableOpacity>
          </View>

          {paymentMethod === 'crypto' && (
            <Text style={styles.cryptoNote}>
              Pay with BTC, ETH, USDT and 100+ cryptocurrencies
            </Text>
          )}
        </View>

        {/* CTA Button */}
        <TouchableOpacity
          onPress={handlePayment}
          disabled={isLoading}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={[theme.colors.primary, theme.colors.secondary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.button}
          >
            {isLoading ? (
              <ActivityIndicator color={theme.colors.text} />
            ) : (
              <Text style={styles.buttonText}>
                Subscribe Now
              </Text>
            )}
          </LinearGradient>
        </TouchableOpacity>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            🔒 Secure payment • Cancel anytime
          </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Home' as never)}>
            <Text style={styles.skipText}>Skip for now</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  gradient: {
    paddingTop: 60,
    paddingHorizontal: theme.spacing.lg,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  title: {
    fontSize: theme.fontSize.xxl,
    color: theme.colors.text,
    fontWeight: 'bold',
    marginBottom: theme.spacing.sm,
  },
  subtitle: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
  },
  plans: {
    marginBottom: theme.spacing.xl,
  },
  planCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
    borderWidth: 2,
    borderColor: 'transparent',
    position: 'relative',
  },
  planCardSelected: {
    borderColor: theme.colors.primary,
  },
  planCardPopular: {
    borderColor: theme.colors.secondary,
  },
  popularBadge: {
    position: 'absolute',
    top: -10,
    right: 20,
    backgroundColor: theme.colors.secondary,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.sm,
  },
  popularText: {
    fontSize: 10,
    color: theme.colors.text,
    fontWeight: 'bold',
  },
  planName: {
    fontSize: theme.fontSize.lg,
    color: theme.colors.text,
    fontWeight: 'bold',
    marginBottom: theme.spacing.sm,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: theme.spacing.sm,
  },
  price: {
    fontSize: theme.fontSize.xxl,
    color: theme.colors.primary,
    fontWeight: 'bold',
  },
  originalPrice: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
    textDecorationLine: 'line-through',
    marginLeft: theme.spacing.sm,
  },
  discountBadge: {
    backgroundColor: 'rgba(255, 110, 199, 0.2)',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.sm,
    alignSelf: 'flex-start',
    marginBottom: theme.spacing.md,
  },
  discountText: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.primary,
    fontWeight: 'bold',
  },
  features: {
    marginTop: theme.spacing.md,
  },
  feature: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.sm,
    lineHeight: 20,
  },
  radio: {
    position: 'absolute',
    top: theme.spacing.lg,
    right: theme.spacing.lg,
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: theme.colors.textSecondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioSelected: {
    borderColor: theme.colors.primary,
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: theme.colors.primary,
  },
  paymentMethods: {
    marginBottom: theme.spacing.xl,
  },
  sectionTitle: {
    fontSize: theme.fontSize.lg,
    color: theme.colors.text,
    fontWeight: 'bold',
    marginBottom: theme.spacing.md,
  },
  methodButtons: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  methodButton: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    position: 'relative',
  },
  methodButtonSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: 'rgba(255, 110, 199, 0.1)',
  },
  methodIcon: {
    fontSize: 28,
    marginBottom: theme.spacing.sm,
  },
  methodText: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
  },
  methodTextSelected: {
    color: theme.colors.text,
    fontWeight: 'bold',
  },
  cryptoNote: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.sm,
    textAlign: 'center',
  },
  button: {
    borderRadius: theme.borderRadius.full,
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  buttonText: {
    fontSize: theme.fontSize.lg,
    color: theme.colors.text,
    fontWeight: 'bold',
  },
  footer: {
    alignItems: 'center',
  },
  footerText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.md,
  },
  skipText: {
    fontSize: theme.fontSize.md,
    color: theme.colors.primary,
    textDecorationLine: 'underline',
  },
  comingSoonBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: theme.colors.warning,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.sm,
  },
  comingSoonText: {
    fontSize: 10,
    color: theme.colors.text,
    fontWeight: 'bold',
  },
});