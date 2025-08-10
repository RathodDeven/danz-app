import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Image,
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
import { nowPaymentsService } from '../services/nowPaymentsService';

type SupportType = 'tip' | 'monthly' | 'event';
type PaymentMethod = 'danz' | 'crypto' | 'card';

interface Facilitator {
  id: string;
  name: string;
  avatar: string;
  rating: number;
  specialties: string[];
  supporters: number;
  monthlyIncome: number;
  bio: string;
}

export const FacilitatorSupportScreen: React.FC = () => {
  const { state } = useApp();
  const { theme } = useTheme();
  const navigation = useNavigation();
  const [selectedType, setSelectedType] = useState<SupportType>('tip');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('danz');
  const [customAmount, setCustomAmount] = useState('');
  const [selectedPreset, setSelectedPreset] = useState<number | null>(null);
  const [monthlyAmount, setMonthlyAmount] = useState<number>(10);
  
  const handleClose = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.goBack();
  };

  // Mock facilitator data - would come from props/navigation params
  const facilitator: Facilitator = {
    id: '1',
    name: 'Sarah Moon',
    avatar: '👸',
    rating: 4.9,
    specialties: ['Ecstatic Dance', 'Contact Improv', 'Movement Meditation'],
    supporters: 234,
    monthlyIncome: 2450,
    bio: 'Helping souls connect through conscious movement for over 10 years. Every dance is a journey to your authentic self.',
  };

  const tipPresets = [5, 10, 25, 50];
  const monthlyPresets = [5, 10, 25, 50];

  const handleSupport = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    let amount = 0;
    if (selectedType === 'tip' || selectedType === 'event') {
      amount = selectedPreset || parseFloat(customAmount) || 0;
    } else if (selectedType === 'monthly') {
      amount = monthlyAmount;
    }

    if (amount <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount');
      return;
    }

    // Check if user has enough DANZ
    if (paymentMethod === 'danz') {
      const danzBalance = state.user?.danz_balance || 0;
      if (danzBalance < amount) {
        Alert.alert(
          'Insufficient DANZ',
          `You need ${amount} DANZ but only have ${danzBalance}`,
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Buy DANZ', onPress: () => console.log('Navigate to buy DANZ') },
          ]
        );
        return;
      }
    }

    Alert.alert(
      'Confirm Support',
      `Support ${facilitator.name} with $${amount} ${paymentMethod === 'danz' ? '(in DANZ)' : ''}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Confirm', 
          onPress: async () => {
            if (paymentMethod === 'crypto') {
              // Navigate to crypto payment screen
              navigation.navigate('CryptoPayment' as never, {
                facilitatorId: facilitator.id,
                supportType: selectedType,
                amount: amount
              } as never);
            } else if (paymentMethod === 'danz') {
              // Process DANZ payment through backend
              try {
                // TODO: Implement DANZ token transfer
                Alert.alert('Success!', `You've supported ${facilitator.name} with ${amount} DANZ! 🎉`);
              } catch (error) {
                Alert.alert('Error', 'Failed to process DANZ payment. Please try again.');
              }
            } else {
              // Card payment
              Alert.alert('Coming Soon', 'Card payments will be available soon!');
            }
          }
        },
      ]
    );
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.facilitatorInfo}>
        <Text style={styles.avatar}>{facilitator.avatar}</Text>
        <View style={styles.facilitatorDetails}>
          <Text style={styles.facilitatorName}>{facilitator.name}</Text>
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={16} color={designSystem.colors.accent} />
            <Text style={styles.rating}>{facilitator.rating}</Text>
            <Text style={styles.separator}>•</Text>
            <Text style={styles.supporters}>{facilitator.supporters} supporters</Text>
          </View>
        </View>
      </View>
      
      <Text style={styles.bio}>{facilitator.bio}</Text>
      
      <View style={styles.specialties}>
        {facilitator.specialties.map((specialty, index) => (
          <View key={index} style={styles.specialtyChip}>
            <Text style={styles.specialtyText}>{specialty}</Text>
          </View>
        ))}
      </View>
      
      <View style={styles.incomeCard}>
        <LinearGradient
          colors={['rgba(255, 110, 199, 0.1)', 'rgba(185, 103, 255, 0.1)']}
          style={styles.incomeGradient}
        >
          <Text style={styles.incomeLabel}>Monthly Support Income</Text>
          <Text style={styles.incomeAmount}>${facilitator.monthlyIncome}</Text>
          <Text style={styles.incomeSubtext}>from {facilitator.supporters} supporters</Text>
        </LinearGradient>
      </View>
    </View>
  );

  const renderSupportTypes = () => (
    <View style={styles.supportTypes}>
      <TouchableOpacity
        style={[styles.typeButton, selectedType === 'tip' && styles.typeButtonActive]}
        onPress={() => setSelectedType('tip')}
      >
        <MaterialCommunityIcons 
          name="hand-heart" 
          size={24} 
          color={selectedType === 'tip' ? designSystem.colors.primary : designSystem.colors.textSecondary} 
        />
        <Text style={[styles.typeText, selectedType === 'tip' && styles.typeTextActive]}>
          One-Time Tip
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.typeButton, selectedType === 'monthly' && styles.typeButtonActive]}
        onPress={() => setSelectedType('monthly')}
      >
        <MaterialCommunityIcons 
          name="calendar-heart" 
          size={24} 
          color={selectedType === 'monthly' ? designSystem.colors.primary : designSystem.colors.textSecondary} 
        />
        <Text style={[styles.typeText, selectedType === 'monthly' && styles.typeTextActive]}>
          Monthly Support
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.typeButton, selectedType === 'event' && styles.typeButtonActive]}
        onPress={() => setSelectedType('event')}
      >
        <MaterialCommunityIcons 
          name="ticket" 
          size={24} 
          color={selectedType === 'event' ? designSystem.colors.primary : designSystem.colors.textSecondary} 
        />
        <Text style={[styles.typeText, selectedType === 'event' && styles.typeTextActive]}>
          Event Tip
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderTipSection = () => (
    <View style={styles.amountSection}>
      <Text style={styles.sectionTitle}>Choose Amount</Text>
      
      <View style={styles.presetAmounts}>
        {tipPresets.map((amount) => (
          <TouchableOpacity
            key={amount}
            style={[
              styles.presetButton,
              selectedPreset === amount && styles.presetButtonActive,
            ]}
            onPress={() => {
              setSelectedPreset(amount);
              setCustomAmount('');
            }}
          >
            <Text style={[
              styles.presetText,
              selectedPreset === amount && styles.presetTextActive,
            ]}>
              ${amount}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.customAmountContainer}>
        <Text style={styles.customLabel}>Or enter custom amount:</Text>
        <View style={styles.customInputWrapper}>
          <Text style={styles.currencySymbol}>$</Text>
          <TextInput
            style={styles.customInput}
            placeholder="0.00"
            placeholderTextColor={designSystem.colors.textSecondary}
            value={customAmount}
            onChangeText={(text) => {
              setCustomAmount(text);
              setSelectedPreset(null);
            }}
            keyboardType="decimal-pad"
          />
        </View>
      </View>

      <View style={styles.messageContainer}>
        <Text style={styles.messageLabel}>Add a message (optional):</Text>
        <TextInput
          style={styles.messageInput}
          placeholder="Thank you for the amazing class! 💜"
          placeholderTextColor={designSystem.colors.textSecondary}
          multiline
          numberOfLines={3}
        />
      </View>
    </View>
  );

  const renderMonthlySection = () => (
    <View style={styles.amountSection}>
      <Text style={styles.sectionTitle}>Monthly Support Amount</Text>
      
      <View style={styles.presetAmounts}>
        {monthlyPresets.map((amount) => (
          <TouchableOpacity
            key={amount}
            style={[
              styles.presetButton,
              monthlyAmount === amount && styles.presetButtonActive,
            ]}
            onPress={() => setMonthlyAmount(amount)}
          >
            <Text style={[
              styles.presetText,
              monthlyAmount === amount && styles.presetTextActive,
            ]}>
              ${amount}/mo
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.benefitsCard}>
        <Text style={styles.benefitsTitle}>Your Monthly Support Includes:</Text>
        <View style={styles.benefitsList}>
          <View style={styles.benefitRow}>
            <Ionicons name="checkmark-circle" size={16} color={designSystem.colors.success} />
            <Text style={styles.benefitText}>Priority booking for all events</Text>
          </View>
          <View style={styles.benefitRow}>
            <Ionicons name="checkmark-circle" size={16} color={designSystem.colors.success} />
            <Text style={styles.benefitText}>10% discount on workshop fees</Text>
          </View>
          <View style={styles.benefitRow}>
            <Ionicons name="checkmark-circle" size={16} color={designSystem.colors.success} />
            <Text style={styles.benefitText}>Exclusive supporter-only sessions</Text>
          </View>
          <View style={styles.benefitRow}>
            <Ionicons name="checkmark-circle" size={16} color={designSystem.colors.success} />
            <Text style={styles.benefitText}>Direct chat with facilitator</Text>
          </View>
        </View>
      </View>
    </View>
  );

  const renderEventTipSection = () => (
    <View style={styles.amountSection}>
      <Text style={styles.sectionTitle}>Recent Events</Text>
      <Text style={styles.sectionSubtitle}>
        Tip for a specific event you attended
      </Text>

      <View style={styles.eventsList}>
        <TouchableOpacity style={styles.eventCard}>
          <View style={styles.eventDate}>
            <Text style={styles.eventDay}>15</Text>
            <Text style={styles.eventMonth}>DEC</Text>
          </View>
          <View style={styles.eventDetails}>
            <Text style={styles.eventTitle}>Ecstatic Dance Journey</Text>
            <Text style={styles.eventTime}>7:00 PM - 9:00 PM</Text>
          </View>
          <TouchableOpacity style={styles.tipButton}>
            <Text style={styles.tipButtonText}>TIP</Text>
          </TouchableOpacity>
        </TouchableOpacity>

        <TouchableOpacity style={styles.eventCard}>
          <View style={styles.eventDate}>
            <Text style={styles.eventDay}>10</Text>
            <Text style={styles.eventMonth}>DEC</Text>
          </View>
          <View style={styles.eventDetails}>
            <Text style={styles.eventTitle}>Contact Improv Workshop</Text>
            <Text style={styles.eventTime}>2:00 PM - 5:00 PM</Text>
          </View>
          <TouchableOpacity style={styles.tipButton}>
            <Text style={styles.tipButtonText}>TIP</Text>
          </TouchableOpacity>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderPaymentMethods = () => (
    <View style={styles.paymentSection}>
      <Text style={styles.sectionTitle}>Payment Method</Text>
      
      <View style={styles.paymentMethods}>
        <TouchableOpacity
          style={[
            styles.paymentMethodCard,
            paymentMethod === 'danz' && styles.paymentMethodSelected,
          ]}
          onPress={() => setPaymentMethod('danz')}
        >
          <Text style={styles.danzIcon}>🪙</Text>
          <Text style={styles.paymentMethodText}>DANZ</Text>
          <Text style={styles.balanceText}>
            Balance: {state.user?.danz_balance || 0}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.paymentMethodCard,
            paymentMethod === 'crypto' && styles.paymentMethodSelected,
          ]}
          onPress={() => setPaymentMethod('crypto')}
        >
          <MaterialCommunityIcons name="bitcoin" size={24} color={designSystem.colors.text} />
          <Text style={styles.paymentMethodText}>Crypto</Text>
          <Text style={styles.paymentMethodSubtext}>BTC/ETH</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.paymentMethodCard,
            paymentMethod === 'card' && styles.paymentMethodSelected,
          ]}
          onPress={() => setPaymentMethod('card')}
        >
          <FontAwesome5 name="credit-card" size={20} color={designSystem.colors.text} />
          <Text style={styles.paymentMethodText}>Card</Text>
          <Text style={styles.paymentMethodSubtext}>Credit/Debit</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.modalHeader}>
        <View style={styles.dragIndicator} />
        <View style={styles.headerRow}>
          <Text style={[styles.modalTitle, { color: theme.colors.text }]}>Support Facilitator</Text>
          <TouchableOpacity 
            style={styles.closeButton}
            onPress={handleClose}
          >
            <Ionicons name="close" size={24} color={theme.colors.text} />
          </TouchableOpacity>
        </View>
      </View>
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {renderHeader()}
        {renderSupportTypes()}
      
      {selectedType === 'tip' && renderTipSection()}
      {selectedType === 'monthly' && renderMonthlySection()}
      {selectedType === 'event' && renderEventTipSection()}
      
      {renderPaymentMethods()}

      <TouchableOpacity
        style={styles.supportButton}
        onPress={handleSupport}
      >
        <LinearGradient
          colors={[designSystem.colors.primary, designSystem.colors.secondary]}
          style={styles.supportButtonGradient}
        >
          <Text style={styles.supportButtonText}>
            {selectedType === 'monthly' ? 'Start Monthly Support' : 'Send Support'}
          </Text>
        </LinearGradient>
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
    paddingTop: 60,
    paddingBottom: 24,
  },
  facilitatorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatar: {
    fontSize: 64,
    marginRight: 16,
  },
  facilitatorDetails: {
    flex: 1,
  },
  facilitatorName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: designSystem.colors.text,
    marginBottom: 4,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rating: {
    fontSize: 14,
    color: designSystem.colors.accent,
    marginLeft: 4,
    fontWeight: '600',
  },
  separator: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
    marginHorizontal: 8,
  },
  supporters: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
  },
  bio: {
    fontSize: 16,
    color: designSystem.colors.text,
    lineHeight: 24,
    marginBottom: 16,
  },
  specialties: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  specialtyChip: {
    backgroundColor: 'rgba(255, 110, 199, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 110, 199, 0.3)',
  },
  specialtyText: {
    fontSize: 12,
    color: designSystem.colors.primary,
    fontWeight: '500',
  },
  incomeCard: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  incomeGradient: {
    padding: 20,
    alignItems: 'center',
  },
  incomeLabel: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
    marginBottom: 8,
  },
  incomeAmount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: designSystem.colors.text,
    marginBottom: 4,
  },
  incomeSubtext: {
    fontSize: 12,
    color: designSystem.colors.textSecondary,
  },
  supportTypes: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    gap: 12,
    marginBottom: 32,
  },
  typeButton: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  typeButtonActive: {
    borderColor: designSystem.colors.primary,
    backgroundColor: 'rgba(255, 110, 199, 0.1)',
  },
  typeText: {
    fontSize: 11,
    color: designSystem.colors.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  typeTextActive: {
    color: designSystem.colors.primary,
    fontWeight: '600',
  },
  amountSection: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: designSystem.colors.text,
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
    marginBottom: 16,
  },
  presetAmounts: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  presetButton: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  presetButtonActive: {
    borderColor: designSystem.colors.primary,
    backgroundColor: 'rgba(255, 110, 199, 0.1)',
  },
  presetText: {
    fontSize: 18,
    fontWeight: '600',
    color: designSystem.colors.textSecondary,
  },
  presetTextActive: {
    color: designSystem.colors.primary,
  },
  customAmountContainer: {
    marginBottom: 24,
  },
  customLabel: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
    marginBottom: 8,
  },
  customInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  currencySymbol: {
    fontSize: 20,
    color: designSystem.colors.text,
    marginRight: 8,
  },
  customInput: {
    flex: 1,
    fontSize: 20,
    color: designSystem.colors.text,
  },
  messageContainer: {
    marginBottom: 24,
  },
  messageLabel: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
    marginBottom: 8,
  },
  messageInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    color: designSystem.colors.text,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  benefitsCard: {
    backgroundColor: 'rgba(1, 255, 247, 0.05)',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(1, 255, 247, 0.1)',
  },
  benefitsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: designSystem.colors.text,
    marginBottom: 16,
  },
  benefitsList: {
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
  eventsList: {
    gap: 12,
  },
  eventCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
  },
  eventDate: {
    alignItems: 'center',
    marginRight: 16,
  },
  eventDay: {
    fontSize: 24,
    fontWeight: 'bold',
    color: designSystem.colors.primary,
  },
  eventMonth: {
    fontSize: 12,
    color: designSystem.colors.textSecondary,
  },
  eventDetails: {
    flex: 1,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: designSystem.colors.text,
    marginBottom: 4,
  },
  eventTime: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
  },
  tipButton: {
    backgroundColor: designSystem.colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  tipButtonText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: 'white',
  },
  paymentSection: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  paymentMethods: {
    flexDirection: 'row',
    gap: 12,
  },
  paymentMethodCard: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  paymentMethodSelected: {
    borderColor: designSystem.colors.primary,
    backgroundColor: 'rgba(255, 110, 199, 0.1)',
  },
  danzIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  paymentMethodText: {
    fontSize: 12,
    fontWeight: '600',
    color: designSystem.colors.text,
  },
  paymentMethodSubtext: {
    fontSize: 10,
    color: designSystem.colors.textSecondary,
    marginTop: 2,
  },
  balanceText: {
    fontSize: 10,
    color: designSystem.colors.success,
    marginTop: 2,
  },
  supportButton: {
    marginHorizontal: 24,
    borderRadius: 16,
    overflow: 'hidden',
  },
  supportButtonGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  supportButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  bottomSpacer: {
    height: 100,
  },
});