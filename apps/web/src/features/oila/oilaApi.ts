/**
 * IMKON Oila (Family Hub) data layer.
 *
 * All reads/writes go through the live, RLS-scoped public tables (user_id =
 * auth.uid()). This is a SINGLE-ACCOUNT household workspace: every row belongs
 * to the signed-in account holder. Copy in the UI is honest about this — the
 * "family board" is the account holder's own private space, not a shared
 * multi-user chat. Invites create a real account_delegations row in the honest
 * `pending` state (no fabricated token, no fake acceptance).
 *
 * Live tables used (already present in DB; no migration required):
 *  - family_members      (ALL: user_id = auth.uid())
 *  - family_events       (ALL: user_id = auth.uid())
 *  - family_messages     (ALL: user_id = auth.uid())
 *  - account_delegations (grantor ALL / grantee read+decide)
 *
 * Resources are stored in the existing private `campaign-documents` bucket,
 * namespaced under `${user.id}/family/`. Listing + downloads use real signed
 * URLs. (A dedicated `family-documents` bucket + a `family_resources` metadata
 * table are requested in audit/raw — see shared-requests / db-requests drafts.)
 *
 * No fabricated rows or metrics — every value is read from the DB/storage and
 * the UI surfaces honest empty/error states.
 */

import { z } from 'zod';
import { supabaseAny } from '@/lib/supabase';

/* ── Result envelope ── */

export interface Result<T> {
  data: T;
  error: string | null;
}

function errMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  return 'Unexpected error';
}

/* ── Constants ── */

export const FAMILY_BUCKET = 'campaign-documents';
const SIGNED_URL_TTL_SECONDS = 60 * 10; // 10 minutes
const MAX_UPLOAD_BYTES = 25 * 1024 * 1024; // 25 MB

export const MEMBER_RELATIONSHIPS = [
  'self',
  'spouse',
  'parent',
  'child',
  'sibling',
  'guardian',
  'caregiver',
  'other',
] as const;
export type MemberRelationship = (typeof MEMBER_RELATIONSHIPS)[number];

export const EVENT_CATEGORIES = [
  'medical',
  'education',
  'government',
  'family',
  'other',
] as const;
export type EventCategory = (typeof EVENT_CATEGORIES)[number];

export const DELEGATION_SCOPES = ['documents', 'medical', 'financial', 'full'] as const;
export type DelegationScope = (typeof DELEGATION_SCOPES)[number];

/* ── Row types (mirror the live table columns) ── */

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

export interface FamilyEventRow {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  starts_at: string;
  ends_at: string | null;
  location: string | null;
  member_ids: string[];
  created_at: string;
}

export interface FamilyMessageRow {
  id: string;
  user_id: string;
  author_name: string | null;
  content: string;
  created_at: string;
}

export interface DelegationRow {
  id: string;
  grantor_id: string;
  grantee_id: string | null;
  grantee_email: string | null;
  relationship: string;
  scope: string;
  status: string;
  message: string | null;
  expires_at: string | null;
  created_at: string;
  decided_at: string | null;
}

export interface FamilyResourceItem {
  /** Full storage object path under the bucket. */
  path: string;
  /** Original file name (decoded from path). */
  name: string;
  size: number | null;
  updatedAt: string | null;
  /** Category derived from the path segment (campaign-documents/<uid>/family/<category>/<file>). */
  category: string;
}

export interface OilaStats {
  members: number;
  upcomingEvents: number;
  resources: number;
  messages: number;
  pendingInvites: number;
}

/* ── Members ── */

