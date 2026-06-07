/**
 * buddyApi — the real data layer for the Buddy system (route /dashboard/buddy).
 *
 * Every read/write here performs a REAL Supabase operation against RLS-scoped
 * tables. NOTHING fabricates success or invents "AI-matched" people.
 *
 * Honest modeling decisions (documented because the live schema is fixed and we
 * are additive-only — no DDL is executed here):
 *
 *  - MATCHING. There is no candidate-discovery surface: public.user_profiles is
 *    self-readable only, and get_public_profiles(uuid[]) returns just
 *    {id, full_name, avatar_url}. We therefore CANNOT present a real, ranked list
 *    of strangers, and we refuse to fake one. Instead the questionnaire persists
 *    a real public.buddy_matches row with status='searching' and buddy_id=NULL
 *    (a genuine "looking for a buddy" request). The UI then shows an honest
 *    pending state ("we'll notify you when a buddy is matched"). When a row later
 *    gains a buddy_id + status in {matched, active}, MyBuddy renders the real
 *    partner via get_public_profiles.
 *
 *  - CHECK-INS. There is no buddy_check_ins table. Check-ins are persisted into
 *    the active match row's `notes` column as a structured JSON envelope
 *    ({ kind:'buddy_checkins_v1', items:[...] }). This is real, user-scoped
 *    persistence (buddy_matches RLS = requester_id|buddy_id = auth.uid()). A
 *    dedicated table is drafted in audit/raw/db-requests-buddy.sql for the future.
 *
 *  - BECOME-A-BUDDY. There is no buddy_applications table. A "become a buddy"
 *    profile is persisted as a real public.buddy_matches row with
 *    match_type='mentorship', status='searching', buddy_id = the applicant
 *    (so the applicant is offered AS a buddy), and the application payload stored
 *    in `notes` ({ kind:'buddy_application_v1', ... }). Honest + RLS-valid
 *    (auth.uid() = buddy_id satisfies the policy). Drafted properly in db-requests.
 *
 *  - CIRCLES. Real public.chapters + public.chapter_memberships join/leave.
 *    chapters are world-readable (is_active); memberships are user-scoped (ALL).
 *
 *  - CHAT. Real public.chat_conversations (kind='buddy') + chat_messages via the
 *    shared useRealtimeChat hook. Conversation creation is RLS-valid
 *    (created_by = auth.uid() AND auth.uid() = ANY(participant_ids)).
 *
 *  - VIDEO CALL. No provider is integrated. We never fake a call; the UI shows an
 *    honest "pending integration" state. No function here pretends otherwise.
 *
 *  - STATS. Pulled from public.platform_statistics (world-readable) — the
 *    canonical buddy_matches metric + total_users. No fabricated counters.
 */

import { z } from 'zod';
import { supabaseAny } from '@/lib/supabase';

/* ═══ Error helpers ═══ */

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const m = (error as { message?: unknown }).message;
    if (typeof m === 'string') return m;
  }
  return 'Unexpected error';
}

interface PgError {
  message?: string;
  code?: string;
}

/** "table/function not provisioned" so the UI can show an honest pending state. */
export function isBackendMissing(err: PgError | null | undefined): boolean {
  if (!err) return false;
  return (
    err.code === '42P01' ||
    err.code === 'PGRST205' ||
    (typeof err.message === 'string' && /does not exist|schema cache/i.test(err.message))
  );
}

/** Standard result envelope used across this module. */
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

/* ═══ Domain enums (mirror live CHECK constraints) ═══ */

export type BuddyMatchType = 'peer_support' | 'life_skills' | 'social' | 'mentorship';
export type BuddyMatchStatus = 'searching' | 'matched' | 'active' | 'completed' | 'cancelled';

export const BUDDY_MATCH_TYPES: readonly BuddyMatchType[] = [
  'peer_support',
  'life_skills',
  'social',
  'mentorship',
] as const;

export const DISABILITY_CATEGORIES = [
  'physical',
  'visual',
  'hearing',
  'intellectual',
  'mental_health',
  'other',
] as const;
export type DisabilityCategory = (typeof DISABILITY_CATEGORIES)[number];

export const LIFE_STAGES = ['student', 'worker', 'job_seeker', 'parent', 'retiree'] as const;
export type LifeStage = (typeof LIFE_STAGES)[number];

