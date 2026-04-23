/**
 * @imkon/types — Shared type definitions for the IMKON platform.
 *
 * This package exports:
 * - Generated Supabase database types (from `supabase gen types`)
 * - Shared domain types used across apps and packages
 */

// Database types — re-generated on each schema change
export type { Database } from './database';

// Re-export utility types from database
export type { Json, Tables, TablesInsert, TablesUpdate, Enums } from './database';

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

// Supplementary types for recent migrations + Edge Functions
export type {
  Institution,
  Course,
  Vacancy,
  HealthRecord,
  RecoveryPlan,
  SupportRequest,
  Event,
  PlatformStatistic,
  Podcast,
  ResearchProject,
  EmploymentChatRequest,
  EmploymentChatResponse,
  VitekAnalysisRequest,
  VitekAnalysisResponse,
} from './supplementary';

// Payment gateway types (Click, Payme)
export type {
  Payment,
  PaymentStatus,
  PaymentProvider,
  ClickPrepareRequest,
  ClickCompleteRequest,
  ClickResponse,
  PaymeRequest,
  PaymeTransaction,
  PaymeResponse,
  SubscriptionPlan,
  UserSubscription,
  PlanTier,
} from './payments';

// Government API types (MyGov.uz, E-Imzo)
export type {
  MyGovOAuthConfig,
  MyGovToken,
  MyGovUser,
  EImzoConfig,
  EImzoCertificate,
  EImzoSignRequest,
  EImzoSignature,
  EImzoVerifyResult,
  GovStatisticsReport,
} from './government';
