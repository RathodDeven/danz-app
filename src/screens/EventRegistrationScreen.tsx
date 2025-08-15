import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Image,
  Alert,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { hs, vs, fs, ms } from '../utils/responsive';
import { useApp } from '../contexts/AppContext';

interface EventData {
  id: string;
  title: string;
  host: string;
  date: string;
  time: string;
  location: string;
  price: number;
  danzPrice?: number;
  image?: string;
  description?: string;
  spotsLeft?: number;
}

export const EventRegistrationScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { state } = useApp();
  const { width } = useWindowDimensions();
  const isSmallScreen = width < 350;
  const event = (route.params as any)?.event as EventData;
  
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'danz'>('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [registrationComplete, setRegistrationComplete] = useState(false);
  
  const userWalletBalance = state.wallet?.balance || 0;
  const canPayWithDanz = event.danzPrice && userWalletBalance >= event.danzPrice;

  const handlePaymentMethodSelect = (method: 'card' | 'danz') => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setPaymentMethod(method);
  };

  const handleRegister = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    if (paymentMethod === 'danz' && !canPayWithDanz) {
      Alert.alert('Insufficient Balance', 'You don\'t have enough DANZ tokens for this event.');
      return;
    }

    setIsProcessing(true);
    
    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      if (paymentMethod === 'card') {
        // In production, integrate with Stripe
        console.log('Processing card payment...');
        // await processStripePayment(event.price);
      } else {
        // Process DANZ token payment
        console.log('Processing DANZ payment...');
        // await processDanzPayment(event.danzPrice);
      }
      
      setRegistrationComplete(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
      // Show success and navigate back after delay
      setTimeout(() => {
        Alert.alert(
          'Registration Complete!',
          `You're registered for ${event.title}. See you there!`,
          [
            {
              text: 'OK',
              onPress: () => navigation.goBack(),
            },
          ]
        );
      }, 500);
    } catch (error) {
      Alert.alert('Registration Failed', 'There was an error processing your registration. Please try again.');
      console.error('Registration error:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
        <Ionicons name="arrow-back" size={24} color="white" />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>Event Registration</Text>
      <View style={styles.backButton} />
    </View>
  );

  const renderEventDetails = () => (
    <BlurView intensity={20} tint="dark" style={styles.eventCard}>
      {event.image && (
        <Image source={{ uri: event.image }} style={styles.eventImage} />
      )}
      <View style={styles.eventInfo}>
        <Text style={styles.eventTitle}>{event.title}</Text>
        <View style={styles.eventDetail}>
          <Ionicons name="person-outline" size={16} color="rgba(255,255,255,0.6)" />
          <Text style={styles.eventDetailText}>Hosted by {event.host}</Text>
        </View>
        <View style={styles.eventDetail}>
          <Ionicons name="calendar-outline" size={16} color="rgba(255,255,255,0.6)" />
          <Text style={styles.eventDetailText}>{event.date} at {event.time}</Text>
        </View>
        <View style={styles.eventDetail}>
          <Ionicons name="location-outline" size={16} color="rgba(255,255,255,0.6)" />
          <Text style={styles.eventDetailText}>{event.location}</Text>
        </View>
        {event.spotsLeft && (
          <View style={styles.spotsContainer}>
            <MaterialCommunityIcons name="account-group" size={16} color="#FF6B6B" />
            <Text style={styles.spotsText}>Only {event.spotsLeft} spots left!</Text>
          </View>
        )}
      </View>
    </BlurView>
  );

  const renderPaymentOptions = () => (
    <View style={styles.paymentSection}>
      <Text style={styles.sectionTitle}>Choose Payment Method</Text>
      
      {/* Card Payment Option */}
      <TouchableOpacity
        style={[
          styles.paymentOption,
          paymentMethod === 'card' && styles.paymentOptionActive
        ]}
        onPress={() => handlePaymentMethodSelect('card')}
      >
        <View style={styles.paymentOptionLeft}>
          <MaterialCommunityIcons 
            name="credit-card-outline" 
            size={24} 
            color={paymentMethod === 'card' ? '#FF1493' : 'rgba(255,255,255,0.6)'} 
          />
          <View style={styles.paymentInfo}>
            <Text style={[
              styles.paymentMethodName,
              paymentMethod === 'card' && styles.paymentMethodNameActive
            ]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
              {isSmallScreen ? 'Card' : 'Credit/Debit Card'}
            </Text>
            <Text style={styles.paymentMethodDesc} numberOfLines={1}>
              {isSmallScreen ? 'Via Stripe' : 'Secure payment via Stripe'}
            </Text>
          </View>
        </View>
        <View style={styles.paymentPrice}>
          <Text style={[
            styles.priceAmount,
            paymentMethod === 'card' && styles.priceAmountActive
          ]}>${event.price}</Text>
        </View>
      </TouchableOpacity>

      {/* DANZ Token Payment Option */}
      {event.danzPrice && (
        <TouchableOpacity
          style={[
            styles.paymentOption,
            paymentMethod === 'danz' && styles.paymentOptionActive,
            !canPayWithDanz && styles.paymentOptionDisabled
          ]}
          onPress={() => canPayWithDanz && handlePaymentMethodSelect('danz')}
          disabled={!canPayWithDanz}
        >
          <View style={styles.paymentOptionLeft}>
            <MaterialCommunityIcons 
              name="cash-multiple" 
              size={24} 
              color={paymentMethod === 'danz' ? '#B967FF' : 'rgba(255,255,255,0.6)'} 
            />
            <View style={styles.paymentInfo}>
              <Text style={[
                styles.paymentMethodName,
                paymentMethod === 'danz' && styles.paymentMethodNameActive,
                !canPayWithDanz && styles.textDisabled
              ]} numberOfLines={1}>
                {isSmallScreen ? 'DANZ' : 'DANZ Tokens'}
              </Text>
              <Text style={[
                styles.paymentMethodDesc,
                !canPayWithDanz && styles.textDisabled
              ]}>
                {canPayWithDanz 
                  ? `Balance: ${userWalletBalance.toFixed(0)} DANZ`
                  : `Insufficient balance (${userWalletBalance.toFixed(0)} DANZ)`
                }
              </Text>
            </View>
          </View>
          <View style={styles.paymentPrice}>
            <Text style={[
              styles.priceAmount,
              paymentMethod === 'danz' && styles.priceAmountActive,
              !canPayWithDanz && styles.textDisabled
            ]}>{event.danzPrice} DANZ</Text>
            {event.danzPrice < event.price * 100 && (
              <Text style={styles.discountBadge}>10% OFF</Text>
            )}
          </View>
        </TouchableOpacity>
      )}
    </View>
  );

  const renderRegistrationButton = () => (
    <View style={styles.bottomSection}>
      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.totalAmount}>
          {paymentMethod === 'card' 
            ? `$${event.price}`
            : `${event.danzPrice} DANZ`
          }
        </Text>
      </View>
      
      <TouchableOpacity
        style={[styles.registerButton, isProcessing && styles.registerButtonDisabled]}
        onPress={handleRegister}
        disabled={isProcessing}
      >
        <LinearGradient
          colors={
            registrationComplete 
              ? ['#4ADE80', '#22C55E']
              : ['#FF6B6B', '#FF1493', '#B967FF']
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.registerButtonGradient}
        >
          {isProcessing ? (
            <ActivityIndicator color="white" />
          ) : registrationComplete ? (
            <>
              <Ionicons name="checkmark-circle" size={24} color="white" />
              <Text style={styles.registerButtonText}>Registered!</Text>
            </>
          ) : (
            <>
              <MaterialCommunityIcons name="ticket-confirmation" size={24} color="white" />
              <Text style={styles.registerButtonText} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
                {isSmallScreen ? 'Register' : 'Complete Registration'}
              </Text>
            </>
          )}
        </LinearGradient>
      </TouchableOpacity>

      <Text style={styles.disclaimer}>
        By registering, you agree to the event terms and conditions
      </Text>
    </View>
  );

  return (
    <LinearGradient
      colors={['#1A0033', '#2D1B69', '#0A0033']}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        {renderHeader()}
        
        <ScrollView 
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
        >
          {renderEventDetails()}
          {renderPaymentOptions()}
          <View style={styles.spacer} />
        </ScrollView>
        
        {renderRegistrationButton()}
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: hs(20),
    paddingVertical: vs(16),
  },
  backButton: {
    width: ms(40),
    height: ms(40),
    borderRadius: ms(20),
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: fs(20),
    fontWeight: '700',
    color: 'white',
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: hs(20),
  },
  eventCard: {
    borderRadius: ms(20),
    overflow: 'hidden',
    marginBottom: vs(24),
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  eventImage: {
    width: '100%',
    height: vs(200),
    resizeMode: 'cover',
  },
  eventInfo: {
    padding: ms(20),
  },
  eventTitle: {
    fontSize: fs(24),
    fontWeight: '700',
    color: 'white',
    marginBottom: vs(12),
  },
  eventDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: vs(8),
  },
  eventDetailText: {
    fontSize: fs(14),
    color: 'rgba(255,255,255,0.8)',
    marginLeft: hs(8),
  },
  spotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: vs(8),
    backgroundColor: 'rgba(255,107,107,0.1)',
    paddingHorizontal: hs(12),
    paddingVertical: vs(6),
    borderRadius: ms(12),
    alignSelf: 'flex-start',
  },
  spotsText: {
    fontSize: fs(13),
    color: '#FF6B6B',
    marginLeft: hs(6),
    fontWeight: '600',
  },
  paymentSection: {
    marginBottom: vs(24),
  },
  sectionTitle: {
    fontSize: fs(18),
    fontWeight: '600',
    color: 'white',
    marginBottom: vs(16),
  },
  paymentOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: ms(16),
    padding: ms(16),
    marginBottom: vs(12),
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  paymentOptionActive: {
    backgroundColor: 'rgba(255,20,147,0.1)',
    borderColor: 'rgba(255,20,147,0.3)',
  },
  paymentOptionDisabled: {
    opacity: 0.5,
  },
  paymentOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  paymentInfo: {
    marginLeft: hs(12),
    flex: 1,
  },
  paymentMethodName: {
    fontSize: fs(16),
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
    marginBottom: vs(2),
  },
  paymentMethodNameActive: {
    color: 'white',
  },
  paymentMethodDesc: {
    fontSize: fs(12),
    color: 'rgba(255,255,255,0.6)',
  },
  paymentPrice: {
    alignItems: 'flex-end',
  },
  priceAmount: {
    fontSize: fs(18),
    fontWeight: '700',
    color: 'rgba(255,255,255,0.8)',
  },
  priceAmountActive: {
    color: 'white',
  },
  discountBadge: {
    fontSize: fs(10),
    color: '#4ADE80',
    backgroundColor: 'rgba(74,222,128,0.2)',
    paddingHorizontal: hs(6),
    paddingVertical: vs(2),
    borderRadius: ms(6),
    marginTop: vs(4),
    fontWeight: '600',
  },
  textDisabled: {
    color: 'rgba(255,255,255,0.3)',
  },
  bottomSection: {
    paddingHorizontal: hs(20),
    paddingBottom: vs(20),
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: vs(16),
    paddingTop: vs(16),
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  totalLabel: {
    fontSize: fs(16),
    color: 'rgba(255,255,255,0.7)',
  },
  totalAmount: {
    fontSize: fs(24),
    fontWeight: '700',
    color: 'white',
  },
  registerButton: {
    borderRadius: ms(16),
    overflow: 'hidden',
    marginBottom: vs(12),
  },
  registerButtonDisabled: {
    opacity: 0.7,
  },
  registerButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: vs(16),
    gap: hs(8),
  },
  registerButtonText: {
    fontSize: fs(16),
    fontWeight: '700',
    color: 'white',
  },
  disclaimer: {
    fontSize: fs(11),
    color: 'rgba(255,255,255,0.4)',
    textAlign: 'center',
  },
  spacer: {
    height: vs(100),
  },
});