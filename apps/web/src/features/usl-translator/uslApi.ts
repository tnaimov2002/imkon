/**
 * USL Translator data layer.
 *
 * All reads/writes go through the PostgREST-exposed bridge views in the public
 * schema (security_invoker + RLS-scoped). user-scoped tables use user_id =
 * auth.uid(); the signs dictionary is public-read.
 *
 * Views / RPC used (see migration 202604220001250_usl_translator_public_bridge):
 *  - usl_signs                 (public read, is_active)
 *  - usl_translation_sessions  (select/insert: own rows)
 *  - usl_learning_progress     (select/insert/update: own rows)
 *  - usl_sign_attempts         (select/insert: own rows)
 *  - usl_contributions         (select/insert: own rows)
 *  - usl_dictionary_stats()    (RPC: real aggregate counts)
 */

import { z } from 'zod';
import { supabaseAny } from '@/lib/supabase';

/* ── Constants ── */

/** The four real seeded categories in usl_translator.signs. */
export const SIGN_CATEGORIES = ['greetings', 'family', 'needs', 'emergency'] as const;
export type SignCategory = (typeof SIGN_CATEGORIES)[number];

export type LearningLevel = 'beginner' | 'intermediate';

/* ── Row types ── */

export interface SignDescription {
  uz?: string;
  ru?: string;
  en?: string;
}

export interface SignRow {
  id: string;
  word: string;
  category: string;
  description: SignDescription | null;
  hand_shape: string | null;
  movement: string | null;
  location: string | null;
  video_url: string | null;
  animation_data: unknown | null;
  difficulty_level: string | null;
  usage_frequency: number | null;
  is_active: boolean;
  created_at: string;
}

export interface DictionaryStats {
  total_signs: number;
  total_categories: number;
  by_category: Record<string, number>;
}

export interface LearningProgressRow {
  id: string;
  user_id: string;
  lesson_id: string;
  level: string;
  signs_learned: string[] | null;
  score: number | null;
  completed: boolean;
  started_at: string;
  completed_at: string | null;
}

export interface TranslationSessionRow {
  id: string;
  user_id: string;
  session_type: string;
  input_data: unknown | null;
  output_data: unknown | null;
  accuracy_score: number | string | null;
  duration_seconds: number | null;
  created_at: string;
}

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

/* ── Signs dictionary (public read) ── */

export async function fetchSigns(): Promise<Result<SignRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('usl_signs')
      .select('*')
      .eq('is_active', true)
      .order('category', { ascending: true })
      .order('usage_frequency', { ascending: false });
    if (error) return { data: [], error: error.message };
    return { data: (data as SignRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

export async function fetchDictionaryStats(): Promise<Result<DictionaryStats | null>> {
  try {
    const { data, error } = await supabaseAny.rpc('usl_dictionary_stats');
    if (error) return { data: null, error: error.message };
    const row = Array.isArray(data) ? data[0] : data;
    if (!row) return { data: null, error: null };
    return {
      data: {
        total_signs: Number(row.total_signs) || 0,
        total_categories: Number(row.total_categories) || 0,
        by_category: (row.by_category as Record<string, number>) ?? {},
      },
      error: null,
    };
  } catch (e) {
    return { data: null, error: errMessage(e) };
  }
}

/* ── Translation sessions (real persistence) ── */

const sessionTypeSchema = z.enum(['sign-to-text', 'text-to-sign', 'two-way']);

const newSessionSchema = z.object({
  user_id: z.string().uuid(),
  session_type: sessionTypeSchema,
  input_data: z.unknown().optional(),
  output_data: z.unknown().optional(),
  duration_seconds: z.number().int().nonnegative().optional(),
});

export type NewSession = z.infer<typeof newSessionSchema>;

export async function insertSession(payload: NewSession): Promise<Result<TranslationSessionRow | null>> {
  const parsed = newSessionSchema.safeParse(payload);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0]?.message ?? 'Invalid session' };
  }
  try {
    const { data, error } = await supabaseAny
      .from('usl_translation_sessions')
      .insert({
        user_id: parsed.data.user_id,
        session_type: parsed.data.session_type,
        input_data: parsed.data.input_data ?? null,
        output_data: parsed.data.output_data ?? null,
        duration_seconds: parsed.data.duration_seconds ?? null,
      })
      .select()
      .single();
    if (error) return { data: null, error: error.message };
    return { data: (data as TranslationSessionRow) ?? null, error: null };
  } catch (e) {
    return { data: null, error: errMessage(e) };
  }
}

