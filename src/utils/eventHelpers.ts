import { designSystem } from '../styles/designSystem'

export const getDifficultyColor = (level: string | undefined): string => {
  switch (level) {
    case 'beginner':
      return designSystem.colors.success
    case 'intermediate':
      return designSystem.colors.accentYellow
    case 'advanced':
      return designSystem.colors.error
    default:
      return designSystem.colors.primary
  }
}

export const getStatusColor = (status?: string): string => {
  switch (status) {
    case 'upcoming':
      return designSystem.colors.success
    case 'ongoing':
      return designSystem.colors.primary
    case 'completed':
      return designSystem.colors.textSecondary
    case 'cancelled':
      return designSystem.colors.error
    default:
      return designSystem.colors.textSecondary
  }
}

export const getCategoryEmoji = (category?: string): string => {
  switch (category) {
    case 'salsa':
      return '💃'
    case 'hip-hop':
      return '🎤'
    case 'contemporary':
      return '🩰'
    case 'ballroom':
      return '🎩'
    case 'jazz':
      return '🎺'
    case 'tap':
      return '👞'
    case 'ballet':
      return '🩰'
    case 'swing':
      return '🎵'
    default:
      return '🕺'
  }
}