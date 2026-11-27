/** Design tokens for the Premium Soft Neumorphism + Glassmorphism language. */

export type ThemeName = 'light' | 'dark';

export interface Theme {
  name: ThemeName;
  /** App background. */
  bg: string;
  /** Primary card surface. */
  surface: string;
  /** Raised / elevated surface (sheets, keypad, tab bar). */
  elevated: string;
  /** Recessed surface (input wells, insets). */
  inset: string;
  primary: string;
  primarySoft: string;
  primaryDeep: string;
  text: string;
  textInverse: string;
  muted: string;
  success: string;
  successSoft: string;
  error: string;
  errorSoft: string;
  warning: string;
  border: string;
  /** Soft raised shadow (neumorphic). */
  shadowUp: string;
  /** Soft pressed shadow. */
  shadowDown: string;
  /** Hairline used for dividers and chart grid. */
  hairline: string;
  /** Frosted-glass panel overlay. */
  glass: string;
  /** Translucent white used for glass highlights. */
  glassHighlight: string;
  /** Frosted glass card fill. */
  glassSurface: string;
  /** Diagonal glass sheen gradient. */
  glassGradient: string;
  /** Crisp 1px specular border for glass-neumorphic cards & pills. */
  glassBorder: string;
  /** Subtle recessed rim for inset wells. */
  insetBorder: string;
  /** Decorative ambient blob colours. */
  ambientA: string;
  ambientB: string;
  ambientC: string;
  /** Multiplication chart accents (left factor, multiplier, card border). */
  tableFactor: string;
  tableMultiplier: string;
  tableCardBorder: string;
}

const base = {
  primaryDeep: '#4C3FCB',
  successSoft: '#E4F7EF',
  errorSoft: '#FDEAEE',
  warning: '#E9A23B',
};

export const lightTheme: Theme = {
  ...base,
  name: 'light',
  bg: '#F3F5FA',
  surface: '#FFFFFF',
  elevated: '#FFFFFF',
  inset: '#EAECF5',
  primary: '#6759E8',
  primarySoft: '#8B80F9',
  text: '#20243A',
  textInverse: '#FFFFFF',
  muted: '#8990A5',
  success: '#28B982',
  error: '#F06478',
  border: '#E4E7F2',
  shadowUp: '0 10px 24px rgba(43, 48, 92, 0.08), -4px -4px 12px rgba(255, 255, 255, 0.92)',
  shadowDown: 'inset 3px 3px 8px rgba(43, 48, 92, 0.10), inset -3px -3px 8px rgba(255, 255, 255, 0.78)',
  hairline: 'rgba(32, 36, 58, 0.08)',
  glass: 'rgba(255, 255, 255, 0.80)',
  glassHighlight: 'rgba(255, 255, 255, 0.92)',
  glassSurface: 'rgba(255, 255, 255, 0.82)',
  glassGradient: 'linear-gradient(155deg, rgba(255, 255, 255, 0.94), rgba(244, 247, 255, 0.76))',
  glassBorder: 'rgba(255, 255, 255, 0.88)',
  insetBorder: 'rgba(43, 48, 92, 0.08)',
  ambientA: 'rgba(103, 89, 232, 0.18)',
  ambientB: 'rgba(139, 128, 249, 0.15)',
  ambientC: 'rgba(40, 185, 130, 0.10)',
  tableFactor: '#0099D6',
  tableMultiplier: '#E08600',
  tableCardBorder: 'rgba(14, 165, 233, 0.32)',
};

export const darkTheme: Theme = {
  ...base,
  name: 'dark',
  bg: '#10121C',
  surface: '#1C2030',
  elevated: '#252B3D',
  inset: '#151826',
  primary: '#A69BFF',
  primarySoft: '#8B80F9',
  primaryDeep: '#7A6DF0',
  text: '#F5F5FC',
  textInverse: '#14161F',
  muted: '#969DB3',
  success: '#3FD19B',
  successSoft: 'rgba(63, 209, 155, 0.14)',
  error: '#FF7E92',
  errorSoft: 'rgba(255, 126, 146, 0.14)',
  border: 'rgba(255, 255, 255, 0.10)',
  shadowUp: '0 12px 28px rgba(0, 0, 0, 0.46), -3px -3px 10px rgba(166, 155, 255, 0.06)',
  shadowDown: 'inset 3px 3px 10px rgba(0, 0, 0, 0.50), inset -2px -2px 8px rgba(255, 255, 255, 0.04)',
  hairline: 'rgba(255, 255, 255, 0.08)',
  glass: 'rgba(28, 33, 52, 0.84)',
  glassHighlight: 'rgba(255, 255, 255, 0.14)',
  glassSurface: 'rgba(28, 32, 48, 0.80)',
  glassGradient: 'linear-gradient(155deg, rgba(42, 48, 72, 0.86), rgba(23, 27, 42, 0.78))',
  glassBorder: 'rgba(255, 255, 255, 0.13)',
  insetBorder: 'rgba(255, 255, 255, 0.06)',
  ambientA: 'rgba(166, 155, 255, 0.18)',
  ambientB: 'rgba(103, 89, 232, 0.15)',
  ambientC: 'rgba(63, 209, 155, 0.10)',
  tableFactor: '#38BDF8',
  tableMultiplier: '#FBBF24',
  tableCardBorder: 'rgba(56, 189, 248, 0.28)',
};

export const themes: Record<ThemeName, Theme> = {
  light: lightTheme,
  dark: darkTheme,
};

/** Spacing scale - keeps every screen on the same rhythm. */
export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  xxxl: 40,
} as const;

export const radius = {
  sm: 10,
  md: 16,
  lg: 22,
  xl: 28,
  pill: 999,
} as const;

export const font = {
  hero: 44,
  title: 30,
  h1: 24,
  h2: 20,
  body: 16,
  small: 14,
  tiny: 12,
} as const;

/** One shared transition definition for micro-interactions. */
export const motion = {
  fast: '120ms ease-out',
  base: '200ms cubic-bezier(0.22, 1, 0.36, 1)',
  slow: '320ms cubic-bezier(0.22, 1, 0.36, 1)',
} as const;
