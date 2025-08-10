import { useMemo } from 'react';
import { StyleSheet, TextStyle, ViewStyle } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useAccessibility } from '../contexts/AccessibilityContext';

/**
 * Global styles hook that automatically applies theme and accessibility settings
 * This should be used in all screens for consistent text sizing
 */
export const useGlobalStyles = () => {
  const { theme } = useTheme();
  const { fontSizes, spacing, getLineHeight, boldText, highContrast } = useAccessibility();

  // Memoize styles to prevent unnecessary re-renders
  const styles = useMemo(() => {
    // Apply high contrast adjustments if enabled
    const textColor = highContrast ? theme.colors.text : theme.colors.text;
    const textSecondaryColor = highContrast 
      ? theme.colors.text + 'CC' 
      : theme.colors.textSecondary;

    return StyleSheet.create({
      // Headers
      h1: {
        fontSize: fontSizes.h1,
        lineHeight: getLineHeight(fontSizes.h1),
        fontWeight: boldText ? '700' : '600',
        color: textColor,
      } as TextStyle,
      h2: {
        fontSize: fontSizes.h2,
        lineHeight: getLineHeight(fontSizes.h2),
        fontWeight: boldText ? '700' : '600',
        color: textColor,
      } as TextStyle,
      h3: {
        fontSize: fontSizes.h3,
        lineHeight: getLineHeight(fontSizes.h3),
        fontWeight: boldText ? '600' : '500',
        color: textColor,
      } as TextStyle,
      h4: {
        fontSize: fontSizes.h4,
        lineHeight: getLineHeight(fontSizes.h4),
        fontWeight: boldText ? '600' : '500',
        color: textColor,
      } as TextStyle,
      h5: {
        fontSize: fontSizes.h5,
        lineHeight: getLineHeight(fontSizes.h5),
        fontWeight: boldText ? '500' : '400',
        color: textColor,
      } as TextStyle,
      h6: {
        fontSize: fontSizes.h6,
        lineHeight: getLineHeight(fontSizes.h6),
        fontWeight: boldText ? '500' : '400',
        color: textColor,
      } as TextStyle,

      // Body text
      text: {
        fontSize: fontSizes.body,
        lineHeight: getLineHeight(fontSizes.body),
        fontWeight: boldText ? '500' : '400',
        color: textColor,
      } as TextStyle,
      textLarge: {
        fontSize: fontSizes.bodyLarge,
        lineHeight: getLineHeight(fontSizes.bodyLarge),
        fontWeight: boldText ? '500' : '400',
        color: textColor,
      } as TextStyle,
      textSmall: {
        fontSize: fontSizes.bodySmall,
        lineHeight: getLineHeight(fontSizes.bodySmall),
        fontWeight: boldText ? '500' : '400',
        color: textSecondaryColor,
      } as TextStyle,
      textTiny: {
        fontSize: fontSizes.caption,
        lineHeight: getLineHeight(fontSizes.caption),
        fontWeight: boldText ? '500' : '400',
        color: textSecondaryColor,
      } as TextStyle,

      // Special text
      title: {
        fontSize: fontSizes.title,
        lineHeight: getLineHeight(fontSizes.title),
        fontWeight: boldText ? '700' : '600',
        color: textColor,
      } as TextStyle,
      subtitle: {
        fontSize: fontSizes.subtitle,
        lineHeight: getLineHeight(fontSizes.subtitle),
        fontWeight: boldText ? '500' : '400',
        color: textSecondaryColor,
      } as TextStyle,
      label: {
        fontSize: fontSizes.label,
        lineHeight: getLineHeight(fontSizes.label),
        fontWeight: boldText ? '600' : '500',
        color: textColor,
      } as TextStyle,
      caption: {
        fontSize: fontSizes.caption,
        lineHeight: getLineHeight(fontSizes.caption),
        fontWeight: boldText ? '500' : '400',
        color: textSecondaryColor,
      } as TextStyle,
      micro: {
        fontSize: fontSizes.micro,
        lineHeight: getLineHeight(fontSizes.micro),
        fontWeight: boldText ? '500' : '400',
        color: theme.colors.textMuted,
      } as TextStyle,

      // Button text
      buttonText: {
        fontSize: fontSizes.button,
        lineHeight: getLineHeight(fontSizes.button),
        fontWeight: boldText ? '700' : '600',
        color: 'white',
      } as TextStyle,
      buttonTextSmall: {
        fontSize: fontSizes.buttonSmall,
        lineHeight: getLineHeight(fontSizes.buttonSmall),
        fontWeight: boldText ? '600' : '500',
        color: 'white',
      } as TextStyle,

      // Colored text variants
      textPrimary: {
        fontSize: fontSizes.body,
        lineHeight: getLineHeight(fontSizes.body),
        fontWeight: boldText ? '600' : '500',
        color: theme.colors.primary,
      } as TextStyle,
      textSecondary: {
        fontSize: fontSizes.body,
        lineHeight: getLineHeight(fontSizes.body),
        fontWeight: boldText ? '500' : '400',
        color: textSecondaryColor,
      } as TextStyle,
      textAccent: {
        fontSize: fontSizes.body,
        lineHeight: getLineHeight(fontSizes.body),
        fontWeight: boldText ? '600' : '500',
        color: theme.colors.accent,
      } as TextStyle,
      textSuccess: {
        fontSize: fontSizes.body,
        lineHeight: getLineHeight(fontSizes.body),
        fontWeight: boldText ? '500' : '400',
        color: theme.colors.success,
      } as TextStyle,
      textError: {
        fontSize: fontSizes.body,
        lineHeight: getLineHeight(fontSizes.body),
        fontWeight: boldText ? '500' : '400',
        color: theme.colors.error,
      } as TextStyle,
      textWarning: {
        fontSize: fontSizes.body,
        lineHeight: getLineHeight(fontSizes.body),
        fontWeight: boldText ? '500' : '400',
        color: theme.colors.warning,
      } as TextStyle,

      // Container styles with responsive spacing
      container: {
        flex: 1,
        backgroundColor: theme.colors.background,
      } as ViewStyle,
      content: {
        padding: spacing.md,
      } as ViewStyle,
      section: {
        marginBottom: spacing.lg,
      } as ViewStyle,
      card: {
        backgroundColor: theme.colors.card,
        borderRadius: 12,
        padding: spacing.md,
        marginBottom: spacing.md,
      } as ViewStyle,
      row: {
        flexDirection: 'row',
        alignItems: 'center',
      } as ViewStyle,
      spaceBetween: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
      } as ViewStyle,

      // Spacing helpers
      marginXS: { margin: spacing.xs } as ViewStyle,
      marginSM: { margin: spacing.sm } as ViewStyle,
      marginMD: { margin: spacing.md } as ViewStyle,
      marginLG: { margin: spacing.lg } as ViewStyle,
      marginXL: { margin: spacing.xl } as ViewStyle,
      paddingXS: { padding: spacing.xs } as ViewStyle,
      paddingSM: { padding: spacing.sm } as ViewStyle,
      paddingMD: { padding: spacing.md } as ViewStyle,
      paddingLG: { padding: spacing.lg } as ViewStyle,
      paddingXL: { padding: spacing.xl } as ViewStyle,
    });
  }, [theme, fontSizes, spacing, getLineHeight, boldText, highContrast]);

  return {
    styles,
    theme,
    fontSizes,
    spacing,
  };
};

// Export a helper to get specific text style with color override
export const getTextStyle = (
  styles: ReturnType<typeof useGlobalStyles>['styles'],
  styleName: keyof ReturnType<typeof useGlobalStyles>['styles'],
  color?: string
): TextStyle => {
  const baseStyle = styles[styleName] as TextStyle;
  return color ? { ...baseStyle, color } : baseStyle;
};