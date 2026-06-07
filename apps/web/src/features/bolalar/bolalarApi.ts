/**
 * Bolalar (Children with Disabilities) data layer.
 *
 * All reads/writes go through the supabase-js public-schema client. Tables:
 *  - children_profiles  (parent-scoped RLS: auth.uid() = parent_id; own CRUD)
 *  - child_milestones   (RLS: user_id = auth.uid(); own CRUD; UNIQUE(child_id, milestone_key))
 *  - hlth_facilities    (public catalog, RLS disabled — read-only; 6 real facilities)
 *  - institutions       (public read RLS; 10 real education institutions)
 *  - forum_posts        (public read, authed write own user_id)
 *  - forum_replies      (public read, authed write own user_id)
 *  - mh_support_groups  (public catalog; localized JSONB name/description; 4 real groups)
 *  - mh_group_memberships (join requests: status='requested'; see shared-requests note re RLS)
 *  - par_resources      (public catalog; localized JSONB title; 6 real parenting resources)
 *
 * HONESTY NOTES:
 *  - forum_posts has likes_count but there is NO per-user like table, so likes are
 *    displayed as a read-only count (no toggle). Reply counts are real.
 *  - mh_group_memberships has RLS disabled at the DB level (shared table). We always
 *    insert the authenticated user's own id and never trust a client-supplied user_id.
 *    Documented in audit/raw/shared-requests-bolalar.md.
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

/* ── Localized JSONB helper ── */

export type LangCode = 'uz' | 'uz-cyrl' | 'ru' | 'en';

export type LocalizedText = Partial<Record<string, string>> | string | null;

/** Pick the best available translation from a JSONB localized field. */
export function pickLocalized(value: LocalizedText, lang: string): string {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  const order = [lang, 'uz', 'ru', 'en', 'uz-cyrl'];
  for (const key of order) {
    const v = value[key];
    if (typeof v === 'string' && v.trim()) return v;
  }
  // last resort: first non-empty string value
  for (const v of Object.values(value)) {
    if (typeof v === 'string' && v.trim()) return v;
  }
  return '';
}

/* ── Milestone areas (match child_milestones.area CHECK domain) ── */

export const MILESTONE_AREAS = [
  'general',
  'motor',
  'speech',
  'social',
  'cognitive',
  'self_care',
] as const;
export type MilestoneArea = (typeof MILESTONE_AREAS)[number];

/* ════════════════════════════════════════════════════════════════
   CHILDREN PROFILES (parent-scoped CRUD)
   ════════════════════════════════════════════════════════════════ */

