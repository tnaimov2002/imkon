/**
 * enterpriseApi — Supabase service layer for the IMKON Enterprise (white-label) module.
 *
 * Reaches the live `enterprise.*` schema through the public `ent_*` bridge views
 * (security_invoker=true, RLS-scoped to the tenant owner) via the untyped
 * `supabaseAny` escape hatch — the same established pattern used across the
 * codebase (e.g. health's `hlth_*` views). Components import these functions
 * instead of touching supabase directly.
 *
 * Trust/safety rules enforced here:
 *  - All KPIs / tenant lists / compliance scores are derived from REAL rows.
 *    Nothing is fabricated; an empty database surfaces honest empty states.
 *  - API key SECRETS are generated client-side with crypto-random bytes. Only a
 *    masked prefix + SHA-256 hash are persisted (ent_api_keys.key_prefix /
 *    key_hash). The full secret is returned exactly ONCE from createApiKey and
 *    is NEVER logged, never re-read, never stored in plaintext.
 *  - Every read/write FEATURE-DETECTS a missing bridge view (PostgREST PGRST205)
 *    and surfaces an honest "backend unavailable" result instead of throwing
 *    fabricated success.
 */
import { z } from 'zod';
import { supabaseAny } from '@/lib/supabase';

const db = supabaseAny;

/* ═══ Error helpers ═══ */

/** PostgREST code for "relation does not exist" (missing table/view). */
const PGRST_TABLE_MISSING = 'PGRST205';

interface PgErrorLike {
  code?: string;
  message?: string;
}

/** True when the error means the bridge view has not been deployed yet. */
export function isBackendMissing(error: unknown): boolean {
  const e = error as PgErrorLike | null;
  if (!e) return false;
  if (e.code === PGRST_TABLE_MISSING) return true;
  const msg = (e.message ?? '').toLowerCase();
  return (
    msg.includes('could not find the table') ||
    msg.includes('does not exist') ||
    msg.includes('schema cache')
  );
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  const e = error as PgErrorLike | null;
  if (e?.message) return e.message;
  return 'Unexpected error';
}

/* ═══ Cryptography (Web Crypto — real, no fabrication) ═══ */

/** SHA-256 hex digest of a string. */
export async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Generate a cryptographically random secret of `byteLen` bytes, encoded as a
 * URL-safe base62-ish hex string. Uses crypto.getRandomValues (CSPRNG).
 */
function randomSecret(byteLen = 24): string {
  const bytes = new Uint8Array(byteLen);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/* ═══ Types ═══ */

export type ApiEnvironment = 'production' | 'staging' | 'development';

export interface TenantBranding {
  platform_name?: string;
}

export interface TenantColorScheme {
  primary?: string;
  secondary?: string;
  accent?: string;
  background?: string;
}

export interface Tenant {
  id: string;
  name: string;
  slug: string | null;
  owner_id: string;
  domain: string | null;
  branding: TenantBranding | null;
  color_scheme: TenantColorScheme | null;
  logo_url: string | null;
  enabled_modules: string[] | null;
  subscription_plan: string | null;
  max_users: number | null;
  current_users: number | null;
  is_active: boolean | null;
  created_at: string;
}

export interface ApiKey {
  id: string;
  tenant_id: string | null;
  name: string;
  key_hash: string;
  key_prefix: string;
  environment: string;
  is_active: boolean | null;
  rate_limit: number | null;
  last_used_at: string | null;
  created_at: string;
}

export interface Webhook {
  id: string;
  tenant_id: string | null;
  url: string;
  events: string[] | null;
  is_active: boolean | null;
  secret_hash: string | null;
  created_at: string;
}

export interface ComplianceReport {
  id: string;
  tenant_id: string | null;
  report_date: string | null;
  overall_score: number | null;
  categories: ComplianceCategory[] | null;
  recommendations: string[] | null;
  created_at: string;
}

export interface ComplianceCategory {
  key: string;
  score: number;
  detail?: string;
}

/** Aggregate dashboard KPIs derived from real rows. */
export interface DashboardStats {
  tenantCount: number;
  totalUsers: number;
  activeModules: number;
  activeTenants: number;
}

/** Generic result wrapper that distinguishes "empty" from "backend missing". */
export interface ServiceResult<T> {
  data: T;
  /** true when the underlying bridge view is not deployed. */
  backendMissing: boolean;
  error: string | null;
}

/* ═══ Validation schemas (write-path boundaries) ═══ */

const moduleSlugSchema = z.string().min(1).max(64);

export const createTenantSchema = z.object({
  name: z.string().trim().min(2, 'min').max(120, 'max'),
  slug: z
    .string()
    .trim()
    .min(2, 'min')
    .max(60, 'max')
    .regex(/^[a-z0-9-]+$/, 'slug'),
  domain: z
    .string()
    .trim()
    .max(255, 'max')
    .regex(/^[a-z0-9.-]+\.[a-z]{2,}$/i, 'domain')
    .optional()
    .or(z.literal('')),
  subscription_plan: z.enum(['standard', 'government', 'university', 'enterprise']),
});
export type CreateTenantInput = z.infer<typeof createTenantSchema>;

export const whiteLabelSchema = z.object({
  platform_name: z.string().trim().min(1, 'required').max(120, 'max'),
  domain: z
    .string()
    .trim()
    .max(255, 'max')
    .regex(/^[a-z0-9.-]+\.[a-z]{2,}$/i, 'domain')
    .optional()
    .or(z.literal('')),
  logo_url: z
    .string()
    .trim()
    .url('url')
    .max(500, 'max')
    .optional()
    .or(z.literal('')),
  color_primary: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'color'),
  color_secondary: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'color'),
  color_accent: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'color'),
  color_background: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'color'),
  enabled_modules: z.array(moduleSlugSchema),
});
export type WhiteLabelInput = z.infer<typeof whiteLabelSchema>;

