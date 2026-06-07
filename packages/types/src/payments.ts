/**
 * Payment types for Click and Payme gateway integrations.
 */

// ── Payment Status Enum ─────────────────────────────────
export type PaymentStatus =
  | 'pending'
  | 'processing'
  | 'completed'
  | 'failed'
  | 'cancelled'
  | 'refunded';

export type PaymentProvider = 'click' | 'payme';

// ── Base Payment Interface ──────────────────────────────
export interface Payment {
  id: string;
  user_id: string;
  order_id: string;
  provider: PaymentProvider;
  amount: number;
  currency: 'UZS';
  status: PaymentStatus;
  provider_transaction_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

// ── Click Integration ───────────────────────────────────
export interface ClickPrepareRequest {
  click_trans_id: number;
  service_id: number;
  click_paydoc_id: number;
  merchant_trans_id: string;
  amount: number;
  action: 0; // prepare
  error: number;
  error_note: string;
  sign_time: string;
  sign_string: string;
}

export interface ClickCompleteRequest extends Omit<ClickPrepareRequest, 'action'> {
  action: 1; // complete
  merchant_prepare_id: number;
}

export interface ClickResponse {
  click_trans_id: number;
  merchant_trans_id: string;
  merchant_prepare_id: number;
  error: number;
  error_note: string;
}

// ── Payme Integration ───────────────────────────────────
export interface PaymeRequest {
  method: string;
  params: {
    id?: string;
    amount?: { amount: number; currency: string };
    account?: { order_id: string };
    time?: number;
    reason?: number;
    from?: number;
    to?: number;
  };
}

export interface PaymeTransaction {
  id: string;
  order_id: string;
  state: -2 | -1 | 0 | 1 | 2; // cancelled_after | cancelled | pending | completed | done
  amount: number;
  create_time: number;
  perform_time: number | null;
  cancel_time: number | null;
  reason: number | null;
}

export interface PaymeResponse {
  result?: unknown;
  error?: {
    code: number;
    message: { en: string; uz: string; ru: string };
    data?: string;
  };
}

// ── Subscription Plans ──────────────────────────────────
export type PlanTier = 'free' | 'standard' | 'premium' | 'enterprise';

export interface SubscriptionPlan {
  id: string;
  tier: PlanTier;
  name_uz: string;
  name_en: string;
  name_ru: string;
  price_monthly: number;
  price_yearly: number;
  features: string[];
  max_courses: number | null;
  max_ai_queries: number | null;
  has_telemedicine: boolean;
  has_priority_support: boolean;
}

export interface UserSubscription {
  id: string;
  user_id: string;
  plan_id: string;
  plan_tier: PlanTier;
  status: 'active' | 'past_due' | 'cancelled' | 'trialing';
  current_period_start: string;
  current_period_end: string;
  cancel_at_period_end: boolean;
  payment_provider: PaymentProvider;
  created_at: string;
}
