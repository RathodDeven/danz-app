import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useStripePayments } from '../services/stripePayments';
import { subscriptionTiers } from '../config/stripe';
import { useApp } from '../contexts/AppContext';
import { designSystem } from '../styles/designSystem';
import { scale, verticalScale, moderateScale } from '../styles/responsive';
import { GradientButton } from '../components/ui/AnimatedComponents';

interface StripeSubscriptionScreenProps {
  navigation: any;
}

export const StripeSubscriptionScreen: React.FC<StripeSubscriptionScreenProps> = ({ navigation }) => {
  const { state, updateUserSubscription } = useApp();
  const [selectedTier, setSelectedTier] = useState<keyof typeof subscriptionTiers>('mover');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showPaymentOptions, setShowPaymentOptions] = useState(false);
  
  const {
    processNativePayment,
    subscribe,
    cancelSubscription,
    isApplePaySupported,
    isGooglePaySupported,
  } = useStripePayments();

  const currentTier = state.user?.subscription_tier || 'free';

  const handleSubscribe = async () => {
    if (!state.user?.id) {
      Alert.alert('Error', 'Please log in to subscribe');
      return;
    }

    if (selectedTier === 'free') {
      Alert.alert('Info', 'Free tier doesn\'t require payment');
      return;
    }

    setShowPaymentOptions(true);
  };

  const processSubscription = async (paymentMethod: 'native' | 'card') => {
    try {
      setIsProcessing(true);
      
      const tier = subscriptionTiers[selectedTier];
      
      if (paymentMethod === 'native') {
        // Process payment first
        const paymentResult = await processNativePayment(tier.price, 'usd');
        
        if (!paymentResult.success) {
          throw new Error('Payment failed');
        }
      }
      
      // Create subscription
      const result = await subscribe(state.user!.id, selectedTier);
      
      if (result) {
        // Update local state
        await updateUserSubscription(selectedTier);
        
        Alert.alert(
          'Success! 🎉',
          `You're now a ${tier.name} member! Enjoy your enhanced DANZ experience.`,
          [
            {
              text: 'Awesome!',
              onPress: () => navigation.goBack(),
            },
          ]
        );
      }
    } catch (error: any) {
      console.error('Subscription error:', error);
      Alert.alert(
        'Subscription Failed',
        error.message || 'Something went wrong. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsProcessing(false);
      setShowPaymentOptions(false);
    }
  };

  const handleCancelSubscription = async () => {
    Alert.alert(
      'Cancel Subscription',
      'Are you sure you want to cancel your subscription? You\'ll lose access to premium features at the end of your billing period.',
      [
        { text: 'Keep Subscription', style: 'cancel' },
        {
          text: 'Cancel Subscription',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsProcessing(true);
              
              if (state.user?.subscription_id) {
                await cancelSubscription(state.user.subscription_id);
                await updateUserSubscription('free');
                
                Alert.alert(
                  'Subscription Cancelled',
                  'Your subscription has been cancelled. You\'ll retain access until the end of your billing period.',
                  [{ text: 'OK', onPress: () => navigation.goBack() }]
                );
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to cancel subscription. Please try again.');
            } finally {
              setIsProcessing(false);
            }
          },
        },
      ]
    );
  };

  const renderTierCard = (tierKey: keyof typeof subscriptionTiers) => {
    const tier = subscriptionTiers[tierKey];
    const isCurrentTier = currentTier === tierKey;
    const isSelected = selectedTier === tierKey;
    
    return (
      <TouchableOpacity
        key={tierKey}
        style={[
          styles.tierCard,
          isSelected && styles.selectedTierCard,
          isCurrentTier && styles.currentTierCard,
        ]}
        onPress={() => setSelectedTier(tierKey)}
        disabled={isCurrentTier}
      >
        {isCurrentTier && (
          <View style={styles.currentBadge}>
            <Text style={styles.currentBadgeText}>CURRENT</Text>
          </View>
        )}
        
        <View style={styles.tierHeader}>
          <Text style={styles.tierName}>{tier.name}</Text>
          <Text style={styles.tierPrice}>
            {tier.price === 0 ? 'Free' : `$${tier.price}/mo`}
          </Text>
        </View>
        
        <View style={styles.tierFeatures}>
          {tier.features.map((feature, index) => (
            <View key={index} style={styles.featureRow}>
              <Ionicons
                name="checkmark-circle"
                size={16}
                color={designSystem.colors.success}
              />
              <Text style={styles.featureText}>{feature}</Text>
            </View>
          ))}
        </View>
        
        {isSelected && !isCurrentTier && (
          <View style={styles.selectedIndicator}>
            <Ionicons name="checkmark" size={20} color="#FFFFFF" />
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderPaymentOptions = () => {
    if (!showPaymentOptions) return null;
    
    return (
      <View style={styles.paymentModal}>
        <View style={styles.paymentModalContent}>
          <Text style={styles.paymentTitle}>Choose Payment Method</Text>
          
          {Platform.OS === 'ios' && isApplePaySupported && (
            <TouchableOpacity
              style={styles.paymentOption}
              onPress={() => processSubscription('native')}
              disabled={isProcessing}
            >
              <MaterialCommunityIcons name="apple" size={24} color="#000000" />
              <Text style={styles.paymentOptionText}>Apple Pay</Text>
            </TouchableOpacity>
          )}
          
          {Platform.OS === 'android' && isGooglePaySupported && (
            <TouchableOpacity
              style={styles.paymentOption}
              onPress={() => processSubscription('native')}
              disabled={isProcessing}
            >
              <MaterialCommunityIcons name="google" size={24} color="#4285F4" />
              <Text style={styles.paymentOptionText}>Google Pay</Text>
            </TouchableOpacity>
          )}
          
          <TouchableOpacity
            style={styles.paymentOption}
            onPress={() => processSubscription('card')}
            disabled={isProcessing}
          >
            <Ionicons name="card" size={24} color={designSystem.colors.primary} />
            <Text style={styles.paymentOptionText}>Credit/Debit Card</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => setShowPaymentOptions(false)}
            disabled={isProcessing}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[designSystem.colors.background, designSystem.colors.surface]}
        style={StyleSheet.absoluteFill}
      />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={designSystem.colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Choose Your Plan</Text>
        <View style={{ width: 40 }} />
      </View>
      
      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Intro */}
        <View style={styles.intro}>
          <Text style={styles.introTitle}>Unlock Your Full Potential</Text>
          <Text style={styles.introSubtitle}>
            Choose the plan that fits your dance journey
          </Text>
        </View>
        
        {/* Tier Cards */}
        <View style={styles.tiersContainer}>
          {Object.keys(subscriptionTiers).map((tierKey) =>
            renderTierCard(tierKey as keyof typeof subscriptionTiers)
          )}
        </View>
        
        {/* Benefits */}
        <View style={styles.benefitsSection}>
          <Text style={styles.benefitsTitle}>All Plans Include</Text>
          <View style={styles.benefitsList}>
            <View style={styles.benefitItem}>
              <Ionicons name="shield-checkmark" size={20} color={designSystem.colors.primary} />
              <Text style={styles.benefitText}>Secure payment processing</Text>
            </View>
            <View style={styles.benefitItem}>
              <Ionicons name="refresh" size={20} color={designSystem.colors.primary} />
              <Text style={styles.benefitText}>Cancel anytime</Text>
            </View>
            <View style={styles.benefitItem}>
              <Ionicons name="star" size={20} color={designSystem.colors.primary} />
              <Text style={styles.benefitText}>Instant access to features</Text>
            </View>
          </View>
        </View>
      </ScrollView>
      
      {/* Action Button */}
      <View style={styles.footer}>
        {currentTier !== 'free' && currentTier !== selectedTier ? (
          <TouchableOpacity
            style={styles.cancelSubscriptionButton}
            onPress={handleCancelSubscription}
            disabled={isProcessing}
          >
            <Text style={styles.cancelSubscriptionText}>Cancel Current Subscription</Text>
          </TouchableOpacity>
        ) : null}
        
        {selectedTier !== currentTier && (
          <GradientButton
            onPress={handleSubscribe}
            disabled={isProcessing}
            style={styles.subscribeButton}
          >
            {isProcessing ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.subscribeButtonText}>
                {selectedTier === 'free' 
                  ? 'Switch to Free' 
                  : `Subscribe to ${subscriptionTiers[selectedTier].name}`}
              </Text>
            )}
          </GradientButton>
        )}
      </View>
      
      {/* Payment Options Modal */}
      {renderPaymentOptions()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: verticalScale(50),
    paddingHorizontal: scale(20),
    paddingBottom: verticalScale(20),
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: designSystem.colors.text,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: scale(20),
    paddingBottom: verticalScale(100),
  },
  intro: {
    alignItems: 'center',
    marginBottom: verticalScale(30),
  },
  introTitle: {
    fontSize: moderateScale(24),
    fontWeight: 'bold',
    color: designSystem.colors.text,
    marginBottom: verticalScale(8),
  },
  introSubtitle: {
    fontSize: moderateScale(14),
    color: designSystem.colors.textSecondary,
    textAlign: 'center',
  },
  tiersContainer: {
    marginBottom: verticalScale(30),
  },
  tierCard: {
    backgroundColor: designSystem.colors.surface,
    borderRadius: scale(16),
    padding: scale(20),
    marginBottom: verticalScale(16),
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedTierCard: {
    borderColor: designSystem.colors.primary,
  },
  currentTierCard: {
    opacity: 0.7,
  },
  currentBadge: {
    position: 'absolute',
    top: scale(10),
    right: scale(10),
    backgroundColor: designSystem.colors.success,
    paddingHorizontal: scale(8),
    paddingVertical: verticalScale(4),
    borderRadius: scale(4),
  },
  currentBadgeText: {
    color: '#FFFFFF',
    fontSize: moderateScale(10),
    fontWeight: 'bold',
  },
  tierHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(16),
  },
  tierName: {
    fontSize: moderateScale(20),
    fontWeight: 'bold',
    color: designSystem.colors.text,
  },
  tierPrice: {
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: designSystem.colors.primary,
  },
  tierFeatures: {
    marginTop: verticalScale(8),
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(8),
  },
  featureText: {
    fontSize: moderateScale(13),
    color: designSystem.colors.textSecondary,
    marginLeft: scale(8),
    flex: 1,
  },
  selectedIndicator: {
    position: 'absolute',
    bottom: scale(10),
    right: scale(10),
    width: scale(24),
    height: scale(24),
    borderRadius: scale(12),
    backgroundColor: designSystem.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  benefitsSection: {
    backgroundColor: designSystem.colors.surface,
    borderRadius: scale(16),
    padding: scale(20),
  },
  benefitsTitle: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    color: designSystem.colors.text,
    marginBottom: verticalScale(16),
  },
  benefitsList: {
    gap: verticalScale(12),
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  benefitText: {
    fontSize: moderateScale(13),
    color: designSystem.colors.textSecondary,
    marginLeft: scale(12),
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: scale(20),
    paddingBottom: verticalScale(30),
    paddingTop: verticalScale(10),
    backgroundColor: designSystem.colors.background,
  },
  subscribeButton: {
    marginTop: verticalScale(10),
  },
  subscribeButtonText: {
    color: '#FFFFFF',
    fontSize: moderateScale(16),
    fontWeight: '600',
  },
  cancelSubscriptionButton: {
    alignItems: 'center',
    padding: verticalScale(10),
  },
  cancelSubscriptionText: {
    color: designSystem.colors.error,
    fontSize: moderateScale(14),
    fontWeight: '500',
  },
  paymentModal: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  paymentModalContent: {
    backgroundColor: designSystem.colors.surface,
    borderRadius: scale(16),
    padding: scale(24),
    width: '90%',
    maxWidth: 400,
  },
  paymentTitle: {
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: designSystem.colors.text,
    marginBottom: verticalScale(20),
    textAlign: 'center',
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: designSystem.colors.background,
    borderRadius: scale(12),
    padding: scale(16),
    marginBottom: verticalScale(12),
  },
  paymentOptionText: {
    fontSize: moderateScale(16),
    color: designSystem.colors.text,
    marginLeft: scale(12),
    fontWeight: '500',
  },
  cancelButton: {
    alignItems: 'center',
    marginTop: verticalScale(8),
    padding: verticalScale(12),
  },
  cancelButtonText: {
    color: designSystem.colors.textSecondary,
    fontSize: moderateScale(14),
  },
});