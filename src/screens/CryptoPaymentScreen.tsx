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
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useApp } from '../contexts/AppContext';
import { designSystem } from '../styles/designSystem';
import QRCode from 'react-native-qrcode-svg';

type CryptoCurrency = 'btc' | 'eth' | 'usdc' | 'usdt' | 'bnb' | 'sol';
type PaymentStatus = 'waiting' | 'confirming' | 'confirmed' | 'expired' | 'failed';

interface PaymentData {
  payment_id: string;
  payment_status: PaymentStatus;
  pay_address: string;
  price_amount: number;
  price_currency: string;
  pay_amount: number;
  pay_currency: string;
  order_id: string;
  order_description: string;
  expiry_time: number;
}

export const CryptoPaymentScreen: React.FC = () => {
  const { state } = useApp();
  const [selectedCrypto, setSelectedCrypto] = useState<CryptoCurrency>('btc');
  const [paymentData, setPaymentData] = useState<PaymentData | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('waiting');
  const [isLoading, setIsLoading] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(1800); // 30 minutes in seconds

  const cryptoOptions = [
    { id: 'btc' as CryptoCurrency, name: 'Bitcoin', symbol: 'BTC', icon: '₿', color: '#f7931a' },
    { id: 'eth' as CryptoCurrency, name: 'Ethereum', symbol: 'ETH', icon: 'Ξ', color: '#627eea' },
    { id: 'usdc' as CryptoCurrency, name: 'USD Coin', symbol: 'USDC', icon: '$', color: '#2775ca' },
    { id: 'usdt' as CryptoCurrency, name: 'Tether', symbol: 'USDT', icon: '₮', color: '#26a17b' },
    { id: 'bnb' as CryptoCurrency, name: 'BNB', symbol: 'BNB', icon: 'B', color: '#f3ba2f' },
    { id: 'sol' as CryptoCurrency, name: 'Solana', symbol: 'SOL', icon: 'S', color: '#14f195' },
  ];

  // Mock payment data - would come from NOWPayments API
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
      const pollInterval = setInterval(() => {
        checkPaymentStatus();
      }, 5000); // Check every 5 seconds
      
      return () => clearInterval(pollInterval);
    }
  }, [paymentData, paymentStatus]);

  const createPayment = async () => {
    setIsLoading(true);
    try {
      // TODO: Replace with actual NOWPayments API call
      // const response = await fetch('https://api.nowpayments.io/v1/payment', {
      //   method: 'POST',
      //   headers: {
      //     'x-api-key': 'YOUR_API_KEY',
      //     'Content-Type': 'application/json',
      //   },
      //   body: JSON.stringify({
      //     price_amount: 19.99,
      //     price_currency: 'usd',
      //     pay_currency: selectedCrypto,
      //     order_id: `danz_${Date.now()}`,
      //     order_description: 'DANZ Subscription',
      //   }),
      // });
      // const data = await response.json();
      
      // Mock response for UI development
      const mockData: PaymentData = {
        payment_id: 'pay_' + Date.now(),
        payment_status: 'waiting',
        pay_address: '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa',
        price_amount: 19.99,
        price_currency: 'usd',
        pay_amount: 0.00045,
        pay_currency: selectedCrypto,
        order_id: 'danz_' + Date.now(),
        order_description: 'DANZ Groover Subscription',
        expiry_time: Date.now() + 1800000, // 30 minutes from now
      };
      
      setPaymentData(mockData);
    } catch (error) {
      console.error('Payment creation error:', error);
      Alert.alert('Error', 'Failed to create payment. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const checkPaymentStatus = async () => {
    if (!paymentData) return;
    
    try {
      // TODO: Replace with actual NOWPayments API call
      // const response = await fetch(`https://api.nowpayments.io/v1/payment/${paymentData.payment_id}`, {
      //   headers: {
      //     'x-api-key': 'YOUR_API_KEY',
      //   },
      // });
      // const data = await response.json();
      
      // Mock status update for demo
      const random = Math.random();
      if (random > 0.95) {
        setPaymentStatus('confirmed');
        handlePaymentSuccess();
      } else if (random > 0.9) {
        setPaymentStatus('confirming');
      }
    } catch (error) {
      console.error('Status check error:', error);
    }
  };

  const handlePaymentSuccess = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert(
      '🎉 Payment Successful!',
      'Your subscription has been activated. Welcome to the DANZ family!',
      [
        { 
          text: 'OK', 
          onPress: () => {
            // Navigate back to profile or subscription screen
            console.log('Navigate to success screen');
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
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={designSystem.colors.primary} />
        <Text style={styles.loadingText}>Creating payment...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={designSystem.colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Crypto Payment</Text>
        <View style={styles.placeholder} />
      </View>

      {renderCryptoSelector()}
      {renderPaymentDetails()}
      {renderInstructions()}

      <TouchableOpacity style={styles.cancelButton}>
        <Text style={styles.cancelButtonText}>Cancel Payment</Text>
      </TouchableOpacity>

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: designSystem.colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: designSystem.colors.background,
  },
  loadingText: {
    fontSize: 16,
    color: designSystem.colors.textSecondary,
    marginTop: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 24,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: designSystem.colors.text,
  },
  placeholder: {
    width: 40,
  },
  cryptoSelector: {
    paddingHorizontal: 24,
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