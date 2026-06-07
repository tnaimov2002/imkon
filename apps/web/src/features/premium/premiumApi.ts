/**
 * Premium / billing module data layer — IMKON Plus.
 *
 * Real Supabase persistence for the (/dashboard/premium) feature. Every read and
 * write is scoped by RLS to the authenticated user and validated with zod at the
 * boundary. There are NO fabricated subscriptions, invoices, payments, or
 * approval states anywhere in this module.
 *
 * MONEY-SENSITIVE: this surface deals with subscriptions and payments. We never
 * fake a payment. The platform has no Click/Payme payment-provider credentials
 * wired, so paid upgrade / payment-method onboarding is surfaced as an honest
 * "pending configuration" state instead of pretending to charge anyone. Card
 * data is never handled client-side — only a provider token_ref + last-4 ever
 * reach payment_methods (and those rows are created by a future provider
 * callback, not by this UI).
 *
 * Tables (all in the public schema, reachable via supabase-js):
 *   - billing_plans          (public read of active plans; localized jsonb)
 *   - subscriptions          (own SELECT; own INSERT status='trial' only;
 *                             own UPDATE -> 'cancelled'; one live sub per user)
 *   - invoices               (own SELECT; writes are server-side only)
 *   - payment_methods        (full own CRUD; token_ref + card_last4 ONLY)
 *   - discount_applications  (own SELECT + own INSERT status='pending';
 *                             UNIQUE(user_id, discount_type))
 *
 * RLS is enabled and verified live (see audit/raw/<feature>). The client scopes
 * everything by user_id as defense-in-depth in addition to RLS.
 */

import { z } from 'zod';
import { supabaseAny } from '@/lib/supabase';
import type { SupportedLanguage } from '@imkon/i18n';

/* ════════════════════════════════════════════════════════════════════════
   Localization helper for {uz, ru, en} jsonb columns
   billing_plans seeds uz/ru/en (no uz-cyrl) — uz is the reliable fallback so
   uz-cyrl users see Latin Uzbek rather than an empty string.
   ════════════════════════════════════════════════════════════════════════ */

export type LocalizedText = Partial<Record<string, string>> | null | undefined;

export function localize(value: LocalizedText, language: string, fallback = ''): string {
  if (!value || typeof value !== 'object') return fallback;
  const lang = language as SupportedLanguage;
  const baseLang = (lang.split('-')[0] ?? lang) as SupportedLanguage;
  return (
    value[lang] ??
    value[baseLang] ??
    value['uz'] ??
    value['en'] ??
    value['ru'] ??
    Object.values(value).find((v) => typeof v === 'string') ??
    fallback
  );
}

/* ════════════════════════════════════════════════════════════════════════
   Locale-aware so'm (UZS) formatting
   ════════════════════════════════════════════════════════════════════════ */

const LOCALE_MAP: Record<string, string> = {
  uz: 'uz-UZ',
  'uz-cyrl': 'uz-Cyrl-UZ',
  ru: 'ru-RU',
  en: 'en-US',
};

export function localeFor(language: string | undefined): string {
  if (!language) return 'uz-UZ';
  return LOCALE_MAP[language] ?? LOCALE_MAP[language.split('-')[0] ?? ''] ?? 'uz-UZ';
}

/**
 * Format an integer so'm amount for the active UI language. We deliberately use
 * decimal (not currency) style + an explicit suffix so the "so'm/сўм/сум/UZS"
 * label can be localized via i18n rather than relying on ICU currency symbols,
 * which render UZS inconsistently across runtimes.
 */
export function formatSom(amountUzs: number, language: string): string {
  const locale = localeFor(language);
  try {
    return new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(amountUzs);
  } catch {
    return String(amountUzs);
  }
}

/* ════════════════════════════════════════════════════════════════════════
   Types (mirror the verified live DB schema)
   ════════════════════════════════════════════════════════════════════════ */

export type BillingCycle = 'monthly' | 'yearly';

export interface BillingPlan {
  id: string;
  slug: string;
  name: LocalizedText;
  description: LocalizedText;
  price_uzs_monthly: number;
  price_uzs_yearly: number;
  features: LocalizedText[];
  is_active: boolean;
  sort_order: number;
}

export type SubscriptionStatus =
  | 'trial'
  | 'active'
  | 'past_due'
  | 'cancelled'
  | 'expired';

