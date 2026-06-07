/**
 * parentingApi.ts — Centralized data layer for the Parenting module.
 *
 * All reads/writes go through PostgREST-exposed public bridge views
 * (security_invoker = true, RLS-scoped). The underlying `parenting.*` base
 * tables key ownership on auth.uid() = user_id, so the active Supabase session
 * user id is passed directly (no identity-schema resolution needed).
 *
 * Views/tables used:
 *  - par_resources              (public read: published rows; localized jsonb)
 *  - par_community_groups       (public read: is_active groups; localized jsonb)
 *  - par_meetups                (public read: localized jsonb + relative schedule)
 *  - par_coaching_conversations (insert/select: own rows — AI coach turns)
 *  - par_parent_profiles        (select/insert/update: own profile — checklist)
 *  - notifications              (insert: honest "request recorded" record)
 *
 * The AI coach calls the deployed `ai-chat` edge function. When the model is
 * unreachable or returns the fallback provider, helpers report it honestly via
 * AiUnavailableError — nothing here fabricates "personalized" advice.
 */

import { supabaseAny } from '@/lib/supabase';
import type { LocalizedText } from './localized';

/* ── Dev-only logger (no console.* in production) ── */
const isDev = Boolean(import.meta.env?.DEV);
function logError(scope: string, err: unknown): void {
  if (isDev) {
    console.error(`[parenting:${scope}]`, err);
  }
}

/* ── Row types ── */

export interface ResourceRow {
  id: string;
  slug: string | null;
  title: LocalizedText;
  content_md: LocalizedText;
  resource_type: string | null;
  target_audience: string[] | null;
  topics: string[] | null;
  disability_relevance: string[] | null;
  author_type: string | null;
  has_video: boolean | null;
  has_audio: boolean | null;
  has_sign_language: boolean | null;
  is_simple_language: boolean | null;
  view_count: number | null;
  helpful_count: number | null;
  published: boolean | null;
  created_at: string;
}

export interface CommunityGroupRow {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  group_type: string | null;
  member_count: number | null;
  post_count: number | null;
  is_active: boolean | null;
}

export interface MeetupRow {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  meeting_type: string | null;
  schedule: { time?: string; date_offset_days?: number; duration_minutes?: number } | null;
  location: string | null;
  max_participants: number | null;
  current_participants: number | null;
}

export interface CoachingConversationRow {
  id: string;
  user_id: string;
  topic: string | null;
  question: string | null;
  ai_response: string | null;
  was_helpful: boolean | null;
  created_at: string;
}

export interface ParentProfileRow {
  id: string;
  user_id: string;
  parent_type: string[] | null;
  children: unknown | null;
  household_composition: Record<string, unknown> | null;
  support_network: Record<string, unknown> | null;
  main_challenges: string[] | null;
  biggest_wins: string[] | null;
  updated_at: string | null;
}

/** Preparation checklist persisted as a namespaced sub-object on the profile. */
export type ChecklistState = Record<string, boolean>;

/* ── AI availability error ── */

/** Raised when the AI service (ai-chat) is unreachable or unconfigured. */
export class AiUnavailableError extends Error {
  constructor(message = 'AI service unavailable') {
    super(message);
    this.name = 'AiUnavailableError';
  }
}

/* ── AI coach (ai-chat edge function) ── */

interface AiChatResponse {
  content: string;
  provider: string;
  tokens_used?: number;
}

/** System framing prepended to the user's question for the parenting context. */
const PARENTING_SYSTEM_CONTEXT =
  'You are the IMKON parenting coach for Uzbekistan. You support disabled parents ' +
  'and parents of children with disabilities with practical, compassionate, ' +
  'culturally-aware guidance. You are NOT a doctor, therapist, or lawyer: never ' +
  'give medical, psychological, or legal diagnoses, and for any safety, medical, ' +
  'or legal concern advise contacting a qualified professional. Reply in the same ' +
  'language the parent used. Keep answers concrete, warm, and actionable.';

/**
 * Send the parent's question to the deployed `ai-chat` edge function.
 *
 * The parenting framing is delivered inside the message stream (context stays
 * the generic 'general'), with prior turns included for continuity. Throws
 * AiUnavailableError when the model is unreachable or returns the fallback
 * provider, so callers can render an honest "AI unavailable" state.
 */
export async function callParentingCoach(
  question: string,
  history: Array<{ role: 'user' | 'assistant'; content: string }> = [],
): Promise<{ content: string; provider: string }> {
  const messages = [
    { role: 'system', content: PARENTING_SYSTEM_CONTEXT },
    ...history,
    { role: 'user', content: question },
  ];

  let data: AiChatResponse | null = null;
  let invokeError: unknown = null;
  try {
    const res = await supabaseAny.functions.invoke('ai-chat', {
      body: { messages, context: 'general' },
    });
    data = res.data as AiChatResponse | null;
    invokeError = res.error;
  } catch (err) {
    invokeError = err;
  }

  if (invokeError) {
    logError('ai-chat', invokeError);
    throw new AiUnavailableError();
  }
  const content = (data?.content ?? '').toString();
  const provider = (data?.provider ?? '').toString();
  if (!content || provider === 'fallback') {
    throw new AiUnavailableError();
  }
  return { content, provider };
}

