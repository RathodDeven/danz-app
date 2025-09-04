// DANZ Design System - Beautiful, cohesive UI/UX with Responsive Scaling
import { Dimensions } from 'react-native';
import { 
  responsiveFontSize, 
  responsiveSpacing, 
  componentSizes, 
  layoutMetrics,
  scale,
  verticalScale 
} from './responsive';

const { width, height } = Dimensions.get('window');

export const designSystem = {
  // Enhanced Color Palette
  colors: {
    // Primary Colors
    primary: '#FF6EC7',      // Neon Pink
    primaryDark: '#E854B1',
    primaryLight: '#FFB3E0',
    
    secondary: '#B967FF',    // Neon Purple
    secondaryDark: '#9B42F5',
    secondaryLight: '#D4A5FF',
    
    // Accent Colors
    accent: '#01FFF7',       // Cyan
    accentYellow: '#FFE66D', // Warm Yellow
    accentGreen: '#00FF88',  // Neon Green
    
    // Background Colors
    background: '#0A0A0F',
    backgroundSecondary: '#12121A',
    surface: '#1A1A25',
    surfaceLight: '#232330',
    
    // Text Colors
    text: '#FFFFFF',
    textSecondary: '#B8B8C8',
    textTertiary: '#7A7A8E',
    textInverse: '#0A0A0F',
    
    // Semantic Colors
    success: '#00FF88',
    warning: '#FFE66D',
    error: '#FF4757',
    info: '#01FFF7',
    
    // Gradient Colors
    gradients: {
      primary: ['#FF6EC7', '#B967FF'] as readonly [string, string],
      secondary: ['#B967FF', '#01FFF7'] as readonly [string, string],
      success: ['#00FF88', '#01FFF7'] as readonly [string, string],
      fire: ['#FF6EC7', '#FFE66D'] as readonly [string, string],
      cosmic: ['#B967FF', '#FF6EC7', '#01FFF7'] as readonly [string, string, string],
      dark: ['#1A1A25', '#0A0A0F'] as readonly [string, string],
    },
    
    // Overlay
    overlay: 'rgba(0, 0, 0, 0.5)',
    overlayLight: 'rgba(255, 255, 255, 0.1)',
  },
  
  // Typography - Responsive
  typography: {
    fontFamily: {
      regular: 'System',
      medium: 'System',
      semibold: 'System',
      bold: 'System',
      black: 'System',
    },
    fontSize: responsiveFontSize, // Now using responsive font sizes
    lineHeight: {
      tight: 1.2,
      normal: 1.5,
      relaxed: 1.75,
    },
    letterSpacing: {
      tight: -0.5,
      normal: 0,
      wide: 0.5,
      wider: 1,
      widest: 2,
    },
  },
  
  // Spacing System - Responsive
  spacing: responsiveSpacing, // Now using responsive spacing
  
  // Border Radius - Responsive
  borderRadius: {
    xs: scale(4),
    sm: scale(8),
    md: scale(12),
    lg: scale(16),
    xl: scale(24),
    xxl: scale(32),
    full: 999,
  },
  
  // Shadows
  shadows: {
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 2,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 8,
      elevation: 4,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.2,
      shadowRadius: 16,
      elevation: 8,
    },
    xl: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.25,
      shadowRadius: 24,
      elevation: 12,
    },
    glow: {
      shadowColor: '#FF6EC7',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.5,
      shadowRadius: 20,
      elevation: 0,
    },
  },
  
  // Animation
  animation: {
    duration: {
      instant: 100,
      fast: 200,
      normal: 300,
      slow: 500,
      slower: 800,
    },
    easing: {
      linear: [0, 0, 1, 1],
      easeIn: [0.42, 0, 1, 1],
      easeOut: [0, 0, 0.58, 1],
      easeInOut: [0.42, 0, 0.58, 1],
      bounce: [0.68, -0.55, 0.265, 1.55],
    },
  },
  
  // Layout - Responsive
  layout: {
    screenWidth: width,
    screenHeight: height,
    isSmallDevice: layoutMetrics.isSmallDevice,
    isProMax: layoutMetrics.isProMax,
    contentPadding: layoutMetrics.contentPadding,
    cardPadding: componentSizes.cardPadding,
    tabBarHeight: componentSizes.tabBarHeight,
    headerHeight: componentSizes.headerHeight,
  },
  
  // Z-Index
  zIndex: {
    base: 0,
    dropdown: 100,
    sticky: 200,
    overlay: 300,
    modal: 400,
    popover: 500,
    tooltip: 600,
    toast: 700,
  },
  
  // Component Sizes - Responsive
  components: componentSizes,
};

// Helper functions for consistent styling
export const createGradient = (colors: string[], start = { x: 0, y: 0 }, end = { x: 1, y: 1 }) => ({
  colors,
  start,
  end,
});

export const createShadow = (type: keyof typeof designSystem.shadows) => 
  designSystem.shadows[type];

export const hexToRgba = (hex: string, alpha: number): string => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

export default designSystem;