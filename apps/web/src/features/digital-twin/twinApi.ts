/**
 * twinApi — real data layer for the privacy-critical Digital Twin surface.
 *
 * Reads/writes go through the `public.twin_*` security_invoker bridge views
 * (see audit/raw/db-requests-digital-twin.sql), preserving RLS. Nothing is
 * fabricated:
 *   - The profile (incl. consent flags) is loaded from twin_profiles on mount
 *     and persisted via a real upsert. The creation wizard only completes after
 *     a successful insert/upsert.
 *   - Practice scenarios come from twin_scenarios. The table is seeded EMPTY,
 *     so the UI honestly shows an empty state until the seed
 *     (audit/raw/db-requests-digital-twin.sql) is applied.
 *   - A practice session is a real insert into twin_practice_sessions; dialogue
 *     turns are produced by invoking the existing `ai-chat` edge function. When
 *     AI is unavailable the UI says so honestly.
 *   - Advocacy prep is real CRUD against twin_advocacy_prep.
 *   - Family-access grants reuse the EXISTING public.account_delegations table
 *     (scope 'documents' | 'full'); nothing about health/behavior is simulated.
 *
 * Feature-detect: when a bridge view / table is missing (42P01 / PGRST205) we
 * return backendMissing=true so the UI shows an honest "not provisioned" state.
 */
import { z } from 'zod';
import { supabase, supabaseAny } from '@/lib/supabase';

/* ── Localized jsonb helper ── */

export type Locale = 'uz' | 'uz-cyrl' | 'ru' | 'en';

export interface LocalizedText {
  uz?: string;
  ru?: string;
  en?: string;
  [k: string]: string | undefined;
}

/** Pick the best localized string; uz is the canonical fallback. */
export function localized(value: unknown, locale: Locale): string {
  if (!value || typeof value !== 'object') return typeof value === 'string' ? value : '';
  const obj = value as LocalizedText;
  const primary = locale === 'uz-cyrl' ? 'uz' : locale;
  return obj[primary] ?? obj.uz ?? obj.en ?? obj.ru ?? '';
}

/* ── Data-source consent toggles shown in the wizard ── */

export type TwinDataSource =
  | 'profile'
  | 'disability'
  | 'medical'
  | 'work'
  | 'education'
  | 'goals';

export const TWIN_DATA_SOURCES: readonly TwinDataSource[] = [
  'profile',
  'disability',
  'medical',
  'work',
  'education',
  'goals',
] as const;

export const COMMUNICATION_STYLES = ['formal', 'casual', 'mixed'] as const;
export type CommunicationStyle = (typeof COMMUNICATION_STYLES)[number];

export const TWIN_AVATARS = ['🧑', '👩', '🧔', '👨‍🦽', '👩‍🦯', '🧑‍🦱', '👨‍🦲', '🧑‍💻'] as const;

/* ── Domain types ── */

export interface TwinProfile {
  id: string;
  userId: string;
  dataSourcesEnabled: TwinDataSource[];
  communicationStyle: CommunicationStyle | null;
  avatar: string | null;
  isActive: boolean;
  createdAt: string | null;
  lastUpdatedAt: string | null;
}

export interface ScenarioRow {
  id: string;
  slug: string | null;
  category: string | null;
  name: unknown;
  description: unknown;
  difficulty_levels: unknown;
  typical_duration_minutes: number | null;
}

export interface PracticeSessionRow {
  id: string;
  user_id: string;
  scenario_id: string | null;
  difficulty_level: string | null;
  session_duration_minutes: number | null;
  transcript: unknown;
  created_at: string | null;
}

export interface AdvocacyRow {
  id: string;
  user_id: string;
  situation_description: string | null;
  goals: unknown;
  talking_points: unknown;
  created_at: string | null;
}

export interface DialogueTurn {
  role: 'user' | 'assistant';
  content: string;
}

/* ── Result envelopes ── */

