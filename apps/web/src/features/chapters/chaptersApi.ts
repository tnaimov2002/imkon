/**
 * Regional Chapters — API helpers
 *
 * Real data access against the live database. HONESTY CONTRACT: every helper
 * either returns real data or throws. No fabricated chapters, members, or
 * leaders. `public.chapters` is currently EMPTY — an empty list is the honest
 * result and the UI renders an empty state. A draft seed for ~6 regional
 * chapters lives in audit/raw/db-requests-chapters.sql (not executed here).
 *
 *   - Chapters: `public.chapters` (SELECT policy: is_active = true).
 *   - Membership: INSERT into `public.chapter_memberships`. RLS ALL policy is
 *     `auth.uid() = user_id`, so user_id is the caller's auth uid directly.
 *   - Events: `public.events` filtered by chapter city (events.city), since
 *     there is no direct events.chapter_id FK in the live schema.
 */
import { supabase, supabaseAny } from '@/lib/supabase';

/* ── Types ── */

export interface Chapter {
  id: string;
  name: string;
  region: string;
  city: string | null;
  description: string | null;
  leader_id: string | null;
  member_count: number;
  contact_email: string | null;
  contact_phone: string | null;
  meeting_schedule: string | null;
  is_active: boolean;
  created_at: string | null;
}

export interface ChapterEvent {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  city: string | null;
  location: string | null;
  is_online: boolean;
  start_time: string;
  status: string | null;
}

export interface ChapterMembership {
  id: string;
  chapter_id: string;
  user_id: string;
  role: string;
  joined_at: string | null;
}

/* ── Error helper ── */
export function getChaptersErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const m = (error as { message?: unknown }).message;
    if (typeof m === 'string') return m;
  }
  return 'unknown_error';
}

/* ── Fetch active chapters (empty list is honest) ── */
export async function fetchChapters(): Promise<Chapter[]> {
  const { data, error } = await supabaseAny
    .from('chapters')
    .select('*')
    .eq('is_active', true)
    .order('member_count', { ascending: false });

  if (error) throw error;
  return ((data ?? []) as Chapter[]).map((c) => ({
    ...c,
    member_count: c.member_count ?? 0,
  }));
}

/* ── Fetch a single chapter by id ── */
export async function fetchChapter(chapterId: string): Promise<Chapter | null> {
  const { data, error } = await supabaseAny
    .from('chapters')
    .select('*')
    .eq('id', chapterId)
    .eq('is_active', true)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;
  return { ...(data as Chapter), member_count: (data as Chapter).member_count ?? 0 };
}

/* ── Upcoming events for a chapter, matched by the chapter's city ── */
export async function fetchChapterEvents(city: string | null): Promise<ChapterEvent[]> {
  if (!city) return [];
  const nowIso = new Date().toISOString();
  const { data, error } = await supabaseAny
    .from('events')
    .select('*')
    .eq('city', city)
    .gte('start_time', nowIso)
    .order('start_time', { ascending: true })
    .limit(20);

  if (error) throw error;
  return (data ?? []) as ChapterEvent[];
}

/* ── Whether the caller already belongs to a chapter ── */
export async function fetchMyMembership(chapterId: string): Promise<ChapterMembership | null> {
  const { data: authData } = await supabase.auth.getUser();
  const uid = authData.user?.id;
  if (!uid) return null;

  const { data, error } = await supabaseAny
    .from('chapter_memberships')
    .select('*')
    .eq('chapter_id', chapterId)
    .eq('user_id', uid)
    .maybeSingle();

  if (error) throw error;
  return (data as ChapterMembership | null) ?? null;
}

/* ── Join a chapter: real INSERT into chapter_memberships ── */
export async function joinChapter(chapterId: string): Promise<void> {
  const { data: authData } = await supabase.auth.getUser();
  const uid = authData.user?.id;
  if (!uid) throw new Error('not_authenticated');

  const { error } = await supabaseAny.from('chapter_memberships').insert({
    chapter_id: chapterId,
    user_id: uid,
    role: 'member',
  });

  if (error) throw error;
}
