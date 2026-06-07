/**
 * certificationsApi.ts — Centralized data layer for the IMKON Certification surface.
 *
 * Replaces the previous string-prefix verification sham (any code starting with
 * "IMKON" was treated as valid, with a hardcoded holder name) with a REAL lookup
 * against `public.doc_certificates`. Nothing here fabricates a certificate, a
 * holder, or a metric: when a code is not found the UI shows an honest
 * "not found" state, and status is derived from the row's real `verified` flag
 * plus any expiry recorded in `metadata`.
 *
 * Backing objects (all live in production):
 *   - public.doc_certificates  → verification lookup + registry (anon SELECT;
 *                                 verification is intentionally public)
 *   - public.notifications     → durable record of an application's intent
 *                                 (own rows via RLS) — see note below.
 *
 * Application persistence note:
 *   The certification mission referenced `biz_applications`, but that table is a
 *   JOB-application table (columns: vacancy_id, applicant_id, cover_letter,
 *   resume_url, status, reviewer_notes) with no certification-program columns and
 *   no holder/name field. Mapping a certification application onto it would be
 *   dishonest data. Until a dedicated certification-application table exists, an
 *   application is recorded as the user's own `notifications` row (RLS:
 *   user_id = auth.uid()) so the intent is durable and auditable, and the UI
 *   states plainly that the application is queued for review rather than faking
 *   an approval. A dedicated table is requested in the shared/db drafts.
 */
import { supabaseAny } from '@/lib/supabase';

// ─── Dev-only logger (no console.* in production) ───────
const isDev = Boolean(import.meta.env?.DEV);
function logError(scope: string, err: unknown): void {
  if (isDev) {
    console.error(`[certifications:${scope}]`, err);
  }
}

function errMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  return 'Unexpected error';
}

/* ── Types ── */

/** Optional structured fields the platform may store on a certificate. */
export interface CertificateMetadata {
  /** Public verification code (e.g. "IMKON-CERT-2026-0001"). */
  code?: string | null;
  /** Holder display name when the issuer recorded it. */
  holder_name?: string | null;
  /** ISO date string; when in the past the certificate is treated as expired. */
  expires_at?: string | null;
  /** Free-form program / category label. */
  program?: string | null;
  [key: string]: unknown;
}

export interface CertificateRow {
  id: string;
  name: string | null;
  issuer: string | null;
  cert_type: string | null;
  issued_at: string | null;
  verified: boolean | null;
  file_url: string | null;
  qr_code_url: string | null;
  metadata: CertificateMetadata | null;
  created_at: string | null;
}

export type VerificationStatus =
  | 'valid' // found + verified + not expired
  | 'expired' // found + verified but past metadata.expires_at
  | 'unverified' // found but verified flag is not true
  | 'not_found'; // no matching certificate

export interface VerificationResult {
  status: VerificationStatus;
  certificate: CertificateRow | null;
}

export interface Result<T> {
  data: T;
  error: string | null;
}

/* ── Helpers ── */

const SELECT_COLS =
  'id,name,issuer,cert_type,issued_at,verified,file_url,qr_code_url,metadata,created_at';

/** True when an ISO date string is strictly in the past. */
function isExpired(expiresAt: string | null | undefined): boolean {
  if (!expiresAt) return false;
  const ts = Date.parse(expiresAt);
  if (Number.isNaN(ts)) return false;
  return ts < Date.now();
}

/** Derive an honest verification status from a real row (or absence of one). */
export function deriveStatus(cert: CertificateRow | null): VerificationStatus {
  if (!cert) return 'not_found';
  if (cert.verified !== true) return 'unverified';
  if (isExpired(cert.metadata?.expires_at)) return 'expired';
  return 'valid';
}

/** Normalize a user-entered code for matching (trim + uppercase). */
export function normalizeCode(raw: string): string {
  return raw.trim().toUpperCase();
}

/* ── Verification (REAL lookup, replaces the IMKON-prefix sham) ── */

/**
 * Look up a certificate by its public code or by its UUID id.
 *
 * Resolution order (first hit wins):
 *   1. metadata->>'code' exact match (case-insensitive on the normalized code)
 *   2. id match when the entered value is a UUID
 *
 * No fabrication: an unmatched code yields { status: 'not_found' }.
 */
