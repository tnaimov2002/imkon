/**
 * IMKON Mobile — Design Tokens
 */
export const COLORS = {
  // Primary brand
  primary: '#1d4ed8',
  primaryLight: '#dbeafe',
  primaryDark: '#1e40af',

  // Module themes
  recovery: '#059669',
  recoveryLight: '#d1fae5',
  oila: '#7c3aed',
  oilaLight: '#ede9fe',
  bolalar: '#0d9488',
  bolalarLight: '#ccfbf1',
  mentor: '#d97706',
  mentorLight: '#fef3c7',

  // Neutrals
  bg: '#f8fafc',
  card: '#ffffff',
  border: '#e5e7eb',
  text: '#111827',
  textSecondary: '#6b7280',
  textMuted: '#9ca3af',

  // Status
  success: '#16a34a',
  warning: '#d97706',
  danger: '#dc2626',

  // Gradients (typed for LinearGradient)
  gradientPrimary: ['#1d4ed8', '#3b82f6'] as [string, string],
  gradientRecovery: ['#059669', '#10b981'] as [string, string],
  gradientOila: ['#7c3aed', '#8b5cf6'] as [string, string],
  gradientMentor: ['#d97706', '#ea580c', '#e11d48'] as [string, string, string],
  gradientBolalar: ['#0d9488', '#14b8a6'] as [string, string],
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 999,
} as const;

export const FONTS = {
  body: 14,
  bodySm: 12,
  bodyXs: 11,
  h1: 28,
  h2: 22,
  h3: 18,
  h4: 16,
} as const;

export const SHADOWS = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
} as const;