export const createApiKeySchema = z.object({
  name: z.string().trim().min(1, 'required').max(80, 'max'),
  environment: z.enum(['production', 'staging', 'development']),
});
export type CreateApiKeyInput = z.infer<typeof createApiKeySchema>;

export const createWebhookSchema = z.object({
  url: z.string().trim().url('url').max(500, 'max'),
  events: z.array(z.string().min(1)).min(1, 'events'),
});
export type CreateWebhookInput = z.infer<typeof createWebhookSchema>;

/* ═══ Tenants ═══ */

/**
 * Load the tenants owned by the current user. RLS on enterprise.tenants
 * (auth.uid() = owner_id) scopes this automatically; no client-side filter
 * needed. Returns an honest empty array when the DB has no tenant rows yet.
 */
export async function loadTenants(): Promise<ServiceResult<Tenant[]>> {
  try {
    const { data, error } = await db
      .from('ent_tenants')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) {
      return { data: [], backendMissing: isBackendMissing(error), error: getErrorMessage(error) };
    }
    return { data: (data as Tenant[]) ?? [], backendMissing: false, error: null };
  } catch (err) {
    return { data: [], backendMissing: isBackendMissing(err), error: getErrorMessage(err) };
  }
}

/** Aggregate dashboard KPIs from the real tenant rows (no fabricated figures). */
export function computeDashboardStats(tenants: Tenant[]): DashboardStats {
  const tenantCount = tenants.length;
  const totalUsers = tenants.reduce((sum, t) => sum + (t.current_users ?? 0), 0);
  const moduleSet = new Set<string>();
  for (const t of tenants) {
    for (const m of t.enabled_modules ?? []) moduleSet.add(m);
  }
  const activeTenants = tenants.filter((t) => t.is_active !== false).length;
  return {
    tenantCount,
    totalUsers,
    activeModules: moduleSet.size,
    activeTenants,
  };
}

/**
 * Create a tenant owned by the current user. owner_id is set explicitly so the
 * RLS WITH CHECK (auth.uid() = owner_id) passes; the caller must pass a valid id.
 */
export async function createTenant(
  ownerId: string,
  input: CreateTenantInput,
): Promise<{ tenant: Tenant | null; backendMissing: boolean; error: string | null }> {
  const parsed = createTenantSchema.safeParse(input);
  if (!parsed.success) {
    return { tenant: null, backendMissing: false, error: parsed.error.issues[0]?.message ?? 'invalid' };
  }
  const row = {
    name: parsed.data.name,
    slug: parsed.data.slug,
    owner_id: ownerId,
    domain: parsed.data.domain || null,
    subscription_plan: parsed.data.subscription_plan,
    branding: { platform_name: parsed.data.name },
    enabled_modules: [] as string[],
    current_users: 0,
    is_active: true,
  };
  try {
    const { data, error } = await db.from('ent_tenants').insert(row).select().single();
    if (error) {
      return { tenant: null, backendMissing: isBackendMissing(error), error: getErrorMessage(error) };
    }
    return { tenant: data as Tenant, backendMissing: false, error: null };
  } catch (err) {
    return { tenant: null, backendMissing: isBackendMissing(err), error: getErrorMessage(err) };
  }
}