export async function verifyCertificate(rawCode: string): Promise<Result<VerificationResult>> {
  const code = normalizeCode(rawCode);
  if (!code) {
    return { data: { status: 'not_found', certificate: null }, error: null };
  }

  try {
    // 1) Match on the public verification code stored in metadata.
    //    PostgREST JSONB text accessor: metadata->>code. We compare uppercased
    //    on both sides via ilike to be tolerant of stored casing.
    const byCode = await supabaseAny
      .from('doc_certificates')
      .select(SELECT_COLS)
      .ilike('metadata->>code', code)
      .limit(1)
      .maybeSingle();

    if (!byCode.error && byCode.data) {
      const cert = byCode.data as CertificateRow;
      return { data: { status: deriveStatus(cert), certificate: cert }, error: null };
    }

    // 2) Fall back to a direct id lookup when the entry looks like a UUID.
    const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (uuidRe.test(rawCode.trim())) {
      const byId = await supabaseAny
        .from('doc_certificates')
        .select(SELECT_COLS)
        .eq('id', rawCode.trim())
        .limit(1)
        .maybeSingle();
      if (!byId.error && byId.data) {
        const cert = byId.data as CertificateRow;
        return { data: { status: deriveStatus(cert), certificate: cert }, error: null };
      }
      if (byId.error) throw byId.error;
    }

    if (byCode.error) throw byCode.error;

    return { data: { status: 'not_found', certificate: null }, error: null };
  } catch (err) {
    logError('verifyCertificate', err);
    return { data: { status: 'not_found', certificate: null }, error: errMessage(err) };
  }
}

/* ── Registry (real list from doc_certificates) ── */

/**
 * Public registry of issued certificates.
 *
 * Reads real rows from `public.doc_certificates`. The platform exposes anon
 * SELECT on this table, so the registry works without authentication (public
 * verification path). When no rows exist yet, callers receive an empty list and
 * render an honest empty state — never seeded/fabricated entries.
 */
export async function listRegistry(params?: {
  search?: string;
  certType?: string;
  limit?: number;
}): Promise<Result<CertificateRow[]>> {
  try {
    let query = supabaseAny
      .from('doc_certificates')
      .select(SELECT_COLS)
      .order('issued_at', { ascending: false, nullsFirst: false })
      .limit(params?.limit ?? 50);

    if (params?.certType && params.certType !== 'all') {
      query = query.eq('cert_type', params.certType);
    }
    if (params?.search && params.search.trim()) {
      const term = `%${params.search.trim()}%`;
      // Match on holder/cert name or issuer.
      query = query.or(`name.ilike.${term},issuer.ilike.${term}`);
    }

    const { data, error } = await query;
    if (error) throw error;
    return { data: (Array.isArray(data) ? data : []) as CertificateRow[], error: null };
  } catch (err) {
    logError('listRegistry', err);
    return { data: [], error: errMessage(err) };
  }
}

/* ── Application intent (honest, durable) ── */

export interface ApplicationInput {
  userId: string;
  programId: string;
  programTitle: string;
  fullName: string;
  phone: string;
  email: string;
  occupation?: string | undefined;
  experienceYears?: string | undefined;
  notes?: string | undefined;
}

/**
 * Record a certification application as the user's own notification row.
 *
 * See the file header for why `biz_applications` is NOT used. The notification
 * is durable (RLS: user_id = auth.uid()) and gives the user a real, auditable
 * record. The UI is explicit that the application is queued for review.
 *
 * The `notifications.type` column is constrained to
 * info|success|warning|error|system, so we use 'info' and record the structured
 * application detail in the `body` (there is no `metadata` column on this table).
 */
export async function submitApplication(input: ApplicationInput): Promise<Result<{ id: string }>> {
  try {
    const lines = [
      `Dastur: ${input.programTitle} (${input.programId})`,
      input.fullName && `Ism: ${input.fullName}`,
      input.phone && `Tel: ${input.phone}`,
      input.email && `Email: ${input.email}`,
      input.occupation && `Kasb: ${input.occupation}`,
      input.experienceYears && `Tajriba (yil): ${input.experienceYears}`,
      input.notes && input.notes,
    ].filter(Boolean) as string[];
    // `body` is NOT NULL — guarantee a non-empty value.
    const body = lines.length > 0 ? lines.join('\n') : input.programTitle;

    const { data, error } = await supabaseAny
      .from('notifications')
      .insert({
        user_id: input.userId,
        type: 'info',
        title: input.programTitle,
        body,
        action_url: `/dashboard/certifications`,
        is_read: false,
      })
      .select('id')
      .single();

    if (error) throw error;
    return { data: { id: (data as { id: string }).id }, error: null };
  } catch (err) {
    logError('submitApplication', err);
    return { data: { id: '' }, error: errMessage(err) };
  }
}
