/**
 * mygovApi — Supabase service layer for the MyGov.uz SSO / government-identity module.
 *
 * All database + edge-function interactions for the MyGov binding live here.
 * Components import these functions instead of calling supabase directly.
 *
 * Trust/safety rules enforced here:
 *  - Link state is ALWAYS derived from a real public.federated_identities row.
 *  - We NEVER fabricate a 'linked' state. When the government OAuth endpoint
 *    reports unconfigured, we persist an HONEST status='pending' row and the UI
 *    states explicitly that the binding is pending accreditation (NOT linked).
 *  - National identifiers / MyGov subjects are only ever exposed masked
 *    (last 4 digits). Government tokens never reach the client.
 */
import { z } from 'zod';
import { supabase, supabaseAny } from '@/lib/supabase';

// ── Validation schemas (write-path boundaries) ──

const userIdSchema = z.string().uuid('Invalid user id');
const bindingIdSchema = z.string().uuid('Invalid binding id');
const startApplicationSchema = z.object({
  userId: z.string().uuid('Invalid user id'),
  templateId: z.string().uuid('Invalid template id'),
});

// ── Types ──

export type FederatedStatus = 'linked' | 'revoked' | 'pending';

export interface MyGovBinding {
  id: string;
  status: FederatedStatus;
  display_name: string | null;
  consent_scopes: string[];
  linked_at: string;
  last_sync_at: string | null;
  /** Masked subject (e.g. "••••••4567"), never the raw national ID. */
  masked_subject: string | null;
}

export type ServiceCategory =
  | 'medical'
  | 'social_protection'
  | 'employment'
  | 'housing'
  | 'education';

export interface GovService {
  id: string;
  slug: string;
  name: Record<string, string>;
  category: string;
  subcategory: string | null;
  source_agency: string | null;
  processing_time_days: number | null;
  is_verified_official: boolean;
}

export interface ActiveApplication {
  id: string;
  template_id: string | null;
  status: string;
  submission_reference: string | null;
  submitted_at: string | null;
  expected_response_by: string | null;
  outcome: string | null;
  created_at: string;
  /** Localized template name map, joined from doc_templates. */
  template_name: Record<string, string> | null;
  source_agency: string | null;
}

/** Result of attempting to start the OAuth link via the edge function. */
export interface LinkAttemptResult {
  /** true when the gov OAuth endpoint is fully configured with credentials. */
  configured: boolean;
  /** Set when configured: the IdP authorization-code redirect URL. */
  authorizeUrl?: string;
  /** When unconfigured, an honest pending binding row is created. */
  pendingBinding?: MyGovBinding;
}

export interface SyncResult {
  configured: boolean;
  synced: boolean;
  syncedFields?: string[];
  error?: string;
}

const PROVIDER = 'mygov';

// ── Helpers ──

interface FederatedRow {
  id: string;
  status: FederatedStatus;
  display_name: string | null;
  consent_scopes: string[] | null;
  linked_at: string;
  last_sync_at: string | null;
  metadata: { masked_subject?: string } | null;
}

function toBinding(row: FederatedRow): MyGovBinding {
  return {
    id: row.id,
    status: row.status,
    display_name: row.display_name,
    consent_scopes: row.consent_scopes ?? [],
    linked_at: row.linked_at,
    last_sync_at: row.last_sync_at,
    masked_subject: row.metadata?.masked_subject ?? null,
  };
}

// ── Binding (federated_identities) ──

/**
 * Load the user's MyGov binding (provider='mygov'), or null if none exists.
 * RLS guarantees a user only ever reads their own row.
 */
export async function loadBinding(): Promise<MyGovBinding | null> {
  const { data, error } = await supabaseAny
    .from('federated_identities')
    .select('id, status, display_name, consent_scopes, linked_at, last_sync_at, metadata')
    .eq('provider', PROVIDER)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;
  return toBinding(data as FederatedRow);
}

/**
 * Start the link flow.
 *
 * 1. Asks the mygov-oauth edge function to build the authorization-code redirect.
 * 2. If the IdP is configured, returns the authorize URL for the client to
 *    redirect to (real OAuth2/OIDC handoff).
 * 3. If the IdP is NOT configured (no government credentials), persists an
 *    HONEST status='pending' binding row so the user sees a truthful
 *    "pending government accreditation" state — explicitly NOT linked.
 *
 * @param userId  the authenticated user's id (auth.uid()).
 */
export async function startLink(userId: string): Promise<LinkAttemptResult> {
  const validUserId = userIdSchema.parse(userId);
  let configured = false;
  let authorizeUrl: string | undefined;

  try {
    const { data, error } = await supabase.functions.invoke('mygov-oauth', {
      body: { action: 'authorize' },
    });
    if (!error && data) {
      const res = data as { configured?: boolean; authorize_url?: string };
      configured = res.configured === true;
      authorizeUrl = res.authorize_url;
    }
  } catch {
    // Edge function unreachable -> treat as unconfigured; fall through to pending.
    configured = false;
  }

  if (configured && authorizeUrl) {
    return { configured: true, authorizeUrl };
  }

  // Unconfigured path: create / refresh an honest pending binding.
  const { data: upserted, error: upsertErr } = await supabaseAny
    .from('federated_identities')
    .upsert(
      {
        user_id: validUserId,
        provider: PROVIDER,
        provider_subject: `pending:${validUserId}`,
        display_name: null,
        consent_scopes: [],
        status: 'pending',
        metadata: { masked_subject: null },
      },
      { onConflict: 'user_id,provider' },
    )
    .select('id, status, display_name, consent_scopes, linked_at, last_sync_at, metadata')
    .single();

  if (upsertErr) throw upsertErr;

  return {
    configured: false,
    pendingBinding: toBinding(upserted as FederatedRow),
  };
}

