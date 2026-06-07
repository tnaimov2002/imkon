/**
 * Mental Health data layer.
 *
 * All reads/writes go through the PostgREST-exposed bridge views in the public
 * schema (security_invoker + RLS-scoped). user_id columns equal auth.uid().
 *
 * Tables/views used:
 *  - mh_assessments     (insert: PHQ-9 results, RLS: own rows)
 *  - mh_crisis_events   (insert: suicidal-ideation escalation, RLS: own rows)
 *  - mh_safety_plans    (select/insert/update: one active plan per user)
 *  - mh_mood_entries    (select/insert: daily mood, RLS: own rows)
 *  - mh_therapists      (public read, is_active)
 *  - mh_support_groups  (public read, is_active)
 *  - notifications      (insert: honest "request to join" record, RLS: own rows)
 */

import { supabaseAny } from '@/lib/supabase';
import type { LocalizedText } from './localized';

/* ── Row types ── */

export interface TherapistRow {
  id: string;
  name: string;
  title: string | null;
  specializations: string[] | null;
  approaches: string[] | null;
  experience_years: number | null;
  languages: string[] | null;
  disability_experience: string | null;
  online: boolean;
  in_person: boolean;
  location: string | null;
  price_uzs: number | null;
  rating: number | string | null;
  verified: boolean;
  accessibility_features: string[] | null;
  contact_info: { phone?: string; telegram?: string } | null;
  bio: LocalizedText;
  is_active: boolean;
}

export interface SupportGroupRow {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  group_type: string | null;
  format: string | null;
  schedule: { tz?: string; day?: string; time?: string; location?: string } | null;
  facilitator_name: string | null;
  member_count: number | null;
  max_members: number | null;
}

export interface MoodEntryRow {
  id: string;
  user_id: string;
  mood_score: number;
  mood_emoji: string | null;
  notes: string | null;
  created_at: string;
}

export interface SafetyPlanRow {
  id: string;
  user_id: string;
  warning_signs: string[] | null;
  coping_strategies: string[] | null;
  reasons_for_living: string[] | null;
  people_to_contact: { entries?: string[] } | null;
  professional_contacts: { entries?: string[] } | null;
  environment_safety: string[] | null;
  is_active: boolean;
  last_reviewed: string | null;
  updated_at: string | null;
}

export interface AssessmentRow {
  id: string;
  user_id: string;
  assessment_type: string;
  answers: { items: (number | null)[] };
  total_score: number;
  severity: string | null;
  suicidal_flag: boolean;
  crisis_referred: boolean;
  created_at: string;
}

/* ── Write payloads ── */

export interface NewAssessment {
  user_id: string;
  assessment_type: string;
  answers: { items: (number | null)[] };
  total_score: number;
  severity: string;
  suicidal_flag: boolean;
  crisis_referred: boolean;
}

export interface NewCrisisEvent {
  user_id: string;
  event_type: string;
  severity: string;
  action_taken: string;
  called_helpline: boolean;
}

export interface NewMoodEntry {
  user_id: string;
  mood_score: number;
  mood_emoji: string;
  notes?: string;
}

export interface SafetyPlanFields {
  warning_signs: string[];
  coping_strategies: string[];
  reasons_for_living: string[];
  people_to_contact: { entries: string[] };
  professional_contacts: { entries: string[] };
  environment_safety: string[];
}

/* ── Crisis events ── */

export async function insertCrisisEvent(
  payload: NewCrisisEvent,
): Promise<{ ok: boolean; error: string | null }> {
  const { error } = await supabaseAny.from('mh_crisis_events').insert(payload);
  return { ok: !error, error: error?.message ?? null };
}

/* ── Assessments ── */

export async function insertAssessment(
  payload: NewAssessment,
): Promise<{ ok: boolean; error: string | null }> {
  const { error } = await supabaseAny.from('mh_assessments').insert(payload);
  return { ok: !error, error: error?.message ?? null };
}

/* ── Mood entries ── */

export async function insertMoodEntry(
  payload: NewMoodEntry,
): Promise<{ ok: boolean; error: string | null }> {
  const { error } = await supabaseAny.from('mh_mood_entries').insert(payload);
  return { ok: !error, error: error?.message ?? null };
}

/* ── Safety plan ── */

export async function loadSafetyPlan(
  userId: string,
): Promise<{ data: SafetyPlanRow | null; error: string | null }> {
  const { data, error } = await supabaseAny
    .from('mh_safety_plans')
    .select('*')
    .eq('user_id', userId)
    .eq('is_active', true)
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  return { data: (data as SafetyPlanRow) ?? null, error: error?.message ?? null };
}

export async function createSafetyPlan(
  userId: string,
  fields: SafetyPlanFields,
): Promise<{ data: SafetyPlanRow | null; error: string | null }> {
  const { data, error } = await supabaseAny
    .from('mh_safety_plans')
    .insert({ user_id: userId, is_active: true, last_reviewed: new Date().toISOString(), ...fields })
    .select()
    .single();
  return { data: (data as SafetyPlanRow) ?? null, error: error?.message ?? null };
}

export async function updateSafetyPlan(
  id: string,
  fields: SafetyPlanFields,
): Promise<{ data: SafetyPlanRow | null; error: string | null }> {
  const { data, error } = await supabaseAny
    .from('mh_safety_plans')
    .update({ ...fields, last_reviewed: new Date().toISOString(), updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  return { data: (data as SafetyPlanRow) ?? null, error: error?.message ?? null };
}

/* ── Support group join request (no membership table — honest notification) ── */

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
    action_url: '/dashboard/mental-health',
  });
  return { ok: !error, error: error?.message ?? null };
}