export const COMMUNICATION_STYLES = ['talkative', 'reflective', 'calm'] as const;
export type CommunicationStyle = (typeof COMMUNICATION_STYLES)[number];

export const HELP_AREAS = [
  'platform_guide',
  'job_search',
  'technology',
  'sport',
  'education',
  'emotional_support',
  'art',
  'entrepreneurship',
] as const;
export type HelpArea = (typeof HELP_AREAS)[number];

export const UZ_REGIONS = [
  'tashkent_city',
  'tashkent_region',
  'samarkand',
  'bukhara',
  'fergana',
  'andijan',
  'namangan',
  'khorezm',
  'navoi',
  'kashkadarya',
  'surkhandarya',
  'syrdarya',
  'karakalpakstan',
] as const;
export type UzRegion = (typeof UZ_REGIONS)[number];

/* ═══ Row shapes ═══ */

export interface BuddyMatchRow {
  id: string;
  requester_id: string;
  buddy_id: string | null;
  match_type: BuddyMatchType | null;
  status: BuddyMatchStatus | null;
  interests: string[] | null;
  compatibility_score: number | null;
  notes: string | null;
  matched_at: string | null;
  created_at: string | null;
}

export interface PublicProfile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
}

export interface ChapterRow {
  id: string;
  name: string;
  region: string;
  city: string | null;
  description: string | null;
  leader_id: string | null;
  member_count: number | null;
  contact_email: string | null;
  contact_phone: string | null;
  meeting_schedule: string | null;
  is_active: boolean | null;
  created_at: string | null;
}

export interface ChapterMembershipRow {
  id: string;
  chapter_id: string;
  user_id: string;
  role: string | null;
  joined_at: string | null;
}

export interface PlatformStat {
  metric_name: string;
  metric_value: number;
}

/* ═══ Structured payloads stored in buddy_matches.notes ═══ */

/** Questionnaire answers captured at request time (preserved in notes). */
export interface MatchPreferences {
  disabilityCategory: DisabilityCategory;
  lifeStage: LifeStage;
  communicationStyles: CommunicationStyle[];
  challenges: string;
  region: UzRegion;
}

interface SearchRequestEnvelope {
  kind: 'buddy_search_request_v1';
  preferences: MatchPreferences;
}

export interface CheckInEntry {
  id: string;
  date: string; // ISO
  durationMinutes: number;
  moodBefore: number; // 1-5
  moodAfter: number; // 1-5
  topics: string[];
  note: string;
}

interface CheckInsEnvelope {
  kind: 'buddy_checkins_v1';
  items: CheckInEntry[];
}

export interface BuddyApplication {
  bio: string;
  helpAreas: HelpArea[];
  eligibilityConfirmed: boolean;
}

interface ApplicationEnvelope {
  kind: 'buddy_application_v1';
  application: BuddyApplication;
}

/* ═══ notes (de)serialization — defensive: notes may be free text or JSON ═══ */

