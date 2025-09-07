import { useMemo } from 'react'
import { StyleSheet } from 'react-native'
import { useTheme } from '../contexts/ThemeContext'
import { createThemedDesignSystem } from '../styles/themedDesignSystem'

/**
 * Hook to get themed styles for components
 * Automatically updates when theme changes
 */
export const useThemedStyles = () => {
  const { theme } = useTheme()

  const themedDesignSystem = useMemo(() => createThemedDesignSystem(theme), [theme])

  // Common dynamic styles that components can use
  const dynamicStyles = useMemo(
    () =>
      StyleSheet.create({
        // Containers
        container: {
          flex: 1,
          backgroundColor: theme.colors.background,
        },
        screenContainer: {
          flex: 1,
          backgroundColor: theme.colors.background,
          paddingHorizontal: themedDesignSystem.layout.contentPadding,
        },

        // Text styles
        text: {
          color: theme.colors.text,
        },
        textSecondary: {
          color: theme.colors.textSecondary,
        },
        textMuted: {
          color: theme.colors.textMuted,
        },
        textPrimary: {
          color: theme.colors.primary,
        },

        // Cards
        card: {
          backgroundColor: theme.colors.card,
          borderRadius: themedDesignSystem.layout.borderRadius.large,
          padding: themedDesignSystem.layout.cardPadding,
          borderWidth: 1,
          borderColor: theme.colors.border,
        },
        cardWithShadow: {
          backgroundColor: theme.colors.card,
          borderRadius: themedDesignSystem.layout.borderRadius.large,
          padding: themedDesignSystem.layout.cardPadding,
          borderWidth: 1,
          borderColor: theme.colors.border,
          ...themedDesignSystem.shadows.medium,
        },

        // Buttons
        primaryButton: {
          backgroundColor: theme.colors.primary,
          borderRadius: themedDesignSystem.layout.borderRadius.medium,
          paddingVertical: 16,
          paddingHorizontal: 24,
          alignItems: 'center' as const,
          justifyContent: 'center' as const,
        },
        secondaryButton: {
          backgroundColor: 'transparent',
          borderWidth: 2,
          borderColor: theme.colors.primary,
          borderRadius: themedDesignSystem.layout.borderRadius.medium,
          paddingVertical: 14,
          paddingHorizontal: 24,
          alignItems: 'center' as const,
          justifyContent: 'center' as const,
        },
        buttonText: {
          color: theme.isDark ? '#ffffff' : theme.colors.background,
          fontSize: 16,
          fontWeight: '600' as const,
        },
        secondaryButtonText: {
          color: theme.colors.primary,
          fontSize: 16,
          fontWeight: '600' as const,
        },

        // Inputs
        input: {
          backgroundColor: theme.colors.card,
          borderRadius: themedDesignSystem.layout.borderRadius.medium,
          padding: 16,
          fontSize: 16,
          color: theme.colors.text,
          borderWidth: 1,
          borderColor: theme.colors.border,
        },

        // Headers
        header: {
          backgroundColor: theme.colors.background,
          paddingTop: themedDesignSystem.layout.headerHeight - 20,
          paddingBottom: 16,
          paddingHorizontal: themedDesignSystem.layout.contentPadding,
        },
        headerTitle: {
          fontSize: 24,
          fontWeight: 'bold' as const,
          color: theme.colors.text,
        },

        // Sections
        section: {
          marginBottom: 24,
        },
        sectionTitle: {
          fontSize: 20,
          fontWeight: 'bold' as const,
          color: theme.colors.text,
          marginBottom: 16,
        },

        // List items
        listItem: {
          backgroundColor: theme.colors.card,
          borderRadius: themedDesignSystem.layout.borderRadius.medium,
          padding: 16,
          marginBottom: 8,
          flexDirection: 'row' as const,
          alignItems: 'center' as const,
        },

        // Modals
        modalOverlay: {
          flex: 1,
          backgroundColor: theme.colors.overlay,
        },
        modalContent: {
          backgroundColor: theme.colors.surface,
          borderTopLeftRadius: themedDesignSystem.layout.borderRadius.xl,
          borderTopRightRadius: themedDesignSystem.layout.borderRadius.xl,
          padding: themedDesignSystem.layout.contentPadding,
        },

        // Badges
        badge: {
          backgroundColor: `${theme.colors.primary}20`,
          paddingHorizontal: 8,
          paddingVertical: 4,
          borderRadius: themedDesignSystem.layout.borderRadius.small,
        },
        badgeText: {
          color: theme.colors.primary,
          fontSize: 12,
          fontWeight: '600' as const,
        },

        // Dividers
        divider: {
          height: 1,
          backgroundColor: theme.colors.border,
          marginVertical: 16,
        },

        // Status indicators
        successText: {
          color: theme.colors.success,
        },
        warningText: {
          color: theme.colors.warning,
        },
        errorText: {
          color: theme.colors.error,
        },
        infoText: {
          color: theme.colors.info,
        },
      }),
    [theme, themedDesignSystem],
  )

  return {
    theme,
    themedDesignSystem,
    styles: dynamicStyles,
    colors: theme.colors,
    gradients: theme.gradients,
  }
}
