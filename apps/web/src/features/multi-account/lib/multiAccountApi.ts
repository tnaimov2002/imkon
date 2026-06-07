/**
 * multiAccountApi — real data layer for the Multi-Account / delegation surface.
 *
 * Every read/write hits Supabase. Nothing is fabricated:
 *   - account_delegations is queried in BOTH directions (outgoing as grantor,
 *     incoming as grantee) via two RLS-scoped queries.
 *   - family_members, ent_tenant_users, and id_user_roles + id_roles are read
 *     from their real tables (roles joined client-side).
 *   - Creating / revoking / deciding a delegation are real status mutations.
 *   - There is NO PostgREST-exposed audit schema, so context switches and
 *     consent decisions are recorded as honest entries in public.notifications
 *     (type 'system'); that table doubles as the readable audit surface. The gap
 *     is noted in audit/raw/shared-requests-multi-account.md.
 *   - Granting medical/financial/full access requires a real re-auth step:
 *     supabase.auth.reauthenticate is OTP-based (needs email/SMS config), so we
 *     verify the current password via signInWithPassword instead — works with no
 *     extra configuration and is a genuine identity check.
 *
 * Feature-detect: when a table is missing (PostgREST 42P01 / PGRST205) we return
 * backendMissing=true so the UI can render an honest "pending configuration"
 * state instead of a hard error.
 */
import { supabase, supabaseAny } from '@/lib/supabase';

/* ── Domain types ── */

export type DelegationRelationship = 'family' | 'guardian' | 'caregiver' | 'business' | 'legal';
export type DelegationScope = 'medical' | 'financial' | 'documents' | 'full';
export type DelegationStatus = 'pending' | 'accepted' | 'declined' | 'revoked' | 'expired';

export interface DelegationRow {
  id: string;
  grantor_id: string;
  grantee_id: string | null;
  grantee_email: string | null;
  relationship: DelegationRelationship;
  scope: DelegationScope;
  status: DelegationStatus;
  message: string | null;
  expires_at: string | null;
  created_at: string;
  decided_at: string | null;
}

export interface FamilyMemberRow {
  id: string;
  user_id: string;
  name: string;
  relationship: string | null;
  birth_date: string | null;
  disability_info: string | null;
  needs: string | null;
  is_primary_contact: boolean | null;
  phone: string | null;
  created_at: string | null;
}

export interface TenantMemberRow {
  id: string | null;
  tenant_id: string | null;
  user_id: string | null;
  role: string | null;
  joined_at: string | null;
}

export interface RoleRow {
  id: number;
  name: string | null;
  description: string | null;
  permissions: unknown;
}

export interface UserRoleRow {
  user_id: string | null;
  role_id: number | null;
  granted_at: string | null;
  granted_by: string | null;
}

export interface NotificationRow {
  id: string;
  user_id: string;
  title: string;
  body: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'system';
  is_read: boolean;
  action_url: string | null;
  created_at: string;
}

/** Standard result envelope used across this module. */
export interface Result<T> {
  data: T;
  error: string | null;
  /** True when the underlying table is not provisioned (honest pending state). */
  backendMissing: boolean;
}

export interface MutationResult<T> {
  data: T | null;
  error: string | null;
  backendMissing: boolean;
}

/* ── Scope → plain-language consequence text keys ──
 * The actual translated copy lives in the i18n namespace; we only expose the
 * enum + which scopes are "sensitive" (require re-auth before granting/accepting).
 */
export const DELEGATION_SCOPES: DelegationScope[] = ['documents', 'medical', 'financial', 'full'];
export const DELEGATION_RELATIONSHIPS: DelegationRelationship[] = [
  'family', 'guardian', 'caregiver', 'business', 'legal',
];

const SENSITIVE_SCOPES: ReadonlySet<DelegationScope> = new Set(['medical', 'financial', 'full']);

/** Whether granting/accepting this scope must be gated behind a re-auth step. */
export function isSensitiveScope(scope: DelegationScope): boolean {
  return SENSITIVE_SCOPES.has(scope);
}

/* ── Error helpers ── */

interface PgError {
  message?: string;
  code?: string;
}

function isMissingTable(err: PgError | null): boolean {
  if (!err) return false;
  // 42P01 = undefined_table; PGRST205 = relation not found in schema cache.
  return err.code === '42P01' || err.code === 'PGRST205' ||
    (typeof err.message === 'string' && /does not exist|schema cache/i.test(err.message));
}

function errMessage(err: unknown): string {
  if (err && typeof err === 'object' && 'message' in err) {
    const m = (err as { message?: unknown }).message;
    if (typeof m === 'string') return m;
  }
  return 'Unknown error';
}

