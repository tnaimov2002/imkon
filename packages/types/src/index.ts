/**
 * @imkon/types — Shared type definitions for the IMKON platform.
 *
 * This package exports:
 * - Generated Supabase database types (from `supabase gen types`)
 * - Shared domain types used across apps and packages
 */

// Database types will be generated here after Supabase schema migration
// export type { Database } from './database';

// Common domain types
export type SupportedLanguage = 'uz' | 'uz-cyrl' | 'ru' | 'en';

export type AccountType =
  | 'pwd'
  | 'employer'
  | 'instructor'
  | 'doctor'
  | 'volunteer'
  | 'sponsor'
  | 'admin'
  | 'guardian';

export type DisabilityCategory =
  | 'visual'
  | 'hearing'
  | 'motor'
  | 'cognitive'
  | 'speech'
  | 'chronic_illness';

export type DisabilityGroup = 'I' | 'II' | 'III' | 'child';

export type HighContrastMode = 'off' | 'black_on_white' | 'white_on_black' | 'yellow_on_black';

export type ColorBlindMode = 'off' | 'protanopia' | 'deuteranopia' | 'tritanopia';

export type PreferredInputMethod =
  | 'keyboard'
  | 'voice'
  | 'sign_language'
  | 'switch'
  | 'eye_tracking';
