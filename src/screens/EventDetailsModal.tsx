import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons'
import { BlurView } from 'expo-blur'
import * as Haptics from 'expo-haptics'
import { LinearGradient } from 'expo-linear-gradient'
import type React from 'react'
import { useState } from 'react'
import {
  Alert,
  Dimensions,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native'
import { useApp } from '../contexts/AppContext'
import { designSystem } from '../styles/designSystem'

const { width: screenWidth } = Dimensions.get('window')

interface EventDetailsModalProps {
  navigation: any
  route: any
}

export const EventDetailsModal: React.FC<EventDetailsModalProps> = ({ navigation, route }) => {
  const { state, registerForEvent } = useApp()
  const { width } = useWindowDimensions()
  const isSmallScreen = width < 350
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'card' | 'danz' | 'voucher'>(
    'card',
  )
  const [showPaymentModal, setShowPaymentModal] = useState(false)

  // Get event from route params or use selected event from state
  const event = route.params?.event ||
    state.selectedEvent || {
      id: '1',
      title: 'Sunset Salsa Session',
      facilitator: {
        id: '1',
        name: 'Luna Grace',
        avatar: '💃',
        rating: 4.9,
      } as any,
      date: 'Friday, Dec 30',
      time: '7:00 PM - 9:00 PM',
      location: 'Venice Beach Studio, 123 Ocean Ave, Venice, CA',
      description:
        "Join us for an enchanting evening of salsa by the beach! Perfect for beginners and experienced dancers alike. We'll start with basic steps and build up to partner dancing as the sun sets over the Pacific.",
      price: 25,
      currency: 'USD',
      reward: 50,
      bonusReward: 20,
      participants: 24,
      maxParticipants: 50,
      isRegistered: false,
      image: null,
      tags: ['Salsa', 'Beginner Friendly', 'Outdoor'],
      requirements: 'No experience necessary! Just bring comfortable shoes and water.',
      whatToBring: 'Water bottle, comfortable clothes, dance shoes (optional)',
    }

  const handleClose = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    navigation.goBack()
  }

  const handleJoin = () => {
    if (event.isRegistered) {
      Alert.alert('Already Registered', "You're already registered for this event!")
      return
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)

    // Navigate to registration screen with event data
    navigation.navigate('EventRegistration', {
      event: {
        id: event.id,
        title: event.title,
        host: event.host,
        date: event.date,
        time: event.time,
        location: event.location,
        price: event.price || 20, // Default price
        danzPrice: 1800, // DANZ token price (less than $20 for discount)
        image: event.image,
        description: event.description,
        spotsLeft: event.maxParticipants - event.participants,
      },
    })
  }

  const handlePayment = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    registerForEvent(event.id)
    setShowPaymentModal(false)

    Alert.alert(
      'Registration Complete! 🎉',
      `You're all set for ${event.title}. We'll send you a reminder before the event starts.`,
      [
        { text: 'View Ticket', onPress: () => console.log('View ticket') },
        { text: 'Add to Calendar', onPress: () => console.log('Add to calendar') },
      ],
    )

    // Navigate back after a short delay
    setTimeout(() => navigation.goBack(), 1000)
  }

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out this dance event: ${event.title} on ${event.date} at ${event.time}. Join me!`,
        title: event.title,
      })
    } catch (error) {
      console.error('Error sharing:', error)
    }
  }

  const handleSave = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    Alert.alert('Saved!', 'Event saved to your wishlist')
  }

  const handleInviteFriends = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    Alert.alert('Invite Friends', 'Get +20 bonus $DANZ for each friend you bring!', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Send Invites', onPress: () => console.log('Send invites') },
    ])
  }

  const handleGetDirections = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    Alert.alert('Directions', 'Open in Maps app?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Open Maps', onPress: () => console.log('Open maps') },
    ])
  }

  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
        <Ionicons name="close" size={24} color={designSystem.colors.text} />
      </TouchableOpacity>
      <View style={styles.headerActions}>
        <TouchableOpacity style={styles.actionButton} onPress={handleSave}>
          <Ionicons name="bookmark-outline" size={20} color={designSystem.colors.text} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={handleShare}>
          <Ionicons name="share-outline" size={20} color={designSystem.colors.text} />
        </TouchableOpacity>
      </View>
    </View>
  )

  const renderEventImage = () => (
    <View style={styles.eventImageContainer}>
      <LinearGradient
        colors={['rgba(255, 110, 199, 0.4)', 'rgba(185, 103, 255, 0.4)']}
        style={styles.eventImage}
      >
        <MaterialCommunityIcons name="music-note" size={60} color="white" />
      </LinearGradient>
      {event.facilitator && (
        <View style={styles.facilitatorBadge}>
          <Text style={styles.facilitatorAvatar}>{event.facilitator.avatar || '💃'}</Text>
          <Text style={styles.facilitatorName}>by @{event.facilitator.name || 'Unknown'}</Text>
        </View>
      )}
    </View>
  )

  const renderEventInfo = () => (
    <View style={styles.eventInfo}>
      <Text style={styles.eventTitle}>{event.title}</Text>

      <View style={styles.eventMeta}>
        <View style={styles.metaItem}>
          <Ionicons name="calendar" size={16} color={designSystem.colors.primary} />
          <Text style={styles.metaText}>{event.date}</Text>
        </View>
        <View style={styles.metaItem}>
          <Ionicons name="time" size={16} color={designSystem.colors.primary} />
          <Text style={styles.metaText}>{event.time}</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.locationContainer} onPress={handleGetDirections}>
        <View style={styles.locationInfo}>
          <Ionicons name="location" size={16} color={designSystem.colors.primary} />
          <Text style={styles.locationText}>{event.location}</Text>
        </View>
        <Text style={styles.directionsText}>Get Directions</Text>
      </TouchableOpacity>
    </View>
  )

  const renderRewards = () => (
    <View style={styles.rewardsContainer}>
      <LinearGradient
        colors={['rgba(5, 255, 176, 0.1)', 'rgba(1, 255, 247, 0.1)']}
        style={styles.rewardsGradient}
      >
        <BlurView intensity={20} style={styles.rewardsContent}>
          <Text style={styles.rewardsTitle}>🪙 Earn ${event.reward} DANZ for attending</Text>
          <Text style={styles.bonusText}>
            🎯 Bonus: +${event.bonusReward} for bringing a friend
          </Text>
        </BlurView>
      </LinearGradient>
    </View>
  )

  const renderAttendees = () => (
    <View style={styles.attendeesContainer}>
      <View style={styles.attendeesHeader}>
        <Text style={styles.sectionTitle}>Who's Going</Text>
        <TouchableOpacity onPress={handleInviteFriends}>
          <Text style={styles.inviteText}>+ Invite Friends</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.attendeesGrid}>
        {Array.from({ length: isSmallScreen ? 8 : 12 }, (_, i) => (
          <View key={i} style={styles.attendeeAvatar}>
            <Text style={styles.attendeeAvatarText}>
              {['👸', '🕺', '💃', '🌟', '🔥', '💫', '⚡', '🌊', '🎭', '🎪', '🌀', '🎯'][i]}
            </Text>
          </View>
        ))}
        <View style={styles.moreAttendees}>
          <Text style={styles.moreAttendeesText}>
            +{event.participants - (isSmallScreen ? 8 : 12)}
          </Text>
        </View>
      </View>

      <Text style={styles.attendeesCount}>
        {event.participants} dancers going • {event.maxParticipants - event.participants} spots left
      </Text>
    </View>
  )

  const renderDescription = () => (
    <View style={styles.descriptionContainer}>
      <Text style={styles.sectionTitle}>About This Event</Text>
      <Text style={styles.descriptionText}>{event.description}</Text>

      {event.tags && (
        <View style={styles.tagsContainer}>
          {event.tags.map((tag: string) => (
            <View key={tag} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  )

  const renderRequirements = () => (
    <View style={styles.requirementsContainer}>
      <View style={styles.requirementItem}>
        <Text style={styles.requirementTitle}>💡 What to Expect</Text>
        <Text style={styles.requirementText}>{event.requirements}</Text>
      </View>

      <View style={styles.requirementItem}>
        <Text style={styles.requirementTitle}>🎒 What to Bring</Text>
        <Text style={styles.requirementText}>{event.whatToBring}</Text>
      </View>
    </View>
  )

  const renderPaymentModal = () =>
    showPaymentModal && (
      <View style={styles.modalOverlay}>
        <BlurView intensity={40} style={styles.modalBlur}>
          <View style={styles.paymentModal}>
            <Text style={styles.paymentTitle}>Complete Registration</Text>

            <View style={styles.paymentSummary}>
              <Text style={styles.paymentEventTitle}>{event.title}</Text>
              <Text style={styles.paymentPrice}>
                ${event.price} {event.currency}
              </Text>
            </View>

            <View style={styles.paymentMethods}>
              <Text style={styles.paymentMethodsTitle}>Payment Method</Text>

              <TouchableOpacity
                style={[
                  styles.paymentMethod,
                  selectedPaymentMethod === 'card' && styles.selectedPaymentMethod,
                ]}
                onPress={() => setSelectedPaymentMethod('card')}
              >
                <Ionicons name="card" size={24} color={designSystem.colors.text} />
                <Text
                  style={styles.paymentMethodText}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.8}
                >
                  {isSmallScreen ? 'Card/Apple Pay' : 'Credit Card / Apple Pay'}
                </Text>
                {selectedPaymentMethod === 'card' && (
                  <Ionicons name="checkmark-circle" size={20} color={designSystem.colors.primary} />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.paymentMethod,
                  selectedPaymentMethod === 'danz' && styles.selectedPaymentMethod,
                ]}
                onPress={() => setSelectedPaymentMethod('danz')}
              >
                <MaterialCommunityIcons
                  name="currency-usd"
                  size={24}
                  color={designSystem.colors.primary}
                />
                <View style={styles.paymentMethodContent}>
                  <Text style={styles.paymentMethodText} numberOfLines={1}>
                    {isSmallScreen ? 'DANZ' : '$DANZ Tokens'}
                  </Text>
                  <Text style={styles.paymentMethodSubtext} numberOfLines={1}>
                    Balance: ${state.wallet.balance}
                  </Text>
                </View>
                {selectedPaymentMethod === 'danz' && (
                  <Ionicons name="checkmark-circle" size={20} color={designSystem.colors.primary} />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.paymentMethod,
                  selectedPaymentMethod === 'voucher' && styles.selectedPaymentMethod,
                ]}
                onPress={() => setSelectedPaymentMethod('voucher')}
              >
                <Ionicons name="ticket" size={24} color={designSystem.colors.accent} />
                <Text style={styles.paymentMethodText}>Voucher Code</Text>
                {selectedPaymentMethod === 'voucher' && (
                  <Ionicons name="checkmark-circle" size={20} color={designSystem.colors.primary} />
                )}
              </TouchableOpacity>
            </View>

            <View style={styles.paymentActions}>
              <TouchableOpacity
                style={styles.cancelPaymentButton}
                onPress={() => setShowPaymentModal(false)}
              >
                <Text style={styles.cancelPaymentText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.confirmPaymentButton} onPress={handlePayment}>
                <LinearGradient
                  colors={[designSystem.colors.primary, designSystem.colors.secondary]}
                  style={styles.confirmPaymentGradient}
                >
                  <Text style={styles.confirmPaymentText}>Pay ${event.price}</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </BlurView>
      </View>
    )

  const renderJoinButton = () => (
    <View style={styles.joinButtonContainer}>
      <LinearGradient
        colors={['rgba(255, 110, 199, 0.1)', 'rgba(185, 103, 255, 0.1)']}
        style={styles.joinButtonGradient}
      >
        <BlurView intensity={20} style={styles.joinButtonContent}>
          <View style={styles.priceInfo}>
            <Text style={styles.priceText}>${event.price}</Text>
            <Text style={styles.earnText}>Earn {event.reward} $DANZ</Text>
          </View>

          <TouchableOpacity
            style={[styles.joinButton, event.isRegistered && styles.registeredButton]}
            onPress={handleJoin}
          >
            <LinearGradient
              colors={
                event.isRegistered
                  ? [designSystem.colors.success, designSystem.colors.success]
                  : [designSystem.colors.primary, designSystem.colors.secondary]
              }
              style={styles.joinButtonInner}
            >
              <Text style={styles.joinButtonText}>
                {event.isRegistered ? 'Registered ✓' : 'Join Now'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </BlurView>
      </LinearGradient>
    </View>
  )

  return (
    <View style={styles.container}>
      {renderHeader()}

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {renderEventImage()}
        {renderEventInfo()}
        {renderRewards()}
        {renderAttendees()}
        {renderDescription()}
        {renderRequirements()}
        <View style={styles.bottomSpacer} />
      </ScrollView>

      {renderJoinButton()}
      {renderPaymentModal()}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: designSystem.colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 16,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  eventImageContainer: {
    height: 200,
    marginHorizontal: 24,
    marginBottom: 24,
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
  },
  eventImage: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  facilitatorBadge: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 12,
    padding: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  facilitatorAvatar: {
    fontSize: 16,
  },
  facilitatorName: {
    fontSize: 14,
    color: 'white',
    fontWeight: '500',
  },
  eventInfo: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  eventTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: designSystem.colors.text,
    marginBottom: 16,
    lineHeight: 34,
  },
  eventMeta: {
    flexDirection: 'row',
    gap: 20,
    marginBottom: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 16,
    color: designSystem.colors.text,
    fontWeight: '500',
  },
  locationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  locationInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    flex: 1,
    marginRight: 12,
  },
  locationText: {
    fontSize: 16,
    color: designSystem.colors.textSecondary,
    lineHeight: 22,
    flex: 1,
  },
  directionsText: {
    fontSize: 14,
    color: designSystem.colors.primary,
    fontWeight: '600',
  },
  rewardsContainer: {
    marginHorizontal: 24,
    marginBottom: 24,
    borderRadius: 16,
    overflow: 'hidden',
  },
  rewardsGradient: {
    padding: 2,
  },
  rewardsContent: {
    padding: 20,
    borderRadius: 14,
    overflow: 'hidden',
    alignItems: 'center',
  },
  rewardsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: designSystem.colors.text,
    marginBottom: 4,
  },
  bonusText: {
    fontSize: 14,
    color: designSystem.colors.success,
    fontWeight: '500',
  },
  attendeesContainer: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  attendeesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: designSystem.colors.text,
  },
  inviteText: {
    fontSize: 14,
    color: designSystem.colors.primary,
    fontWeight: '600',
  },
  attendeesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  attendeeAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 110, 199, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  attendeeAvatarText: {
    fontSize: 16,
  },
  moreAttendees: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  moreAttendeesText: {
    fontSize: 12,
    color: designSystem.colors.textSecondary,
    fontWeight: '600',
  },
  attendeesCount: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
  },
  descriptionContainer: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  descriptionText: {
    fontSize: 16,
    color: designSystem.colors.textSecondary,
    lineHeight: 24,
    marginBottom: 16,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    backgroundColor: 'rgba(255, 110, 199, 0.1)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  tagText: {
    fontSize: 12,
    color: designSystem.colors.primary,
    fontWeight: '500',
  },
  requirementsContainer: {
    paddingHorizontal: 24,
    marginBottom: 24,
    gap: 20,
  },
  requirementItem: {},
  requirementTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: designSystem.colors.text,
    marginBottom: 8,
  },
  requirementText: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
    lineHeight: 20,
  },
  joinButtonContainer: {
    paddingHorizontal: 24,
    paddingVertical: 20,
    paddingBottom: 40,
  },
  joinButtonGradient: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  joinButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    overflow: 'hidden',
  },
  priceInfo: {
    flex: 1,
  },
  priceText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: designSystem.colors.text,
  },
  earnText: {
    fontSize: 14,
    color: designSystem.colors.success,
    fontWeight: '500',
  },
  joinButton: {
    borderRadius: 12,
    overflow: 'hidden',
    minWidth: 120,
  },
  registeredButton: {
    opacity: 0.8,
  },
  joinButtonInner: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  joinButtonText: {
    fontSize: 16,
    color: 'white',
    fontWeight: '600',
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'flex-end',
  },
  modalBlur: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  paymentModal: {
    backgroundColor: designSystem.colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  paymentTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: designSystem.colors.text,
    marginBottom: 20,
    textAlign: 'center',
  },
  paymentSummary: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  paymentEventTitle: {
    fontSize: 16,
    color: designSystem.colors.text,
    fontWeight: '500',
  },
  paymentPrice: {
    fontSize: 20,
    color: designSystem.colors.primary,
    fontWeight: 'bold',
  },
  paymentMethods: {
    marginBottom: 32,
  },
  paymentMethodsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: designSystem.colors.text,
    marginBottom: 16,
  },
  paymentMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    gap: 12,
  },
  selectedPaymentMethod: {
    borderColor: designSystem.colors.primary,
    backgroundColor: 'rgba(255, 110, 199, 0.1)',
  },
  paymentMethodContent: {
    flex: 1,
  },
  paymentMethodText: {
    fontSize: 16,
    color: designSystem.colors.text,
    fontWeight: '500',
  },
  paymentMethodSubtext: {
    fontSize: 12,
    color: designSystem.colors.textSecondary,
    marginTop: 2,
  },
  paymentActions: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelPaymentButton: {
    flex: 1,
    paddingVertical: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelPaymentText: {
    fontSize: 16,
    color: designSystem.colors.textSecondary,
    fontWeight: '500',
  },
  confirmPaymentButton: {
    flex: 2,
    borderRadius: 12,
    overflow: 'hidden',
  },
  confirmPaymentGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  confirmPaymentText: {
    fontSize: 16,
    color: 'white',
    fontWeight: '600',
  },
  bottomSpacer: {
    height: 20,
  },
})
