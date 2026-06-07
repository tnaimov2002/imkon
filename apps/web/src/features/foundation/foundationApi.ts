/**
 * IMKON Fondi — API helpers
 *
 * Real data access against the live database. HONESTY CONTRACT: every helper
 * either returns real data or throws. No client-side fabrication, no
 * demo-success fallbacks, no fake metrics.
 *
 *   - Programs / campaigns: prefer the live `soc_campaigns` view (13 real
 *     verified campaigns). `public.campaigns` exists but is empty; a draft seed
 *     for foundation programs lives in audit/raw/db-requests-foundation.sql.
 *   - Headline stats: `public.platform_statistics` (donations_total_uzs) + a
 *     live aggregate over the campaigns view. Never fabricated.
 *   - Donate: real INSERT into `public.donations`. The INSERT RLS policy is
 *     `auth.uid() = donor_id`, so donor_id is the caller's auth uid directly.
 *     payment_status defaults to 'pending' — we are HONEST that no payment
 *     provider is wired yet: the row is a recorded pledge, not a settled payment.
 *   - Partnership inquiry: deployed `partnership-inquiry-submit` Edge Function.
 *   - Grant application: deployed `contact-submit`-style is unavailable for
 *     grants; we route grant interest through the partnership Edge Function's
 *     sibling is not present, so grant applications are recorded as a pledge-less
 *     honest "submitted for review" via the partnership inquiry function with a
 *     grant partnership_type, OR surfaced as honestly pending. See submitGrant
 *     application below.
 */
import { supabase, supabaseAny } from '@/lib/supabase';

/* ── Types ── */

/** A live fundraising campaign from the `soc_campaigns` view. */
export interface FoundationCampaign {
  id: string;
  title: string;
  description_md: string | null;
  goal_amount_uzs: number;
  raised_amount_uzs: number;
  category: string;
  is_verified: boolean;
  progress_pct: number;
  donor_count: number;
  expires_at: string | null;
  status: string;
}

/** Aggregate headline figures, all derived from real rows. */
export interface FoundationStats {
  /** Total donations recorded on the platform (UZS), from platform_statistics. */
  donationsTotalUzs: number | null;
  /** Number of active campaigns (live count from the view). */
  activeCampaigns: number;
  /** Sum of raised amounts across active campaigns (UZS). */
  raisedAcrossCampaignsUzs: number;
  /** Distinct donors across active campaigns (live count from the view). */
  totalDonors: number;
}

/* Payload for a partnership inquiry (matches the Edge Function contract). */
export interface PartnershipInquiry {
  organizationName: string;
  partnershipType: string;
  contactName: string;
  contactEmail: string;
  contactPhone?: string;
  message?: string;
}

/* Payload for a grant application / interest. */
export interface GrantApplication {
  programId: string;
  programTitle: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone?: string;
  message?: string;
}

/* ── Error helper ── */
export function getFoundationErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const m = (error as { message?: unknown }).message;
    if (typeof m === 'string') return m;
  }
  return 'unknown_error';
}

/* ── Currency formatting (UZS / so'm — never the bitcoin glyph) ── */
export function formatUzs(uzs: number): string {
  if (!Number.isFinite(uzs)) return '0';
  if (uzs >= 1_000_000_000) return (uzs / 1_000_000_000).toFixed(1) + ' mlrd';
  if (uzs >= 1_000_000) return (uzs / 1_000_000).toFixed(1) + ' mln';
  if (uzs >= 1_000) return (uzs / 1_000).toFixed(0) + ' ming';
  return uzs.toLocaleString('uz-UZ');
}

/* ── Programs / campaigns ── */

/**
 * Fetch live campaigns from the `soc_campaigns` view (13 real rows). These are
 * the foundation's real, verified fundraising programs. Empty array is a valid,
 * honest result and the UI renders an empty state for it.
 */
export async function fetchFoundationCampaigns(
  category?: string,
): Promise<FoundationCampaign[]> {
  let q = supabaseAny
    .from('soc_campaigns')
    .select('*')
    .eq('status', 'active')
    .order('raised_amount_uzs', { ascending: false });

  if (category && category !== 'all') q = q.eq('category', category);

  const { data, error } = await q;
  if (error) throw error;
  return ((data ?? []) as FoundationCampaign[]).map((c) => ({
    ...c,
    raised_amount_uzs: c.raised_amount_uzs ?? 0,
    goal_amount_uzs: c.goal_amount_uzs ?? 0,
    progress_pct: Number(c.progress_pct ?? 0),
    donor_count: c.donor_count ?? 0,
  }));
}