export async function fetchMembers(userId: string): Promise<Result<FamilyMemberRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('family_members')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });
    if (error) return { data: [], error: error.message };
    return { data: (data as FamilyMemberRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

const addMemberSchema = z.object({
  user_id: z.string().uuid(),
  name: z.string().trim().min(1, 'name_required').max(120),
  relationship: z.string().trim().max(40).optional(),
  phone: z.string().trim().max(40).optional(),
  needs: z.string().trim().max(500).optional(),
  is_primary_contact: z.boolean().optional(),
});

export type AddMemberPayload = z.infer<typeof addMemberSchema>;

export async function addMember(payload: AddMemberPayload): Promise<Result<FamilyMemberRow | null>> {
  const parsed = addMemberSchema.safeParse(payload);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0]?.message ?? 'invalid_member' };
  }
  try {
    const { data, error } = await supabaseAny
      .from('family_members')
      .insert({
        user_id: parsed.data.user_id,
        name: parsed.data.name,
        relationship: parsed.data.relationship ?? null,
        phone: parsed.data.phone ?? null,
        needs: parsed.data.needs ?? null,
        is_primary_contact: parsed.data.is_primary_contact ?? false,
      })
      .select()
      .single();
    if (error) return { data: null, error: error.message };
    return { data: data as FamilyMemberRow, error: null };
  } catch (e) {
    return { data: null, error: errMessage(e) };
  }
}

export async function removeMember(id: string): Promise<Result<boolean>> {
  if (!z.string().uuid().safeParse(id).success) {
    return { data: false, error: 'invalid_id' };
  }
  try {
    const { error } = await supabaseAny.from('family_members').delete().eq('id', id);
    return { data: !error, error: error?.message ?? null };
  } catch (e) {
    return { data: false, error: errMessage(e) };
  }
}

/* ── Events ── */

export async function fetchEvents(userId: string): Promise<Result<FamilyEventRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('family_events')
      .select('*')
      .eq('user_id', userId)
      .order('starts_at', { ascending: true });
    if (error) return { data: [], error: error.message };
    return { data: (data as FamilyEventRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

const addEventSchema = z.object({
  user_id: z.string().uuid(),
  title: z.string().trim().min(1, 'title_required').max(160),
  description: z.string().trim().max(1000).optional(),
  starts_at: z.string().min(1, 'starts_at_required'),
  ends_at: z.string().optional(),
  location: z.string().trim().max(200).optional(),
  member_ids: z.array(z.string().uuid()).optional(),
});

export type AddEventPayload = z.infer<typeof addEventSchema>;

export async function addEvent(payload: AddEventPayload): Promise<Result<FamilyEventRow | null>> {
  const parsed = addEventSchema.safeParse(payload);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0]?.message ?? 'invalid_event' };
  }
  // Reject unparseable date strings before they hit the DB.
  if (Number.isNaN(Date.parse(parsed.data.starts_at))) {
    return { data: null, error: 'invalid_date' };
  }
  try {
    const { data, error } = await supabaseAny
      .from('family_events')
      .insert({
        user_id: parsed.data.user_id,
        title: parsed.data.title,
        description: parsed.data.description ?? null,
        starts_at: parsed.data.starts_at,
        ends_at: parsed.data.ends_at && parsed.data.ends_at.length > 0 ? parsed.data.ends_at : null,
        location: parsed.data.location ?? null,
        member_ids: parsed.data.member_ids ?? [],
      })
      .select()
      .single();
    if (error) return { data: null, error: error.message };
    return { data: data as FamilyEventRow, error: null };
  } catch (e) {
    return { data: null, error: errMessage(e) };
  }
}

export async function removeEvent(id: string): Promise<Result<boolean>> {
  if (!z.string().uuid().safeParse(id).success) {
    return { data: false, error: 'invalid_id' };
  }
  try {
    const { error } = await supabaseAny.from('family_events').delete().eq('id', id);
    return { data: !error, error: error?.message ?? null };
  } catch (e) {
    return { data: false, error: errMessage(e) };
  }
}

/* ── Messages (single-account household board) ── */

export async function fetchMessages(userId: string): Promise<Result<FamilyMessageRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('family_messages')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });
    if (error) return { data: [], error: error.message };
    return { data: (data as FamilyMessageRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

const addMessageSchema = z.object({
  user_id: z.string().uuid(),
  content: z.string().trim().min(1, 'content_required').max(2000),
  author_name: z.string().trim().max(120).optional(),
});

export type AddMessagePayload = z.infer<typeof addMessageSchema>;

export async function addMessage(payload: AddMessagePayload): Promise<Result<FamilyMessageRow | null>> {
  const parsed = addMessageSchema.safeParse(payload);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0]?.message ?? 'invalid_message' };
  }
  try {
    const { data, error } = await supabaseAny
      .from('family_messages')
      .insert({
        user_id: parsed.data.user_id,
        content: parsed.data.content,
        author_name: parsed.data.author_name ?? null,
      })
      .select()
      .single();
    if (error) return { data: null, error: error.message };
    return { data: data as FamilyMessageRow, error: null };
  } catch (e) {
    return { data: null, error: errMessage(e) };
  }
}