/** Persist the white-label config onto an existing tenant row. */
export async function saveWhiteLabel(
  tenantId: string,
  input: WhiteLabelInput,
): Promise<{ tenant: Tenant | null; backendMissing: boolean; error: string | null }> {
  const parsed = whiteLabelSchema.safeParse(input);
  if (!parsed.success) {
    return { tenant: null, backendMissing: false, error: parsed.error.issues[0]?.message ?? 'invalid' };
  }
  const updates = {
    name: parsed.data.platform_name,
    domain: parsed.data.domain || null,
    logo_url: parsed.data.logo_url || null,
    branding: { platform_name: parsed.data.platform_name },
    color_scheme: {
      primary: parsed.data.color_primary,
      secondary: parsed.data.color_secondary,
      accent: parsed.data.color_accent,
      background: parsed.data.color_background,
    },
    enabled_modules: parsed.data.enabled_modules,
  };
  try {
    const { data, error } = await db
      .from('ent_tenants')
      .update(updates)
      .eq('id', tenantId)
      .select()
      .single();
    if (error) {
      return { tenant: null, backendMissing: isBackendMissing(error), error: getErrorMessage(error) };
    }
    return { tenant: data as Tenant, backendMissing: false, error: null };
  } catch (err) {
    return { tenant: null, backendMissing: isBackendMissing(err), error: getErrorMessage(err) };
  }
}

/* ═══ API keys ═══ */

export async function loadApiKeys(tenantId: string): Promise<ServiceResult<ApiKey[]>> {
  try {
    const { data, error } = await db
      .from('ent_api_keys')
      .select('*')
      .eq('tenant_id', tenantId)
      .order('created_at', { ascending: false });
    if (error) {
      return { data: [], backendMissing: isBackendMissing(error), error: getErrorMessage(error) };
    }
    return { data: (data as ApiKey[]) ?? [], backendMissing: false, error: null };
  } catch (err) {
    return { data: [], backendMissing: isBackendMissing(err), error: getErrorMessage(err) };
  }
}

const ENV_PREFIX: Record<ApiEnvironment, string> = {
  production: 'imkon_ent_pk_live_',
  staging: 'imkon_ent_pk_test_',
  development: 'imkon_ent_pk_dev_',
};

export interface CreatedApiKey {
  record: ApiKey;
  /** The full secret — shown to the user EXACTLY ONCE, never persisted/logged. */
  fullSecret: string;
}

/**
 * Generate a crypto-random API key client-side. We persist ONLY a masked prefix
 * and a SHA-256 hash of the full secret; the plaintext secret is returned once.
 */
export async function createApiKey(
  tenantId: string,
  input: CreateApiKeyInput,
): Promise<{ created: CreatedApiKey | null; backendMissing: boolean; error: string | null }> {
  const parsed = createApiKeySchema.safeParse(input);
  if (!parsed.success) {
    return { created: null, backendMissing: false, error: parsed.error.issues[0]?.message ?? 'invalid' };
  }
  const env = parsed.data.environment;
  const secretBody = randomSecret(24);
  const fullSecret = `${ENV_PREFIX[env]}${secretBody}`;
  // Masked prefix stored for display: first 4 of body + last 4 of body.
  const maskedPrefix = `${ENV_PREFIX[env]}${secretBody.slice(0, 4)}…${secretBody.slice(-4)}`;
  const keyHash = await sha256Hex(fullSecret);

  const row = {
    tenant_id: tenantId,
    name: parsed.data.name,
    key_hash: keyHash,
    key_prefix: maskedPrefix,
    environment: env,
    is_active: true,
    rate_limit: 10000,
  };
  try {
    const { data, error } = await db.from('ent_api_keys').insert(row).select().single();
    if (error) {
      return { created: null, backendMissing: isBackendMissing(error), error: getErrorMessage(error) };
    }
    return { created: { record: data as ApiKey, fullSecret }, backendMissing: false, error: null };
  } catch (err) {
    return { created: null, backendMissing: isBackendMissing(err), error: getErrorMessage(err) };
  }
}

/** Revoke (deactivate) an API key without deleting it (audit trail). */
export async function revokeApiKey(
  keyId: string,
): Promise<{ ok: boolean; backendMissing: boolean; error: string | null }> {
  try {
    const { error } = await db.from('ent_api_keys').update({ is_active: false }).eq('id', keyId);
    if (error) {
      return { ok: false, backendMissing: isBackendMissing(error), error: getErrorMessage(error) };
    }
    return { ok: true, backendMissing: false, error: null };
  } catch (err) {
    return { ok: false, backendMissing: isBackendMissing(err), error: getErrorMessage(err) };
  }
}