export interface Result<T> {
  data: T;
  error: string | null;
  backendMissing: boolean;
}

export interface MutationResult<T> {
  data: T | null;
  error: string | null;
  backendMissing: boolean;
}

/* ── Error helpers ── */

interface PgError {
  message?: string;
  code?: string;
}

function isMissingTable(err: PgError | null): boolean {
  if (!err) return false;
  return (
    err.code === '42P01' ||
    err.code === 'PGRST205' ||
    (typeof err.message === 'string' && /does not exist|schema cache/i.test(err.message))
  );
}

function errMessage(err: unknown): string {
  if (err && typeof err === 'object' && 'message' in err) {
    const m = (err as { message?: unknown }).message;
    if (typeof m === 'string') return m;
  }
  return 'Unknown error';
}

/* ── Validation ── */

const profileSchema = z.object({
  dataSourcesEnabled: z.array(
    z.enum(['profile', 'disability', 'medical', 'work', 'education', 'goals']),
  ),
  communicationStyle: z.enum(['formal', 'casual', 'mixed']).nullable(),
  avatar: z.string().min(1).max(8).nullable(),
});

export type ProfileInput = z.infer<typeof profileSchema>;

/* ── Profile: load ── */

interface ProfileRow {
  id: string;
  user_id: string;
  data_sources_enabled: unknown;
  communication_style: unknown;
  avatar_config: unknown;
  is_active: boolean | null;
  created_at: string | null;
  last_updated_at: string | null;
}

function rowToProfile(row: ProfileRow): TwinProfile {
  const dsRaw = Array.isArray(row.data_sources_enabled) ? row.data_sources_enabled : [];
  const ds = dsRaw.filter(
    (s): s is TwinDataSource => (TWIN_DATA_SOURCES as readonly string[]).includes(s as string),
  );
  const cs =
    row.communication_style && typeof row.communication_style === 'object'
      ? ((row.communication_style as { style?: string }).style ?? null)
      : null;
  const avatar =
    row.avatar_config && typeof row.avatar_config === 'object'
      ? ((row.avatar_config as { emoji?: string }).emoji ?? null)
      : null;
  return {
    id: row.id,
    userId: row.user_id,
    dataSourcesEnabled: ds,
    communicationStyle: (COMMUNICATION_STYLES as readonly string[]).includes(cs ?? '')
      ? (cs as CommunicationStyle)
      : null,
    avatar,
    isActive: row.is_active ?? true,
    createdAt: row.created_at,
    lastUpdatedAt: row.last_updated_at,
  };
}

/** Load the user's twin profile, or null when none exists yet (honest). */
export async function loadProfile(userId: string): Promise<Result<TwinProfile | null>> {
  try {
    const { data, error } = await supabaseAny
      .from('twin_profiles')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();
    if (error) {
      return { data: null, error: error.message, backendMissing: isMissingTable(error) };
    }
    if (!data) return { data: null, error: null, backendMissing: false };
    return { data: rowToProfile(data as ProfileRow), error: null, backendMissing: false };
  } catch (err) {
    return { data: null, error: errMessage(err), backendMissing: false };
  }
}

/* ── Profile: save (upsert) ── */

export async function saveProfile(
  userId: string,
  input: ProfileInput,
): Promise<MutationResult<TwinProfile>> {
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0]?.message ?? 'Invalid profile', backendMissing: false };
  }
  const v = parsed.data;
  try {
    const row: Record<string, unknown> = {
      user_id: userId,
      data_sources_enabled: v.dataSourcesEnabled,
      communication_style: v.communicationStyle ? { style: v.communicationStyle } : null,
      avatar_config: v.avatar ? { emoji: v.avatar } : null,
      is_active: true,
      last_updated_at: new Date().toISOString(),
    };
    const { data, error } = await supabaseAny
      .from('twin_profiles')
      .upsert(row, { onConflict: 'user_id' })
      .select()
      .single();
    if (error) {
      return { data: null, error: error.message, backendMissing: isMissingTable(error) };
    }
    return { data: rowToProfile(data as ProfileRow), error: null, backendMissing: false };
  } catch (err) {
    return { data: null, error: errMessage(err), backendMissing: false };
  }
}

