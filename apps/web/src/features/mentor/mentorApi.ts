/**
 * mentorApi.ts — Centralized data layer for the IMKON Mentor (life-coach) module.
 *
 * Every read/write is scoped to the signed-in Supabase user (auth.uid() = user_id)
 * through RLS-enforced tables and PostgREST-exposed bridge views:
 *
 *  - mh_mood_entries     (public view → mental_health.mood_entries; daily check-ins)
 *  - mh_journal_entries  (public view → mental_health.journal_entries; reflections)
 *  - public.goals        (real table; full own CRUD — title/category/status/progress)
 *  - public.mentor_conversations (real table; persisted AI-mentor chat turns)
 *
 * The AI mentor calls the deployed `ai-chat` edge function. When the model is
 * unreachable or returns the fallback provider, helpers throw AiUnavailableError
 * so callers can render an honest "AI unavailable" state — nothing here fabricates
 * advice, stats, or "personalized" analysis.
 */

import { supabaseAny } from '@/lib/supabase';

/* ── Dev-only logger (no console.* in production) ── */
const isDev = Boolean(import.meta.env?.DEV);
function logError(scope: string, err: unknown): void {
  if (isDev) {
    console.error(`[mentor:${scope}]`, err);
  }
}

/* ── Shared constants ── */

/** Wellness areas tracked in a daily check-in. */
export type WellnessArea = 'energy' | 'sleep' | 'social' | 'pain' | 'nutrition';
export const WELLNESS_AREA_KEYS: readonly WellnessArea[] = [
  'energy',
  'sleep',
  'social',
  'pain',
  'nutrition',
] as const;

/** Goal categories accepted by the public.goals CHECK constraint. */
export type GoalCategory = 'personal' | 'education' | 'employment' | 'health' | 'social';
export const GOAL_CATEGORY_KEYS: readonly GoalCategory[] = [
  'personal',
  'education',
  'employment',
  'health',
  'social',
] as const;

/** Goal lifecycle status accepted by the public.goals CHECK constraint. */
export type GoalStatus = 'active' | 'completed' | 'abandoned';

/* ── Row types ── */

export interface MoodEntryRow {
  id: string;
  user_id: string;
  mood_score: number;
  mood_emoji: string | null;
  factors: string[] | null;
  notes: string | null;
  activities: string[] | null;
  sleep_quality: number | null;
  energy_level: number | null;
  created_at: string;
}

export interface JournalEntryRow {
  id: string;
  user_id: string;
  entry_type: string | null;
  content: string | null;
  gratitude_items: string[] | null;
  thought_record: { title?: string; tags?: string[] } | null;
  mood_at_time: number | null;
  is_private: boolean | null;
  created_at: string;
}

export interface GoalRow {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  category: GoalCategory;
  target_date: string | null;
  status: GoalStatus;
  progress: number;
  created_at: string;
  updated_at: string;
}

export interface MentorConversationRow {
  id: string;
  user_id: string;
  module: string | null;
  messages: ChatTurn[] | null;
  model_used: string | null;
  tokens_used: number | null;
  feedback_rating: number | null;
  created_at: string | null;
}

/* ── Result envelope ── */

export interface Result<T> {
  data: T;
  error: string | null;
}

/* ──────────────────────────────────────────────────────────────────────────
 * Daily check-in (mh_mood_entries)
 * ──────────────────────────────────────────────────────────────────────── */

/**
 * The wellness columns energy_level / sleep_quality map to real columns; the
 * remaining areas (social/pain/nutrition) have no dedicated column, so they are
 * encoded into the existing `factors[]` text array as `"area:value"` tags. This
 * is honest and queryable (no fabricated schema). A dedicated jsonb column is
 * drafted in audit/raw/db-requests-mentor.sql.
 */
const WELLNESS_FACTOR_PREFIX: Record<WellnessArea, boolean> = {
  energy: false,
  sleep: false,
  social: true,
  pain: true,
  nutrition: true,
};

export interface NewCheckIn {
  moodScore: number;
  moodEmoji: string;
  wellness: Record<WellnessArea, number>;
  note: string;
}

/** Encode the wellness sub-scores that have no column into `factors[]` tags. */
export function encodeWellnessFactors(wellness: Record<WellnessArea, number>): string[] {
  return WELLNESS_AREA_KEYS.filter((k) => WELLNESS_FACTOR_PREFIX[k]).map(
    (k) => `${k}:${wellness[k]}`,
  );
}

