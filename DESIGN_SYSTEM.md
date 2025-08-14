# DANZ Mobile Design System & Responsiveness Guide

## Overview
This guide ensures the DANZ app works perfectly on all devices from iPhone SE to Pro Max, with full support for Dynamic Type and accessibility settings.

## Core Principles

1. **Flexibility First**: Use `flex` layouts, avoid fixed pixel sizes
2. **Safe Areas Always**: Wrap screens with SafeAreaView
3. **Scrollable Content**: Long screens must scroll, especially with keyboard
4. **Scaled Typography**: Dynamic font sizing that respects user preferences
5. **Breakpoint Adaptation**: Different layouts for different screen sizes
6. **Aspect Ratio Images**: Maintain visual consistency across devices

## Quick Implementation Checklist

- [ ] Replace all fixed sizes with scaling functions
- [ ] Add SafeAreaView to all screens
- [ ] Wrap forms in ScrollView + KeyboardAvoidingView
- [ ] Use scaling utilities for fonts and spacing
- [ ] Add maxFontSizeMultiplier to critical UI elements
- [ ] Test on iPhone SE and with Large Text enabled
- [ ] Implement breakpoints for layout changes
- [ ] Use aspectRatio for images and cards

## Responsive Utilities

### Base Scaling Functions
```typescript
// Already implemented in src/utils/responsive.ts
import { Dimensions, PixelRatio } from 'react-native';

const { width, height } = Dimensions.get('window');
const guidelineBaseWidth = 375;  // iPhone X
const guidelineBaseHeight = 812;

// Horizontal scaling (for widths, horizontal margins)
export const hs = (size: number) => (width / guidelineBaseWidth) * size;

// Vertical scaling (for heights, vertical margins)
export const vs = (size: number) => (height / guidelineBaseHeight) * size;

// Moderate scaling (for fonts, border radius)
export const ms = (size: number, factor = 0.5) => 
  size + (hs(size) - size) * factor;

// Font scaling with limits
export const fs = (size: number) => {
  const scaled = PixelRatio.getFontScale() * size;
  const min = size * 0.85;
  const max = size * 1.3;
  if (scaled < min) return min;
  if (scaled > max) return max;
  return scaled;
};
```

### Device Detection
```typescript
export const isSmallDevice = width < 375;
export const isMediumDevice = width >= 375 && width < 414;
export const isLargeDevice = width >= 414;
export const isTablet = width >= 768;
```

## Component Patterns

### 1. Safe Screen Wrapper
```tsx
import { SafeAreaView } from 'react-native-safe-area-context';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';

export function ScreenWrapper({ children, scrollable = true }) {
  const content = (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#0A0A0F' }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        {scrollable ? (
          <ScrollView
            bounces={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ flexGrow: 1 }}
            showsVerticalScrollIndicator={false}
          >
            {children}
            <View style={{ height: vs(100) }} />
          </ScrollView>
        ) : (
          children
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
  
  return content;
}
```

### 2. Responsive Text Components
```tsx
// Heading - scales but with limits
export function Heading({ children, style }) {
  return (
    <Text
      style={[
        {
          fontSize: fs(28),
          fontWeight: '700',
          lineHeight: fs(34),
          color: 'white',
        },
        style,
      ]}
      adjustsFontSizeToFit
      minimumFontScale={0.85}
      numberOfLines={2}
      maxFontSizeMultiplier={1.5}
    >
      {children}
    </Text>
  );
}

// Body text - more flexible scaling
export function BodyText({ children, style }) {
  return (
    <Text
      style={[
        {
          fontSize: fs(16),
          lineHeight: fs(22),
          color: 'rgba(255,255,255,0.8)',
        },
        style,
      ]}
      maxFontSizeMultiplier={2.0}
    >
      {children}
    </Text>
  );
}

// Button text - controlled scaling
export function ButtonText({ children, style }) {
  return (
    <Text
      style={[
        {
          fontSize: fs(16),
          fontWeight: '600',
          color: 'white',
        },
        style,
      ]}
      numberOfLines={1}
      adjustsFontSizeToFit
      minimumFontScale={0.9}
      maxFontSizeMultiplier={1.3}
    >
      {children}
    </Text>
  );
}
```