function parseNotes(notes: string | null): Record<string, unknown> | null {
  if (!notes) return null;
  try {
    const parsed = JSON.parse(notes);
    return typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export function readCheckIns(row: BuddyMatchRow): CheckInEntry[] {
  const parsed = parseNotes(row.notes);
  if (!parsed || parsed.kind !== 'buddy_checkins_v1') return [];
  const items = parsed.items;
  return Array.isArray(items) ? (items as CheckInEntry[]) : [];
}

export function readApplication(row: BuddyMatchRow): BuddyApplication | null {
  const parsed = parseNotes(row.notes);
  if (!parsed || parsed.kind !== 'buddy_application_v1') return null;
  const app = parsed.application;
  return app && typeof app === 'object' ? (app as BuddyApplication) : null;
}

/* ═══ Zod validation (system boundary) ═══ */

export const matchPreferencesSchema = z.object({
  disabilityCategory: z.enum(DISABILITY_CATEGORIES),
  lifeStage: z.enum(LIFE_STAGES),
  communicationStyles: z.array(z.enum(COMMUNICATION_STYLES)),
  challenges: z.string().trim().max(2000),
  region: z.enum(UZ_REGIONS),
});

export const checkInInputSchema = z.object({
  durationMinutes: z.coerce.number().int().min(1).max(600),
  moodBefore: z.coerce.number().int().min(1).max(5),
  moodAfter: z.coerce.number().int().min(1).max(5),
  topics: z.array(z.string().trim().min(1)).max(10),
  note: z.string().trim().max(1000),
});
export type CheckInInput = z.infer<typeof checkInInputSchema>;

/**
 * Form-facing schema for the check-in logger. Topics are entered as a single
 * comma-separated string at the UI boundary; toCheckInInput() splits them into the
 * persisted CheckInInput shape. Numeric fields use plain z.number() (no coerce) so
 * the RHF input/output types stay aligned — durationMinutes is registered with
 * valueAsNumber and mood is controlled, so values are already numbers.
 */
export const checkInFormSchema = z.object({
  durationMinutes: z.number().int().min(1, 'duration_invalid').max(600, 'duration_invalid'),
  moodBefore: z.number().int().min(1).max(5),
  moodAfter: z.number().int().min(1).max(5),
  topicsRaw: z.string().trim().max(500),
  note: z.string().trim().max(1000),
});
export type CheckInFormValues = z.infer<typeof checkInFormSchema>;

export function toCheckInInput(values: CheckInFormValues): CheckInInput {
  const topics = values.topicsRaw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 10);
  return {
    durationMinutes: values.durationMinutes,
    moodBefore: values.moodBefore,
    moodAfter: values.moodAfter,
    topics,
    note: values.note,
  };
}

/**
 * eligibilityConfirmed is modelled as a boolean refined to be true (rather than
 * z.literal(true)) so the inferred type stays `boolean` and aligns with both the
 * BuddyApplication interface and RHF's checkbox input/output types.
 */
export const buddyApplicationSchema = z.object({
  bio: z.string().trim().min(20, 'bio_too_short').max(2000),
  helpAreas: z.array(z.enum(HELP_AREAS)).min(1, 'help_areas_required'),
  eligibilityConfirmed: z.boolean().refine((v) => v === true, 'eligibility_required'),
});

/* ═══ READS ═══ */

/**
 * The current user's buddy match rows (requester or buddy side). Ordered newest
 * first. RLS already restricts to rows where auth.uid() participates.
 */
export async function fetchMyMatches(): Promise<Result<BuddyMatchRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('buddy_matches')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) {
      return { data: [], error: error.message, backendMissing: isBackendMissing(error) };
    }
    return { data: (data ?? []) as BuddyMatchRow[], error: null, backendMissing: false };
  } catch (err) {
    return { data: [], error: getErrorMessage(err), backendMissing: false };
  }
}

/** Resolve display names/avatars for a set of user ids via the public RPC. */
export async function fetchPublicProfiles(ids: string[]): Promise<Result<PublicProfile[]>> {
  const unique = Array.from(new Set(ids.filter(Boolean)));
  if (unique.length === 0) return { data: [], error: null, backendMissing: false };
  try {
    const { data, error } = await supabaseAny.rpc('get_public_profiles', { p_ids: unique });
    if (error) {
      return { data: [], error: error.message, backendMissing: isBackendMissing(error) };
    }
    return { data: (data ?? []) as PublicProfile[], error: null, backendMissing: false };
  } catch (err) {
    return { data: [], error: getErrorMessage(err), backendMissing: false };
  }
}

/** Active, world-readable buddy circles (public.chapters). */
export async function fetchCircles(): Promise<Result<ChapterRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('chapters')
      .select('*')
      .eq('is_active', true)
      .order('member_count', { ascending: false });
    if (error) {
      return { data: [], error: error.message, backendMissing: isBackendMissing(error) };
    }
    return { data: (data ?? []) as ChapterRow[], error: null, backendMissing: false };
  } catch (err) {
    return { data: [], error: getErrorMessage(err), backendMissing: false };
  }
}

/** The current user's chapter memberships (RLS user-scoped). */
export async function fetchMyMemberships(userId: string): Promise<Result<ChapterMembershipRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('chapter_memberships')
      .select('*')
      .eq('user_id', userId);
    if (error) {
      return { data: [], error: error.message, backendMissing: isBackendMissing(error) };
    }
    return { data: (data ?? []) as ChapterMembershipRow[], error: null, backendMissing: false };
  } catch (err) {
    return { data: [], error: getErrorMessage(err), backendMissing: false };
  }
}