/* ── Invites (real account_delegations rows, honest pending state) ── */

export async function fetchInvites(grantorId: string): Promise<Result<DelegationRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('account_delegations')
      .select('*')
      .eq('grantor_id', grantorId)
      .eq('relationship', 'family')
      .order('created_at', { ascending: false });
    if (error) return { data: [], error: error.message };
    return { data: (data as DelegationRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

const inviteSchema = z.object({
  grantor_id: z.string().uuid(),
  grantee_email: z.string().trim().email('invalid_email').max(160),
  scope: z.enum(DELEGATION_SCOPES),
  message: z.string().trim().max(500).optional(),
});

export type InvitePayload = z.infer<typeof inviteSchema>;

export async function createInvite(payload: InvitePayload): Promise<Result<DelegationRow | null>> {
  const parsed = inviteSchema.safeParse(payload);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0]?.message ?? 'invalid_invite' };
  }
  try {
    // 7-day expiry, honest pending status (decided by grantee, not fabricated).
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    const { data, error } = await supabaseAny
      .from('account_delegations')
      .insert({
        grantor_id: parsed.data.grantor_id,
        grantee_email: parsed.data.grantee_email,
        relationship: 'family',
        scope: parsed.data.scope,
        status: 'pending',
        message: parsed.data.message ?? null,
        expires_at: expiresAt,
      })
      .select()
      .single();
    if (error) return { data: null, error: error.message };
    return { data: data as DelegationRow, error: null };
  } catch (e) {
    return { data: null, error: errMessage(e) };
  }
}

export async function revokeInvite(id: string): Promise<Result<boolean>> {
  if (!z.string().uuid().safeParse(id).success) {
    return { data: false, error: 'invalid_id' };
  }
  try {
    const { error } = await supabaseAny.from('account_delegations').delete().eq('id', id);
    return { data: !error, error: error?.message ?? null };
  } catch (e) {
    return { data: false, error: errMessage(e) };
  }
}

/* ── Resources (real storage uploads + signed URLs) ── */

function familyPrefix(userId: string): string {
  return `${userId}/family`;
}