/**
 * Sync official profile data. Only meaningful when status='linked'.
 * Delegates to the edge function (which holds the gov token server-side and
 * upserts doc_user_profile_data). Returns an honest configured/synced result.
 */
export async function syncProfile(): Promise<SyncResult> {
  try {
    const { data, error } = await supabase.functions.invoke('mygov-oauth', {
      body: { action: 'sync' },
    });
    if (error) {
      return { configured: false, synced: false, error: error.message };
    }
    const res = (data ?? {}) as {
      configured?: boolean;
      synced?: boolean;
      synced_fields?: string[];
      error?: string;
    };
    return {
      configured: res.configured === true,
      synced: res.synced === true,
      ...(res.synced_fields ? { syncedFields: res.synced_fields } : {}),
      ...(res.error ? { error: res.error } : {}),
    };
  } catch (err) {
    return {
      configured: false,
      synced: false,
      error: err instanceof Error ? err.message : 'sync_failed',
    };
  }
}

/**
 * Unlink: keep the row for audit, set status='revoked' and clear consent scopes.
 * Never hard-deletes the binding.
 */
export async function unlinkBinding(bindingId: string): Promise<void> {
  const validId = bindingIdSchema.parse(bindingId);
  const { error } = await supabaseAny
    .from('federated_identities')
    .update({
      status: 'revoked',
      consent_scopes: [],
      last_sync_at: null,
    })
    .eq('id', validId);

  if (error) throw error;
}

// ── Government services catalog (doc_templates) ──

/**
 * Load the published, official government service catalog from doc_templates.
 * This is the REAL source — not a hardcoded list.
 */
export async function loadServices(): Promise<GovService[]> {
  const { data, error } = await supabaseAny
    .from('doc_templates')
    .select('id, slug, name, category, subcategory, source_agency, processing_time_days, is_verified_official')
    .eq('published', true)
    .order('category', { ascending: true });

  if (error) throw error;
  return (data as GovService[]) ?? [];
}

// ── Active applications (doc_user_forms joined to doc_templates) ──

interface JoinedTemplate {
  name: Record<string, string>;
  source_agency: string | null;
}

interface UserFormRow {
  id: string;
  template_id: string | null;
  status: string;
  submission_reference: string | null;
  submitted_at: string | null;
  expected_response_by: string | null;
  outcome: string | null;
  created_at: string;
}

/**
 * Load the user's government applications (doc_user_forms), enriched with the
 * template name + agency. RLS restricts to the caller's own rows.
 *
 * NOTE: there is no DB foreign key from doc_user_forms.template_id to
 * doc_templates.id, so a PostgREST embedded join is not available. We fetch the
 * forms and their referenced templates in two queries and merge client-side —
 * robust regardless of FK presence. doc_templates allows public read.
 */
export async function loadActiveApplications(): Promise<ActiveApplication[]> {
  const { data, error } = await supabaseAny
    .from('doc_user_forms')
    .select(
      'id, template_id, status, submission_reference, submitted_at, expected_response_by, outcome, created_at',
    )
    .order('created_at', { ascending: false });

  if (error) throw error;

  const rows = ((data as UserFormRow[]) ?? []);
  if (rows.length === 0) return [];

  // Resolve the referenced templates in one batched query.
  const templateIds = Array.from(
    new Set(rows.map((r) => r.template_id).filter((id): id is string => !!id)),
  );

  const templateMap = new Map<string, JoinedTemplate>();
  if (templateIds.length > 0) {
    const { data: tplData, error: tplError } = await supabaseAny
      .from('doc_templates')
      .select('id, name, source_agency')
      .in('id', templateIds);
    if (tplError) throw tplError;
    for (const tpl of (tplData as Array<{ id: string } & JoinedTemplate>) ?? []) {
      templateMap.set(tpl.id, { name: tpl.name, source_agency: tpl.source_agency });
    }
  }

  return rows.map((row) => {
    const tpl = row.template_id ? templateMap.get(row.template_id) ?? null : null;
    return {
      id: row.id,
      template_id: row.template_id,
      status: row.status,
      submission_reference: row.submission_reference,
      submitted_at: row.submitted_at,
      expected_response_by: row.expected_response_by,
      outcome: row.outcome,
      created_at: row.created_at,
      template_name: tpl?.name ?? null,
      source_agency: tpl?.source_agency ?? null,
    };
  });
}

/**
 * Start a real application for a government service: insert a draft doc_user_forms
 * row referencing the chosen doc_template. The user is then routed toward the
 * Documents module to complete and submit it.
 *
 * @returns the new draft form id.
 */
export async function startApplication(
  userId: string,
  templateId: string,
): Promise<string> {
  const valid = startApplicationSchema.parse({ userId, templateId });
  const { data, error } = await supabaseAny
    .from('doc_user_forms')
    .insert({
      user_id: valid.userId,
      template_id: valid.templateId,
      filled_data: {},
      attachments: [],
      status: 'draft',
    })
    .select('id')
    .single();

  if (error) throw error;
  return (data as { id: string }).id;
}