/* ── Reads ── */

/** Outgoing delegations: rows where the current user is the grantor. */
export async function fetchOutgoingDelegations(grantorId: string): Promise<Result<DelegationRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('account_delegations')
      .select('*')
      .eq('grantor_id', grantorId)
      .order('created_at', { ascending: false });
    if (error) {
      return { data: [], error: error.message, backendMissing: isMissingTable(error) };
    }
    return { data: (data ?? []) as DelegationRow[], error: null, backendMissing: false };
  } catch (err) {
    return { data: [], error: errMessage(err), backendMissing: false };
  }
}

/** Incoming delegations: rows where the current user is the grantee. */
export async function fetchIncomingDelegations(granteeId: string): Promise<Result<DelegationRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('account_delegations')
      .select('*')
      .eq('grantee_id', granteeId)
      .order('created_at', { ascending: false });
    if (error) {
      return { data: [], error: error.message, backendMissing: isMissingTable(error) };
    }
    return { data: (data ?? []) as DelegationRow[], error: null, backendMissing: false };
  } catch (err) {
    return { data: [], error: errMessage(err), backendMissing: false };
  }
}

/** Family members owned by the current user. */
export async function fetchFamilyMembers(userId: string): Promise<Result<FamilyMemberRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('family_members')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) {
      return { data: [], error: error.message, backendMissing: isMissingTable(error) };
    }
    return { data: (data ?? []) as FamilyMemberRow[], error: null, backendMissing: false };
  } catch (err) {
    return { data: [], error: errMessage(err), backendMissing: false };
  }
}

/**
 * Tenant memberships for the current user, with each membership's tenant
 * co-members. Returns the user's own memberships; the UI surfaces the role.
 */
export async function fetchTenantMemberships(userId: string): Promise<Result<TenantMemberRow[]>> {
  try {
    const { data: mine, error: mineErr } = await supabaseAny
      .from('ent_tenant_users')
      .select('*')
      .eq('user_id', userId);
    if (mineErr) {
      return { data: [], error: mineErr.message, backendMissing: isMissingTable(mineErr) };
    }
    return { data: (mine ?? []) as TenantMemberRow[], error: null, backendMissing: false };
  } catch (err) {
    return { data: [], error: errMessage(err), backendMissing: false };
  }
}

/** Co-members of a given tenant (read-only reference table, no RLS). */
export async function fetchTenantCoMembers(tenantId: string): Promise<Result<TenantMemberRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('ent_tenant_users')
      .select('*')
      .eq('tenant_id', tenantId)
      .order('joined_at', { ascending: true });
    if (error) {
      return { data: [], error: error.message, backendMissing: isMissingTable(error) };
    }
    return { data: (data ?? []) as TenantMemberRow[], error: null, backendMissing: false };
  } catch (err) {
    return { data: [], error: errMessage(err), backendMissing: false };
  }
}

export interface UserRoleWithDefinition {
  userRole: UserRoleRow;
  role: RoleRow | null;
}

/**
 * The current user's platform roles: id_user_roles joined client-side to
 * id_roles (both are read-only reference tables without RLS).
 */
export async function fetchUserRoles(userId: string): Promise<Result<UserRoleWithDefinition[]>> {
  try {
    const { data: userRoles, error: urErr } = await supabaseAny
      .from('id_user_roles')
      .select('*')
      .eq('user_id', userId);
    if (urErr) {
      return { data: [], error: urErr.message, backendMissing: isMissingTable(urErr) };
    }
    const rows = (userRoles ?? []) as UserRoleRow[];
    if (rows.length === 0) {
      return { data: [], error: null, backendMissing: false };
    }

    const roleIds = Array.from(
      new Set(rows.map((r) => r.role_id).filter((id): id is number => id != null)),
    );
    let roleMap = new Map<number, RoleRow>();
    if (roleIds.length > 0) {
      const { data: roles, error: rErr } = await supabaseAny
        .from('id_roles')
        .select('*')
        .in('id', roleIds);
      if (!rErr && roles) {
        roleMap = new Map((roles as RoleRow[]).map((role) => [role.id, role]));
      }
    }

    const joined: UserRoleWithDefinition[] = rows.map((userRole) => ({
      userRole,
      role: userRole.role_id != null ? roleMap.get(userRole.role_id) ?? null : null,
    }));
    return { data: joined, error: null, backendMissing: false };
  } catch (err) {
    return { data: [], error: errMessage(err), backendMissing: false };
  }
}

/**
 * Audit surface. The audit.* schema is not PostgREST-exposed, so the honest
 * readable record of context switches and consent decisions lives in
 * public.notifications (type 'system') scoped to the current user.
 */