/* ── Learning progress (real per-user) ── */

export async function fetchProgress(userId: string): Promise<Result<LearningProgressRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('usl_learning_progress')
      .select('*')
      .eq('user_id', userId)
      .order('started_at', { ascending: false });
    if (error) return { data: [], error: error.message };
    return { data: (data as LearningProgressRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

const startLessonSchema = z.object({
  user_id: z.string().uuid(),
  lesson_id: z.string().min(1),
  level: z.string().min(1),
});

export type StartLesson = z.infer<typeof startLessonSchema>;

/**
 * Mark a lesson as started for the user. Idempotent at the app level: the
 * caller checks existing progress before inserting, but we tolerate a unique
 * miss by surfacing the DB error honestly.
 */
export async function startLesson(payload: StartLesson): Promise<Result<LearningProgressRow | null>> {
  const parsed = startLessonSchema.safeParse(payload);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0]?.message ?? 'Invalid lesson' };
  }
  try {
    const { data, error } = await supabaseAny
      .from('usl_learning_progress')
      .insert({
        user_id: parsed.data.user_id,
        lesson_id: parsed.data.lesson_id,
        level: parsed.data.level,
        signs_learned: [],
        score: 0,
        completed: false,
      })
      .select()
      .single();
    if (error) return { data: null, error: error.message };
    return { data: (data as LearningProgressRow) ?? null, error: null };
  } catch (e) {
    return { data: null, error: errMessage(e) };
  }
}

const completeLessonSchema = z.object({
  id: z.string().uuid(),
  signs_learned: z.array(z.string()),
  score: z.number().int().min(0).max(100),
});

export type CompleteLesson = z.infer<typeof completeLessonSchema>;

export async function completeLesson(payload: CompleteLesson): Promise<Result<LearningProgressRow | null>> {
  const parsed = completeLessonSchema.safeParse(payload);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0]?.message ?? 'Invalid completion' };
  }
  try {
    const { data, error } = await supabaseAny
      .from('usl_learning_progress')
      .update({
        signs_learned: parsed.data.signs_learned,
        score: parsed.data.score,
        completed: true,
        completed_at: new Date().toISOString(),
      })
      .eq('id', parsed.data.id)
      .select()
      .single();
    if (error) return { data: null, error: error.message };
    return { data: (data as LearningProgressRow) ?? null, error: null };
  } catch (e) {
    return { data: null, error: errMessage(e) };
  }
}

/* ── Sign attempts (practice telemetry) ── */

const attemptSchema = z.object({
  user_id: z.string().uuid(),
  sign_id: z.string().uuid(),
  recognized_correctly: z.boolean(),
});

export type NewAttempt = z.infer<typeof attemptSchema>;

export async function insertAttempt(payload: NewAttempt): Promise<Result<boolean>> {
  const parsed = attemptSchema.safeParse(payload);
  if (!parsed.success) {
    return { data: false, error: parsed.error.issues[0]?.message ?? 'Invalid attempt' };
  }
  try {
    const { error } = await supabaseAny.from('usl_sign_attempts').insert({
      user_id: parsed.data.user_id,
      sign_id: parsed.data.sign_id,
      recognized_correctly: parsed.data.recognized_correctly,
    });
    return { data: !error, error: error?.message ?? null };
  } catch (e) {
    return { data: false, error: errMessage(e) };
  }
}

/* ── Community contributions (suggest a missing sign) ── */

const contributionSchema = z.object({
  contributor_id: z.string().uuid(),
  word: z.string().trim().min(1, 'word_required').max(80),
  category: z.string().trim().max(40).optional(),
  description: z.string().trim().max(500).optional(),
});

export type NewContribution = z.infer<typeof contributionSchema>;

export async function insertContribution(payload: NewContribution): Promise<Result<boolean>> {
  const parsed = contributionSchema.safeParse(payload);
  if (!parsed.success) {
    return { data: false, error: parsed.error.issues[0]?.message ?? 'Invalid contribution' };
  }
  try {
    const { error } = await supabaseAny.from('usl_contributions').insert({
      contributor_id: parsed.data.contributor_id,
      word: parsed.data.word,
      category: parsed.data.category ?? null,
      description: parsed.data.description ?? null,
      status: 'pending',
    });
    return { data: !error, error: error?.message ?? null };
  } catch (e) {
    return { data: false, error: errMessage(e) };
  }
}
