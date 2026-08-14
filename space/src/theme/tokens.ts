/**
 * Space design tokens.
 *
 * Single source of truth for color, type, spacing, radius and motion.
 * Dark-first, restrained, cinematic. One accent only.
 */

export const color = {
  // Backgrounds
  bg: '#0A0A0D',
  bgElevated: '#131318',
  surface: '#17171D',
  surfaceRaised: '#1E1E26',
  surfaceOverlay: 'rgba(10, 10, 13, 0.86)',

  // Borders / separators
  border: '#26262F',
  borderSubtle: '#1C1C22',
  borderFocus: '#8B7CFF',

  // Text
  textPrimary: '#F3F2F0',
  textSecondary: '#9E9DA8',
  textTertiary: '#6B6A75',
  textDisabled: '#4A4A53',
  textOnAccent: '#0A0A0D',

  // Accent — single restrained atmospheric violet
  accent: '#8B7CFF',
  accentDim: '#5B4FCF',
  accentSoft: 'rgba(139, 124, 255, 0.16)',
  accentSoftStrong: 'rgba(139, 124, 255, 0.28)',

  // Semantic
  success: '#5FD9A5',
  warning: '#E8B95C',
  danger: '#E8697A',
  dangerSoft: 'rgba(232, 105, 122, 0.16)',

  // Layer meter / activity
  meterLow: '#5B4FCF',
  meterHigh: '#8B7CFF',

  transparent: 'transparent',
} as const;

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
  huge: 64,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

export const type = {
  display: { fontSize: 40, lineHeight: 46, fontWeight: '600' as const, letterSpacing: -0.5 },
  title: { fontSize: 26, lineHeight: 32, fontWeight: '600' as const, letterSpacing: -0.3 },
  headline: { fontSize: 20, lineHeight: 26, fontWeight: '600' as const, letterSpacing: -0.1 },
  body: { fontSize: 16, lineHeight: 22, fontWeight: '400' as const, letterSpacing: 0 },
  bodyStrong: { fontSize: 16, lineHeight: 22, fontWeight: '600' as const, letterSpacing: 0 },
  label: { fontSize: 14, lineHeight: 18, fontWeight: '500' as const, letterSpacing: 0.1 },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '500' as const, letterSpacing: 0.2 },
  overline: { fontSize: 11, lineHeight: 14, fontWeight: '600' as const, letterSpacing: 1.2 },
  numeric: { fontSize: 15, lineHeight: 18, fontWeight: '600' as const, letterSpacing: 0.2 },
} as const;

export const motion = {
  fast: 120,
  base: 220,
  slow: 420,
  atmospheric: 900,
} as const;

export const hitSlop = { top: 10, bottom: 10, left: 10, right: 10 };

export const layout = {
  minTouchTarget: 44,
  playButtonSize: 132,
  maxContentWidth: 720,
};

export const shadow = {
  raised: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 24,
    elevation: 8,
  },
  floating: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 4,
  },
} as const;