export async function fetchAuditEvents(userId: string, limit = 20): Promise<Result<NotificationRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .eq('type', 'system')
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) {
      return { data: [], error: error.message, backendMissing: isMissingTable(error) };
    }
    return { data: (data ?? []) as NotificationRow[], error: null, backendMissing: false };
  } catch (err) {
    return { data: [], error: errMessage(err), backendMissing: false };
  }
}

/* ── Writes ── */

export interface CreateDelegationInput {
  granteeEmail: string;
  relationship: DelegationRelationship;
  scope: DelegationScope;
  message?: string;
  expiresAt?: string | null;
}

/**
 * Create a pending outgoing delegation request. The grantor invites someone by
 * email; grantee_id is resolved server-side later (or by the grantee on accept).
 */
export async function createDelegation(
  grantorId: string,
  input: CreateDelegationInput,
): Promise<MutationResult<DelegationRow>> {
  try {
    const row: Record<string, unknown> = {
      grantor_id: grantorId,
      grantee_email: input.granteeEmail.trim().toLowerCase(),
      relationship: input.relationship,
      scope: input.scope,
      status: 'pending',
      message: input.message?.trim() ? input.message.trim() : null,
      expires_at: input.expiresAt ?? null,
    };
    const { data, error } = await supabaseAny
      .from('account_delegations')
      .insert(row)
      .select()
      .single();
    if (error) {
      return { data: null, error: error.message, backendMissing: isMissingTable(error) };
    }
    return { data: data as DelegationRow, error: null, backendMissing: false };
  } catch (err) {
    return { data: null, error: errMessage(err), backendMissing: false };
  }
}

/** Grantor revokes a delegation (any state → revoked). */
export async function revokeDelegation(id: string): Promise<MutationResult<DelegationRow>> {
  try {
    const { data, error } = await supabaseAny
      .from('account_delegations')
      .update({ status: 'revoked', decided_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error) {
      return { data: null, error: error.message, backendMissing: isMissingTable(error) };
    }
    return { data: data as DelegationRow, error: null, backendMissing: false };
  } catch (err) {
    return { data: null, error: errMessage(err), backendMissing: false };
  }
}

/**
 * Grantee decides on an incoming request. RLS only permits the grantee to set
 * status to 'accepted' or 'declined'.
 */
export async function decideDelegation(
  id: string,
  decision: 'accepted' | 'declined',
): Promise<MutationResult<DelegationRow>> {
  try {
    const { data, error } = await supabaseAny
      .from('account_delegations')
      .update({ status: decision, decided_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error) {
      return { data: null, error: error.message, backendMissing: isMissingTable(error) };
    }
    return { data: data as DelegationRow, error: null, backendMissing: false };
  } catch (err) {
    return { data: null, error: errMessage(err), backendMissing: false };
  }
}

/**
 * Record an honest audit event in public.notifications (type 'system').
 * Used for account-context switches and consent decisions. Best-effort: an audit
 * write failure never blocks the primary action, but the error is surfaced.
 */
export async function recordAuditEvent(
  userId: string,
  title: string,
  body: string,
): Promise<MutationResult<NotificationRow>> {
  try {
    const row: Record<string, unknown> = {
      user_id: userId,
      title,
      body,
      type: 'system',
      is_read: false,
    };
    const { data, error } = await supabaseAny
      .from('notifications')
      .insert(row)
      .select()
      .single();
    if (error) {
      return { data: null, error: error.message, backendMissing: isMissingTable(error) };
    }
    return { data: data as NotificationRow, error: null, backendMissing: false };
  } catch (err) {
    return { data: null, error: errMessage(err), backendMissing: false };
  }
}

/* ── Re-auth (identity confirmation before sensitive grants) ── */

export interface ReauthResult {
  ok: boolean;
  error: string | null;
  /** True when no email is associated with the session (cannot password-check). */
  unsupported: boolean;
}

/**
 * Confirm the current user's identity by re-verifying their password.
 * supabase.auth.reauthenticate() is OTP/email-based and needs provider config;
 * a direct signInWithPassword against the session email is a real credential
 * check that works without extra setup and does not disturb the active session
 * (the same user/session is re-issued on success).
 */
export async function reauthenticateWithPassword(password: string): Promise<ReauthResult> {
  try {
    const { data: sessionData } = await supabase.auth.getUser();
    const email = sessionData.user?.email;
    if (!email) {
      return { ok: false, error: null, unsupported: true };
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      return { ok: false, error: error.message, unsupported: false };
    }
    return { ok: true, error: null, unsupported: false };
  } catch (err) {
    return { ok: false, error: errMessage(err), unsupported: false };
  }
}
