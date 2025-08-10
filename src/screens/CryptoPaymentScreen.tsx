import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Clipboard,
  SafeAreaView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useApp } from '../contexts/AppContext';
import { designSystem } from '../styles/designSystem';
import QRCode from 'react-native-qrcode-svg';
import { 
  nowPaymentsService, 
  CRYPTO_CONFIGS,
  type PaymentData,
  type PaymentStatus,
  type CryptoCurrency,
  type SubscriptionTier
} from '../services/nowPaymentsService';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { useTheme } from '../contexts/ThemeContext';

type RouteParams = {
  CryptoPayment: {
    subscriptionTier?: SubscriptionTier;
    facilitatorId?: string;
    supportType?: 'tip' | 'monthly' | 'event';
    amount?: number;
  };
};

export const CryptoPaymentScreen: React.FC = () => {
  const { state } = useApp();
  const { theme } = useTheme();
  const route = useRoute<RouteProp<RouteParams, 'CryptoPayment'>>();
  const navigation = useNavigation();
  const [selectedCrypto, setSelectedCrypto] = useState<CryptoCurrency>('btc');
  const [paymentData, setPaymentData] = useState<PaymentData | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('waiting');
  const [isLoading, setIsLoading] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(1800); // 30 minutes in seconds
  const [estimatedAmount, setEstimatedAmount] = useState<number | null>(null);

  // Get payment parameters from navigation
  const { subscriptionTier, facilitatorId, supportType, amount } = route.params || {};

  const cryptoOptions = Object.entries(CRYPTO_CONFIGS).map(([id, config]) => ({
    id: id as CryptoCurrency,
    ...config,
  }));

  const handleClose = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.goBack();
  };

  // Create payment on mount
  useEffect(() => {
    if (!paymentData) {
      createPayment();
    }
  }, []);

  // Timer countdown
  useEffect(() => {
    if (timeRemaining > 0 && paymentStatus === 'waiting') {
      const timer = setTimeout(() => {
        setTimeRemaining(timeRemaining - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (timeRemaining === 0) {
      setPaymentStatus('expired');
    }
  }, [timeRemaining, paymentStatus]);

  // Poll payment status
  useEffect(() => {
    if (paymentData && (paymentStatus === 'waiting' || paymentStatus === 'confirming')) {
      nowPaymentsService.startPaymentStatusPolling(
        paymentData.payment_id,
        (updatedPayment) => {
          setPaymentStatus(updatedPayment.payment_status);
          
          // Handle successful payment
          if (updatedPayment.payment_status === 'finished' || 
              updatedPayment.payment_status === 'confirmed') {
            handlePaymentSuccess();
          }
        },
        5000 // Poll every 5 seconds
      );
      
      return () => {
        nowPaymentsService.stopPaymentStatusPolling();
      };
    }
  }, [paymentData, paymentStatus]);

  const createPayment = async () => {
    setIsLoading(true);
    try {
      let payment: PaymentData;
      
      // Create payment based on type
      if (subscriptionTier && subscriptionTier !== 'free') {
        // Subscription payment
        payment = await nowPaymentsService.createSubscriptionPayment(
          subscriptionTier,
          selectedCrypto,
          state.user?.id || '',
          state.user?.email
        );
      } else if (facilitatorId && amount) {
        // Facilitator support payment
        payment = await nowPaymentsService.createFacilitatorPayment(
          amount,
          selectedCrypto,
          facilitatorId,
          supportType || 'tip',
          state.user?.id || '',
          state.user?.email
        );
      } else {
        throw new Error('Invalid payment parameters');
      }
      
      setPaymentData(payment);
      setPaymentStatus(payment.payment_status);
      
      // Calculate expiry time if not provided
      if (!payment.expiry_time) {
        setTimeRemaining(1800); // Default 30 minutes
      } else {
        const remaining = Math.floor((payment.expiry_time - Date.now()) / 1000);
        setTimeRemaining(Math.max(0, remaining));
      }
    } catch (error: any) {
      console.error('Payment creation error:', error);
      Alert.alert(
        'Payment Error',
        error.response?.data?.message || 'Failed to create payment. Please try again.',
        [
          { text: 'Cancel', onPress: () => navigation.goBack() },
          { text: 'Retry', onPress: () => createPayment() }
        ]
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Get estimated crypto amount when currency changes
  useEffect(() => {
    const getEstimate = async () => {
      if (!amount && !subscriptionTier) return;
      
      try {
        const priceAmount = amount || (subscriptionTier ? 
          { mover: 9.99, groover: 19.99, legend: 49.99 }[subscriptionTier] : 0);
        
        if (priceAmount) {
          const estimate = await nowPaymentsService.getEstimatedPrice(
            priceAmount,
            'usd',
            selectedCrypto
          );
          setEstimatedAmount(parseFloat(estimate.estimated_amount));
        }
      } catch (error) {
        console.error('Error getting estimate:', error);
      }
    };
    
    getEstimate();
  }, [selectedCrypto, amount, subscriptionTier]);

  const handlePaymentSuccess = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    const successMessage = subscriptionTier ? 
      `Your ${subscriptionTier} subscription has been activated!` :
      'Your payment has been processed successfully!';
    
    Alert.alert(
      '🎉 Payment Successful!',
      successMessage,
      [
        { 
          text: 'OK', 
          onPress: () => {
            // Navigate back based on payment type
            if (subscriptionTier) {
              navigation.navigate('Profile' as never);
            } else {
              navigation.goBack();
            }
          }
        }
      ]
    );
  };

  const copyToClipboard = (text: string) => {
    Clipboard.setString(text);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert('Copied!', 'Address copied to clipboard');
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const renderCryptoSelector = () => (
    <View style={styles.cryptoSelector}>
      <Text style={styles.sectionTitle}>Select Cryptocurrency</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.cryptoOptions}>
          {cryptoOptions.map((crypto) => (
            <TouchableOpacity
              key={crypto.id}
              style={[
                styles.cryptoOption,
                selectedCrypto === crypto.id && styles.cryptoOptionSelected,
                { borderColor: selectedCrypto === crypto.id ? crypto.color : 'transparent' }
              ]}
              onPress={() => {
                setSelectedCrypto(crypto.id);
                createPayment(); // Recreate payment with new currency
              }}
            >
              <Text style={[styles.cryptoIcon, { color: crypto.color }]}>{crypto.icon}</Text>
              <Text style={styles.cryptoSymbol}>{crypto.symbol}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );

  const renderPaymentDetails = () => {
    if (!paymentData) return null;

    const selectedCryptoData = cryptoOptions.find(c => c.id === selectedCrypto);

    return (
      <View style={styles.paymentDetails}>
        <View style={styles.statusCard}>
          <View style={styles.statusHeader}>
            <Text style={styles.statusLabel}>Payment Status</Text>
            <Text style={styles.timer}>{formatTime(timeRemaining)}</Text>
          </View>
          
          <View style={styles.statusIndicator}>
            {paymentStatus === 'waiting' && (
              <>
                <ActivityIndicator color={designSystem.colors.primary} />
                <Text style={styles.statusText}>Waiting for payment...</Text>
              </>
            )}
            {paymentStatus === 'confirming' && (
              <>
                <ActivityIndicator color={designSystem.colors.accent} />
                <Text style={styles.statusText}>Confirming transaction...</Text>
              </>
            )}
            {paymentStatus === 'confirmed' && (
              <>
                <Ionicons name="checkmark-circle" size={32} color={designSystem.colors.success} />
                <Text style={styles.statusText}>Payment confirmed!</Text>
              </>
            )}
            {paymentStatus === 'expired' && (
              <>
                <Ionicons name="close-circle" size={32} color={designSystem.colors.error} />
                <Text style={styles.statusText}>Payment expired</Text>
              </>
            )}
          </View>
        </View>

        <View style={styles.qrSection}>
          <Text style={styles.qrTitle}>Scan QR Code to Pay</Text>
          <View style={styles.qrContainer}>
            <QRCode
              value={paymentData.pay_address}
              size={200}
              color="white"
              backgroundColor="transparent"
            />
          </View>
        </View>

        <View style={styles.addressSection}>
          <Text style={styles.addressLabel}>Or send exactly:</Text>
          <View style={styles.amountCard}>
            <Text style={[styles.payAmount, { color: selectedCryptoData?.color }]}>
              {paymentData.pay_amount} {selectedCryptoData?.symbol}
            </Text>
            <Text style={styles.priceAmount}>
              (${paymentData.price_amount} USD)
            </Text>
          </View>

          <Text style={styles.addressLabel}>To this address:</Text>
          <TouchableOpacity 
            style={styles.addressCard}
            onPress={() => copyToClipboard(paymentData.pay_address)}
          >
            <Text style={styles.addressText} numberOfLines={2}>
              {paymentData.pay_address}
            </Text>
            <Ionicons name="copy" size={20} color={designSystem.colors.primary} />
          </TouchableOpacity>
        </View>

        <View style={styles.warningCard}>
          <Ionicons name="warning" size={24} color={designSystem.colors.warning} />
          <View style={styles.warningContent}>
            <Text style={styles.warningTitle}>Important</Text>
            <Text style={styles.warningText}>
              • Send exactly {paymentData.pay_amount} {selectedCryptoData?.symbol}
            </Text>
            <Text style={styles.warningText}>
              • Payment expires in {formatTime(timeRemaining)}
            </Text>
            <Text style={styles.warningText}>
              • Network fees are not included
            </Text>
          </View>
        </View>
      </View>
    );
  };

  const renderInstructions = () => (
    <View style={styles.instructions}>
      <Text style={styles.instructionsTitle}>How to Complete Payment</Text>
      
      <View style={styles.step}>
        <View style={styles.stepNumber}>
          <Text style={styles.stepNumberText}>1</Text>
        </View>
        <Text style={styles.stepText}>
          Open your crypto wallet app
        </Text>
      </View>

      <View style={styles.step}>
        <View style={styles.stepNumber}>
          <Text style={styles.stepNumberText}>2</Text>
        </View>
        <Text style={styles.stepText}>
          Scan the QR code or copy the wallet address
        </Text>
      </View>

      <View style={styles.step}>
        <View style={styles.stepNumber}>
          <Text style={styles.stepNumberText}>3</Text>
        </View>
        <Text style={styles.stepText}>
          Send the exact amount shown
        </Text>
      </View>

      <View style={styles.step}>
        <View style={styles.stepNumber}>
          <Text style={styles.stepNumberText}>4</Text>
        </View>
        <Text style={styles.stepText}>
          Wait for confirmation (usually 1-3 network confirmations)
        </Text>
      </View>
    </View>
  );

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>Creating payment...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.modalHeader}>
        <View style={styles.dragIndicator} />
        <View style={styles.headerRow}>
          <Text style={[styles.modalTitle, { color: theme.colors.text }]}>Crypto Payment</Text>
          <TouchableOpacity 
            style={styles.closeButton}
            onPress={handleClose}
          >
            <Ionicons name="close" size={24} color={theme.colors.text} />
          </TouchableOpacity>
        </View>
      </View>
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {renderCryptoSelector()}
        {renderPaymentDetails()}
        {renderInstructions()}

        <TouchableOpacity 
          style={styles.cancelButton}
          onPress={handleClose}
        >
          <Text style={styles.cancelButtonText}>Cancel Payment</Text>
        </TouchableOpacity>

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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    marginTop: 16,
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
  cryptoSelector: {
    paddingHorizontal: 24,
    paddingTop: 24,
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: designSystem.colors.text,
    marginBottom: 16,
  },
  cryptoOptions: {
    flexDirection: 'row',
    gap: 12,
  },
  cryptoOption: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    minWidth: 80,
  },
  cryptoOptionSelected: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  cryptoIcon: {
    fontSize: 32,
    marginBottom: 4,
  },
  cryptoSymbol: {
    fontSize: 12,
    color: designSystem.colors.textSecondary,
    fontWeight: '600',
  },
  paymentDetails: {
    paddingHorizontal: 24,
  },
  statusCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  statusLabel: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
  },
  timer: {
    fontSize: 16,
    fontWeight: '600',
    color: designSystem.colors.accent,
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  statusText: {
    fontSize: 16,
    color: designSystem.colors.text,
  },
  qrSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  qrTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: designSystem.colors.text,
    marginBottom: 16,
  },
  qrContainer: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 16,
  },
  addressSection: {
    marginBottom: 24,
  },
  addressLabel: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
    marginBottom: 8,
  },
  amountCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  payAmount: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  priceAmount: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
    marginTop: 4,
  },
  addressCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  addressText: {
    flex: 1,
    fontSize: 12,
    color: designSystem.colors.text,
    fontFamily: 'monospace',
  },
  warningCard: {
    backgroundColor: 'rgba(255, 200, 0, 0.1)',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    gap: 12,
    marginBottom: 32,
  },
  warningContent: {
    flex: 1,
  },
  warningTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: designSystem.colors.warning,
    marginBottom: 8,
  },
  warningText: {
    fontSize: 12,
    color: designSystem.colors.textSecondary,
    marginBottom: 4,
  },
  instructions: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  instructionsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: designSystem.colors.text,
    marginBottom: 20,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: designSystem.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  stepNumberText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: 'white',
  },
  stepText: {
    flex: 1,
    fontSize: 14,
    color: designSystem.colors.text,
  },
  cancelButton: {
    marginHorizontal: 24,
    alignItems: 'center',
    marginBottom: 24,
  },
  cancelButtonText: {
    fontSize: 16,
    color: designSystem.colors.error,
  },
  bottomSpacer: {
    height: 100,
  },
});