/* ── Scenarios ── */

export async function fetchScenarios(): Promise<Result<ScenarioRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('twin_scenarios')
      .select('id, slug, category, name, description, difficulty_levels, typical_duration_minutes')
      .eq('published', true)
      .order('category', { ascending: true });
    if (error) {
      return { data: [], error: error.message, backendMissing: isMissingTable(error) };
    }
    return { data: (data ?? []) as ScenarioRow[], error: null, backendMissing: false };
  } catch (err) {
    return { data: [], error: errMessage(err), backendMissing: false };
  }
}

/* ── Practice sessions ── */

export async function createPracticeSession(
  userId: string,
  scenarioId: string,
  difficulty: string,
  transcript: DialogueTurn[],
  durationMinutes: number | null,
): Promise<MutationResult<PracticeSessionRow>> {
  try {
    const row: Record<string, unknown> = {
      user_id: userId,
      scenario_id: scenarioId,
      difficulty_level: difficulty,
      session_duration_minutes: durationMinutes,
      transcript,
    };
    const { data, error } = await supabaseAny
      .from('twin_practice_sessions')
      .insert(row)
      .select()
      .single();
    if (error) {
      return { data: null, error: error.message, backendMissing: isMissingTable(error) };
    }
    return { data: data as PracticeSessionRow, error: null, backendMissing: false };
  } catch (err) {
    return { data: null, error: errMessage(err), backendMissing: false };
  }
}

/* ── AI dialogue (practice) via the existing ai-chat edge function ── */

export interface AiTurnResult {
  content: string | null;
  error: string | null;
  /** True when the AI service itself is unavailable (honest "AI offline"). */
  unavailable: boolean;
}

/**
 * Get the next assistant turn for a practice scenario. The role the AI plays
 * (e.g. "doctor", "recruiter") is injected as a system message; the running
 * transcript is forwarded to ai-chat. No reply is ever fabricated — if the
 * function errors or returns the static fallback, we surface unavailable=true.
 */
export async function requestDialogueTurn(
  scenarioPrompt: string,
  transcript: DialogueTurn[],
): Promise<AiTurnResult> {
  try {
    const messages = [
      { role: 'system', content: scenarioPrompt },
      ...transcript.map((t) => ({ role: t.role, content: t.content })),
    ];
    const { data, error } = await supabase.functions.invoke('ai-chat', {
      body: { messages, context: 'general', max_tokens: 400, temperature: 0.7 },
    });
    if (error) {
      return { content: null, error: error.message, unavailable: true };
    }
    const content = (data as { content?: string; provider?: string } | null)?.content ?? null;
    const provider = (data as { provider?: string } | null)?.provider ?? null;
    if (!content || provider === 'fallback') {
      // The edge function returned its static "service unavailable" message.
      return { content: null, error: null, unavailable: true };
    }
    return { content, error: null, unavailable: false };
  } catch (err) {
    return { content: null, error: errMessage(err), unavailable: true };
  }
}

/* ── Advocacy prep ── */

export async function fetchAdvocacy(userId: string): Promise<Result<AdvocacyRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('twin_advocacy_prep')
      .select('id, user_id, situation_description, goals, talking_points, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) {
      return { data: [], error: error.message, backendMissing: isMissingTable(error) };
    }
    return { data: (data ?? []) as AdvocacyRow[], error: null, backendMissing: false };
  } catch (err) {
    return { data: [], error: errMessage(err), backendMissing: false };
  }
}

export interface AdvocacyInput {
  situation: string;
  goals: string[];
  talkingPoints: string[];
}

