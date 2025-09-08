import { Ionicons } from '@expo/vector-icons'
import DateTimePicker from '@react-native-community/datetimepicker'
import { useNavigation } from '@react-navigation/native'
import * as Haptics from 'expo-haptics'
import * as ImagePicker from 'expo-image-picker'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useRef, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Animated,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { ImageLoader } from '../components/ui/ImageLoader'
import { useApp } from '../contexts/AppContext'
import { eventAPI, type CreateEventData } from '../services/api'
import { designSystem } from '../styles/designSystem'
import { moderateScale, scale, verticalScale } from '../styles/responsive'
import Toast from 'react-native-toast-message'

export const CreateEventScreen: React.FC = () => {
  const { state } = useApp()
  const navigation = useNavigation<any>()
  const overlayOpacity = useRef(new Animated.Value(0)).current

  // Check if user has permission
  const canCreateEvents = state.user?.role && ['manager', 'admin'].includes(state.user.role)

  console.log('[CreateEventScreen] User role:', state.user?.role)
  console.log('[CreateEventScreen] Can create events:', canCreateEvents)

  const [loading, setLoading] = useState(false)
  const [currentStep, setCurrentStep] = useState(1)
  const [showDatePicker, setShowDatePicker] = useState(false)
  const [showStartTimePicker, setShowStartTimePicker] = useState(false)
  const [showEndTimePicker, setShowEndTimePicker] = useState(false)

  // Temporary date/time values for confirmation
  const [tempDate, setTempDate] = useState(new Date())
  const [tempStartTime, setTempStartTime] = useState(new Date())
  const [tempEndTime, setTempEndTime] = useState(new Date())

  // Local state for form data - matches database schema
  const [eventData, setEventData] = useState<{
    title: string
    description: string
    category: string
    skill_level: 'all' | 'beginner' | 'intermediate' | 'advanced'
    dance_styles: string[]
    date: Date
    start_time: Date
    end_time: Date
    duration: number
    location_name: string
    location_address: string
    location_city: string
    is_virtual: boolean
    virtual_link: string
    max_capacity: number
    price_usd: number
    currency: string
    image_url: string
    tags: string[]
    requirements: string
    uploadingImage: boolean
  }>(() => {
    const now = new Date()
    const startTime = new Date()
    const endTime = new Date()

    // Set default start time to next hour
    startTime.setHours(startTime.getHours() + 1, 0, 0, 0)

    // Set default end time to 1 hour after start time
    endTime.setTime(startTime.getTime() + 60 * 60 * 1000)

    return {
      title: '',
      description: '',
      category: 'class',  // Changed to 'class' which exists in current DB
      skill_level: 'all',
      dance_styles: [],
      date: now,
      start_time: startTime,
      end_time: endTime,
      duration: 60,
      location_name: '',
      location_address: '',
      location_city: '',
      is_virtual: false,
      virtual_link: '',
      max_capacity: 50,
      price_usd: 0,
      currency: 'USD',
      image_url: '',
      tags: [],
      requirements: '',
      uploadingImage: false,
    }
  })

  const [localImageUri, setLocalImageUri] = useState<string | null>(null)

  React.useEffect(() => {
    if (!canCreateEvents) {
      Alert.alert(
        'Permission Required',
        `Only managers and admins can create events. Your current role is: ${state.user?.role || 'user'}. Please contact an admin to upgrade your account.`,
        [{ text: 'OK', onPress: () => navigation.goBack() }],
      )
    }
  }, [canCreateEvents, navigation, state.user?.role])

  const categories = [
    // Event types only (these match the database schema)
    { id: 'class', title: 'Dance Class', emoji: '📚' },
    { id: 'workshop', title: 'Workshop', emoji: '🎓' },
    { id: 'social', title: 'Social Dance', emoji: '🎉' },
    { id: 'performance', title: 'Performance', emoji: '🎭' },
    { id: 'battle', title: 'Battle/Competition', emoji: '⚔️' },
    { id: 'cultural', title: 'Cultural Event', emoji: '🌍' },
    { id: 'fitness', title: 'Dance Fitness', emoji: '💪' },
    { id: 'other', title: 'Other', emoji: '✨' },
  ]

  const skillLevels = [
    { id: 'all', title: 'All Levels', color: designSystem.colors.primary },
    { id: 'beginner', title: 'Beginner', color: designSystem.colors.success },
    { id: 'intermediate', title: 'Intermediate', color: designSystem.colors.accentYellow },
    { id: 'advanced', title: 'Advanced', color: designSystem.colors.error },
  ]

  const danceStyleOptions = [
    'Salsa',
    'Bachata',
    'Hip-Hop',
    'Breaking',
    'Popping',
    'Locking',
    'Contemporary',
    'Ballet',
    'Jazz',
    'Tap',
    'Ballroom',
    'Latin',
    'Afrobeat',
    'Dancehall',
    'Voguing',
    'Waacking',
    'House',
    'Krump',
    'Ecstatic',
    'Contact Improv',
  ]

  const handleImagePick = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    })

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0]

      // Show local preview immediately
      setLocalImageUri(asset.uri)

      // Show uploading state
      setEventData(prev => ({ ...prev, uploadingImage: true }))

      try {
        const response = await eventAPI.uploadEventImage(asset)

        setEventData(prev => ({
          ...prev,
          image_url: response.url,
          uploadingImage: false,
        }))

        // Clear local URI after successful upload
        setLocalImageUri(null)

        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      } catch (error) {
        console.error('Error uploading image:', error)
        Alert.alert('Error', 'Failed to upload image. Please try again.')

        // Remove local preview on error
        setLocalImageUri(null)
        setEventData(prev => ({ ...prev, uploadingImage: false }))

        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
      }
    }
  }

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 1:
        if (!eventData.title.trim()) {
          Alert.alert('Required', 'Please enter an event title')
          return false
        }
        if (!eventData.category) {
          Alert.alert('Required', 'Please select a category')
          return false
        }
        return true

      case 2:
        if (!eventData.is_virtual && !eventData.location_name.trim()) {
          Alert.alert('Required', 'Please enter a location name')
          return false
        }
        if (!eventData.is_virtual && !eventData.location_city.trim()) {
          Alert.alert('Required', 'Please enter a city')
          return false
        }
        if (eventData.is_virtual && !eventData.virtual_link.trim()) {
          Alert.alert('Required', 'Please enter a virtual event link')
          return false
        }
        return true

      case 3:
        // Date and time are always set
        return true

      default:
        return true
    }
  }

  const handleNext = () => {
    if (validateStep(currentStep)) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
      setCurrentStep(currentStep + 1)
    }
  }

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    setCurrentStep(currentStep - 1)
  }

  const handleCreateEvent = async () => {
    if (!validateStep(currentStep)) return

    setLoading(true)

    try {
      // Calculate duration in minutes
      const duration = Math.floor((eventData.end_time.getTime() - eventData.start_time.getTime()) / 60000)

      // Format the data for backend - matching CreateEventData interface
      const formattedData: CreateEventData = {
        title: eventData.title,
        description: eventData.description || undefined,
        category: eventData.category,
        skill_level: eventData.skill_level,
        dance_styles: eventData.dance_styles.length > 0 ? eventData.dance_styles : undefined,
        date: eventData.date.toISOString().split('T')[0],
        start_time: `${eventData.start_time.getHours().toString().padStart(2, '0')}:${eventData.start_time.getMinutes().toString().padStart(2, '0')}`,
        end_time: `${eventData.end_time.getHours().toString().padStart(2, '0')}:${eventData.end_time.getMinutes().toString().padStart(2, '0')}`,
        duration,
        location_name: eventData.location_name,
        location_address: eventData.location_address || undefined,
        location_city: eventData.location_city || undefined,
        is_virtual: eventData.is_virtual,
        virtual_link: eventData.is_virtual ? eventData.virtual_link : undefined,
        max_capacity: eventData.max_capacity,
        price_usd: eventData.price_usd || undefined,
        currency: eventData.currency,
        image_url: eventData.image_url || undefined,
        tags: eventData.tags.length > 0 ? eventData.tags : undefined,
        requirements: eventData.requirements || undefined,
      }

      console.log('formatttedData event', formattedData)

      const response = await eventAPI.createEvent(formattedData)
      const eventId = response.event.id

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      
      // Show toast notification
      Toast.show({
        type: 'success',
        text1: 'Event Created! 🎉',
        text2: 'Your event has been created successfully',
        position: 'top',
        visibilityTime: 3000,
      })

      // Navigate to the event details page
      // Using reset to ensure the Events tab refreshes when user goes back
      setTimeout(() => {
        navigation.reset({
          index: 1,
          routes: [
            { name: 'TabNavigator', params: { screen: 'Events' } },
            { name: 'EventDetails', params: { eventId } }
          ],
        })
      }, 500)
    } catch (error: any) {
      console.error('Error creating event:', error)
      console.error('Error details:', error.response || error.message)

      // More detailed error message
      const errorMessage = error.response?.data?.error || error.message || 'Failed to create event'
      Alert.alert('Error', `Failed to create event: ${errorMessage}`)

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
    } finally {
      setLoading(false)
    }
  }

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Basic Information</Text>

            <Text style={styles.label}>Event Title</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., Sunset Salsa Session"
              placeholderTextColor={designSystem.colors.textSecondary}
              value={eventData.title}
              onChangeText={text => setEventData({ ...eventData, title: text })}
            />

            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Describe your event..."
              placeholderTextColor={designSystem.colors.textSecondary}
              value={eventData.description}
              onChangeText={text => setEventData({ ...eventData, description: text })}
              multiline
              numberOfLines={4}
            />

            <Text style={styles.label}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.optionsRow}>
              {categories.map(cat => (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.categoryOption,
                    eventData.category === cat.id && styles.selectedOption,
                  ]}
                  onPress={() => setEventData({ ...eventData, category: cat.id as any })}
                >
                  <Text style={styles.categoryEmoji}>{cat.emoji}</Text>
                  <Text
                    style={[
                      styles.categoryText,
                      eventData.category === cat.id && styles.selectedText,
                    ]}
                  >
                    {cat.title}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={styles.label}>Skill Level</Text>
            <View style={styles.skillLevelRow}>
              {skillLevels.map(level => (
                <TouchableOpacity
                  key={level.id}
                  style={[
                    styles.skillOption,
                    eventData.skill_level === level.id && { backgroundColor: `${level.color}20` },
                  ]}
                  onPress={() => setEventData({ ...eventData, skill_level: level.id as any })}
                >
                  <Text
                    style={[
                      styles.skillText,
                      eventData.skill_level === level.id && { color: level.color },
                    ]}
                  >
                    {level.title}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Dance Styles (Select Multiple)</Text>
            <View style={styles.danceStylesGrid}>
              {danceStyleOptions.map(style => {
                const isSelected = eventData.dance_styles.includes(style)
                return (
                  <TouchableOpacity
                    key={style}
                    style={[
                      styles.danceStyleChip,
                      isSelected && styles.danceStyleChipSelected,
                    ]}
                    onPress={() => {
                      if (isSelected) {
                        setEventData({
                          ...eventData,
                          dance_styles: eventData.dance_styles.filter(s => s !== style),
                        })
                      } else {
                        setEventData({
                          ...eventData,
                          dance_styles: [...eventData.dance_styles, style],
                        })
                      }
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
                    }}
                  >
                    <Text
                      style={[
                        styles.danceStyleText,
                        isSelected && styles.danceStyleTextSelected,
                      ]}
                    >
                      {style}
                    </Text>
                    {isSelected && (
                      <Ionicons
                        name="checkmark-circle"
                        size={16}
                        color={designSystem.colors.primary}
                        style={styles.danceStyleCheckmark}
                      />
                    )}
                  </TouchableOpacity>
                )
              })}
            </View>

            <Text style={styles.label}>Cover Image</Text>
            <TouchableOpacity
              style={styles.imageUploadBox}
              onPress={handleImagePick}
              onPressIn={() => {
                if ((eventData.image_url || localImageUri) && !eventData.uploadingImage) {
                  Animated.timing(overlayOpacity, {
                    toValue: 1,
                    duration: 150,
                    useNativeDriver: true,
                  }).start()
                }
              }}
              onPressOut={() => {
                Animated.timing(overlayOpacity, {
                  toValue: 0,
                  duration: 150,
                  useNativeDriver: true,
                }).start()
              }}
              disabled={eventData.uploadingImage}
              activeOpacity={0.95}
            >
              {eventData.image_url || localImageUri ? (
                <View style={styles.imageContainer}>
                  <ImageLoader
                    source={{ uri: localImageUri || eventData.image_url || '' }}
                    style={styles.uploadedImage}
                    placeholderColor={`${designSystem.colors.white}10`}
                  />
                  {eventData.uploadingImage ? (
                    <View style={styles.uploadOverlay}>
                      <ActivityIndicator size="large" color={designSystem.colors.white} />
                      <Text style={styles.uploadProgressText}>Uploading...</Text>
                    </View>
                  ) : (
                    <Animated.View style={[styles.imageEditOverlay, { opacity: overlayOpacity }]}>
                      <Ionicons name="camera" size={32} color={designSystem.colors.white} />
                      <Text style={styles.imageEditText}>Change Cover</Text>
                    </Animated.View>
                  )}
                </View>
              ) : (
                <View style={styles.uploadPlaceholder}>
                  {eventData.uploadingImage ? (
                    <>
                      <ActivityIndicator size="large" color={designSystem.colors.primary} />
                      <Text style={styles.uploadText}>Uploading...</Text>
                    </>
                  ) : (
                    <>
                      <Ionicons
                        name="image-outline"
                        size={40}
                        color={designSystem.colors.textSecondary}
                      />
                      <Text style={styles.uploadText}>Tap to upload cover image</Text>
                      <Text style={styles.uploadHint}>16:9 aspect ratio recommended</Text>
                    </>
                  )}
                </View>
              )}
            </TouchableOpacity>
          </View>
        )

      case 2:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Location Details</Text>

            <View style={styles.switchRow}>
              <Text style={styles.label}>Virtual Event</Text>
              <Switch
                value={eventData.is_virtual}
                onValueChange={value => setEventData({ ...eventData, is_virtual: value })}
                trackColor={{ false: '#767577', true: designSystem.colors.primary }}
                thumbColor={eventData.is_virtual ? designSystem.colors.white : '#f4f3f4'}
              />
            </View>

            {eventData.is_virtual ? (
              <>
                <Text style={styles.label}>Virtual Link</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g., https://zoom.us/..."
                  placeholderTextColor={designSystem.colors.textSecondary}
                  value={eventData.virtual_link}
                  onChangeText={text => setEventData({ ...eventData, virtual_link: text })}
                  autoCapitalize="none"
                  keyboardType="url"
                />
              </>
            ) : (
              <>
                <Text style={styles.label}>Venue Name</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g., Dance Studio Central"
                  placeholderTextColor={designSystem.colors.textSecondary}
                  value={eventData.location_name}
                  onChangeText={text => setEventData({ ...eventData, location_name: text })}
                />

                <Text style={styles.label}>Address</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Street address"
                  placeholderTextColor={designSystem.colors.textSecondary}
                  value={eventData.location_address}
                  onChangeText={text => setEventData({ ...eventData, location_address: text })}
                />

                <Text style={styles.label}>City</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g., Los Angeles"
                  placeholderTextColor={designSystem.colors.textSecondary}
                  value={eventData.location_city}
                  onChangeText={text => setEventData({ ...eventData, location_city: text })}
                />
              </>
            )}
          </View>
        )

      case 3:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Date & Time</Text>

            <Text style={styles.label}>Event Date</Text>
            <TouchableOpacity
              style={styles.dateTimeButton}
              onPress={() => {
                setTempDate(eventData.date)
                setShowDatePicker(true)
              }}
            >
              <Ionicons name="calendar-outline" size={20} color={designSystem.colors.primary} />
              <Text style={styles.dateTimeText}>
                {eventData.date.toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </Text>
            </TouchableOpacity>

            {showDatePicker && (
              <>
                {Platform.OS === 'ios' ? (
                  <View style={styles.pickerContainer}>
                    <View style={styles.pickerHeader}>
                      <TouchableOpacity
                        onPress={() => setShowDatePicker(false)}
                        style={styles.pickerButton}
                      >
                        <Text style={styles.pickerButtonCancel}>Cancel</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => {
                          setEventData({ ...eventData, date: tempDate })
                          setShowDatePicker(false)
                        }}
                        style={styles.pickerButton}
                      >
                        <Text style={styles.pickerButtonConfirm}>Confirm</Text>
                      </TouchableOpacity>
                    </View>
                    <DateTimePicker
                      value={tempDate}
                      mode="date"
                      display="spinner"
                      onChange={(_event, date) => {
                        if (date) setTempDate(date)
                      }}
                      minimumDate={new Date()}
                    />
                  </View>
                ) : (
                  <DateTimePicker
                    value={tempDate}
                    mode="date"
                    display="default"
                    onChange={(_event, date) => {
                      setShowDatePicker(false)
                      if (date) setEventData({ ...eventData, date })
                    }}
                    minimumDate={new Date()}
                  />
                )}
              </>
            )}

            <Text style={styles.label}>Start Time</Text>
            <TouchableOpacity
              style={styles.dateTimeButton}
              onPress={() => {
                // Set initial temp time to current event start time or a future time
                const now = new Date()
                const eventDateTime = new Date(eventData.date)
                eventDateTime.setHours(
                  eventData.start_time.getHours(),
                  eventData.start_time.getMinutes(),
                )

                if (eventDateTime < now) {
                  // If the combined date/time is in the past, set to next hour
                  const futureTime = new Date()
                  futureTime.setHours(futureTime.getHours() + 1, 0, 0, 0)
                  setTempStartTime(futureTime)
                } else {
                  setTempStartTime(eventData.start_time)
                }
                setShowStartTimePicker(true)
              }}
            >
              <Ionicons name="time-outline" size={20} color={designSystem.colors.primary} />
              <Text style={styles.dateTimeText}>
                {eventData.start_time.toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>
            </TouchableOpacity>

            {showStartTimePicker && (
              <>
                {Platform.OS === 'ios' ? (
                  <View style={styles.pickerContainer}>
                    <View style={styles.pickerHeader}>
                      <TouchableOpacity
                        onPress={() => setShowStartTimePicker(false)}
                        style={styles.pickerButton}
                      >
                        <Text style={styles.pickerButtonCancel}>Cancel</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => {
                          // Validate that start time is in the future
                          const eventDateTime = new Date(eventData.date)
                          eventDateTime.setHours(
                            tempStartTime.getHours(),
                            tempStartTime.getMinutes(),
                          )

                          if (eventDateTime < new Date()) {
                            Alert.alert('Invalid Time', 'Start time must be in the future')
                            return
                          }

                          // Check if end time needs adjustment
                          const currentEndDateTime = new Date(eventData.date)
                          currentEndDateTime.setHours(
                            eventData.end_time.getHours(),
                            eventData.end_time.getMinutes(),
                          )

                          if (currentEndDateTime <= eventDateTime) {
                            // Auto-adjust end time to 1 hour after new start time
                            const newEndTime = new Date(eventData.end_time)
                            newEndTime.setHours(
                              tempStartTime.getHours() + 1,
                              tempStartTime.getMinutes(),
                            )
                            setEventData({
                              ...eventData,
                              start_time: tempStartTime,
                              end_time: newEndTime,
                            })
                          } else {
                            setEventData({ ...eventData, start_time: tempStartTime })
                          }

                          setShowStartTimePicker(false)
                        }}
                        style={styles.pickerButton}
                      >
                        <Text style={styles.pickerButtonConfirm}>Confirm</Text>
                      </TouchableOpacity>
                    </View>
                    <DateTimePicker
                      value={tempStartTime}
                      mode="time"
                      display="spinner"
                      onChange={(_event, date) => {
                        if (date) setTempStartTime(date)
                      }}
                    />
                  </View>
                ) : (
                  <DateTimePicker
                    value={tempStartTime}
                    mode="time"
                    display="default"
                    onChange={(_event, date) => {
                      setShowStartTimePicker(false)
                      if (date) {
                        // Validate for Android
                        const eventDateTime = new Date(eventData.date)
                        eventDateTime.setHours(date.getHours(), date.getMinutes())

                        if (eventDateTime < new Date()) {
                          Alert.alert('Invalid Time', 'Start time must be in the future')
                          return
                        }

                        // Check if end time needs adjustment
                        const currentEndDateTime = new Date(eventData.date)
                        currentEndDateTime.setHours(
                          eventData.end_time.getHours(),
                          eventData.end_time.getMinutes(),
                        )

                        if (currentEndDateTime <= eventDateTime) {
                          // Auto-adjust end time to 1 hour after new start time
                          const newEndTime = new Date(eventData.end_time)
                          newEndTime.setHours(date.getHours() + 1, date.getMinutes())
                          setEventData({
                            ...eventData,
                            start_time: date,
                            end_time: newEndTime,
                          })
                        } else {
                          setEventData({ ...eventData, start_time: date })
                        }
                      }
                    }}
                  />
                )}
              </>
            )}

            <Text style={styles.label}>End Time</Text>
            <TouchableOpacity
              style={styles.dateTimeButton}
              onPress={() => {
                // Calculate minimum end time (must be after start time)
                const startDateTime = new Date(eventData.date)
                startDateTime.setHours(
                  eventData.start_time.getHours(),
                  eventData.start_time.getMinutes(),
                )

                // Set end time to at least 30 minutes after start time
                const minEndTime = new Date(startDateTime.getTime() + 30 * 60 * 1000)

                // Use current end time if valid, otherwise use minimum
                const currentEndDateTime = new Date(eventData.date)
                currentEndDateTime.setHours(
                  eventData.end_time.getHours(),
                  eventData.end_time.getMinutes(),
                )

                if (currentEndDateTime <= startDateTime) {
                  setTempEndTime(minEndTime)
                } else {
                  setTempEndTime(eventData.end_time)
                }

                setShowEndTimePicker(true)
              }}
            >
              <Ionicons name="time-outline" size={20} color={designSystem.colors.primary} />
              <Text style={styles.dateTimeText}>
                {eventData.end_time.toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>
            </TouchableOpacity>

            {showEndTimePicker && (
              <>
                {Platform.OS === 'ios' ? (
                  <View style={styles.pickerContainer}>
                    <View style={styles.pickerHeader}>
                      <TouchableOpacity
                        onPress={() => setShowEndTimePicker(false)}
                        style={styles.pickerButton}
                      >
                        <Text style={styles.pickerButtonCancel}>Cancel</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => {
                          // Validate that end time is after start time
                          const startDateTime = new Date(eventData.date)
                          startDateTime.setHours(
                            eventData.start_time.getHours(),
                            eventData.start_time.getMinutes(),
                          )

                          const endDateTime = new Date(eventData.date)
                          endDateTime.setHours(tempEndTime.getHours(), tempEndTime.getMinutes())

                          if (endDateTime <= startDateTime) {
                            Alert.alert('Invalid Time', 'End time must be after start time')
                            return
                          }

                          setEventData({ ...eventData, end_time: tempEndTime })
                          setShowEndTimePicker(false)
                        }}
                        style={styles.pickerButton}
                      >
                        <Text style={styles.pickerButtonConfirm}>Confirm</Text>
                      </TouchableOpacity>
                    </View>
                    <DateTimePicker
                      value={tempEndTime}
                      mode="time"
                      display="spinner"
                      onChange={(_event, date) => {
                        if (date) setTempEndTime(date)
                      }}
                    />
                  </View>
                ) : (
                  <DateTimePicker
                    value={tempEndTime}
                    mode="time"
                    display="default"
                    onChange={(_event, date) => {
                      setShowEndTimePicker(false)
                      if (date) {
                        // Validate for Android
                        const startDateTime = new Date(eventData.date)
                        startDateTime.setHours(
                          eventData.start_time.getHours(),
                          eventData.start_time.getMinutes(),
                        )

                        const endDateTime = new Date(eventData.date)
                        endDateTime.setHours(date.getHours(), date.getMinutes())

                        if (endDateTime <= startDateTime) {
                          Alert.alert('Invalid Time', 'End time must be after start time')
                          return
                        }

                        setEventData({ ...eventData, end_time: date })
                      }
                    }}
                  />
                )}
              </>
            )}
          </View>
        )

      case 4:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Capacity & Pricing</Text>

            <Text style={styles.label}>Max Participants</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., 50"
              placeholderTextColor={designSystem.colors.textSecondary}
              value={eventData.max_capacity.toString()}
              onChangeText={text =>
                setEventData({ ...eventData, max_capacity: parseInt(text, 10) || 0 })
              }
              keyboardType="numeric"
            />

            <Text style={styles.label}>Price (USD)</Text>
            <TextInput
              style={styles.input}
              placeholder="0 for free events"
              placeholderTextColor={designSystem.colors.textSecondary}
              value={eventData.price_usd.toString()}
              onChangeText={text => setEventData({ ...eventData, price_usd: parseFloat(text) || 0 })}
              keyboardType="numeric"
            />

            <Text style={styles.label}>Requirements/Notes</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="What participants should bring or know..."
              placeholderTextColor={designSystem.colors.textSecondary}
              value={eventData.requirements}
              onChangeText={text => setEventData({ ...eventData, requirements: text })}
              multiline
              numberOfLines={3}
            />
          </View>
        )

      default:
        return null
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <LinearGradient
        colors={[designSystem.colors.dark, '#0a0a0a']}
        style={StyleSheet.absoluteFillObject}
      />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={designSystem.colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Create Event</Text>
        <View style={styles.placeholder} />
      </View>

      <View style={styles.progressBar}>
        {[1, 2, 3, 4].map(step => (
          <View
            key={step}
            style={[styles.progressStep, step <= currentStep && styles.progressStepActive]}
          />
        ))}
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {renderStep()}
      </ScrollView>

      <View style={styles.footer}>
        {currentStep > 1 && (
          <TouchableOpacity style={styles.secondaryButton} onPress={handleBack}>
            <Text style={styles.secondaryButtonText}>Back</Text>
          </TouchableOpacity>
        )}

        {currentStep < 4 ? (
          <TouchableOpacity style={styles.primaryButton} onPress={handleNext}>
            <LinearGradient
              colors={designSystem.colors.gradients.primary}
              style={styles.primaryButtonGradient}
            >
              <Text style={styles.primaryButtonText}>Next</Text>
            </LinearGradient>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.primaryButton, loading && styles.disabledButton]}
            onPress={handleCreateEvent}
            disabled={loading}
          >
            <LinearGradient
              colors={loading ? ['#666', '#444'] : designSystem.colors.gradients.primary}
              style={styles.primaryButtonGradient}
            >
              {loading ? (
                <ActivityIndicator color={designSystem.colors.white} />
              ) : (
                <Text style={styles.primaryButtonText}>Create Event</Text>
              )}
            </LinearGradient>
          </TouchableOpacity>
        )}
      </View>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: designSystem.colors.dark,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: scale(20),
    paddingTop: verticalScale(60),
    paddingBottom: verticalScale(20),
  },
  backButton: {
    width: scale(40),
    height: scale(40),
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: moderateScale(20),
    fontWeight: '600',
    color: designSystem.colors.white,
  },
  placeholder: {
    width: scale(40),
  },
  progressBar: {
    flexDirection: 'row',
    paddingHorizontal: scale(20),
    gap: scale(8),
    marginBottom: verticalScale(20),
  },
  progressStep: {
    flex: 1,
    height: verticalScale(4),
    backgroundColor: `${designSystem.colors.white}20`,
    borderRadius: moderateScale(2),
  },
  progressStepActive: {
    backgroundColor: designSystem.colors.primary,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: scale(20),
    paddingBottom: verticalScale(100),
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: moderateScale(24),
    fontWeight: '700',
    color: designSystem.colors.white,
    marginBottom: verticalScale(24),
  },
  label: {
    fontSize: moderateScale(14),
    fontWeight: '500',
    color: designSystem.colors.textSecondary,
    marginBottom: verticalScale(8),
    marginTop: verticalScale(16),
  },
  input: {
    backgroundColor: `${designSystem.colors.white}10`,
    borderRadius: moderateScale(12),
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(12),
    fontSize: moderateScale(16),
    color: designSystem.colors.white,
    borderWidth: 1,
    borderColor: `${designSystem.colors.white}20`,
  },
  textArea: {
    minHeight: verticalScale(100),
    textAlignVertical: 'top',
  },
  optionsRow: {
    marginTop: verticalScale(8),
    marginHorizontal: scale(-20),
    paddingHorizontal: scale(20),
  },
  categoryOption: {
    alignItems: 'center',
    padding: moderateScale(12),
    borderRadius: moderateScale(12),
    backgroundColor: `${designSystem.colors.white}10`,
    marginRight: scale(12),
    minWidth: scale(80),
  },
  selectedOption: {
    backgroundColor: `${designSystem.colors.primary}30`,
    borderWidth: 1,
    borderColor: designSystem.colors.primary,
  },
  categoryEmoji: {
    fontSize: moderateScale(24),
    marginBottom: verticalScale(4),
  },
  categoryText: {
    fontSize: moderateScale(12),
    color: designSystem.colors.textSecondary,
  },
  selectedText: {
    color: designSystem.colors.primary,
    fontWeight: '600',
  },
  skillLevelRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(8),
    marginTop: verticalScale(8),
  },
  skillOption: {
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(8),
    borderRadius: moderateScale(20),
    backgroundColor: `${designSystem.colors.white}10`,
    borderWidth: 1,
    borderColor: `${designSystem.colors.white}20`,
  },
  skillText: {
    fontSize: moderateScale(14),
    color: designSystem.colors.textSecondary,
    fontWeight: '500',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: verticalScale(16),
  },
  dateTimeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${designSystem.colors.white}10`,
    borderRadius: moderateScale(12),
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(12),
    gap: scale(12),
    borderWidth: 1,
    borderColor: `${designSystem.colors.white}20`,
  },
  dateTimeText: {
    fontSize: moderateScale(16),
    color: designSystem.colors.white,
  },
  pickerContainer: {
    backgroundColor: `${designSystem.colors.white}10`,
    borderRadius: moderateScale(12),
    marginTop: verticalScale(8),
    overflow: 'hidden',
  },
  pickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(12),
    borderBottomWidth: 1,
    borderBottomColor: `${designSystem.colors.white}20`,
  },
  pickerButton: {
    paddingHorizontal: scale(8),
    paddingVertical: verticalScale(4),
  },
  pickerButtonCancel: {
    fontSize: moderateScale(16),
    color: designSystem.colors.textSecondary,
    fontWeight: '500',
  },
  pickerButtonConfirm: {
    fontSize: moderateScale(16),
    color: designSystem.colors.primary,
    fontWeight: '600',
  },
  imageUploadBox: {
    height: verticalScale(200),
    backgroundColor: `${designSystem.colors.white}10`,
    borderRadius: moderateScale(12),
    borderWidth: 2,
    borderColor: `${designSystem.colors.white}20`,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: verticalScale(8),
    overflow: 'hidden',
  },
  imageContainer: {
    width: '100%',
    height: '100%',
    position: 'relative',
  },
  uploadedImage: {
    width: '100%',
    height: '100%',
    borderRadius: moderateScale(12),
  },
  uploadPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  uploadText: {
    fontSize: moderateScale(14),
    color: designSystem.colors.textSecondary,
    marginTop: verticalScale(8),
  },
  uploadHint: {
    fontSize: moderateScale(12),
    color: `${designSystem.colors.textSecondary}80`,
    marginTop: verticalScale(4),
  },
  uploadOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: moderateScale(12),
  },
  uploadProgressText: {
    color: designSystem.colors.white,
    fontSize: moderateScale(14),
    marginTop: verticalScale(8),
    fontWeight: '600',
  },
  imageEditOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: moderateScale(12),
  },
  imageEditText: {
    color: designSystem.colors.white,
    fontSize: moderateScale(14),
    marginTop: verticalScale(8),
    fontWeight: '600',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    paddingHorizontal: scale(20),
    paddingVertical: verticalScale(20),
    paddingBottom: verticalScale(40),
    backgroundColor: designSystem.colors.dark,
    gap: scale(12),
  },
  primaryButton: {
    flex: 1,
    borderRadius: moderateScale(24),
    overflow: 'hidden',
  },
  primaryButtonGradient: {
    paddingVertical: verticalScale(16),
    alignItems: 'center',
  },
  primaryButtonText: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    color: designSystem.colors.white,
  },
  secondaryButton: {
    flex: 0.4,
    paddingVertical: verticalScale(16),
    alignItems: 'center',
    borderRadius: moderateScale(24),
    backgroundColor: `${designSystem.colors.white}10`,
  },
  secondaryButtonText: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    color: designSystem.colors.white,
  },
  disabledButton: {
    opacity: 0.6,
  },
  danceStylesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(8),
    marginTop: verticalScale(8),
  },
  danceStyleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: scale(14),
    paddingVertical: verticalScale(8),
    borderRadius: moderateScale(20),
    backgroundColor: `${designSystem.colors.white}10`,
    borderWidth: 1,
    borderColor: `${designSystem.colors.white}20`,
    gap: scale(6),
  },
  danceStyleChipSelected: {
    backgroundColor: `${designSystem.colors.primary}20`,
    borderColor: designSystem.colors.primary,
  },
  danceStyleText: {
    fontSize: moderateScale(13),
    color: designSystem.colors.textSecondary,
    fontWeight: '500',
  },
  danceStyleTextSelected: {
    color: designSystem.colors.primary,
  },
  danceStyleCheckmark: {
    marginLeft: scale(2),
  },
})