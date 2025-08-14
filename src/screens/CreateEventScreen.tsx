import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Switch,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useApp } from '../contexts/AppContext';
import { useNavigation } from '@react-navigation/native';
import { designSystem } from '../styles/designSystem';

export const CreateEventScreen: React.FC = ({ route }: any) => {
  const { state } = useApp();
  const navigation = useNavigation<any>();
  const template = route?.params?.template;
  const templateName = route?.params?.templateName;
  
  const [currentStep, setCurrentStep] = useState(1);
  const [eventData, setEventData] = useState({
    title: template?.title || '',
    category: template?.category || ('class' as 'class' | 'ecstatic' | 'workshop' | 'social' | 'competition'),
    description: template?.description || '',
    danceStyle: template?.danceStyle || '',
    date: '',
    startTime: template?.defaultTime || '',
    endTime: '',
    venue: '',
    address: '',
    capacity: template?.capacity || '',
    price: template?.price || '',
    currency: template?.currency || ('USD' as 'USD' | 'DANZ'),
    danzRewardPercentage: template?.danzRewardPercentage || 10,
    earlyBirdDiscount: template?.earlyBirdDiscount || false,
    earlyBirdPrice: template?.earlyBirdPrice || '',
    requirements: template?.requirements || '',
    whatToBring: template?.whatToBring || '',
    recurrence: template?.recurrence || 'none',
    coverImage: null,
    gallery: [] as any[],
  });

  const categories = [
    { id: 'class', title: 'Dance Class', emoji: '💃', description: 'Structured learning session' },
    { id: 'ecstatic', title: 'Ecstatic Dance', emoji: '🌊', description: 'Free-form movement' },
    { id: 'workshop', title: 'Workshop', emoji: '🎭', description: 'Intensive learning' },
    { id: 'social', title: 'Social Dance', emoji: '🕺', description: 'Community gathering' },
    { id: 'competition', title: 'Competition', emoji: '🏆', description: 'Competitive event' },
  ];

  const danceStyles = [
    'Hip-Hop', 'Contemporary', 'Salsa', 'Bachata', 'House', 'Ecstatic Dance',
    'Contact Improv', 'Ballet', 'Jazz', 'Breakdancing', 'Swing', 'Tango',
    'Kizomba', 'Afrobeat', 'Bollywood', 'Movement Meditation'
  ];

  const handleNext = () => {
    if (currentStep === 1 && (!eventData.title || !eventData.category || !eventData.danceStyle)) {
      Alert.alert('Missing Information', 'Please fill in the basic event details');
      return;
    }
    
    if (currentStep === 2 && (!eventData.date || !eventData.startTime || !eventData.venue)) {
      Alert.alert('Missing Information', 'Please fill in the event logistics');
      return;
    }
    
    if (currentStep === 3 && !eventData.price) {
      Alert.alert('Missing Information', 'Please set the event price');
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentStep(prev => Math.min(prev + 1, 5));
  };

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handlePublish = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert(
      'Event Published! 🎉',
      'Your event has been created successfully. Dancers can now discover and join!',
      [
        { text: 'View Event', onPress: () => console.log('View event') },
        { text: 'Share', onPress: () => console.log('Share event') },
      ]
    );
  };

  const renderProgressBar = () => (
    <View style={styles.progressContainer}>
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${(currentStep / 5) * 100}%` }]} />
      </View>
      <Text style={styles.progressText}>Step {currentStep} of 5</Text>
    </View>
  );

  const renderStep1 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Event Basics ✨</Text>
      <Text style={styles.stepSubtitle}>What kind of dance magic are you creating?</Text>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Event Title</Text>
        <TextInput
          style={styles.textInput}
          value={eventData.title}
          onChangeText={(text) => setEventData(prev => ({ ...prev, title: text }))}
          placeholder="e.g. Sunset Salsa Session"
          placeholderTextColor={designSystem.colors.textSecondary}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Category</Text>
        <View style={styles.categoryGrid}>
          {categories.map((category) => (
            <TouchableOpacity
              key={category.id}
              style={[
                styles.categoryCard,
                eventData.category === category.id && styles.categoryCardSelected
              ]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setEventData(prev => ({ ...prev, category: category.id as any }));
              }}
            >
              <Text style={styles.categoryEmoji}>{category.emoji}</Text>
              <Text style={styles.categoryTitle}>{category.title}</Text>
              <Text style={styles.categoryDescription}>{category.description}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Dance Style</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.stylesScroll}>
          {danceStyles.map((style) => (
            <TouchableOpacity
              key={style}
              style={[
                styles.styleChip,
                eventData.danceStyle === style && styles.styleChipSelected
              ]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setEventData(prev => ({ ...prev, danceStyle: style }));
              }}
            >
              <Text style={[
                styles.styleChipText,
                eventData.danceStyle === style && styles.styleChipTextSelected
              ]}>
                {style}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Description</Text>
        <TextInput
          style={[styles.textInput, styles.textArea]}
          value={eventData.description}
          onChangeText={(text) => setEventData(prev => ({ ...prev, description: text }))}
          placeholder="Describe your event, what makes it special, and what participants can expect..."
          placeholderTextColor={designSystem.colors.textSecondary}
          multiline
          numberOfLines={4}
        />
      </View>
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Event Logistics 📅</Text>
      <Text style={styles.stepSubtitle}>When and where is the magic happening?</Text>

      <View style={styles.inputRow}>
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Date</Text>
          <TouchableOpacity style={styles.dateInput}>
            <Ionicons name="calendar" size={20} color={designSystem.colors.textSecondary} />
            <Text style={styles.dateText}>{eventData.date || 'Select Date'}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.inputRow}>
        <View style={[styles.inputGroup, { flex: 1, marginRight: 12 }]}>
          <Text style={styles.inputLabel}>Start Time</Text>
          <TouchableOpacity style={styles.timeInput}>
            <Ionicons name="time" size={20} color={designSystem.colors.textSecondary} />
            <Text style={styles.timeText}>{eventData.startTime || 'Start'}</Text>
          </TouchableOpacity>
        </View>
        <View style={[styles.inputGroup, { flex: 1, marginLeft: 12 }]}>
          <Text style={styles.inputLabel}>End Time</Text>
          <TouchableOpacity style={styles.timeInput}>
            <Ionicons name="time" size={20} color={designSystem.colors.textSecondary} />
            <Text style={styles.timeText}>{eventData.endTime || 'End'}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Venue Name</Text>
        <TextInput
          style={styles.textInput}
          value={eventData.venue}
          onChangeText={(text) => setEventData(prev => ({ ...prev, venue: text }))}
          placeholder="e.g. Venice Beach Studio"
          placeholderTextColor={designSystem.colors.textSecondary}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Address</Text>
        <View style={styles.addressInputContainer}>
          <TextInput
            style={[styles.textInput, { flex: 1, marginRight: 12 }]}
            value={eventData.address}
            onChangeText={(text) => setEventData(prev => ({ ...prev, address: text }))}
            placeholder="Full address"
            placeholderTextColor={designSystem.colors.textSecondary}
          />
          <TouchableOpacity style={styles.locationButton}>
            <Ionicons name="location" size={20} color={designSystem.colors.primary} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Capacity (Optional)</Text>
        <TextInput
          style={styles.textInput}
          value={eventData.capacity}
          onChangeText={(text) => setEventData(prev => ({ ...prev, capacity: text }))}
          placeholder="Maximum number of participants"
          placeholderTextColor={designSystem.colors.textSecondary}
          keyboardType="numeric"
        />
      </View>
    </View>
  );

  const renderStep3 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Pricing & Rewards 💰</Text>
      <Text style={styles.stepSubtitle}>Set your price and $DANZ rewards</Text>

      <View style={styles.pricingSection}>
        <Text style={styles.sectionTitle}>Ticket Price</Text>
        <View style={styles.currencyToggle}>
          <TouchableOpacity
            style={[styles.currencyButton, eventData.currency === 'USD' && styles.currencyButtonActive]}
            onPress={() => setEventData(prev => ({ ...prev, currency: 'USD' }))}
          >
            <Text style={[styles.currencyText, eventData.currency === 'USD' && styles.currencyTextActive]}>USD</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.currencyButton, eventData.currency === 'DANZ' && styles.currencyButtonActive]}
            onPress={() => setEventData(prev => ({ ...prev, currency: 'DANZ' }))}
          >
            <Text style={[styles.currencyText, eventData.currency === 'DANZ' && styles.currencyTextActive]}>$DANZ</Text>
          </TouchableOpacity>
        </View>
        
        <View style={styles.priceInputContainer}>
          <Text style={styles.currencySymbol}>{eventData.currency === 'USD' ? '$' : '🪙'}</Text>
          <TextInput
            style={styles.priceInput}
            value={eventData.price}
            onChangeText={(text) => setEventData(prev => ({ ...prev, price: text }))}
            placeholder="0.00"
            placeholderTextColor={designSystem.colors.textSecondary}
            keyboardType="numeric"
          />
        </View>
      </View>

      <View style={styles.rewardsSection}>
        <Text style={styles.sectionTitle}>$DANZ Rewards</Text>
        <Text style={styles.sectionSubtitle}>Percentage of ticket price given as $DANZ rewards to attendees</Text>
        <View style={styles.sliderContainer}>
          <Text style={styles.sliderLabel}>{eventData.danzRewardPercentage}%</Text>
          {/* Note: In production, use a proper slider component */}
          <View style={styles.mockSlider}>
            <View style={[styles.sliderFill, { width: `${eventData.danzRewardPercentage}%` }]} />
          </View>
          <View style={styles.sliderLabels}>
            <Text style={styles.sliderMin}>0%</Text>
            <Text style={styles.sliderMax}>50%</Text>
          </View>
        </View>
      </View>

      <View style={styles.earlyBirdSection}>
        <View style={styles.earlyBirdHeader}>
          <Text style={styles.sectionTitle}>Early Bird Discount</Text>
          <Switch
            value={eventData.earlyBirdDiscount}
            onValueChange={(value) => setEventData(prev => ({ ...prev, earlyBirdDiscount: value }))}
            trackColor={{ false: 'rgba(255, 255, 255, 0.1)', true: designSystem.colors.primary }}
          />
        </View>
        {eventData.earlyBirdDiscount && (
          <View style={styles.earlyBirdPrice}>
            <Text style={styles.inputLabel}>Early Bird Price</Text>
            <View style={styles.priceInputContainer}>
              <Text style={styles.currencySymbol}>{eventData.currency === 'USD' ? '$' : '🪙'}</Text>
              <TextInput
                style={styles.priceInput}
                value={eventData.earlyBirdPrice}
                onChangeText={(text) => setEventData(prev => ({ ...prev, earlyBirdPrice: text }))}
                placeholder="0.00"
                placeholderTextColor={designSystem.colors.textSecondary}
                keyboardType="numeric"
              />
            </View>
          </View>
        )}
      </View>
    </View>
  );

  const renderStep4 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Event Media 📸</Text>
      <Text style={styles.stepSubtitle}>Add photos and videos to showcase your event</Text>

      <TouchableOpacity style={styles.coverImageContainer}>
        <View style={styles.coverImagePlaceholder}>
          <MaterialCommunityIcons name="camera-plus" size={40} color={designSystem.colors.textSecondary} />
          <Text style={styles.coverImageText}>Add Cover Image</Text>
          <Text style={styles.coverImageSubtext}>This will be the main image for your event</Text>
        </View>
      </TouchableOpacity>

      <View style={styles.gallerySection}>
        <Text style={styles.sectionTitle}>Additional Photos/Videos (Optional)</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.galleryScroll}>
          <TouchableOpacity style={styles.addMediaButton}>
            <MaterialCommunityIcons name="plus" size={24} color={designSystem.colors.primary} />
            <Text style={styles.addMediaText}>Add Photo</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.addMediaButton}>
            <MaterialCommunityIcons name="video-plus" size={24} color={designSystem.colors.primary} />
            <Text style={styles.addMediaText}>Add Video</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Requirements (Optional)</Text>
        <TextInput
          style={[styles.textInput, styles.textArea]}
          value={eventData.requirements}
          onChangeText={(text) => setEventData(prev => ({ ...prev, requirements: text }))}
          placeholder="Any experience level requirements, age restrictions, etc."
          placeholderTextColor={designSystem.colors.textSecondary}
          multiline
          numberOfLines={3}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>What to Bring (Optional)</Text>
        <TextInput
          style={[styles.textInput, styles.textArea]}
          value={eventData.whatToBring}
          onChangeText={(text) => setEventData(prev => ({ ...prev, whatToBring: text }))}
          placeholder="Water bottle, comfortable clothes, dance shoes, etc."
          placeholderTextColor={designSystem.colors.textSecondary}
          multiline
          numberOfLines={3}
        />
      </View>
    </View>
  );

  const renderStep5 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Review & Publish 🚀</Text>
      <Text style={styles.stepSubtitle}>Double-check everything looks perfect</Text>

      <View style={styles.previewCard}>
        <View style={styles.previewImage}>
          <MaterialCommunityIcons name="music-note" size={32} color={designSystem.colors.primary} />
        </View>
        
        <View style={styles.previewContent}>
          <Text style={styles.previewTitle}>{eventData.title || 'Event Title'}</Text>
          <Text style={styles.previewCategory}>
            {categories.find(c => c.id === eventData.category)?.emoji} {eventData.danceStyle}
          </Text>
          <Text style={styles.previewDetails}>
            📅 {eventData.date || 'Date'} • ⏰ {eventData.startTime || 'Time'}
          </Text>
          <Text style={styles.previewLocation}>📍 {eventData.venue || 'Venue'}</Text>
          <Text style={styles.previewPrice}>
            💰 {eventData.currency === 'USD' ? '$' : '🪙'}{eventData.price || '0'} • 
            🪙 +{Math.floor((parseFloat(eventData.price) || 0) * eventData.danzRewardPercentage / 100)} DANZ
          </Text>
        </View>
      </View>

      <View style={styles.publishOptions}>
        <View style={styles.publishOption}>
          <Ionicons name="checkmark-circle" size={24} color={designSystem.colors.success} />
          <Text style={styles.publishOptionText}>Event will be visible to all dancers</Text>
        </View>
        <View style={styles.publishOption}>
          <Ionicons name="notifications" size={24} color={designSystem.colors.primary} />
          <Text style={styles.publishOptionText}>Followers will be notified</Text>
        </View>
        <View style={styles.publishOption}>
          <Ionicons name="share-social" size={24} color={designSystem.colors.accent} />
          <Text style={styles.publishOptionText}>Ready to share on social media</Text>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={currentStep === 1 ? () => navigation.goBack() : handleBack} 
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color={designSystem.colors.text} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Create Event</Text>
          {templateName && (
            <Text style={styles.headerSubtitle}>Using: {templateName}</Text>
          )}
        </View>
        <TouchableOpacity style={styles.saveButton}>
          <Text style={styles.saveButtonText}>Save Draft</Text>
        </TouchableOpacity>
      </View>

      {renderProgressBar()}

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {currentStep === 1 && renderStep1()}
        {currentStep === 2 && renderStep2()}
        {currentStep === 3 && renderStep3()}
        {currentStep === 4 && renderStep4()}
        {currentStep === 5 && renderStep5()}
      </ScrollView>

      <View style={styles.buttonContainer}>
        {currentStep > 1 && (
          <TouchableOpacity style={styles.backStepButton} onPress={handleBack}>
            <Text style={styles.backStepText}>Back</Text>
          </TouchableOpacity>
        )}
        
        <TouchableOpacity
          style={[styles.nextButton, currentStep === 1 && { flex: 1 }]}
          onPress={currentStep === 5 ? handlePublish : handleNext}
        >
          <LinearGradient
            colors={[designSystem.colors.primary, designSystem.colors.secondary]}
            style={styles.nextButtonGradient}
          >
            <Text style={styles.nextButtonText}>
              {currentStep === 5 ? 'Publish Event 🎉' : 'Continue'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: designSystem.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 16,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: designSystem.colors.text,
  },
  headerSubtitle: {
    fontSize: 12,
    color: designSystem.colors.primary,
    marginTop: 2,
  },
  saveButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  saveButtonText: {
    fontSize: 14,
    color: designSystem.colors.primary,
    fontWeight: '500',
  },
  progressContainer: {
    paddingHorizontal: 24,
    paddingBottom: 24,
    alignItems: 'center',
  },
  progressBar: {
    width: '100%',
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 2,
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: designSystem.colors.primary,
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    color: designSystem.colors.textSecondary,
  },
  scrollView: {
    flex: 1,
  },
  stepContainer: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: designSystem.colors.text,
    marginBottom: 8,
  },
  stepSubtitle: {
    fontSize: 16,
    color: designSystem.colors.textSecondary,
    marginBottom: 32,
    lineHeight: 22,
  },
  inputGroup: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: designSystem.colors.text,
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: designSystem.colors.text,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  categoryGrid: {
    gap: 12,
  },
  categoryCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  categoryCardSelected: {
    borderColor: designSystem.colors.primary,
    backgroundColor: 'rgba(255, 110, 199, 0.1)',
  },
  categoryEmoji: {
    fontSize: 24,
    marginBottom: 8,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: designSystem.colors.text,
    marginBottom: 4,
  },
  categoryDescription: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
  },
  stylesScroll: {
    flexDirection: 'row',
  },
  styleChip: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  styleChipSelected: {
    backgroundColor: 'rgba(255, 110, 199, 0.2)',
    borderColor: designSystem.colors.primary,
  },
  styleChipText: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
    fontWeight: '500',
  },
  styleChipTextSelected: {
    color: designSystem.colors.primary,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 12,
  },
  dateInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    gap: 12,
  },
  dateText: {
    fontSize: 16,
    color: designSystem.colors.text,
  },
  timeInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    gap: 12,
  },
  timeText: {
    fontSize: 16,
    color: designSystem.colors.text,
  },
  addressInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationButton: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 110, 199, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pricingSection: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: designSystem.colors.text,
    marginBottom: 12,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
    marginBottom: 12,
    lineHeight: 20,
  },
  currencyToggle: {
    flexDirection: 'row',
    marginBottom: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 4,
  },
  currencyButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  currencyButtonActive: {
    backgroundColor: designSystem.colors.primary,
  },
  currencyText: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
    fontWeight: '500',
  },
  currencyTextActive: {
    color: 'white',
  },
  priceInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  currencySymbol: {
    fontSize: 18,
    color: designSystem.colors.text,
    marginRight: 8,
  },
  priceInput: {
    flex: 1,
    paddingVertical: 16,
    fontSize: 18,
    color: designSystem.colors.text,
    fontWeight: '600',
  },
  rewardsSection: {
    marginBottom: 32,
  },
  sliderContainer: {
    alignItems: 'center',
  },
  sliderLabel: {
    fontSize: 20,
    fontWeight: 'bold',
    color: designSystem.colors.primary,
    marginBottom: 16,
  },
  mockSlider: {
    width: '100%',
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 3,
    marginBottom: 8,
  },
  sliderFill: {
    height: '100%',
    backgroundColor: designSystem.colors.primary,
    borderRadius: 3,
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  sliderMin: {
    fontSize: 12,
    color: designSystem.colors.textSecondary,
  },
  sliderMax: {
    fontSize: 12,
    color: designSystem.colors.textSecondary,
  },
  earlyBirdSection: {
    marginBottom: 32,
  },
  earlyBirdHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  earlyBirdPrice: {
    marginTop: 16,
  },
  coverImageContainer: {
    marginBottom: 32,
  },
  coverImagePlaceholder: {
    height: 200,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  coverImageText: {
    fontSize: 16,
    color: designSystem.colors.text,
    fontWeight: '500',
    marginTop: 8,
  },
  coverImageSubtext: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
    marginTop: 4,
  },
  gallerySection: {
    marginBottom: 32,
  },
  galleryScroll: {
    flexDirection: 'row',
  },
  addMediaButton: {
    width: 100,
    height: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 110, 199, 0.3)',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  addMediaText: {
    fontSize: 12,
    color: designSystem.colors.primary,
    fontWeight: '500',
    marginTop: 4,
  },
  previewCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 32,
  },
  previewImage: {
    width: 60,
    height: 60,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 110, 199, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 16,
  },
  previewContent: {
    alignItems: 'center',
  },
  previewTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: designSystem.colors.text,
    marginBottom: 8,
  },
  previewCategory: {
    fontSize: 16,
    color: designSystem.colors.primary,
    marginBottom: 8,
  },
  previewDetails: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
    marginBottom: 4,
  },
  previewLocation: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
    marginBottom: 8,
  },
  previewPrice: {
    fontSize: 16,
    color: designSystem.colors.success,
    fontWeight: '600',
  },
  publishOptions: {
    gap: 16,
  },
  publishOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  publishOptionText: {
    fontSize: 14,
    color: designSystem.colors.text,
    fontWeight: '500',
  },
  buttonContainer: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingVertical: 24,
    paddingBottom: 40,
    gap: 12,
  },
  backStepButton: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  backStepText: {
    fontSize: 16,
    color: designSystem.colors.textSecondary,
    fontWeight: '500',
  },
  nextButton: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  nextButtonGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  nextButtonText: {
    fontSize: 16,
    color: 'white',
    fontWeight: '600',
  },
});