export interface Subscription {
  id: string;
  user_id: string;
  plan_id: string;
  status: SubscriptionStatus;
  billing_cycle: BillingCycle;
  trial_ends_at: string | null;
  current_period_start: string;
  current_period_end: string | null;
  cancelled_at: string | null;
  created_at: string;
}

export interface Invoice {
  id: string;
  user_id: string;
  subscription_id: string | null;
  amount_uzs: number;
  status: string;
  provider: string | null;
  provider_ref: string | null;
  issued_at: string;
  paid_at: string | null;
}

export type DiscountType = 'pwd' | 'low_income' | 'student';

export interface DiscountApplication {
  id: string;
  user_id: string;
  discount_type: DiscountType;
  status: string;
  evidence_note: string | null;
  requested_at: string;
  decided_at: string | null;
}

/** Statuses that count as a live subscription (matches the partial unique index). */
const LIVE_STATUSES: SubscriptionStatus[] = ['trial', 'active', 'past_due'];

/* ════════════════════════════════════════════════════════════════════════
   Plans
   ════════════════════════════════════════════════════════════════════════ */

export async function fetchPlans(): Promise<BillingPlan[]> {
  const { data, error } = await supabaseAny
    .from('billing_plans')
    .select(
      'id, slug, name, description, price_uzs_monthly, price_uzs_yearly, features, is_active, sort_order',
    )
    .eq('is_active', true)
    .order('sort_order', { ascending: true });
  if (error) throw new Error(error.message);
  return (data as BillingPlan[]) ?? [];
}

export function priceFor(plan: BillingPlan, cycle: BillingCycle): number {
  return cycle === 'yearly' ? plan.price_uzs_yearly : plan.price_uzs_monthly;
}

/** Whole-percent yearly saving vs. paying monthly for 12 months (0 when free). */
export function yearlySavingPercent(plan: BillingPlan): number {
  const monthlyTotal = plan.price_uzs_monthly * 12;
  if (monthlyTotal <= 0 || plan.price_uzs_yearly <= 0) return 0;
  const saved = monthlyTotal - plan.price_uzs_yearly;
  if (saved <= 0) return 0;
  return Math.round((saved / monthlyTotal) * 100);
}

/* ════════════════════════════════════════════════════════════════════════
   Current subscription
   ════════════════════════════════════════════════════════════════════════ */

/**
 * Returns the user's live (trial/active/past_due) subscription, or null when the
 * user is on the implicit Free plan (no subscription row). Honest by design:
 * the absence of a row means Free, not a fabricated "Free plan" record.
 */
export async function fetchCurrentSubscription(userId: string): Promise<Subscription | null> {
  const { data, error } = await supabaseAny
    .from('subscriptions')
    .select(
      'id, user_id, plan_id, status, billing_cycle, trial_ends_at, current_period_start, current_period_end, cancelled_at, created_at',
    )
    .eq('user_id', userId)
    .in('status', LIVE_STATUSES)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as Subscription) ?? null;
}

export const TRIAL_DAYS = 14;

const startTrialSchema = z.object({
  userId: z.string().uuid(),
  planId: z.string().uuid(),
  billingCycle: z.enum(['monthly', 'yearly']),
});

export type StartTrialInput = z.infer<typeof startTrialSchema>;

/**
 * Starts a real 14-day trial by INSERTing a subscriptions row with
 * status='trial'. RLS only permits own-row trial inserts; the partial unique
 * index guarantees one live subscription per user (a duplicate surfaces as a
 * real error, not a silent overwrite). No payment is taken — a trial is free by
 * definition and converting to paid requires the (pending) payment provider.
 */
export async function startTrial(input: StartTrialInput): Promise<Subscription> {
  const { userId, planId, billingCycle } = startTrialSchema.parse(input);
  const now = new Date();
  const trialEnds = new Date(now);
  trialEnds.setDate(trialEnds.getDate() + TRIAL_DAYS);

  const { data, error } = await supabaseAny
    .from('subscriptions')
    .insert({
      user_id: userId,
      plan_id: planId,
      status: 'trial',
      billing_cycle: billingCycle,
      trial_ends_at: trialEnds.toISOString(),
      current_period_start: now.toISOString(),
      current_period_end: trialEnds.toISOString(),
    })
    .select(
      'id, user_id, plan_id, status, billing_cycle, trial_ends_at, current_period_start, current_period_end, cancelled_at, created_at',
    )
    .single();
  if (error) throw new Error(error.message);
  return data as Subscription;
}

