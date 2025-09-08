/**
 * Event-related constants used across the application
 * Centralized to ensure consistency and easy maintenance
 */

export const EVENT_CATEGORIES = [
  'class',
  'social',
  'workshop',
  'performance',
  'competition',
  'other',
] as const

export const EVENT_CATEGORIES_DISPLAY = {
  class: 'Class',
  social: 'Social',
  workshop: 'Workshop',
  performance: 'Performance',
  competition: 'Competition',
  other: 'Other',
} as const

export const SKILL_LEVELS = [
  'all',
  'beginner',
  'intermediate',
  'advanced',
] as const

export const SKILL_LEVELS_DISPLAY = {
  all: 'All Levels',
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
} as const

export const DANCE_STYLES = [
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
  'House',
  'Waacking',
  'Krump',
  'Reggaeton',
  'K-Pop',
] as const

export const EVENT_STATUS = [
  'draft',
  'upcoming',
  'ongoing',
  'completed',
  'cancelled',
] as const

export const EVENT_STATUS_DISPLAY = {
  draft: 'Draft',
  upcoming: 'Upcoming',
  ongoing: 'Ongoing',
  completed: 'Completed',
  cancelled: 'Cancelled',
} as const

// Type definitions
export type EventCategory = typeof EVENT_CATEGORIES[number]
export type SkillLevel = typeof SKILL_LEVELS[number]
export type DanceStyle = typeof DANCE_STYLES[number]
export type EventStatus = typeof EVENT_STATUS[number]

// Default values for forms
export const EVENT_DEFAULTS = {
  category: 'class' as EventCategory,
  skillLevel: 'all' as SkillLevel,
  maxCapacity: 20,
  duration: 60,
  priceUsd: 0,
  currency: 'USD',
  status: 'upcoming' as EventStatus,
} as const

// Validation constants
export const EVENT_VALIDATION = {
  minCapacity: 1,
  maxCapacity: 1000,
  minDuration: 15, // minutes
  maxDuration: 480, // 8 hours
  minPrice: 0,
  maxPrice: 9999,
  maxTitleLength: 100,
  maxDescriptionLength: 2000,
  maxRequirementsLength: 500,
} as const