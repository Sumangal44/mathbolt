/** Design tokens for the iOS SwiftUI Liquid Glass + Soft Neumorphism theme. */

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
  /** Secondary electric bolt accent. */
  accent: string;
  text: string;
  textInverse: string;
  muted: string;
  success: string;
  successSoft: string;
  error: string;
  errorSoft: string;
  warning: string;
  border: string;
  /** Soft raised shadow (dual-sided neumorphic). */
  shadowUp: string;
  /** Soft pressed / recessed shadow. */
  shadowDown: string;
  /** Hairline used for dividers and chart grid. */
  hairline: string;
  /** Frosted-glass panel overlay (tab bar, toasts). */
  glass: string;
  /** Translucent specular white used for liquid-glass highlights. */
  glassHighlight: string;
  /** Frosted liquid-glass card fill. */
  glassSurface: string;
  /** Multi-stop diagonal liquid-glass sheen gradient. */
  glassGradient: string;
  /** Frosted tinted liquid-glass CTA fill (buttons & hero cards). */
  glassCta: string;
  /** Specular gradient for primary liquid-glass buttons & hero cards. */
  glassCtaGradient: string;
  /** Bright specular rim for primary liquid-glass buttons & hero cards. */
  glassCtaBorder: string;
  /** Crisp 1px specular border for glass-neumorphic cards & pills. */
  glassBorder: string;
  /** Subtle recessed rim for inset wells. */
  insetBorder: string;
  /** Decorative ambient liquid orbs. */
  ambientA: string;
  ambientB: string;
  ambientC: string;
  /** Multiplication chart accents (left factor, multiplier, card border). */
  tableFactor: string;
  tableMultiplier: string;
  tableCardBorder: string;
}

const base = {
  primaryDeep: '#005CE6',
  accent: '#FF9F0A',
  successSoft: 'rgba(36, 180, 126, 0.14)',
  errorSoft: 'rgba(255, 69, 103, 0.14)',
  warning: '#F59E0B',
};

export const lightTheme: Theme = {
  ...base,
  name: 'light',
  bg: '#E8EEF7',
  surface: '#EEF3FA',
  elevated: 'rgba(248, 251, 255, 0.92)',
  inset: '#DDE5F1',
  primary: '#0A84FF',
  primarySoft: '#5AC8FA',
  text: '#141B2D',
  textInverse: '#FFFFFF',
  muted: '#64748B',
  success: '#24B47E',
  error: '#FF4567',
  border: 'rgba(148, 163, 184, 0.24)',
  shadowUp: '8px 8px 18px rgba(163, 177, 198, 0.44), -6px -6px 14px rgba(255, 255, 255, 0.95)',
  shadowDown: 'inset 4px 4px 9px rgba(163, 177, 198, 0.45), inset -4px -4px 9px rgba(255, 255, 255, 0.88)',
  hairline: 'rgba(20, 27, 45, 0.08)',
  glass: 'rgba(244, 248, 255, 0.72)',
  glassHighlight: 'rgba(255, 255, 255, 0.96)',
  glassSurface: 'rgba(245, 249, 255, 0.68)',
  glassGradient:
    'linear-gradient(145deg, rgba(255, 255, 255, 0.88) 0%, rgba(232, 240, 252, 0.56) 55%, rgba(255, 255, 255, 0.74) 100%)',
  glassBorder: 'rgba(255, 255, 255, 0.90)',
  insetBorder: 'rgba(148, 163, 184, 0.28)',
  ambientA: 'rgba(10, 132, 255, 0.22)',
  ambientB: 'rgba(90, 200, 250, 0.24)',
  ambientC: 'rgba(255, 159, 10, 0.13)',
  tableFactor: '#0284C7',
  tableMultiplier: '#D97706',
  tableCardBorder: 'rgba(10, 132, 255, 0.28)',
};

export const darkTheme: Theme = {
  ...base,
  name: 'dark',
  bg: '#131824',
  surface: '#1A2130',
  elevated: 'rgba(30, 38, 56, 0.90)',
  inset: '#0E121C',
  primary: '#3B9EFF',
  primarySoft: '#64D2FF',
  primaryDeep: '#0A7AFF',
  accent: '#FFB340',
  text: '#F1F5FF',
  textInverse: '#0E121C',
  muted: '#94A3B8',
  success: '#32D796',
  successSoft: 'rgba(50, 215, 150, 0.16)',
  error: '#FF647C',
  errorSoft: 'rgba(255, 100, 124, 0.16)',
  warning: '#FBBF24',
  border: 'rgba(255, 255, 255, 0.12)',
  shadowUp: '8px 10px 22px rgba(4, 7, 14, 0.65), -5px -5px 14px rgba(255, 255, 255, 0.055)',
  shadowDown: 'inset 4px 4px 10px rgba(4, 7, 14, 0.68), inset -3px -3px 8px rgba(255, 255, 255, 0.045)',
  hairline: 'rgba(255, 255, 255, 0.09)',
  glass: 'rgba(26, 33, 49, 0.74)',
  glassHighlight: 'rgba(255, 255, 255, 0.18)',
  glassSurface: 'rgba(28, 36, 54, 0.66)',
  glassGradient:
    'linear-gradient(145deg, rgba(255, 255, 255, 0.12) 0%, rgba(28, 36, 54, 0.58) 50%, rgba(100, 210, 255, 0.08) 100%)',
  glassBorder: 'rgba(255, 255, 255, 0.16)',
  insetBorder: 'rgba(255, 255, 255, 0.07)',
  ambientA: 'rgba(59, 158, 255, 0.24)',
  ambientB: 'rgba(100, 210, 255, 0.18)',
  ambientC: 'rgba(255, 179, 64, 0.12)',
  tableFactor: '#38BDF8',
  tableMultiplier: '#FBBF24',
  tableCardBorder: 'rgba(100, 210, 255, 0.26)',
};

export const themes: Record<ThemeName, Theme> = {
  light: lightTheme,
  dark: darkTheme,
};

/** Spacing scale - keeps every screen on the same SwiftUI rhythm. */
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
  sm: 12,
  md: 18,
  lg: 24,
  xl: 30,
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
  base: '220ms cubic-bezier(0.22, 1, 0.36, 1)',
  slow: '340ms cubic-bezier(0.22, 1, 0.36, 1)',
} as const;
