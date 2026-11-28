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
  primaryDeep: '#4451C7',
  accent: '#F59E0B',
  successSoft: 'rgba(36, 180, 126, 0.14)',
  errorSoft: 'rgba(255, 69, 103, 0.14)',
  warning: '#F59E0B',
};

export const lightTheme: Theme = {
  ...base,
  name: 'light',
  bg: '#E6ECF5',
  surface: '#ECF1F8',
  elevated: 'rgba(246, 249, 255, 0.92)',
  inset: '#DCE3EE',
  primary: '#5C6AE8',
  primarySoft: '#8A94FF',
  text: '#161C2E',
  textInverse: '#FFFFFF',
  muted: '#647087',
  success: '#24B47E',
  error: '#F44369',
  border: 'rgba(148, 163, 184, 0.24)',
  shadowUp: '8px 8px 18px rgba(158, 173, 198, 0.45), -6px -6px 14px rgba(255, 255, 255, 0.96)',
  shadowDown: 'inset 4px 4px 9px rgba(158, 173, 198, 0.46), inset -4px -4px 9px rgba(255, 255, 255, 0.90)',
  hairline: 'rgba(22, 28, 46, 0.08)',
  glass: 'rgba(244, 247, 254, 0.74)',
  glassHighlight: 'rgba(255, 255, 255, 0.96)',
  glassSurface: 'rgba(246, 249, 255, 0.68)',
  glassGradient:
    'linear-gradient(145deg, rgba(255, 255, 255, 0.90) 0%, rgba(232, 238, 250, 0.56) 55%, rgba(255, 255, 255, 0.76) 100%)',
  glassCta: 'rgba(236, 241, 253, 0.80)',
  glassCtaGradient:
    'linear-gradient(145deg, rgba(255, 255, 255, 0.96) 0%, rgba(226, 232, 250, 0.76) 52%, rgba(236, 242, 255, 0.88) 100%)',
  glassCtaBorder: 'rgba(255, 255, 255, 0.96)',
  glassBorder: 'rgba(255, 255, 255, 0.92)',
  insetBorder: 'rgba(148, 163, 184, 0.26)',
  ambientA: 'rgba(92, 106, 232, 0.16)',
  ambientB: 'rgba(138, 148, 255, 0.18)',
  ambientC: 'rgba(36, 180, 126, 0.11)',
  tableFactor: '#4F5BD5',
  tableMultiplier: '#D97706',
  tableCardBorder: 'rgba(92, 106, 232, 0.25)',
};

export const darkTheme: Theme = {
  ...base,
  name: 'dark',
  bg: '#141822',
  surface: '#1C212F',
  elevated: 'rgba(30, 36, 52, 0.90)',
  inset: '#0F131C',
  primary: '#8F9BFF',
  primarySoft: '#B1BAFF',
  primaryDeep: '#6775EB',
  accent: '#FFB340',
  text: '#F2F5FF',
  textInverse: '#0F131C',
  muted: '#94A0B8',
  success: '#32D796',
  successSoft: 'rgba(50, 215, 150, 0.16)',
  error: '#FF647C',
  errorSoft: 'rgba(255, 100, 124, 0.16)',
  border: 'rgba(255, 255, 255, 0.12)',
  shadowUp: '8px 10px 22px rgba(4, 6, 12, 0.68), -5px -5px 14px rgba(255, 255, 255, 0.06)',
  shadowDown: 'inset 4px 4px 10px rgba(4, 6, 12, 0.72), inset -3px -3px 8px rgba(255, 255, 255, 0.045)',
  hairline: 'rgba(255, 255, 255, 0.09)',
  glass: 'rgba(28, 34, 49, 0.74)',
  glassHighlight: 'rgba(255, 255, 255, 0.18)',
  glassSurface: 'rgba(30, 36, 52, 0.66)',
  glassGradient:
    'linear-gradient(145deg, rgba(255, 255, 255, 0.12) 0%, rgba(30, 36, 52, 0.58) 50%, rgba(143, 155, 255, 0.08) 100%)',
  glassCta: 'rgba(40, 48, 68, 0.78)',
  glassCtaGradient:
    'linear-gradient(145deg, rgba(255, 255, 255, 0.20) 0%, rgba(40, 48, 68, 0.70) 52%, rgba(143, 155, 255, 0.16) 100%)',
  glassCtaBorder: 'rgba(255, 255, 255, 0.24)',
  glassBorder: 'rgba(255, 255, 255, 0.16)',
  insetBorder: 'rgba(255, 255, 255, 0.07)',
  ambientA: 'rgba(143, 155, 255, 0.18)',
  ambientB: 'rgba(100, 210, 255, 0.12)',
  ambientC: 'rgba(255, 179, 64, 0.10)',
  tableFactor: '#8F9BFF',
  tableMultiplier: '#FBBF24',
  tableCardBorder: 'rgba(143, 155, 255, 0.26)',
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