/** Buddy program stats from platform_statistics (world-readable). */
export async function fetchBuddyStats(): Promise<Result<PlatformStat[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('platform_statistics')
      .select('metric_name, metric_value, dimension')
      .in('metric_name', ['buddy_matches', 'total_users', 'active_users_monthly'])
      .is('dimension', null);
    if (error) {
      return { data: [], error: error.message, backendMissing: isBackendMissing(error) };
    }
    return { data: (data ?? []) as PlatformStat[], error: null, backendMissing: false };
  } catch (err) {
    return { data: [], error: getErrorMessage(err), backendMissing: false };
  }
}

/* ═══ WRITES ═══ */

/**
 * Persist a genuine "I'm looking for a buddy" request.
 * Creates a real buddy_matches row: status='searching', buddy_id=NULL,
 * requester_id = current user (RLS requires auth.uid() = requester_id),
 * interests = communication styles + life stage, preferences kept in notes.
 */
export async function createSearchRequest(
  requesterId: string,
  prefs: MatchPreferences,
): Promise<MutationResult<BuddyMatchRow>> {
  try {
    const envelope: SearchRequestEnvelope = { kind: 'buddy_search_request_v1', preferences: prefs };
    const interests = Array.from(
      new Set<string>([...prefs.communicationStyles, prefs.lifeStage, prefs.region]),
    );
    const row: Record<string, unknown> = {
      requester_id: requesterId,
      buddy_id: null,
      match_type: 'peer_support',
      status: 'searching',
      interests,
      notes: JSON.stringify(envelope),
    };
    const { data, error } = await supabaseAny
      .from('buddy_matches')
      .insert(row)
      .select()
      .single();
    if (error) {
      return { data: null, error: error.message, backendMissing: isBackendMissing(error) };
    }
    return { data: data as BuddyMatchRow, error: null, backendMissing: false };
  } catch (err) {
    return { data: null, error: getErrorMessage(err), backendMissing: false };
  }
}

/** Cancel a pending (searching) buddy request. */
export async function cancelSearchRequest(id: string): Promise<MutationResult<BuddyMatchRow>> {
  try {
    const { data, error } = await supabaseAny
      .from('buddy_matches')
      .update({ status: 'cancelled' })
      .eq('id', id)
      .select()
      .single();
    if (error) {
      return { data: null, error: error.message, backendMissing: isBackendMissing(error) };
    }
    return { data: data as BuddyMatchRow, error: null, backendMissing: false };
  } catch (err) {
    return { data: null, error: getErrorMessage(err), backendMissing: false };
  }
}

/**
 * Persist a "become a buddy" application as a real buddy_matches row.
 * buddy_id = applicant (offering self as buddy → RLS auth.uid()=buddy_id ok),
 * match_type='mentorship', status='searching', application stored in notes.
 */
export async function submitBuddyApplication(
  applicantId: string,
  application: BuddyApplication,
): Promise<MutationResult<BuddyMatchRow>> {
  try {
    const envelope: ApplicationEnvelope = { kind: 'buddy_application_v1', application };
    const row: Record<string, unknown> = {
      requester_id: applicantId,
      buddy_id: applicantId,
      match_type: 'mentorship',
      status: 'searching',
      interests: application.helpAreas,
      notes: JSON.stringify(envelope),
    };
    const { data, error } = await supabaseAny
      .from('buddy_matches')
      .insert(row)
      .select()
      .single();
    if (error) {
      return { data: null, error: error.message, backendMissing: isBackendMissing(error) };
    }
    return { data: data as BuddyMatchRow, error: null, backendMissing: false };
  } catch (err) {
    return { data: null, error: getErrorMessage(err), backendMissing: false };
  }
}

/**
 * Append a check-in to an active match row's notes JSON. Returns the updated row.
 * Real persistence on a user-scoped (RLS) column.
 */
export async function addCheckIn(
  row: BuddyMatchRow,
  input: CheckInInput,
): Promise<MutationResult<BuddyMatchRow>> {
  try {
    const existing = readCheckIns(row);
    const entry: CheckInEntry = {
      id: (typeof crypto !== 'undefined' && 'randomUUID' in crypto)
        ? crypto.randomUUID()
        : `ci-${Date.now()}`,
      date: new Date().toISOString(),
      durationMinutes: input.durationMinutes,
      moodBefore: input.moodBefore,
      moodAfter: input.moodAfter,
      topics: input.topics,
      note: input.note,
    };
    const envelope: CheckInsEnvelope = {
      kind: 'buddy_checkins_v1',
      items: [entry, ...existing],
    };
    const { data, error } = await supabaseAny
      .from('buddy_matches')
      .update({ notes: JSON.stringify(envelope) })
      .eq('id', row.id)
      .select()
      .single();
    if (error) {
      return { data: null, error: error.message, backendMissing: isBackendMissing(error) };
    }
    return { data: data as BuddyMatchRow, error: null, backendMissing: false };
  } catch (err) {
    return { data: null, error: getErrorMessage(err), backendMissing: false };
  }
}