/** Persist one coach turn (question + answer) to the user's history. */
export async function saveCoachingTurn(
  userId: string,
  question: string,
  aiResponse: string,
): Promise<{ ok: boolean; error: string | null }> {
  const { error } = await supabaseAny.from('par_coaching_conversations').insert({
    user_id: userId,
    topic: 'general',
    question,
    ai_response: aiResponse,
  });
  if (error) logError('saveCoachingTurn', error);
  return { ok: !error, error: error?.message ?? null };
}

/** Load the most recent coaching turns for the signed-in parent (oldest first). */
export async function loadCoachingHistory(
  userId: string,
  limit = 20,
): Promise<{ data: CoachingConversationRow[]; error: string | null }> {
  const { data, error } = await supabaseAny
    .from('par_coaching_conversations')
    .select('id,user_id,topic,question,ai_response,was_helpful,created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) logError('loadCoachingHistory', error);
  const rows = ((data as CoachingConversationRow[]) ?? []).slice().reverse();
  return { data: rows, error: error?.message ?? null };
}

/* ── Community group join (no membership table — honest notification) ── */

export async function requestGroupJoin(
  userId: string,
  groupName: string,
): Promise<{ ok: boolean; error: string | null }> {
  const { error } = await supabaseAny.from('notifications').insert({
    user_id: userId,
    title: 'Guruhga qoʻshilish soʻrovi',
    body: groupName,
    type: 'info',
    is_read: false,
    action_url: '/dashboard/parenting',
  });
  if (error) logError('requestGroupJoin', error);
  return { ok: !error, error: error?.message ?? null };
}

/* ── Meetup registration (no registrations table — honest notification) ── */

export async function requestMeetupRegistration(
  userId: string,
  meetupTitle: string,
): Promise<{ ok: boolean; error: string | null }> {
  const { error } = await supabaseAny.from('notifications').insert({
    user_id: userId,
    title: 'Uchrashuvga roʻyxatdan oʻtish soʻrovi',
    body: meetupTitle,
    type: 'info',
    is_read: false,
    action_url: '/dashboard/parenting',
  });
  if (error) logError('requestMeetupRegistration', error);
  return { ok: !error, error: error?.message ?? null };
}

/* ── Preparation checklist (persisted on par_parent_profiles) ──
 *
 * No dedicated column exists yet, so checklist state is stored under a
 * namespaced key inside the existing writable `support_network` jsonb
 * (read-modify-write merge preserves any other support_network data). A
 * cleaner dedicated `preparation_checklist jsonb` column is drafted in
 * audit/raw/db-requests-parenting.sql.
 */

const CHECKLIST_KEY = '_preparation_checklist';

export async function loadParentProfile(
  userId: string,
): Promise<{ data: ParentProfileRow | null; error: string | null }> {
  const { data, error } = await supabaseAny
    .from('par_parent_profiles')
    .select('*')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) logError('loadParentProfile', error);
  return { data: (data as ParentProfileRow) ?? null, error: error?.message ?? null };
}

export function readChecklist(profile: ParentProfileRow | null): ChecklistState {
  const network = profile?.support_network;
  if (!network || typeof network !== 'object') return {};
  const raw = (network as Record<string, unknown>)[CHECKLIST_KEY];
  if (!raw || typeof raw !== 'object') return {};
  const out: ChecklistState = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof v === 'boolean') out[k] = v;
  }
  return out;
}

/**
 * Persist the checklist state for the signed-in parent. Creates the profile row
 * on first save, otherwise merges into the existing support_network jsonb.
 */
export async function saveChecklist(
  userId: string,
  profile: ParentProfileRow | null,
  checklist: ChecklistState,
): Promise<{ data: ParentProfileRow | null; error: string | null }> {
  const existingNetwork =
    profile?.support_network && typeof profile.support_network === 'object'
      ? (profile.support_network as Record<string, unknown>)
      : {};
  const nextNetwork = { ...existingNetwork, [CHECKLIST_KEY]: checklist };

  if (profile?.id) {
    const { data, error } = await supabaseAny
      .from('par_parent_profiles')
      .update({ support_network: nextNetwork, updated_at: new Date().toISOString() })
      .eq('id', profile.id)
      .select()
      .single();
    if (error) logError('saveChecklist:update', error);
    return { data: (data as ParentProfileRow) ?? null, error: error?.message ?? null };
  }

  const { data, error } = await supabaseAny
    .from('par_parent_profiles')
    .insert({ user_id: userId, support_network: nextNetwork })
    .select()
    .single();
  if (error) logError('saveChecklist:insert', error);
  return { data: (data as ParentProfileRow) ?? null, error: error?.message ?? null };
}

/* ── Meetup schedule helper ── */

/** Resolve a meetup's relative schedule to an absolute Date (date_offset_days from now). */
export function resolveMeetupDate(schedule: MeetupRow['schedule']): Date | null {
  if (!schedule || typeof schedule.date_offset_days !== 'number') return null;
  const d = new Date();
  d.setDate(d.getDate() + schedule.date_offset_days);
  if (schedule.time && /^\d{1,2}:\d{2}$/.test(schedule.time)) {
    const parts = schedule.time.split(':');
    const h = Number(parts[0]);
    const m = Number(parts[1]);
    d.setHours(h, m, 0, 0);
  }
  return d;
}
