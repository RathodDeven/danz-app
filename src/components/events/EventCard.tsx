import { Ionicons } from '@expo/vector-icons'
import type React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import type { Event } from '../../services/api'
import { designSystem } from '../../styles/designSystem'
import { moderateScale, scale, verticalScale } from '../../styles/responsive'
import { getDifficultyColor } from '../../utils/eventHelpers'
import { formatEventDate, formatTime } from '../../utils/formatters/dateFormatter'
import { getTimeUntilEvent } from '../../utils/formatters/timeFormatter'
import { getCoverUrl } from '../../utils/supabaseTransforms'
import { ImageLoader } from '../ui/ImageLoader'

interface EventCardProps {
  event: Event
  onPress: () => void
}

export const EventCard: React.FC<EventCardProps> = ({ event, onPress }) => {
  const handlePress = () => {
    // Pass the entire event data when navigating
    onPress()
  }

  // Check if event is past
  const isPastEvent = new Date(event.start_date_time) < new Date()
  const timeRemaining = !isPastEvent ? getTimeUntilEvent(event.start_date_time) : null
  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={0.9} style={styles.eventCardTouchable}>
      <View style={styles.eventCard}>
        {/* Event Image */}
        {event.image_url ? (
          <ImageLoader
            source={{ uri: getCoverUrl(event.image_url, 'thumbnail') }}
            style={styles.eventImage}
            placeholderColor={`${designSystem.colors.primary}20`}
          />
        ) : (
          <View style={[styles.eventImage, styles.eventImagePlaceholder]}>
            <Text style={styles.eventEmoji}>
              {event.category === 'salsa'
                ? '💃'
                : event.category === 'hip-hop'
                  ? '🎤'
                  : event.category === 'contemporary'
                    ? '🩰'
                    : '🕺'}
            </Text>
          </View>
        )}

        {/* Content Container */}
        <View style={styles.eventContent}>
          {/* Header with Title and Price */}
          <View style={styles.eventHeader}>
            <View style={styles.titleSection}>
              <Text style={styles.eventTitle} numberOfLines={2}>
                {event.title}
              </Text>
              {timeRemaining && <Text style={styles.timeRemaining}>{timeRemaining}</Text>}
            </View>
            {event.price_usd && event.price_usd > 0 ? (
              <View style={styles.priceTag}>
                <Text style={styles.priceText}>${event.price_usd}</Text>
              </View>
            ) : (
              <View style={[styles.priceTag, styles.freeTag]}>
                <Text style={styles.freeText}>FREE</Text>
              </View>
            )}
          </View>

          {/* Date and Time */}
          <View style={styles.eventDateTime}>
            <View style={styles.dateTimeItem}>
              <Ionicons
                name="calendar-outline"
                size={14}
                color={designSystem.colors.textSecondary}
              />
              <Text style={styles.dateTimeText}>{formatEventDate(event.start_date_time)}</Text>
            </View>
            <View style={styles.dateTimeItem}>
              <Ionicons name="time-outline" size={14} color={designSystem.colors.textSecondary} />
              <Text style={styles.dateTimeText}>{formatTime(event.start_date_time)}</Text>
            </View>
          </View>

          {/* Location */}
          <View style={styles.eventLocation}>
            <Ionicons
              name={event.is_virtual ? 'videocam-outline' : 'location-outline'}
              size={14}
              color={designSystem.colors.textSecondary}
            />
            <Text style={styles.locationText} numberOfLines={1}>
              {event.location_name}
            </Text>
          </View>

          {/* Footer with Stats and Action */}
          <View style={styles.eventFooter}>
            <View style={styles.eventStats}>
              {/* Attendees */}
              <View style={styles.statItem}>
                <Ionicons name="people-outline" size={16} color={designSystem.colors.primary} />
                <Text style={styles.statText}>
                  {event.registration_count || 0}
                  {event.max_capacity ? `/${event.max_capacity}` : ''}
                </Text>
              </View>

              {/* Skill Level */}
              {event.skill_level && event.skill_level !== 'all' && (
                <View
                  style={[
                    styles.skillBadge,
                    { backgroundColor: `${getDifficultyColor(event.skill_level)}15` },
                  ]}
                >
                  <Text
                    style={[styles.skillText, { color: getDifficultyColor(event.skill_level) }]}
                  >
                    {event.skill_level.charAt(0).toUpperCase() + event.skill_level.slice(1)}
                  </Text>
                </View>
              )}
            </View>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  eventCardTouchable: {
    marginBottom: verticalScale(12),
  },
  eventCard: {
    backgroundColor: designSystem.colors.surface,
    borderRadius: moderateScale(16),
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: `${designSystem.colors.white}10`,
  },
  eventImage: {
    width: '100%',
    height: verticalScale(180),
    backgroundColor: `${designSystem.colors.primary}10`,
  },
  eventImagePlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: `${designSystem.colors.primary}15`,
  },
  eventEmoji: {
    fontSize: moderateScale(48),
  },
  eventContent: {
    padding: moderateScale(16),
  },
  eventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: verticalScale(12),
  },
  titleSection: {
    flex: 1,
    marginRight: scale(8),
  },
  eventTitle: {
    fontSize: moderateScale(18),
    fontWeight: '700',
    color: designSystem.colors.white,
    lineHeight: moderateScale(24),
  },
  timeRemaining: {
    fontSize: moderateScale(13),
    color: designSystem.colors.primary,
    fontWeight: '500',
    marginTop: verticalScale(2),
  },
  priceTag: {
    backgroundColor: designSystem.colors.primary,
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(4),
    borderRadius: moderateScale(12),
  },
  freeTag: {
    backgroundColor: designSystem.colors.success,
  },
  priceText: {
    fontSize: moderateScale(14),
    fontWeight: '700',
    color: designSystem.colors.white,
  },
  freeText: {
    fontSize: moderateScale(12),
    fontWeight: '700',
    color: designSystem.colors.white,
  },
  eventDateTime: {
    flexDirection: 'row',
    gap: scale(16),
    marginBottom: verticalScale(8),
  },
  dateTimeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
  },
  dateTimeText: {
    fontSize: moderateScale(13),
    color: designSystem.colors.textSecondary,
  },
  eventLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
    marginBottom: verticalScale(16),
  },
  locationText: {
    flex: 1,
    fontSize: moderateScale(13),
    color: designSystem.colors.textSecondary,
  },
  eventFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  eventStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(12),
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(4),
  },
  statText: {
    fontSize: moderateScale(13),
    color: designSystem.colors.textSecondary,
    fontWeight: '500',
  },
  skillBadge: {
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(4),
    borderRadius: moderateScale(10),
  },
  skillText: {
    fontSize: moderateScale(11),
    fontWeight: '600',
  },
})