export async function createAdvocacy(
  userId: string,
  input: AdvocacyInput,
): Promise<MutationResult<AdvocacyRow>> {
  const situation = input.situation.trim();
  if (situation.length < 3) {
    return { data: null, error: 'Situation is required', backendMissing: false };
  }
  try {
    const row: Record<string, unknown> = {
      user_id: userId,
      situation_description: situation,
      goals: input.goals.filter((g) => g.trim().length > 0),
      talking_points: input.talkingPoints.filter((p) => p.trim().length > 0),
    };
    const { data, error } = await supabaseAny
      .from('twin_advocacy_prep')
      .insert(row)
      .select()
      .single();
    if (error) {
      return { data: null, error: error.message, backendMissing: isMissingTable(error) };
    }
    return { data: data as AdvocacyRow, error: null, backendMissing: false };
  } catch (err) {
    return { data: null, error: errMessage(err), backendMissing: false };
  }
}

export async function deleteAdvocacy(id: string): Promise<MutationResult<null>> {
  try {
    const { error } = await supabaseAny.from('twin_advocacy_prep').delete().eq('id', id);
    if (error) {
      return { data: null, error: error.message, backendMissing: isMissingTable(error) };
    }
    return { data: null, error: null, backendMissing: false };
  } catch (err) {
    return { data: null, error: errMessage(err), backendMissing: false };
  }
}

/* ── Family access grants (reuse public.account_delegations) ── */

export type TwinGrantScope = 'documents' | 'full';

export interface FamilyGrantRow {
  id: string;
  grantor_id: string;
  grantee_id: string | null;
  grantee_email: string | null;
  relationship: string | null;
  scope: string | null;
  status: string | null;
  created_at: string | null;
}

/** Outgoing twin-related grants: documents/full scope, where I'm the grantor. */
export async function fetchFamilyGrants(grantorId: string): Promise<Result<FamilyGrantRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('account_delegations')
      .select('id, grantor_id, grantee_id, grantee_email, relationship, scope, status, created_at')
      .eq('grantor_id', grantorId)
      .in('scope', ['documents', 'full'])
      .order('created_at', { ascending: false });
    if (error) {
      return { data: [], error: error.message, backendMissing: isMissingTable(error) };
    }
    return { data: (data ?? []) as FamilyGrantRow[], error: null, backendMissing: false };
  } catch (err) {
    return { data: [], error: errMessage(err), backendMissing: false };
  }
}

export interface FamilyGrantInput {
  granteeEmail: string;
  scope: TwinGrantScope;
}

export async function createFamilyGrant(
  grantorId: string,
  input: FamilyGrantInput,
): Promise<MutationResult<FamilyGrantRow>> {
  const email = input.granteeEmail.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { data: null, error: 'Invalid email', backendMissing: false };
  }
  try {
    const row: Record<string, unknown> = {
      grantor_id: grantorId,
      grantee_email: email,
      relationship: 'family',
      scope: input.scope,
      status: 'pending',
    };
    const { data, error } = await supabaseAny
      .from('account_delegations')
      .insert(row)
      .select()
      .single();
    if (error) {
      return { data: null, error: error.message, backendMissing: isMissingTable(error) };
    }
    return { data: data as FamilyGrantRow, error: null, backendMissing: false };
  } catch (err) {
    return { data: null, error: errMessage(err), backendMissing: false };
  }
}

export async function revokeFamilyGrant(id: string): Promise<MutationResult<null>> {
  try {
    const { error } = await supabaseAny
      .from('account_delegations')
      .update({ status: 'revoked', decided_at: new Date().toISOString() })
      .eq('id', id);
    if (error) {
      return { data: null, error: error.message, backendMissing: isMissingTable(error) };
    }
    return { data: null, error: null, backendMissing: false };
  } catch (err) {
    return { data: null, error: errMessage(err), backendMissing: false };
  }
}