/** Permanently delete an API key. */
export async function deleteApiKey(
  keyId: string,
): Promise<{ ok: boolean; backendMissing: boolean; error: string | null }> {
  try {
    const { error } = await db.from('ent_api_keys').delete().eq('id', keyId);
    if (error) {
      return { ok: false, backendMissing: isBackendMissing(error), error: getErrorMessage(error) };
    }
    return { ok: true, backendMissing: false, error: null };
  } catch (err) {
    return { ok: false, backendMissing: isBackendMissing(err), error: getErrorMessage(err) };
  }
}

/* ═══ Webhooks ═══ */

export async function loadWebhooks(tenantId: string): Promise<ServiceResult<Webhook[]>> {
  try {
    const { data, error } = await db
      .from('ent_webhooks')
      .select('*')
      .eq('tenant_id', tenantId)
      .order('created_at', { ascending: false });
    if (error) {
      return { data: [], backendMissing: isBackendMissing(error), error: getErrorMessage(error) };
    }
    return { data: (data as Webhook[]) ?? [], backendMissing: false, error: null };
  } catch (err) {
    return { data: [], backendMissing: isBackendMissing(err), error: getErrorMessage(err) };
  }
}

export async function createWebhook(
  tenantId: string,
  input: CreateWebhookInput,
): Promise<{ webhook: Webhook | null; backendMissing: boolean; error: string | null }> {
  const parsed = createWebhookSchema.safeParse(input);
  if (!parsed.success) {
    return { webhook: null, backendMissing: false, error: parsed.error.issues[0]?.message ?? 'invalid' };
  }
  // A signing secret is generated and only its SHA-256 hash is stored.
  const signingSecret = randomSecret(16);
  const secretHash = await sha256Hex(signingSecret);
  const row = {
    tenant_id: tenantId,
    url: parsed.data.url,
    events: parsed.data.events,
    is_active: true,
    secret_hash: secretHash,
  };
  try {
    const { data, error } = await db.from('ent_webhooks').insert(row).select().single();
    if (error) {
      return { webhook: null, backendMissing: isBackendMissing(error), error: getErrorMessage(error) };
    }
    return { webhook: data as Webhook, backendMissing: false, error: null };
  } catch (err) {
    return { webhook: null, backendMissing: isBackendMissing(err), error: getErrorMessage(err) };
  }
}

export async function toggleWebhook(
  webhookId: string,
  isActive: boolean,
): Promise<{ ok: boolean; backendMissing: boolean; error: string | null }> {
  try {
    const { error } = await db.from('ent_webhooks').update({ is_active: isActive }).eq('id', webhookId);
    if (error) {
      return { ok: false, backendMissing: isBackendMissing(error), error: getErrorMessage(error) };
    }
    return { ok: true, backendMissing: false, error: null };
  } catch (err) {
    return { ok: false, backendMissing: isBackendMissing(err), error: getErrorMessage(err) };
  }
}

export async function deleteWebhook(
  webhookId: string,
): Promise<{ ok: boolean; backendMissing: boolean; error: string | null }> {
  try {
    const { error } = await db.from('ent_webhooks').delete().eq('id', webhookId);
    if (error) {
      return { ok: false, backendMissing: isBackendMissing(error), error: getErrorMessage(error) };
    }
    return { ok: true, backendMissing: false, error: null };
  } catch (err) {
    return { ok: false, backendMissing: isBackendMissing(err), error: getErrorMessage(err) };
  }
}

/* ═══ Compliance ═══ */

/** Load the latest compliance report for a tenant (or null when none exists). */
export async function loadLatestComplianceReport(
  tenantId: string,
): Promise<{ report: ComplianceReport | null; backendMissing: boolean; error: string | null }> {
  try {
    const { data, error } = await db
      .from('ent_compliance_reports')
      .select('*')
      .eq('tenant_id', tenantId)
      .order('report_date', { ascending: false })
      .limit(1);
    if (error) {
      return { report: null, backendMissing: isBackendMissing(error), error: getErrorMessage(error) };
    }
    const rows = (data as ComplianceReport[]) ?? [];
    return { report: rows[0] ?? null, backendMissing: false, error: null };
  } catch (err) {
    return { report: null, backendMissing: isBackendMissing(err), error: getErrorMessage(err) };
  }
}
