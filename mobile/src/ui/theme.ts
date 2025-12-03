// Premium Event Management System Theme
// Neo-morphic + Glassmorphism Fusion

export const colors = {
  // Deep Purple + Turquoise Gradient
  primary: '#7C3AED', // Deep Purple
  primaryDark: '#5B21B6',
  primaryLight: '#A78BFA',
  secondary: '#06B6D4', // Turquoise
  secondaryDark: '#0891B2',
  secondaryLight: '#22D3EE',

  // Backgrounds - Transparent/Light for clean modern look
  background: '#FEE2E2', // Darker red/pink as requested
  backgroundGradientStart: '#F8F9FA', // Very light gray
  backgroundGradientEnd: '#FFFFFF', // White

  // Surfaces - Transparent with subtle borders
  surface: '#FFFFFF',
  surfaceAlt: 'transparent',
  surfaceLight: 'rgba(124, 58, 237, 0.03)', // Very subtle primary tint
  surfaceGlow: 'rgba(124, 58, 237, 0.05)',

  // Text - Dark colors for light backgrounds
  text: '#1F2937', // Dark gray for primary text
  textSecondary: '#4B5563', // Medium gray for secondary text
  textMuted: '#9CA3AF', // Light gray for muted text

  // Accents
  success: '#10B981',
  danger: '#EF4444',
  warning: '#F59E0B',

  // Borders & Dividers
  border: 'rgba(0, 0, 0, 0.1)', // Light dark border for light backgrounds
  borderGlow: 'rgba(124, 58, 237, 0.3)',

  // Gradients
  gradient: {
    primary: ['#7C3AED', '#06B6D4'],
    secondary: ['#06B6D4', '#7C3AED'],
    dark: ['#1A0B2E', '#0F0A1F'],
    glow: ['rgba(124, 58, 237, 0.3)', 'rgba(6, 182, 212, 0.3)'],
  },
};

import { rh } from './responsive';

export const spacing = (multiplier: number = 1) => rh(multiplier);

export const radius = {
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  full: 9999,
};

export const shadow = {
  sm: {
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  glow: {
    shadowColor: '#06B6D4',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
};

// Typography (Poppins/Inter style)
import { rf } from './responsive';

export const typography = {
  h1: {
    fontSize: rf(4), // ~32px
    fontWeight: '800' as const,
    letterSpacing: -0.5,
  },
  h2: {
    fontSize: rf(3.5), // ~28px
    fontWeight: '700' as const,
    letterSpacing: -0.3,
  },
  h3: {
    fontSize: rf(3), // ~24px
    fontWeight: '700' as const,
    letterSpacing: 0,
  },
  h4: {
    fontSize: rf(2.5), // ~20px
    fontWeight: '600' as const,
    letterSpacing: 0,
  },
  body: {
    fontSize: rf(2), // ~16px
    fontWeight: '400' as const,
    letterSpacing: 0.2,
  },
  bodyBold: {
    fontSize: rf(2), // ~16px
    fontWeight: '600' as const,
    letterSpacing: 0.2,
  },
  caption: {
    fontSize: rf(1.75), // ~14px
    fontWeight: '400' as const,
    letterSpacing: 0.3,
  },
  small: {
    fontSize: rf(1.5), // ~12px
    fontWeight: '400' as const,
    letterSpacing: 0.4,
  },
};

// Glassmorphism effect
export const glassmorphism = {
  backgroundColor: 'rgba(255, 255, 255, 0.05)',
  borderWidth: 1,
  borderColor: 'rgba(255, 255, 255, 0.1)',
  backdropFilter: 'blur(10px)',
};