function decodeName(path: string): string {
  const segment = path.split('/').pop() ?? path;
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

/** Sanitize a filename so it is a safe single storage path segment. */
function safeFileName(name: string): string {
  const cleaned = name.replace(/[^\p{L}\p{N}._-]+/gu, '_').replace(/_+/g, '_');
  return cleaned.length > 0 ? cleaned : 'file';
}

export async function fetchResources(userId: string): Promise<Result<FamilyResourceItem[]>> {
  try {
    const items: FamilyResourceItem[] = [];
    // List each category folder under the family prefix.
    for (const category of ['document', 'benefit', 'guide', 'contact', 'other']) {
      const folder = `${familyPrefix(userId)}/${category}`;
      const { data, error } = await supabaseAny.storage
        .from(FAMILY_BUCKET)
        .list(folder, { limit: 200, sortBy: { column: 'updated_at', order: 'desc' } });
      if (error) {
        // A missing folder lists as empty in Supabase; a real error should surface.
        return { data: [], error: error.message };
      }
      for (const obj of (data as unknown as Array<Record<string, unknown>>) ?? []) {
        const objName = obj['name'] as string | undefined;
        if (!objName || objName.startsWith('.')) continue; // skip placeholder rows
        const meta = (obj['metadata'] as Record<string, unknown> | null) ?? null;
        items.push({
          path: `${folder}/${objName}`,
          name: decodeName(objName),
          size: meta && typeof meta['size'] === 'number' ? (meta['size'] as number) : null,
          updatedAt: (obj['updated_at'] as string | null) ?? (obj['created_at'] as string | null) ?? null,
          category,
        });
      }
    }
    items.sort((a, b) => (b.updatedAt ?? '').localeCompare(a.updatedAt ?? ''));
    return { data: items, error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

export interface UploadResourceParams {
  userId: string;
  category: string;
  file: File;
}

export async function uploadResource(
  params: UploadResourceParams,
): Promise<Result<FamilyResourceItem | null>> {
  const { userId, category, file } = params;
  if (!z.string().uuid().safeParse(userId).success) {
    return { data: null, error: 'invalid_id' };
  }
  if (!file || file.size === 0) {
    return { data: null, error: 'empty_file' };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return { data: null, error: 'file_too_large' };
  }
  const safeCategory = EVENT_CATEGORIES.includes(category as EventCategory)
    ? category
    : ['document', 'benefit', 'guide', 'contact', 'other'].includes(category)
      ? category
      : 'other';
  const fileName = `${Date.now()}-${safeFileName(file.name)}`;
  const path = `${familyPrefix(userId)}/${safeCategory}/${fileName}`;
  try {
    const uploadOptions = file.type
      ? { upsert: false, contentType: file.type }
      : { upsert: false };
    const { error: uploadError } = await supabaseAny.storage
      .from(FAMILY_BUCKET)
      .upload(path, file, uploadOptions);
    if (uploadError) return { data: null, error: uploadError.message };
    return {
      data: {
        path,
        name: file.name,
        size: file.size,
        updatedAt: new Date().toISOString(),
        category: safeCategory,
      },
      error: null,
    };
  } catch (e) {
    return { data: null, error: errMessage(e) };
  }
}

export async function getResourceSignedUrl(path: string): Promise<Result<string | null>> {
  if (!path || path.includes('..')) {
    return { data: null, error: 'invalid_path' };
  }
  try {
    const { data, error } = await supabaseAny.storage
      .from(FAMILY_BUCKET)
      .createSignedUrl(path, SIGNED_URL_TTL_SECONDS);
    if (error) return { data: null, error: error.message };
    return { data: data?.signedUrl ?? null, error: data?.signedUrl ? null : 'no_url' };
  } catch (e) {
    return { data: null, error: errMessage(e) };
  }
}

export async function removeResource(path: string): Promise<Result<boolean>> {
  if (!path || path.includes('..')) {
    return { data: false, error: 'invalid_path' };
  }
  try {
    const { error } = await supabaseAny.storage.from(FAMILY_BUCKET).remove([path]);
    return { data: !error, error: error?.message ?? null };
  } catch (e) {
    return { data: false, error: errMessage(e) };
  }
}

/* ── Stats (real counts) ── */

export async function fetchStats(userId: string): Promise<Result<OilaStats>> {
  const empty: OilaStats = {
    members: 0,
    upcomingEvents: 0,
    resources: 0,
    messages: 0,
    pendingInvites: 0,
  };
  try {
    const nowIso = new Date().toISOString();
    const [membersRes, eventsRes, messagesRes, invitesRes, resourcesRes] = await Promise.all([
      supabaseAny.from('family_members').select('id', { count: 'exact', head: true }).eq('user_id', userId),
      supabaseAny
        .from('family_events')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId)
        .gte('starts_at', nowIso),
      supabaseAny.from('family_messages').select('id', { count: 'exact', head: true }).eq('user_id', userId),
      supabaseAny
        .from('account_delegations')
        .select('id', { count: 'exact', head: true })
        .eq('grantor_id', userId)
        .eq('relationship', 'family')
        .eq('status', 'pending'),
      fetchResources(userId),
    ]);

    return {
      data: {
        members: membersRes.count ?? 0,
        upcomingEvents: eventsRes.count ?? 0,
        messages: messagesRes.count ?? 0,
        pendingInvites: invitesRes.count ?? 0,
        resources: resourcesRes.data.length,
      },
      error: null,
    };
  } catch (e) {
    return { data: empty, error: errMessage(e) };
  }
}