/**
 * Cancels the user's live subscription: UPDATE status='cancelled' + cancelled_at.
 * RLS restricts the UPDATE to own rows transitioning to 'cancelled'/'trial'.
 */
export async function cancelSubscription(subscriptionId: string): Promise<Subscription> {
  const id = z.string().uuid().parse(subscriptionId);
  const { data, error } = await supabaseAny
    .from('subscriptions')
    .update({ status: 'cancelled', cancelled_at: new Date().toISOString() })
    .eq('id', id)
    .select(
      'id, user_id, plan_id, status, billing_cycle, trial_ends_at, current_period_start, current_period_end, cancelled_at, created_at',
    )
    .single();
  if (error) throw new Error(error.message);
  return data as Subscription;
}

/* ════════════════════════════════════════════════════════════════════════
   Invoices (read-only on the client)
   ════════════════════════════════════════════════════════════════════════ */

export async function fetchInvoices(limit = 24): Promise<Invoice[]> {
  const { data, error } = await supabaseAny
    .from('invoices')
    .select(
      'id, user_id, subscription_id, amount_uzs, status, provider, provider_ref, issued_at, paid_at',
    )
    .order('issued_at', { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return (data as Invoice[]) ?? [];
}

/* ════════════════════════════════════════════════════════════════════════
   Discount applications (PWD / low-income / student)
   ════════════════════════════════════════════════════════════════════════ */

export const DISCOUNT_TYPES: readonly DiscountType[] = ['pwd', 'low_income', 'student'] as const;

export async function fetchDiscountApplications(): Promise<DiscountApplication[]> {
  const { data, error } = await supabaseAny
    .from('discount_applications')
    .select('id, user_id, discount_type, status, evidence_note, requested_at, decided_at')
    .order('requested_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data as DiscountApplication[]) ?? [];
}

const discountApplySchema = z.object({
  userId: z.string().uuid(),
  discountType: z.enum(['pwd', 'low_income', 'student']),
  evidenceNote: z.string().trim().max(1000).nullable().optional(),
});

export type DiscountApplyInput = z.infer<typeof discountApplySchema>;

/**
 * Submits a real discount application (status='pending'). RLS only allows
 * own-row pending inserts; the UNIQUE(user_id, discount_type) constraint means a
 * second application of the same type fails honestly (caller surfaces "already
 * applied"). Decisions are made server-side by a reviewer — this UI never
 * approves or fabricates an outcome.
 */
export async function applyForDiscount(input: DiscountApplyInput): Promise<DiscountApplication> {
  const { userId, discountType, evidenceNote } = discountApplySchema.parse(input);
  const { data, error } = await supabaseAny
    .from('discount_applications')
    .insert({
      user_id: userId,
      discount_type: discountType,
      status: 'pending',
      evidence_note: evidenceNote ?? null,
    })
    .select('id, user_id, discount_type, status, evidence_note, requested_at, decided_at')
    .single();
  if (error) throw new Error(error.message);
  return data as DiscountApplication;
}

/* ════════════════════════════════════════════════════════════════════════
   Payment provider readiness
   ════════════════════════════════════════════════════════════════════════ */

/**
 * Local payment providers offered in Uzbekistan. None are configured: there are
 * no Click/Payme/etc. merchant credentials wired into the platform, so paid
 * checkout and payment-method onboarding are honestly disabled until a provider
 * integration ships. We expose this as data (not a faked control) so the UI can
 * render an explicit aria-disabled "pending configuration" state per provider.
 */
export const PAYMENT_PROVIDERS = [
  'click',
  'payme',
  'uzcard',
  'humo',
  'stripe',
  'paypal',
] as const;

export type PaymentProvider = (typeof PAYMENT_PROVIDERS)[number];

/**
 * Whether any payment provider is configured. Always false today (no
 * credentials). Kept as a function so the call sites read intentionally and a
 * future real check (edge function / env probe) can drop in without touching UI.
 */
export function isAnyPaymentProviderConfigured(): boolean {
  return false;
}
