import { Ionicons } from '@expo/vector-icons'
import DateTimePicker from '@react-native-community/datetimepicker'
import { useNavigation, useRoute } from '@react-navigation/native'
import * as Haptics from 'expo-haptics'
import { LinearGradient } from 'expo-linear-gradient'
import type React from 'react'
import { useEffect, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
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
import Toast from 'react-native-toast-message'
import {
  DANCE_STYLES,
  EVENT_CATEGORIES,
  EVENT_CATEGORIES_DISPLAY,
  SKILL_LEVELS,
  SKILL_LEVELS_DISPLAY,
} from '../constants/eventConstants'
import { eventAPI } from '../services/api'
import { designSystem } from '../styles/designSystem'
import { moderateScale, scale, verticalScale } from '../styles/responsive'

type EventFormData = {
  title: string
  description: string
  date: string
  start_time: string
  end_time: string
  duration: number
  location_name: string
  location_address: string
  location_city: string
  is_virtual: boolean
  virtual_link: string
  max_capacity: number
  price_usd: number
  currency: string
  category: string
  skill_level: string
  dance_styles: string[]
  requirements: string
  status: string
}

export const EditEventScreen: React.FC = () => {
  const navigation = useNavigation<any>()
  const route = useRoute<any>()
  const { eventId } = route.params

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showDatePicker, setShowDatePicker] = useState(false)
  const [showStartTimePicker, setShowStartTimePicker] = useState(false)
  const [showEndTimePicker, setShowEndTimePicker] = useState(false)
  const [tempDate, setTempDate] = useState(new Date())
  const [tempStartTime, setTempStartTime] = useState(new Date())
  const [tempEndTime, setTempEndTime] = useState(new Date())
  const [formData, setFormData] = useState<EventFormData>({
    title: '',
    description: '',
    date: '',
    start_time: '',
    end_time: '',
    duration: 60,
    location_name: '',
    location_address: '',
    location_city: '',
    is_virtual: false,
    virtual_link: '',
    max_capacity: 20,
    price_usd: 0,
    currency: 'USD',
    category: 'class',
    skill_level: 'all',
    dance_styles: [],
    requirements: '',
    status: 'upcoming',
  })

  useEffect(() => {
    fetchEventDetails()
  }, [eventId])

  const fetchEventDetails = async () => {
    try {
      setLoading(true)
      const response = await eventAPI.getEvent(eventId)
      const event = response.event

      // Set date/time for pickers
      if (event.date) {
        const dateObj = new Date(event.date)
        setTempDate(dateObj)
      }
      if (event.start_time) {
        const [hours, minutes] = event.start_time.split(':')
        const startTime = new Date()
        startTime.setHours(parseInt(hours), parseInt(minutes))
        setTempStartTime(startTime)
      }
      if (event.end_time) {
        const [hours, minutes] = event.end_time.split(':')
        const endTime = new Date()
        endTime.setHours(parseInt(hours), parseInt(minutes))
        setTempEndTime(endTime)
      }

      setFormData({
        title: event.title || '',
        description: event.description || '',
        date: event.date || '',
        start_time: event.start_time || '',
        end_time: event.end_time || '',
        duration: event.duration || 60,
        location_name: event.location_name || '',
        location_address: event.location_address || '',
        location_city: event.location_city || '',
        is_virtual: event.is_virtual || false,
        virtual_link: event.virtual_link || '',
        max_capacity: event.max_capacity || 20,
        price_usd: event.price_usd || 0,
        currency: event.currency || 'USD',
        category: event.category || 'class',
        skill_level: event.skill_level || 'all',
        dance_styles: event.dance_styles || [],
        requirements: event.requirements || '',
        status: event.status || 'upcoming',
      })
    } catch (error) {
      console.error('Error fetching event:', error)
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load event details',
        position: 'top',
      })
      navigation.goBack()
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    if (!formData.title.trim()) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Event title is required',
        position: 'top',
      })
      return
    }

    if (!formData.location_name.trim()) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Location name is required',
        position: 'top',
      })
      return
    }

    try {
      setSaving(true)

      const updateData = {
        title: formData.title,
        description: formData.description || undefined,
        date: formData.date,
        start_time: formData.start_time,
        end_time: formData.end_time || undefined,
        duration: formData.duration || undefined,
        location_name: formData.location_name,
        location_address: formData.location_address || undefined,
        location_city: formData.location_city || undefined,
        is_virtual: formData.is_virtual,
        virtual_link: formData.is_virtual ? formData.virtual_link : undefined,
        max_capacity: formData.max_capacity || undefined,
        price_usd: formData.price_usd || undefined,
        currency: formData.currency || undefined,
        category: formData.category || undefined,
        skill_level: formData.skill_level || undefined,
        dance_styles: formData.dance_styles.length > 0 ? formData.dance_styles : undefined,
        requirements: formData.requirements || undefined,
      }

      await eventAPI.updateEvent(eventId, updateData)

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'Event updated successfully',
        position: 'top',
      })

      navigation.goBack()
    } catch (error: any) {
      console.error('Error updating event:', error)
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.response?.data?.error || 'Failed to update event',
        position: 'top',
      })
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = () => {
    Alert.alert(
      'Delete Event',
      'Are you sure you want to delete this event? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              setSaving(true)
              await eventAPI.deleteEvent(eventId)

              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
              Toast.show({
                type: 'success',
                text1: 'Success',
                text2: 'Event deleted successfully',
                position: 'top',
              })

              navigation.navigate('Events')
            } catch (error: any) {
              console.error('Error deleting event:', error)
              Toast.show({
                type: 'error',
                text1: 'Error',
                text2: error.response?.data?.error || 'Failed to delete event',
                position: 'top',
              })
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
            } finally {
              setSaving(false)
            }
          },
        },
      ],
    )
  }

  const formatDateDisplay = (date: Date) => {
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }
    return date.toLocaleDateString('en-US', options)
  }

  const formatTimeDisplay = (time: Date) => {
    return time.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    })
  }

  if (loading) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={[designSystem.colors.dark, '#0a0a0a']}
          style={StyleSheet.absoluteFillObject}
        />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={designSystem.colors.primary} />
        </View>
      </View>
    )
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
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={designSystem.colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Event</Text>
        <TouchableOpacity onPress={handleDelete}>
          <Ionicons name="trash-outline" size={24} color={designSystem.colors.error} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.section}>
          <Text style={styles.label}>Event Title *</Text>
          <TextInput
            style={styles.input}
            value={formData.title}
            onChangeText={text => setFormData({ ...formData, title: text })}
            placeholder="Enter event title"
            placeholderTextColor={designSystem.colors.textSecondary}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={formData.description}
            onChangeText={text => setFormData({ ...formData, description: text })}
            placeholder="Describe your event"
            placeholderTextColor={designSystem.colors.textSecondary}
            multiline
            numberOfLines={4}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Category</Text>
          <View style={styles.pickerContainer}>
            {EVENT_CATEGORIES.map(cat => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.pickerOption,
                  formData.category === cat && styles.pickerOptionActive,
                ]}
                onPress={() => setFormData({ ...formData, category: cat })}
              >
                <Text
                  style={[
                    styles.pickerOptionText,
                    formData.category === cat && styles.pickerOptionTextActive,
                  ]}
                >
                  {EVENT_CATEGORIES_DISPLAY[cat]}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Skill Level</Text>
          <View style={styles.pickerContainer}>
            {SKILL_LEVELS.map(level => (
              <TouchableOpacity
                key={level}
                style={[
                  styles.pickerOption,
                  formData.skill_level === level && styles.pickerOptionActive,
                ]}
                onPress={() => setFormData({ ...formData, skill_level: level })}
              >
                <Text
                  style={[
                    styles.pickerOptionText,
                    formData.skill_level === level && styles.pickerOptionTextActive,
                  ]}
                >
                  {SKILL_LEVELS_DISPLAY[level]}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Dance Styles (Select Multiple)</Text>
          <View style={styles.danceStylesGrid}>
            {DANCE_STYLES.map(style => {
              const isSelected = formData.dance_styles.includes(style)
              return (
                <TouchableOpacity
                  key={style}
                  style={[
                    styles.danceStyleChip,
                    isSelected && styles.danceStyleChipSelected,
                  ]}
                  onPress={() => {
                    if (isSelected) {
                      setFormData({
                        ...formData,
                        dance_styles: formData.dance_styles.filter(s => s !== style),
                      })
                    } else {
                      setFormData({
                        ...formData,
                        dance_styles: [...formData.dance_styles, style],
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
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Event Date</Text>
          <TouchableOpacity
            style={styles.dateTimeButton}
            onPress={() => setShowDatePicker(true)}
          >
            <Ionicons name="calendar-outline" size={20} color={designSystem.colors.primary} />
            <Text style={styles.dateTimeButtonText}>
              {formData.date ? formatDateDisplay(tempDate) : 'Select Date'}
            </Text>
          </TouchableOpacity>
        </View>

        {showDatePicker && (
          <>
            {Platform.OS === 'ios' ? (
              <View style={styles.pickerModal}>
                <View style={styles.pickerHeader}>
                  <TouchableOpacity
                    onPress={() => setShowDatePicker(false)}
                  >
                    <Text style={styles.pickerCancel}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => {
                      const dateStr = tempDate.toISOString().split('T')[0]
                      setFormData({ ...formData, date: dateStr })
                      setShowDatePicker(false)
                    }}
                  >
                    <Text style={styles.pickerDone}>Done</Text>
                  </TouchableOpacity>
                </View>
                <DateTimePicker
                  value={tempDate}
                  mode="date"
                  display="spinner"
                  onChange={(event, selectedDate) => {
                    if (selectedDate) setTempDate(selectedDate)
                  }}
                  minimumDate={new Date()}
                />
              </View>
            ) : (
              <DateTimePicker
                value={tempDate}
                mode="date"
                display="default"
                onChange={(event, selectedDate) => {
                  setShowDatePicker(false)
                  if (selectedDate) {
                    setTempDate(selectedDate)
                    const dateStr = selectedDate.toISOString().split('T')[0]
                    setFormData({ ...formData, date: dateStr })
                  }
                }}
                minimumDate={new Date()}
              />
            )}
          </>
        )}

        <View style={styles.row}>
          <View style={[styles.section, { flex: 1 }]}>
            <Text style={styles.label}>Start Time</Text>
            <TouchableOpacity
              style={styles.dateTimeButton}
              onPress={() => setShowStartTimePicker(true)}
            >
              <Ionicons name="time-outline" size={20} color={designSystem.colors.primary} />
              <Text style={styles.dateTimeButtonText}>
                {formData.start_time ? formatTimeDisplay(tempStartTime) : 'Select Time'}
              </Text>
            </TouchableOpacity>
          </View>
          
          <View style={[styles.section, { flex: 1, marginLeft: scale(10) }]}>
            <Text style={styles.label}>End Time</Text>
            <TouchableOpacity
              style={styles.dateTimeButton}
              onPress={() => setShowEndTimePicker(true)}
            >
              <Ionicons name="time-outline" size={20} color={designSystem.colors.primary} />
              <Text style={styles.dateTimeButtonText}>
                {formData.end_time ? formatTimeDisplay(tempEndTime) : 'Select Time'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {showStartTimePicker && (
          <>
            {Platform.OS === 'ios' ? (
              <View style={styles.pickerModal}>
                <View style={styles.pickerHeader}>
                  <TouchableOpacity
                    onPress={() => setShowStartTimePicker(false)}
                  >
                    <Text style={styles.pickerCancel}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => {
                      const timeStr = `${tempStartTime.getHours().toString().padStart(2, '0')}:${tempStartTime.getMinutes().toString().padStart(2, '0')}`
                      setFormData({ ...formData, start_time: timeStr })
                      setShowStartTimePicker(false)
                    }}
                  >
                    <Text style={styles.pickerDone}>Done</Text>
                  </TouchableOpacity>
                </View>
                <DateTimePicker
                  value={tempStartTime}
                  mode="time"
                  display="spinner"
                  onChange={(event, selectedTime) => {
                    if (selectedTime) setTempStartTime(selectedTime)
                  }}
                />
              </View>
            ) : (
              <DateTimePicker
                value={tempStartTime}
                mode="time"
                display="default"
                onChange={(event, selectedTime) => {
                  setShowStartTimePicker(false)
                  if (selectedTime) {
                    setTempStartTime(selectedTime)
                    const timeStr = `${selectedTime.getHours().toString().padStart(2, '0')}:${selectedTime.getMinutes().toString().padStart(2, '0')}`
                    setFormData({ ...formData, start_time: timeStr })
                  }
                }}
              />
            )}
          </>
        )}

        {showEndTimePicker && (
          <>
            {Platform.OS === 'ios' ? (
              <View style={styles.pickerModal}>
                <View style={styles.pickerHeader}>
                  <TouchableOpacity
                    onPress={() => setShowEndTimePicker(false)}
                  >
                    <Text style={styles.pickerCancel}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => {
                      const timeStr = `${tempEndTime.getHours().toString().padStart(2, '0')}:${tempEndTime.getMinutes().toString().padStart(2, '0')}`
                      setFormData({ ...formData, end_time: timeStr })
                      setShowEndTimePicker(false)
                    }}
                  >
                    <Text style={styles.pickerDone}>Done</Text>
                  </TouchableOpacity>
                </View>
                <DateTimePicker
                  value={tempEndTime}
                  mode="time"
                  display="spinner"
                  onChange={(event, selectedTime) => {
                    if (selectedTime) setTempEndTime(selectedTime)
                  }}
                />
              </View>
            ) : (
              <DateTimePicker
                value={tempEndTime}
                mode="time"
                display="default"
                onChange={(event, selectedTime) => {
                  setShowEndTimePicker(false)
                  if (selectedTime) {
                    setTempEndTime(selectedTime)
                    const timeStr = `${selectedTime.getHours().toString().padStart(2, '0')}:${selectedTime.getMinutes().toString().padStart(2, '0')}`
                    setFormData({ ...formData, end_time: timeStr })
                  }
                }}
              />
            )}
          </>
        )}

        <View style={styles.section}>
          <View style={styles.switchRow}>
            <Text style={styles.label}>Virtual Event</Text>
            <Switch
              value={formData.is_virtual}
              onValueChange={value => setFormData({ ...formData, is_virtual: value })}
              trackColor={{ false: '#767577', true: designSystem.colors.primary }}
              thumbColor={designSystem.colors.white}
            />
          </View>
        </View>

        {formData.is_virtual && (
          <View style={styles.section}>
            <Text style={styles.label}>Virtual Link</Text>
            <TextInput
              style={styles.input}
              value={formData.virtual_link}
              onChangeText={text => setFormData({ ...formData, virtual_link: text })}
              placeholder="Enter meeting link"
              placeholderTextColor={designSystem.colors.textSecondary}
            />
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.label}>Location Name *</Text>
          <TextInput
            style={styles.input}
            value={formData.location_name}
            onChangeText={text => setFormData({ ...formData, location_name: text })}
            placeholder="Enter location name"
            placeholderTextColor={designSystem.colors.textSecondary}
          />
        </View>

        {!formData.is_virtual && (
          <>
            <View style={styles.section}>
              <Text style={styles.label}>Address</Text>
              <TextInput
                style={styles.input}
                value={formData.location_address}
                onChangeText={text => setFormData({ ...formData, location_address: text })}
                placeholder="Enter street address"
                placeholderTextColor={designSystem.colors.textSecondary}
              />
            </View>

            <View style={styles.section}>
              <Text style={styles.label}>City</Text>
              <TextInput
                style={styles.input}
                value={formData.location_city}
                onChangeText={text => setFormData({ ...formData, location_city: text })}
                placeholder="Enter city"
                placeholderTextColor={designSystem.colors.textSecondary}
              />
            </View>
          </>
        )}

        <View style={styles.row}>
          <View style={[styles.section, { flex: 1 }]}>
            <Text style={styles.label}>Max Capacity</Text>
            <TextInput
              style={styles.input}
              value={formData.max_capacity.toString()}
              onChangeText={text => setFormData({ ...formData, max_capacity: parseInt(text) || 0 })}
              placeholder="20"
              placeholderTextColor={designSystem.colors.textSecondary}
              keyboardType="numeric"
            />
          </View>
          <View style={[styles.section, { flex: 1, marginLeft: scale(10) }]}>
            <Text style={styles.label}>Price (USD)</Text>
            <TextInput
              style={styles.input}
              value={formData.price_usd.toString()}
              onChangeText={text => setFormData({ ...formData, price_usd: parseFloat(text) || 0 })}
              placeholder="0"
              placeholderTextColor={designSystem.colors.textSecondary}
              keyboardType="numeric"
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Requirements</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={formData.requirements}
            onChangeText={text => setFormData({ ...formData, requirements: text })}
            placeholder="What should participants bring or know?"
            placeholderTextColor={designSystem.colors.textSecondary}
            multiline
            numberOfLines={3}
          />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.saveButton, saving && styles.disabledButton]}
          onPress={handleSave}
          disabled={saving}
        >
          <LinearGradient
            colors={designSystem.colors.gradients.primary}
            style={styles.saveButtonGradient}
          >
            {saving ? (
              <ActivityIndicator color={designSystem.colors.white} />
            ) : (
              <Text style={styles.saveButtonText}>Save Changes</Text>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: designSystem.colors.dark,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: verticalScale(60),
    paddingHorizontal: scale(20),
    paddingBottom: verticalScale(20),
  },
  headerTitle: {
    fontSize: moderateScale(20),
    fontWeight: '600',
    color: designSystem.colors.white,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: scale(20),
    paddingBottom: verticalScale(100),
  },
  section: {
    marginBottom: verticalScale(20),
  },
  label: {
    fontSize: moderateScale(14),
    fontWeight: '500',
    color: designSystem.colors.textSecondary,
    marginBottom: verticalScale(8),
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(8),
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
  row: {
    flexDirection: 'row',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pickerContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(8),
  },
  pickerOption: {
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(8),
    backgroundColor: `${designSystem.colors.white}10`,
    borderRadius: moderateScale(20),
    borderWidth: 1,
    borderColor: `${designSystem.colors.white}20`,
  },
  pickerOptionActive: {
    backgroundColor: `${designSystem.colors.primary}30`,
    borderColor: designSystem.colors.primary,
  },
  pickerOptionText: {
    fontSize: moderateScale(14),
    color: designSystem.colors.textSecondary,
  },
  pickerOptionTextActive: {
    color: designSystem.colors.primary,
    fontWeight: '500',
  },
  danceStylesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(8),
    marginTop: verticalScale(8),
  },
  danceStyleChip: {
    paddingHorizontal: scale(14),
    paddingVertical: verticalScale(8),
    backgroundColor: `${designSystem.colors.white}10`,
    borderRadius: moderateScale(20),
    borderWidth: 1,
    borderColor: `${designSystem.colors.white}20`,
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(4),
  },
  danceStyleChipSelected: {
    backgroundColor: `${designSystem.colors.primary}20`,
    borderColor: designSystem.colors.primary,
  },
  danceStyleText: {
    fontSize: moderateScale(13),
    color: designSystem.colors.textSecondary,
  },
  danceStyleTextSelected: {
    color: designSystem.colors.primary,
    fontWeight: '500',
  },
  danceStyleCheckmark: {
    marginLeft: scale(2),
  },
  dateTimeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${designSystem.colors.white}10`,
    borderRadius: moderateScale(12),
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(14),
    gap: scale(10),
    borderWidth: 1,
    borderColor: `${designSystem.colors.white}20`,
  },
  dateTimeButtonText: {
    fontSize: moderateScale(15),
    color: designSystem.colors.white,
    flex: 1,
  },
  pickerModal: {
    backgroundColor: designSystem.colors.surface,
    borderRadius: moderateScale(16),
    marginHorizontal: scale(20),
    marginBottom: verticalScale(20),
    overflow: 'hidden',
  },
  pickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scale(20),
    paddingVertical: verticalScale(12),
    borderBottomWidth: 1,
    borderBottomColor: `${designSystem.colors.white}10`,
  },
  pickerCancel: {
    fontSize: moderateScale(16),
    color: designSystem.colors.textSecondary,
  },
  pickerDone: {
    fontSize: moderateScale(16),
    color: designSystem.colors.primary,
    fontWeight: '600',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: scale(20),
    paddingBottom: verticalScale(40),
    backgroundColor: designSystem.colors.dark,
  },
  saveButton: {
    borderRadius: moderateScale(24),
    overflow: 'hidden',
  },
  disabledButton: {
    opacity: 0.6,
  },
  saveButtonGradient: {
    paddingVertical: verticalScale(16),
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonText: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    color: designSystem.colors.white,
  },
})