### 3. Responsive Button
```tsx
export function ResponsiveButton({ label, onPress, variant = 'primary' }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        minHeight: vs(48),
        paddingVertical: vs(12),
        paddingHorizontal: hs(20),
        borderRadius: ms(12),
        backgroundColor: variant === 'primary' ? '#FF1493' : 'transparent',
        borderWidth: variant === 'outline' ? 1 : 0,
        borderColor: '#FF1493',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
      }}
    >
      <ButtonText>{label}</ButtonText>
    </TouchableOpacity>
  );
}
```

### 4. Adaptive Layout
```tsx
export function AdaptiveGrid({ children }) {
  const { width } = useWindowDimensions();
  const columns = width < 375 ? 1 : width < 768 ? 2 : 3;
  
  return (
    <View
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginHorizontal: -hs(8),
      }}
    >
      {React.Children.map(children, (child) => (
        <View
          style={{
            width: `${100 / columns}%`,
            paddingHorizontal: hs(8),
            marginBottom: vs(16),
          }}
        >
          {child}
        </View>
      ))}
    </View>
  );
}
```

### 5. Responsive Card
```tsx
export function ResponsiveCard({ children, aspectRatio = 16/9 }) {
  return (
    <View
      style={{
        width: '100%',
        aspectRatio,
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: ms(16),
        padding: ms(16),
        overflow: 'hidden',
      }}
    >
      {children}
    </View>
  );
}
```

## Typography Scale

### Font Sizes (with fs() function)
```typescript
const typography = {
  // Display
  h1: fs(32),    // Major headings
  h2: fs(28),    // Section headings
  h3: fs(24),    // Sub-sections
  h4: fs(20),    // Card titles
  h5: fs(18),    // Emphasized text
  
  // Body
  body: fs(16),      // Default text
  bodySmall: fs(14), // Secondary text
  caption: fs(12),   // Captions, labels
  tiny: fs(10),      // Badges, tags
  
  // Interactive
  button: fs(16),    // Button labels
  input: fs(16),     // Input text
  tab: fs(14),       // Tab labels
};
```

### Line Heights
```typescript
const lineHeights = {
  h1: fs(40),
  h2: fs(36),
  h3: fs(32),
  h4: fs(28),
  h5: fs(24),
  body: fs(22),
  bodySmall: fs(20),
  caption: fs(16),
};
```

## Spacing System

### Consistent Spacing Scale
```typescript
const spacing = {
  xxs: ms(4),
  xs: ms(8),
  sm: ms(12),
  md: ms(16),
  lg: ms(24),
  xl: ms(32),
  xxl: ms(48),
  xxxl: ms(64),
};

// Usage
padding: spacing.md,
marginBottom: spacing.lg,
gap: spacing.sm,
```

## Breakpoint System

### Screen Size Breakpoints
```typescript
const breakpoints = {
  small: 360,   // Small phones (SE, older Android)
  medium: 375,  // Standard phones
  large: 414,   // Plus/Pro Max phones
  xlarge: 768,  // Tablets
};

// Hook for responsive behavior
export function useBreakpoint() {
  const { width } = useWindowDimensions();
  
  return {
    isSmall: width < breakpoints.medium,
    isMedium: width >= breakpoints.medium && width < breakpoints.large,
    isLarge: width >= breakpoints.large && width < breakpoints.xlarge,
    isXLarge: width >= breakpoints.xlarge,
  };
}
```

### Conditional Layouts
```tsx
function ResponsiveLayout() {
  const { isSmall } = useBreakpoint();
  
  return (
    <View style={{
      flexDirection: isSmall ? 'column' : 'row',
      padding: isSmall ? spacing.sm : spacing.lg,
    }}>
      {/* Content */}
    </View>
  );
}
```

## Common Patterns