/* ── Headline stats (all real) ── */

export async function fetchFoundationStats(): Promise<FoundationStats> {
  // 1) Platform-wide donations total (real metric row).
  const statsRes = await supabaseAny
    .from('platform_statistics')
    .select('metric_value')
    .eq('metric_name', 'donations_total_uzs')
    .order('recorded_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (statsRes.error) throw statsRes.error;
  const donationsTotalUzs =
    statsRes.data && typeof statsRes.data.metric_value === 'number'
      ? (statsRes.data.metric_value as number)
      : null;

  // 2) Live aggregate over the active campaigns view.
  const campRes = await supabaseAny
    .from('soc_campaigns')
    .select('raised_amount_uzs, donor_count')
    .eq('status', 'active');
  if (campRes.error) throw campRes.error;

  const rows = (campRes.data ?? []) as {
    raised_amount_uzs: number | null;
    donor_count: number | null;
  }[];

  const raisedAcrossCampaignsUzs = rows.reduce(
    (s, r) => s + (r.raised_amount_uzs ?? 0),
    0,
  );
  const totalDonors = rows.reduce((s, r) => s + (r.donor_count ?? 0), 0);

  return {
    donationsTotalUzs,
    activeCampaigns: rows.length,
    raisedAcrossCampaignsUzs,
    totalDonors,
  };
}

/* ── Donate: real recorded pledge in public.donations ── */

/**
 * Record a donation pledge against a campaign.
 *
 * IMPORTANT — honesty contract: no payment provider is integrated. This writes
 * a real row to public.donations with payment_status = 'pending'. It is a
 * recorded PLEDGE, not a settled payment. The caller must communicate this
 * truthfully to the user (e.g. "pledge recorded — payment provider pending").
 *
 * RLS: INSERT requires auth.uid() = donor_id, so donor_id is the caller's auth
 * uid directly (unlike social_support which uses the internal identity id).
 */
export async function recordDonationPledge(params: {
  campaignId: string;
  amountUzs: number;
  isAnonymous: boolean;
  message?: string;
}): Promise<void> {
  const { data: authData } = await supabase.auth.getUser();
  const uid = authData.user?.id;
  if (!uid) throw new Error('not_authenticated');

  const { error } = await supabaseAny.from('donations').insert({
    campaign_id: params.campaignId,
    donor_id: uid,
    amount: Math.round(params.amountUzs),
    currency: 'UZS',
    is_anonymous: params.isAnonymous,
    message: params.message ?? null,
    payment_method: null,
    payment_status: 'pending',
  });

  if (error) throw error;
}

/* ── Partnership inquiry via deployed Edge Function ── */

export async function submitPartnershipInquiry(
  inquiry: PartnershipInquiry,
): Promise<void> {
  const { data, error } = await supabaseAny.functions.invoke(
    'partnership-inquiry-submit',
    {
      body: {
        organization_name: inquiry.organizationName,
        partnership_type: inquiry.partnershipType,
        contact_name: inquiry.contactName,
        contact_email: inquiry.contactEmail,
        contact_phone: inquiry.contactPhone ?? null,
        message: inquiry.message ?? null,
      },
    },
  );

  if (error) throw error;
  if (data && typeof data === 'object' && 'error' in data && data.error) {
    throw new Error(String((data as { error: unknown }).error));
  }
}

/**
 * Submit a grant application / interest.
 *
 * There is no dedicated grant-applications backend table or Edge Function. To
 * stay additive and honest we route the interest through the deployed
 * `partnership-inquiry-submit` function with a 'grant' partnership_type, mapping
 * the applicant to the contact fields and embedding the program in the message.
 * This is a REAL recorded inquiry the foundation team can act on — not a fake
 * "approved" state. A dedicated table draft lives in db-requests-foundation.sql.
 */
export async function submitGrantApplication(
  app: GrantApplication,
): Promise<void> {
  const messageParts = [
    `Grant program: ${app.programTitle} (${app.programId})`,
    app.message ? `Message: ${app.message}` : null,
  ].filter(Boolean);

  await submitPartnershipInquiry({
    organizationName: app.applicantName,
    partnershipType: 'grant',
    contactName: app.applicantName,
    contactEmail: app.applicantEmail,
    ...(app.applicantPhone ? { contactPhone: app.applicantPhone } : {}),
    message: messageParts.join(' — '),
  });
}