/** Decode `"area:value"` factor tags back into a partial wellness map. */
export function decodeWellnessFactors(factors: string[] | null): Partial<Record<WellnessArea, number>> {
  const out: Partial<Record<WellnessArea, number>> = {};
  if (!factors) return out;
  for (const tag of factors) {
    const [area, raw] = tag.split(':');
    if (area && WELLNESS_AREA_KEYS.includes(area as WellnessArea)) {
      const val = Number(raw);
      if (Number.isFinite(val)) out[area as WellnessArea] = val;
    }
  }
  return out;
}

/** Reconstruct the full 5-area wellness map from a stored mood row. */
export function wellnessFromRow(row: MoodEntryRow): Record<WellnessArea, number> {
  const decoded = decodeWellnessFactors(row.factors);
  return {
    energy: row.energy_level ?? decoded.energy ?? 0,
    sleep: row.sleep_quality ?? decoded.sleep ?? 0,
    social: decoded.social ?? 0,
    pain: decoded.pain ?? 0,
    nutrition: decoded.nutrition ?? 0,
  };
}

export async function insertCheckIn(
  userId: string,
  payload: NewCheckIn,
): Promise<{ ok: boolean; error: string | null }> {
  const row = {
    user_id: userId,
    mood_score: payload.moodScore,
    mood_emoji: payload.moodEmoji,
    energy_level: payload.wellness.energy,
    sleep_quality: payload.wellness.sleep,
    factors: encodeWellnessFactors(payload.wellness),
    notes: payload.note.trim() || null,
  };
  const { error } = await supabaseAny.from('mh_mood_entries').insert(row);
  if (error) logError('insertCheckIn', error);
  return { ok: !error, error: error?.message ?? null };
}