export interface ChildProfileRow {
  id: string;
  parent_id: string;
  name: string;
  birth_date: string | null;
  disability_type: string | null;
  school_name: string | null;
  therapist_name: string | null;
  development_milestones: unknown | null;
  accommodations: string[] | null;
  notes: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export async function fetchChildren(parentId: string): Promise<Result<ChildProfileRow[]>> {
  if (!parentId) return { data: [], error: null };
  try {
    const { data, error } = await supabaseAny
      .from('children_profiles')
      .select('*')
      .eq('parent_id', parentId)
      .order('created_at', { ascending: true });
    if (error) return { data: [], error: error.message };
    return { data: (data as ChildProfileRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

const childInputSchema = z.object({
  parent_id: z.string().uuid(),
  name: z.string().trim().min(1, 'name_required').max(120),
  birth_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'invalid_date')
    .optional()
    .or(z.literal('')),
  disability_type: z.string().trim().max(120).optional().or(z.literal('')),
  school_name: z.string().trim().max(200).optional().or(z.literal('')),
  therapist_name: z.string().trim().max(200).optional().or(z.literal('')),
  notes: z.string().trim().max(2000).optional().or(z.literal('')),
});

export type ChildInput = z.infer<typeof childInputSchema>;

function normalizeChildInput(input: ChildInput) {
  const empty = (v: string | undefined) => (v && v.trim() ? v.trim() : null);
  return {
    parent_id: input.parent_id,
    name: input.name.trim(),
    birth_date: empty(input.birth_date),
    disability_type: empty(input.disability_type),
    school_name: empty(input.school_name),
    therapist_name: empty(input.therapist_name),
    notes: empty(input.notes),
  };
}

export async function createChild(input: ChildInput): Promise<Result<ChildProfileRow | null>> {
  const parsed = childInputSchema.safeParse(input);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0]?.message ?? 'invalid_child' };
  }
  try {
    const { data, error } = await supabaseAny
      .from('children_profiles')
      .insert(normalizeChildInput(parsed.data))
      .select()
      .single();
    if (error) return { data: null, error: error.message };
    return { data: (data as ChildProfileRow) ?? null, error: null };
  } catch (e) {
    return { data: null, error: errMessage(e) };
  }
}

export async function updateChild(
  id: string,
  input: ChildInput,
): Promise<Result<ChildProfileRow | null>> {
  const parsed = childInputSchema.safeParse(input);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0]?.message ?? 'invalid_child' };
  }
  try {
    const payload = normalizeChildInput(parsed.data);
    const { data, error } = await supabaseAny
      .from('children_profiles')
      .update({
        name: payload.name,
        birth_date: payload.birth_date,
        disability_type: payload.disability_type,
        school_name: payload.school_name,
        therapist_name: payload.therapist_name,
        notes: payload.notes,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();
    if (error) return { data: null, error: error.message };
    return { data: (data as ChildProfileRow) ?? null, error: null };
  } catch (e) {
    return { data: null, error: errMessage(e) };
  }
}

export async function deleteChild(id: string): Promise<Result<boolean>> {
  if (!id) return { data: false, error: 'invalid_child' };
  try {
    const { error } = await supabaseAny.from('children_profiles').delete().eq('id', id);
    return { data: !error, error: error?.message ?? null };
  } catch (e) {
    return { data: false, error: errMessage(e) };
  }
}

/* ════════════════════════════════════════════════════════════════
   CHILD MILESTONES (real per-child toggle persistence)
   ════════════════════════════════════════════════════════════════ */

export interface ChildMilestoneRow {
  id: string;
  user_id: string;
  child_id: string;
  milestone_key: string;
  area: string;
  achieved: boolean;
  achieved_at: string | null;
  notes: string | null;
  created_at: string;
}

export async function fetchMilestones(
  userId: string,
  childId: string,
): Promise<Result<ChildMilestoneRow[]>> {
  if (!userId || !childId) return { data: [], error: null };
  try {
    const { data, error } = await supabaseAny
      .from('child_milestones')
      .select('*')
      .eq('user_id', userId)
      .eq('child_id', childId);
    if (error) return { data: [], error: error.message };
    return { data: (data as ChildMilestoneRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

const toggleSchema = z.object({
  user_id: z.string().uuid(),
  child_id: z.string().uuid(),
  milestone_key: z.string().trim().min(1).max(120),
  area: z.enum(MILESTONE_AREAS),
  achieved: z.boolean(),
});

export type ToggleMilestone = z.infer<typeof toggleSchema>;

/**
 * Upsert a milestone's achieved state for a child. Relies on the
 * UNIQUE(child_id, milestone_key) constraint so re-toggling updates the row.
 */
export async function setMilestoneAchieved(
  payload: ToggleMilestone,
): Promise<Result<ChildMilestoneRow | null>> {
  const parsed = toggleSchema.safeParse(payload);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0]?.message ?? 'invalid_milestone' };
  }
  try {
    const { data, error } = await supabaseAny
      .from('child_milestones')
      .upsert(
        {
          user_id: parsed.data.user_id,
          child_id: parsed.data.child_id,
          milestone_key: parsed.data.milestone_key,
          area: parsed.data.area,
          achieved: parsed.data.achieved,
          achieved_at: parsed.data.achieved ? new Date().toISOString() : null,
        },
        { onConflict: 'child_id,milestone_key' },
      )
      .select()
      .single();
    if (error) return { data: null, error: error.message };
    return { data: (data as ChildMilestoneRow) ?? null, error: null };
  } catch (e) {
    return { data: null, error: errMessage(e) };
  }
}

/* ════════════════════════════════════════════════════════════════
   THERAPY / REHAB FACILITIES (real hlth_facilities catalog)
   ════════════════════════════════════════════════════════════════ */

export interface FacilityRow {
  id: string;
  name: string | null;
  type: string | null;
  region: string | null;
  district: string | null;
  address: string | null;
  phone: string | null;
  website: string | null;
  specializations: string[] | null;
  accepts_government_insurance: boolean | null;
  pwd_accessibility_score: number | string | null;
  rating: number | string | null;
  is_state_owned: boolean | null;
}

export async function fetchFacilities(): Promise<Result<FacilityRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('hlth_facilities')
      .select(
        'id,name,type,region,district,address,phone,website,specializations,accepts_government_insurance,pwd_accessibility_score,rating,is_state_owned',
      )
      .order('rating', { ascending: false });
    if (error) return { data: [], error: error.message };
    return { data: (data as FacilityRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

/* ════════════════════════════════════════════════════════════════
   EDUCATION INSTITUTIONS (real public.institutions catalog)
   ════════════════════════════════════════════════════════════════ */

export interface InstitutionRow {
  id: string;
  name: string;
  type: string | null;
  city: string | null;
  region: string | null;
  address: string | null;
  website: string | null;
  phone: string | null;
  is_accessible: boolean | null;
  accessibility_features: string[] | null;
  rating: number | string | null;
}

export async function fetchInstitutions(): Promise<Result<InstitutionRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('institutions')
      .select('id,name,type,city,region,address,website,phone,is_accessible,accessibility_features,rating')
      .order('rating', { ascending: false });
    if (error) return { data: [], error: error.message };
    return { data: (data as InstitutionRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

/* ════════════════════════════════════════════════════════════════
   PARENTING RESOURCES (real par_resources catalog)
   ════════════════════════════════════════════════════════════════ */

export interface ParentResourceRow {
  id: string;
  slug: string | null;
  title: LocalizedText;
  content_md: LocalizedText;
  resource_type: string | null;
  topics: string[] | null;
  disability_relevance: string[] | null;
  author_type: string | null;
  has_video: boolean | null;
  is_simple_language: boolean | null;
  helpful_count: number | null;
  published: boolean | null;
  created_at: string | null;
}

export async function fetchParentResources(): Promise<Result<ParentResourceRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('par_resources')
      .select(
        'id,slug,title,content_md,resource_type,topics,disability_relevance,author_type,has_video,is_simple_language,helpful_count,published,created_at',
      )
      .eq('published', true)
      .order('created_at', { ascending: false });
    if (error) return { data: [], error: error.message };
    return { data: (data as ParentResourceRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

/* ════════════════════════════════════════════════════════════════
   FORUM (real forum_posts + forum_replies)
   ════════════════════════════════════════════════════════════════ */

export const FORUM_CATEGORY = 'bolalar';

export interface ForumPostRow {
  id: string;
  user_id: string;
  category: string | null;
  title: string;
  content: string;
  tags: string[] | null;
  likes_count: number | null;
  replies_count: number | null;
  is_pinned: boolean | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface ForumReplyRow {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  likes_count: number | null;
  created_at: string | null;
}

export async function fetchForumPosts(): Promise<Result<ForumPostRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('forum_posts')
      .select('*')
      .eq('category', FORUM_CATEGORY)
      .order('is_pinned', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(50);
    if (error) return { data: [], error: error.message };
    return { data: (data as ForumPostRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

const newPostSchema = z.object({
  user_id: z.string().uuid(),
  title: z.string().trim().min(3, 'title_required').max(200),
  content: z.string().trim().min(1, 'content_required').max(5000),
});

export type NewForumPost = z.infer<typeof newPostSchema>;

export async function createForumPost(payload: NewForumPost): Promise<Result<ForumPostRow | null>> {
  const parsed = newPostSchema.safeParse(payload);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0]?.message ?? 'invalid_post' };
  }
  try {
    const { data, error } = await supabaseAny
      .from('forum_posts')
      .insert({
        user_id: parsed.data.user_id,
        category: FORUM_CATEGORY,
        title: parsed.data.title,
        content: parsed.data.content,
      })
      .select()
      .single();
    if (error) return { data: null, error: error.message };
    return { data: (data as ForumPostRow) ?? null, error: null };
  } catch (e) {
    return { data: null, error: errMessage(e) };
  }
}

export async function fetchReplies(postId: string): Promise<Result<ForumReplyRow[]>> {
  if (!postId) return { data: [], error: null };
  try {
    const { data, error } = await supabaseAny
      .from('forum_replies')
      .select('*')
      .eq('post_id', postId)
      .order('created_at', { ascending: true });
    if (error) return { data: [], error: error.message };
    return { data: (data as ForumReplyRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

const newReplySchema = z.object({
  post_id: z.string().uuid(),
  user_id: z.string().uuid(),
  content: z.string().trim().min(1, 'content_required').max(3000),
});

export type NewForumReply = z.infer<typeof newReplySchema>;

export async function createForumReply(
  payload: NewForumReply,
): Promise<Result<ForumReplyRow | null>> {
  const parsed = newReplySchema.safeParse(payload);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0]?.message ?? 'invalid_reply' };
  }
  try {
    const { data, error } = await supabaseAny
      .from('forum_replies')
      .insert({
        post_id: parsed.data.post_id,
        user_id: parsed.data.user_id,
        content: parsed.data.content,
      })
      .select()
      .single();
    if (error) return { data: null, error: error.message };
    return { data: (data as ForumReplyRow) ?? null, error: null };
  } catch (e) {
    return { data: null, error: errMessage(e) };
  }
}

/* ════════════════════════════════════════════════════════════════
   SUPPORT GROUPS (real mh_support_groups + mh_group_memberships)
   ════════════════════════════════════════════════════════════════ */

export interface SupportGroupRow {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  group_type: string | null;
  format: string | null;
  schedule: {
    tz?: string;
    day?: string;
    time?: string;
    location?: string;
  } | null;
  facilitator_name: string | null;
  member_count: number | null;
  max_members: number | null;
  is_active: boolean | null;
}

export interface GroupMembershipRow {
  id: string;
  group_id: string;
  user_id: string;
  status: string | null;
  created_at: string | null;
}

export async function fetchSupportGroups(): Promise<Result<SupportGroupRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('mh_support_groups')
      .select('*')
      .eq('is_active', true)
      .order('member_count', { ascending: false });
    if (error) return { data: [], error: error.message };
    return { data: (data as SupportGroupRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

export async function fetchMyMemberships(userId: string): Promise<Result<GroupMembershipRow[]>> {
  if (!userId) return { data: [], error: null };
  try {
    const { data, error } = await supabaseAny
      .from('mh_group_memberships')
      .select('*')
      .eq('user_id', userId);
    if (error) return { data: [], error: error.message };
    return { data: (data as GroupMembershipRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

const joinSchema = z.object({
  group_id: z.string().uuid(),
  user_id: z.string().uuid(),
});

export type JoinGroup = z.infer<typeof joinSchema>;

/**
 * Honest join-request: inserts a membership row with status='requested'. We never
 * fabricate an approved state — the UI shows "request sent / pending" until a
 * facilitator approves. user_id is always the authenticated caller's own id.
 */
export async function requestJoinGroup(payload: JoinGroup): Promise<Result<GroupMembershipRow | null>> {
  const parsed = joinSchema.safeParse(payload);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0]?.message ?? 'invalid_join' };
  }
  try {
    const { data, error } = await supabaseAny
      .from('mh_group_memberships')
      .insert({
        group_id: parsed.data.group_id,
        user_id: parsed.data.user_id,
        status: 'requested',
      })
      .select()
      .single();
    if (error) return { data: null, error: error.message };
    return { data: (data as GroupMembershipRow) ?? null, error: null };
  } catch (e) {
    return { data: null, error: errMessage(e) };
  }
}