/* ═══ CIRCLES join / leave ═══ */

export async function joinCircle(
  chapterId: string,
  userId: string,
): Promise<MutationResult<ChapterMembershipRow>> {
  try {
    const row: Record<string, unknown> = { chapter_id: chapterId, user_id: userId, role: 'member' };
    const { data, error } = await supabaseAny
      .from('chapter_memberships')
      .insert(row)
      .select()
      .single();
    if (error) {
      return { data: null, error: error.message, backendMissing: isBackendMissing(error) };
    }
    return { data: data as ChapterMembershipRow, error: null, backendMissing: false };
  } catch (err) {
    return { data: null, error: getErrorMessage(err), backendMissing: false };
  }
}

export async function leaveCircle(membershipId: string): Promise<MutationResult<null>> {
  try {
    const { error } = await supabaseAny
      .from('chapter_memberships')
      .delete()
      .eq('id', membershipId);
    if (error) {
      return { data: null, error: error.message, backendMissing: isBackendMissing(error) };
    }
    return { data: null, error: null, backendMissing: false };
  } catch (err) {
    return { data: null, error: getErrorMessage(err), backendMissing: false };
  }
}

/* ═══ CHAT — real buddy conversation (kind='buddy') ═══ */

/**
 * Find or create the buddy conversation between the current user and partner.
 * RLS-valid: created_by = auth.uid() AND auth.uid() = ANY(participant_ids).
 * Returns the conversation id used by useRealtimeChat.
 */
export async function getOrCreateBuddyConversation(
  currentUserId: string,
  partnerId: string,
): Promise<MutationResult<string>> {
  try {
    // Look for an existing buddy conversation containing both participants.
    const { data: existing, error: findErr } = await supabaseAny
      .from('chat_conversations')
      .select('id, participant_ids, kind')
      .eq('kind', 'buddy')
      .contains('participant_ids', [currentUserId, partnerId]);
    if (findErr) {
      return { data: null, error: findErr.message, backendMissing: isBackendMissing(findErr) };
    }
    const match = (existing ?? []).find(
      (c: { participant_ids?: string[] }) =>
        Array.isArray(c.participant_ids) &&
        c.participant_ids.includes(currentUserId) &&
        c.participant_ids.includes(partnerId),
    );
    if (match) {
      return { data: (match as { id: string }).id, error: null, backendMissing: false };
    }

    const { data: created, error: createErr } = await supabaseAny
      .from('chat_conversations')
      .insert({
        kind: 'buddy',
        participant_ids: [currentUserId, partnerId],
        created_by: currentUserId,
      })
      .select('id')
      .single();
    if (createErr) {
      return { data: null, error: createErr.message, backendMissing: isBackendMissing(createErr) };
    }
    return { data: (created as { id: string }).id, error: null, backendMissing: false };
  } catch (err) {
    return { data: null, error: getErrorMessage(err), backendMissing: false };
  }
}

/* ═══ Selectors ═══ */

/** The user's most relevant active partnership (matched/active with a buddy). */
export function selectActiveMatch(rows: BuddyMatchRow[]): BuddyMatchRow | null {
  return (
    rows.find(
      (r) => r.buddy_id != null && (r.status === 'matched' || r.status === 'active'),
    ) ?? null
  );
}

/** The user's open (searching) request, if any. */
export function selectPendingRequest(rows: BuddyMatchRow[]): BuddyMatchRow | null {
  return rows.find((r) => r.status === 'searching' && r.buddy_id == null) ?? null;
}

/** For a match row, the partner's user id from the current user's perspective. */
export function partnerIdOf(row: BuddyMatchRow, currentUserId: string): string | null {
  if (row.requester_id === currentUserId) return row.buddy_id;
  if (row.buddy_id === currentUserId) return row.requester_id;
  return null;
}

export function statValue(stats: PlatformStat[], metric: string): number | null {
  const found = stats.find((s) => s.metric_name === metric);
  return found ? Number(found.metric_value) : null;
}