### 1. Dance Session Timer (Responsive Ring)
```tsx
const RING_SIZE = Math.min(screenWidth * 0.75, 300);
const STROKE_WIDTH = ms(20);
const RADIUS = (RING_SIZE - STROKE_WIDTH) / 2;
```

### 2. Modal with Keyboard
```tsx
<Modal>
  <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
    <View style={{ 
      flex: 1, 
      justifyContent: 'flex-end',
      backgroundColor: 'rgba(0,0,0,0.5)',
    }}>
      <View style={{
        backgroundColor: '#1A0033',
        borderTopLeftRadius: ms(24),
        borderTopRightRadius: ms(24),
        maxHeight: '90%',
        minHeight: vs(200),
      }}>
        <ScrollView>
          {/* Content */}
        </ScrollView>
      </View>
    </View>
  </KeyboardAvoidingView>
</Modal>
```

### 3. Tab Bar Height
```tsx
const TAB_BAR_HEIGHT = vs(60) + (hasNotch ? 34 : 0);
const RAISED_BUTTON_SIZE = ms(56);
```

### 4. Form Input
```tsx
<TextInput
  style={{
    height: vs(48),
    fontSize: fs(16),
    paddingHorizontal: hs(16),
    borderRadius: ms(12),
  }}
  maxFontSizeMultiplier={1.5}
/>
```

## Testing Guidelines

### Device Testing Matrix
1. **iPhone SE (375×667)** - Smallest iOS
2. **iPhone 12/13 (390×844)** - Standard
3. **iPhone 14 Pro Max (430×932)** - Largest
4. **iPad (768×1024)** - Tablet
5. **Small Android (360×640)** - Minimum Android

### Accessibility Testing
1. **iOS**: Settings → Accessibility → Display & Text Size
   - Enable Larger Text
   - Test with slider at maximum
   - Enable Bold Text

2. **Android**: Settings → Accessibility → Font size
   - Set to Largest
   - Enable High Contrast

### Common Issues & Fixes

| Issue | Fix |
|-------|-----|
| Text cut off | Add `numberOfLines` + `adjustsFontSizeToFit` |
| Button text overflows | Use `maxFontSizeMultiplier={1.3}` |
| Submit button hidden | Wrap in ScrollView + KeyboardAvoidingView |
| Cards too wide on tablets | Add `maxWidth: 600` |
| Fixed heights breaking | Replace with `minHeight` + `flex` |
| Images distorted | Use `aspectRatio` instead of fixed height |
| Absolute positioning breaks | Use flex layout with proper alignment |

## Implementation Priority

### Phase 1: Critical Fixes (Do Now)
1. Add SafeAreaView to all screens
2. Replace fixed sizes with scaling functions
3. Make all forms scrollable
4. Add maxFontSizeMultiplier to buttons

### Phase 2: Enhanced Experience
1. Implement breakpoint layouts
2. Add adaptive grids
3. Optimize tablet layouts
4. Fine-tune spacing scale

### Phase 3: Polish
1. Animation scaling
2. Gesture responsiveness
3. Orientation handling
4. Dark mode adjustments

## Code Migration Example

### Before (Fixed Sizes)
```tsx
<View style={{
  width: 375,
  height: 200,
  padding: 20,
  marginBottom: 16,
}}>
  <Text style={{ fontSize: 24 }}>Title</Text>
</View>
```

### After (Responsive)
```tsx
<View style={{
  width: '100%',
  minHeight: vs(200),
  padding: spacing.lg,
  marginBottom: spacing.md,
}}>
  <Heading>Title</Heading>
</View>
```

## Component Library Status

- [x] Responsive utilities implemented
- [x] Safe area handling in place
- [x] Keyboard avoiding views added
- [ ] Need to add maxFontSizeMultiplier to all text
- [ ] Need to implement breakpoint layouts
- [ ] Need to add ScrollView to longer screens
- [ ] Need to test on small devices

## Next Steps

1. Audit all screens for fixed sizes
2. Add ScreenWrapper to remaining screens
3. Test with Large Text enabled
4. Implement adaptive layouts for tablets
5. Add aspect ratios to all images/cards
6. Create responsive component library