/** Load recent check-ins (oldest first) for charts/streaks. */
export async function loadCheckIns(
  userId: string,
  limit = 30,
): Promise<Result<MoodEntryRow[]>> {
  const { data, error } = await supabaseAny
    .from('mh_mood_entries')
    .select('id,user_id,mood_score,mood_emoji,factors,notes,activities,sleep_quality,energy_level,created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) logError('loadCheckIns', error);
  const rows = ((data as MoodEntryRow[]) ?? []).slice().reverse();
  return { data: rows, error: error?.message ?? null };
}

/* ──────────────────────────────────────────────────────────────────────────
 * Journal (mh_journal_entries)
 * ──────────────────────────────────────────────────────────────────────── */

export interface NewJournalEntry {
  title: string;
  content: string;
  moodScore?: number | null;
}

export async function insertJournalEntry(
  userId: string,
  payload: NewJournalEntry,
): Promise<{ ok: boolean; error: string | null }> {
  const row = {
    user_id: userId,
    entry_type: 'reflection',
    content: payload.content.trim(),
    thought_record: { title: payload.title.trim() },
    mood_at_time: payload.moodScore ?? null,
    is_private: true,
  };
  const { error } = await supabaseAny.from('mh_journal_entries').insert(row);
  if (error) logError('insertJournalEntry', error);
  return { ok: !error, error: error?.message ?? null };
}

export async function loadJournalEntries(
  userId: string,
  limit = 50,
): Promise<Result<JournalEntryRow[]>> {
  const { data, error } = await supabaseAny
    .from('mh_journal_entries')
    .select('id,user_id,entry_type,content,gratitude_items,thought_record,mood_at_time,is_private,created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) logError('loadJournalEntries', error);
  return { data: (data as JournalEntryRow[]) ?? [], error: error?.message ?? null };
}

/** Extract the title stored in thought_record (falls back to a content snippet). */
export function journalTitle(row: JournalEntryRow): string {
  const stored = row.thought_record?.title;
  if (stored && stored.trim()) return stored.trim();
  const body = (row.content ?? '').trim();
  return body.length > 48 ? `${body.slice(0, 48)}…` : body;
}

/* ──────────────────────────────────────────────────────────────────────────
 * Goals (public.goals)
 * ──────────────────────────────────────────────────────────────────────── */

export interface NewGoal {
  title: string;
  description?: string;
  category: GoalCategory;
  targetDate?: string | null;
}

export interface GoalUpdate {
  title?: string;
  description?: string | null;
  category?: GoalCategory;
  target_date?: string | null;
  status?: GoalStatus;
  progress?: number;
}

export async function loadGoals(userId: string): Promise<Result<GoalRow[]>> {
  const { data, error } = await supabaseAny
    .from('goals')
    .select('id,user_id,title,description,category,target_date,status,progress,created_at,updated_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) logError('loadGoals', error);
  return { data: (data as GoalRow[]) ?? [], error: error?.message ?? null };
}

export async function createGoal(
  userId: string,
  goal: NewGoal,
): Promise<Result<GoalRow | null>> {
  const row = {
    user_id: userId,
    title: goal.title.trim(),
    description: goal.description?.trim() || null,
    category: goal.category,
    target_date: goal.targetDate || null,
    status: 'active' as GoalStatus,
    progress: 0,
  };
  const { data, error } = await supabaseAny.from('goals').insert(row).select().single();
  if (error) logError('createGoal', error);
  return { data: (data as GoalRow) ?? null, error: error?.message ?? null };
}

export async function updateGoal(
  id: string,
  updates: GoalUpdate,
): Promise<Result<GoalRow | null>> {
  const patch: Record<string, unknown> = { ...updates, updated_at: new Date().toISOString() };
  const { data, error } = await supabaseAny
    .from('goals')
    .update(patch)
    .eq('id', id)
    .select()
    .single();
  if (error) logError('updateGoal', error);
  return { data: (data as GoalRow) ?? null, error: error?.message ?? null };
}

export async function deleteGoal(id: string): Promise<{ ok: boolean; error: string | null }> {
  const { error } = await supabaseAny.from('goals').delete().eq('id', id);
  if (error) logError('deleteGoal', error);
  return { ok: !error, error: error?.message ?? null };
}

/* ──────────────────────────────────────────────────────────────────────────
 * AI mentor chat (ai-chat edge function + public.mentor_conversations)
 * ──────────────────────────────────────────────────────────────────────── */

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

/** Raised when the AI service (ai-chat) is unreachable or unconfigured. */
export class AiUnavailableError extends Error {
  constructor(message = 'AI service unavailable') {
    super(message);
    this.name = 'AiUnavailableError';
  }
}

interface AiChatResponse {
  content: string;
  provider: string;
  tokens_used?: number;
}

/** System framing for the mentor/life-coach context. */
const MENTOR_SYSTEM_CONTEXT =
  'You are the IMKON life mentor for people with disabilities in Uzbekistan. ' +
  'You provide warm, practical, motivational coaching on goals, daily habits, ' +
  'wellbeing, and personal growth. You are NOT a doctor, therapist, or lawyer: ' +
  'never give medical, psychological, or legal diagnoses, and for any safety, ' +
  'medical, or legal concern advise contacting a qualified professional or, in ' +
  'a crisis, local emergency services. Reply in the same language the person ' +
  'used. Keep answers concrete, encouraging, and actionable.';

/**
 * Send the user's message to the deployed `ai-chat` edge function.
 * Throws AiUnavailableError when the model is unreachable or returns the
 * fallback provider, so callers can show an honest unavailable state.
 */
export async function callMentor(
  message: string,
  history: ChatTurn[] = [],
): Promise<{ content: string; provider: string; tokensUsed: number }> {
  const messages = [
    { role: 'system', content: MENTOR_SYSTEM_CONTEXT },
    ...history,
    { role: 'user', content: message },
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
    logError('callMentor', invokeError);
    throw new AiUnavailableError();
  }
  const content = (data?.content ?? '').toString();
  const provider = (data?.provider ?? '').toString();
  if (!content || provider === 'fallback') {
    throw new AiUnavailableError();
  }
  return { content, provider, tokensUsed: Number(data?.tokens_used ?? 0) || 0 };
}

/** Load the user's saved mentor conversation (single rolling thread). */
export async function loadMentorConversation(
  userId: string,
): Promise<Result<MentorConversationRow | null>> {
  const { data, error } = await supabaseAny
    .from('mentor_conversations')
    .select('id,user_id,module,messages,model_used,tokens_used,feedback_rating,created_at')
    .eq('user_id', userId)
    .eq('module', 'mentor')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) logError('loadMentorConversation', error);
  return { data: (data as MentorConversationRow) ?? null, error: error?.message ?? null };
}

/**
 * Persist the full conversation turn list. Creates the thread on first save,
 * otherwise updates the existing row's messages/model/token totals.
 */
export async function saveMentorConversation(
  userId: string,
  existing: MentorConversationRow | null,
  messages: ChatTurn[],
  modelUsed: string,
  tokensUsed: number,
): Promise<Result<MentorConversationRow | null>> {
  if (existing?.id) {
    const { data, error } = await supabaseAny
      .from('mentor_conversations')
      .update({
        messages,
        model_used: modelUsed,
        tokens_used: (existing.tokens_used ?? 0) + tokensUsed,
      })
      .eq('id', existing.id)
      .select()
      .single();
    if (error) logError('saveMentorConversation:update', error);
    return { data: (data as MentorConversationRow) ?? null, error: error?.message ?? null };
  }

  const { data, error } = await supabaseAny
    .from('mentor_conversations')
    .insert({
      user_id: userId,
      module: 'mentor',
      messages,
      model_used: modelUsed,
      tokens_used: tokensUsed,
    })
    .select()
    .single();
  if (error) logError('saveMentorConversation:insert', error);
  return { data: (data as MentorConversationRow) ?? null, error: error?.message ?? null };
}

/* ──────────────────────────────────────────────────────────────────────────
 * Aggregates / insights (honest, computed from real entries)
 * ──────────────────────────────────────────────────────────────────────── */

const MS_PER_DAY = 86_400_000;

/** Local YYYY-MM-DD key for a timestamp (groups entries by calendar day). */
export function dayKey(iso: string): string {
  const d = new Date(iso);
  const y = d.getFullYear();
  const m = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Consecutive-day check-in streak ending today (or yesterday). Returns 0 when
 * there is no entry for today/yesterday, so the UI can stay honest.
 */
export function computeStreak(entries: Pick<MoodEntryRow, 'created_at'>[]): number {
  if (entries.length === 0) return 0;
  const days = new Set(entries.map((e) => dayKey(e.created_at)));
  const today = new Date();
  const todayKey = dayKey(today.toISOString());
  const yesterdayKey = dayKey(new Date(today.getTime() - MS_PER_DAY).toISOString());
  if (!days.has(todayKey) && !days.has(yesterdayKey)) return 0;

  let streak = 0;
  const cursor = new Date(today);
  if (!days.has(todayKey)) cursor.setTime(cursor.getTime() - MS_PER_DAY);
  while (days.has(dayKey(cursor.toISOString()))) {
    streak += 1;
    cursor.setTime(cursor.getTime() - MS_PER_DAY);
  }
  return streak;
}

export interface WellnessTrend {
  area: 'mood' | WellnessArea;
  current: number;
  previous: number;
  trend: 'up' | 'down' | 'stable';
  count: number;
}

const TREND_EPSILON = 0.15;

function avg(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((s, v) => s + v, 0) / values.length;
}

function trendDir(current: number, previous: number): 'up' | 'down' | 'stable' {
  if (previous === 0) return 'stable';
  if (current - previous > TREND_EPSILON) return 'up';
  if (previous - current > TREND_EPSILON) return 'down';
  return 'stable';
}

/**
 * Compute mood + per-area trends comparing the most recent 7 days against the
 * prior 7 days. Areas with no data in either window are omitted, so the UI only
 * ever shows trends backed by real entries.
 */
export function computeWellnessTrends(entries: MoodEntryRow[]): WellnessTrend[] {
  const now = Date.now();
  const recent = entries.filter((e) => now - new Date(e.created_at).getTime() <= 7 * MS_PER_DAY);
  const prior = entries.filter((e) => {
    const age = now - new Date(e.created_at).getTime();
    return age > 7 * MS_PER_DAY && age <= 14 * MS_PER_DAY;
  });

  const areaValues = (rows: MoodEntryRow[], area: 'mood' | WellnessArea): number[] => {
    if (area === 'mood') return rows.map((r) => r.mood_score).filter((n) => Number.isFinite(n));
    return rows
      .map((r) => wellnessFromRow(r)[area])
      .filter((n) => Number.isFinite(n) && n > 0);
  };

  const areas: ('mood' | WellnessArea)[] = ['mood', ...WELLNESS_AREA_KEYS];
  const trends: WellnessTrend[] = [];
  for (const area of areas) {
    const recentVals = areaValues(recent, area);
    const priorVals = areaValues(prior, area);
    if (recentVals.length === 0) continue;
    const current = avg(recentVals);
    const previous = avg(priorVals);
    trends.push({
      area,
      current,
      previous,
      trend: priorVals.length === 0 ? 'stable' : trendDir(current, previous),
      count: recentVals.length,
    });
  }
  return trends;
}

export interface GoalStats {
  active: number;
  completed: number;
  total: number;
  averageProgress: number | null;
}

/** Goal aggregates with a guarded average (null when there are no goals). */
export function computeGoalStats(goals: GoalRow[]): GoalStats {
  const active = goals.filter((g) => g.status === 'active').length;
  const completed = goals.filter((g) => g.status === 'completed').length;
  const total = goals.length;
  const averageProgress =
    total === 0 ? null : Math.round(goals.reduce((s, g) => s + (g.progress ?? 0), 0) / total);
  return { active, completed, total, averageProgress };
}
