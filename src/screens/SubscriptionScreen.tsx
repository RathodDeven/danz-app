import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  SafeAreaView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useApp } from '../contexts/AppContext';
import { useTheme } from '../contexts/ThemeContext';
import { designSystem } from '../styles/designSystem';
import { useNavigation } from '@react-navigation/native';

type SubscriptionTier = 'free' | 'mover' | 'groover' | 'legend';
type PaymentMethod = 'card' | 'crypto';

export const SubscriptionScreen: React.FC = () => {
  const { state, updateUser } = useApp();
  const { theme } = useTheme();
  const navigation = useNavigation();
  const [selectedTier, setSelectedTier] = useState<SubscriptionTier>(
    state.user?.subscription_tier || 'free'
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('crypto');
  const [expandedFAQ, setExpandedFAQ] = useState<number | null>(null);
  
  const handleClose = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.goBack();
  };

  const tiers = [
    {
      id: 'free' as SubscriptionTier,
      name: 'Free',
      price: 0,
      priceUSD: '$0',
      color: '#94a3b8',
      icon: '🌱',
      benefits: [
        'Join 3 events per month',
        'Earn up to 100 DANZ/month',
        'Basic achievements',
        'Community feed access',
      ],
      limitations: [
        'Limited event access',
        'Basic rewards only',
        'No priority booking',
      ],
    },
    {
      id: 'mover' as SubscriptionTier,
      name: 'Mover',
      price: 19.99, // Updated to meet NOWPayments minimum
      priceUSD: '$19.99',
      priceOriginal: '$9.99',
      color: designSystem.colors.accent,
      icon: '💃',
      popular: true,
      benefits: [
        'Unlimited event access',
        'Earn up to 500 DANZ/month',
        '2x reward multiplier',
        'Priority event booking',
        'Exclusive challenges',
        'Custom avatar frame',
        'Bonus: 2 months for price of 1!', // Added bonus to justify price
      ],
      limitations: [],
    },
    {
      id: 'groover' as SubscriptionTier,
      name: 'Groover',
      price: 19.99,
      priceUSD: '$19.99',
      color: designSystem.colors.primary,
      icon: '🔥',
      benefits: [
        'Everything in Mover',
        'Earn unlimited DANZ',
        '3x reward multiplier',
        'VIP event access',
        'Monthly airdrop bonus',
        'Facilitator discounts',
        'Advanced analytics',
      ],
      limitations: [],
    },
    {
      id: 'legend' as SubscriptionTier,
      name: 'Legend',
      price: 49.99,
      priceUSD: '$49.99',
      color: '#ffd700',
      icon: '👑',
      benefits: [
        'Everything in Groover',
        '5x reward multiplier',
        'Create unlimited events',
        'Zero platform fees',
        'Personal dance coach AI',
        'NFT collection access',
        'Legend status badge',
        'Direct support line',
      ],
      limitations: [],
    },
  ];

  const faqs = [
    {
      question: 'Can I change my subscription anytime?',
      answer: 'Yes! You can upgrade or downgrade your subscription at any time. Changes take effect at the next billing cycle.',
    },
    {
      question: 'What payment methods do you accept?',
      answer: 'We accept major credit cards and cryptocurrency payments (BTC, ETH, USDC, and more through NOWPayments).',
    },
    {
      question: 'Do unused benefits roll over?',
      answer: 'Event passes and monthly DANZ earning limits reset each month. Earned DANZ tokens remain in your wallet forever.',
    },
    {
      question: 'Is there a student discount?',
      answer: 'Yes! Students get 20% off Mover and Groover tiers with valid .edu email verification.',
    },
  ];

  const handleSelectTier = (tier: SubscriptionTier) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedTier(tier);
  };

  const handleSubscribe = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    if (selectedTier === 'free') {
      Alert.alert('Already Free', "You're already on the free tier!");
      return;
    }

    // Check if user is already on this tier
    if (state.user?.subscription_tier === selectedTier) {
      Alert.alert('Current Plan', `You're already on the ${selectedTier} plan!`);
      return;
    }

    // Navigate to payment flow
    Alert.alert(
      'Subscribe to ' + tiers.find(t => t.id === selectedTier)?.name,
      `Proceed with ${paymentMethod === 'crypto' ? 'cryptocurrency' : 'card'} payment?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Continue', 
          onPress: () => {
            if (paymentMethod === 'crypto') {
              // Navigate to crypto payment screen
              navigation.navigate('CryptoPayment' as never, {
                subscriptionTier: selectedTier
              } as never);
            } else {
              // TODO: Implement card payment flow
              Alert.alert('Coming Soon', 'Card payments will be available soon!');
            }
          }
        },
      ]
    );
  };

  const renderTier = (tier: typeof tiers[0]) => {
    const isSelected = selectedTier === tier.id;
    const isCurrent = state.user?.subscription_tier === tier.id;

    return (
      <TouchableOpacity
        key={tier.id}
        style={[
          styles.tierCard,
          isSelected && styles.tierCardSelected,
          tier.popular && styles.tierCardPopular,
        ]}
        onPress={() => handleSelectTier(tier.id)}
        activeOpacity={0.8}
      >
        {tier.popular && (
          <View style={styles.popularBadge}>
            <Text style={styles.popularBadgeText}>MOST POPULAR</Text>
          </View>
        )}

        {isCurrent && (
          <View style={styles.currentBadge}>
            <Text style={styles.currentBadgeText}>CURRENT</Text>
          </View>
        )}

        <View style={styles.tierHeader}>
          <Text style={styles.tierIcon}>{tier.icon}</Text>
          <Text style={[styles.tierName, { color: tier.color }]}>{tier.name}</Text>
          <Text style={styles.tierPrice}>{tier.priceUSD}</Text>
          <Text style={styles.tierPriceLabel}>per month</Text>
        </View>

        <View style={styles.tierBenefits}>
          {tier.benefits.map((benefit, index) => (
            <View key={index} style={styles.benefitRow}>
              <Ionicons 
                name="checkmark-circle" 
                size={16} 
                color={tier.color} 
              />
              <Text style={styles.benefitText}>{benefit}</Text>
            </View>
          ))}
          
          {tier.limitations.map((limitation, index) => (
            <View key={`limit-${index}`} style={styles.benefitRow}>
              <Ionicons 
                name="close-circle" 
                size={16} 
                color={designSystem.colors.textSecondary} 
              />
              <Text style={styles.limitationText}>{limitation}</Text>
            </View>
          ))}
        </View>

        {isSelected && (
          <LinearGradient
            colors={[tier.color + '20', tier.color + '10']}
            style={styles.selectedGlow}
          />
        )}
      </TouchableOpacity>
    );
  };

  const renderPaymentMethods = () => (
    <View style={styles.paymentSection}>
      <Text style={styles.sectionTitle}>Payment Method</Text>
      
      <View style={styles.paymentMethods}>
        <TouchableOpacity
          style={[
            styles.paymentMethodCard,
            paymentMethod === 'card' && styles.paymentMethodSelected,
          ]}
          onPress={() => setPaymentMethod('card')}
        >
          <FontAwesome5 name="credit-card" size={24} color={designSystem.colors.text} />
          <Text style={styles.paymentMethodText}>Credit Card</Text>
          <Text style={styles.paymentMethodSubtext}>Visa, Mastercard, Amex</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.paymentMethodCard,
            paymentMethod === 'crypto' && styles.paymentMethodSelected,
          ]}
          onPress={() => setPaymentMethod('crypto')}
        >
          <MaterialCommunityIcons name="bitcoin" size={24} color={designSystem.colors.text} />
          <Text style={styles.paymentMethodText}>Cryptocurrency</Text>
          <Text style={styles.paymentMethodSubtext}>BTC, ETH, USDC & more</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderFAQ = () => (
    <View style={styles.faqSection}>
      <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
      
      {faqs.map((faq, index) => (
        <TouchableOpacity
          key={index}
          style={styles.faqItem}
          onPress={() => setExpandedFAQ(expandedFAQ === index ? null : index)}
        >
          <View style={styles.faqHeader}>
            <Text style={styles.faqQuestion}>{faq.question}</Text>
            <Ionicons 
              name={expandedFAQ === index ? 'chevron-up' : 'chevron-down'} 
              size={20} 
              color={designSystem.colors.textSecondary} 
            />
          </View>
          
          {expandedFAQ === index && (
            <Text style={styles.faqAnswer}>{faq.answer}</Text>
          )}
        </TouchableOpacity>
      ))}
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.modalHeader}>
        <View style={styles.dragIndicator} />
        <View style={styles.headerRow}>
          <Text style={[styles.modalTitle, { color: theme.colors.text }]}>Subscription Plans</Text>
          <TouchableOpacity 
            style={styles.closeButton}
            onPress={handleClose}
          >
            <Ionicons name="close" size={24} color={theme.colors.text} />
          </TouchableOpacity>
        </View>
      </View>
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={[styles.headerSubtitle, { color: theme.colors.textSecondary }]}>
            Unlock your full dance potential with premium benefits
          </Text>
        </View>

      <View style={styles.tiersContainer}>
        {tiers.map(renderTier)}
      </View>

      {renderPaymentMethods()}

      <TouchableOpacity
        style={[
          styles.subscribeButton,
          selectedTier === 'free' && styles.subscribeButtonDisabled,
        ]}
        onPress={handleSubscribe}
        disabled={selectedTier === 'free'}
      >
        <LinearGradient
          colors={[designSystem.colors.primary, designSystem.colors.secondary]}
          style={styles.subscribeButtonGradient}
        >
          <Text style={styles.subscribeButtonText}>
            {selectedTier === 'free' ? 'Already on Free Tier' : `Subscribe to ${tiers.find(t => t.id === selectedTier)?.name}`}
          </Text>
        </LinearGradient>
      </TouchableOpacity>

      {renderFAQ()}

      <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  modalHeader: {
    paddingTop: 12,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  dragIndicator: {
    width: 40,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
  },
  closeButton: {
    position: 'absolute',
    right: 24,
    padding: 4,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 24,
  },
  headerSubtitle: {
    fontSize: 16,
    marginTop: 8,
  },
  tiersContainer: {
    paddingHorizontal: 24,
    gap: 16,
  },
  tierCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 20,
    padding: 20,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    position: 'relative',
    overflow: 'hidden',
  },
  tierCardSelected: {
    borderColor: designSystem.colors.primary,
    backgroundColor: 'rgba(255, 110, 199, 0.05)',
  },
  tierCardPopular: {
    borderColor: designSystem.colors.accent,
  },
  popularBadge: {
    position: 'absolute',
    top: -1,
    right: 20,
    backgroundColor: designSystem.colors.accent,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
  },
  popularBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: 'white',
  },
  currentBadge: {
    position: 'absolute',
    top: -1,
    left: 20,
    backgroundColor: designSystem.colors.success,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
  },
  currentBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: 'white',
  },
  tierHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  tierIcon: {
    fontSize: 48,
    marginBottom: 8,
  },
  tierName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  tierPrice: {
    fontSize: 32,
    fontWeight: 'bold',
    color: designSystem.colors.text,
  },
  tierPriceLabel: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
  },
  tierBenefits: {
    gap: 12,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  benefitText: {
    fontSize: 14,
    color: designSystem.colors.text,
    flex: 1,
  },
  limitationText: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
    flex: 1,
  },
  selectedGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 20,
  },
  paymentSection: {
    paddingHorizontal: 24,
    marginTop: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: designSystem.colors.text,
    marginBottom: 16,
  },
  paymentMethods: {
    flexDirection: 'row',
    gap: 12,
  },
  paymentMethodCard: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  paymentMethodSelected: {
    borderColor: designSystem.colors.primary,
    backgroundColor: 'rgba(255, 110, 199, 0.05)',
  },
  paymentMethodText: {
    fontSize: 14,
    fontWeight: '600',
    color: designSystem.colors.text,
    marginTop: 8,
  },
  paymentMethodSubtext: {
    fontSize: 12,
    color: designSystem.colors.textSecondary,
    marginTop: 4,
  },
  subscribeButton: {
    marginHorizontal: 24,
    marginTop: 32,
    borderRadius: 16,
    overflow: 'hidden',
  },
  subscribeButtonDisabled: {
    opacity: 0.5,
  },
  subscribeButtonGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  subscribeButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  faqSection: {
    paddingHorizontal: 24,
    marginTop: 48,
  },
  faqItem: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  faqHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  faqQuestion: {
    fontSize: 16,
    fontWeight: '600',
    color: designSystem.colors.text,
    flex: 1,
  },
  faqAnswer: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
    marginTop: 12,
    lineHeight: 20,
  },
  bottomSpacer: {
    height: 100,
  },
});