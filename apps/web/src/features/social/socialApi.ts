/**
 * Social Support — API helpers
 * Centralized access to volunteers, requests, matches
 */
import { supabase } from '@/lib/supabase';

/* ── Types ── */
export interface Volunteer {
  id: string;
  full_name: string;
  bio: Record<string, string> | null;
  occupation: string | null;
  skills: string[];
  certifications: { name: string; year: number }[];
  availability: Record<string, string[]>;
  travel_radius_km: number;
  has_vehicle: boolean;
  vehicle_type: string | null;
  languages: string[];
  region: string;
  district: string;
  id_verified: boolean;
  background_check_status: string;
  references_verified: boolean;
  training_completed_at: string | null;
  status: string;
  rating: number;
  review_count: number;
  requests_completed: number;
  completion_rate: number;
  response_rate: number;
  response_time_avg_minutes: number;
  is_active: boolean;
  last_active_at: string | null;
  total_hours_volunteered: number;
  photo_url: string | null;
  motivation: string | null;
}

export interface AssistanceRequest {
  id: string;
  requester_id: string;
  request_type: string;
  description: string;
  scheduled_for: string | null;
  is_flexible_timing: boolean;
  flexible_timing_preferences: Record<string, unknown> | null;
  duration_estimate_minutes: number | null;
  is_recurring: boolean;
  urgency_level: string;
  location_type: string;
  location_address: string | null;
  special_requirements: Record<string, unknown> | null;
  accommodations_needed: Record<string, unknown> | null;
  helper_should_know: string | null;
  volunteer_preferences: Record<string, unknown> | null;
  is_anonymous: boolean;
  require_background_check: boolean;
  require_verified: boolean;
  status: string;
  matched_volunteer_id: string | null;
  created_at: string;
}

export interface VolunteerMatch {
  id: string;
  request_id: string;
  volunteer_id: string;
  match_score: number;
  match_reasoning: string;
  status: string;
  volunteer?: Volunteer;
}

export const REQUEST_TYPES = [
  { value: 'transport', emoji: '🚗', label: 'Transport', desc: 'Shifokorga olib borish, oziq-ovqat xarid' },
  { value: 'shopping', emoji: '🛒', label: 'Xarid', desc: 'Oziq-ovqat, dori, kiyim' },
  { value: 'sign_language', emoji: '🤟', label: 'Imo-ishora tarjimoni', desc: 'Tibbiy va davlat uchrashuvlari' },
  { value: 'reading_help', emoji: '📖', label: "O'qish yordami", desc: 'Hujjatlar, kitoblar, xatlar' },
  { value: 'tech_support', emoji: '💻', label: 'Texnik yordam', desc: "Kompyuter, telefon, ekran o'qish" },
  { value: 'companionship', emoji: '👥', label: 'Hamrohlik', desc: 'Sayr, suhbat, dam olish' },
  { value: 'home_repair', emoji: '🏠', label: 'Uy ishlari', desc: "Ta'mirlash, tozalash, bog'dorchilik" },
  { value: 'translation', emoji: '🌐', label: 'Tarjima', desc: 'Til yordami' },
  { value: 'government_office', emoji: '📋', label: 'Davlat idoralari', desc: 'MFY, hokimiyat, notarius' },
  { value: 'emergency', emoji: '⚡', label: 'Favqulodda', desc: 'Shoshilinch yordam' },
  { value: 'teaching', emoji: '🎓', label: "O'qitish", desc: "Ko'nikma o'rgatish, kurs" },
  { value: 'language_practice', emoji: '🗣️', label: 'Til mashqi', desc: 'Xorijiy til amaliyoti' },
  { value: 'document_help', emoji: '✍️', label: "Hujjat to'ldirish", desc: 'Arizalar, shakllar' },
  { value: 'listening', emoji: '👂', label: 'Quloq solish', desc: 'Ruhiy yordam, gaplashish' },
  { value: 'medical_escort', emoji: '🏥', label: 'Shifokorga kuzatish', desc: 'Tibbiy kuzatuv' },
  { value: 'other', emoji: '🔧', label: 'Boshqa', desc: 'Maxsus yordam turi' },
] as const;

export const URGENCY_OPTIONS = [
  { value: 'urgent', label: 'Shoshilinch (24 soat)', color: '#f43f5e' },
  { value: 'this_week', label: 'Bu hafta', color: '#f59e0b' },
  { value: 'flexible', label: 'Moslashuvchan', color: '#22c55e' },
  { value: 'recurring', label: 'Muntazam', color: '#6366f1' },
] as const;

export const LOCATION_TYPES = [
  { value: 'home', label: 'Mening uyim' },
  { value: 'other', label: 'Boshqa joy' },
  { value: 'online', label: 'Onlayn' },
] as const;

/* ── Fetch volunteers ── */
export async function fetchVolunteers(filters?: {
  skill?: string;
  region?: string;
  limit?: number;
}): Promise<Volunteer[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let q = (supabase.from as any)('soc_volunteers')
    .select('*')
    .eq('status', 'active')
    .eq('is_active', true)
    .order('rating', { ascending: false });

  if (filters?.skill) {
    q = q.contains('skills', [filters.skill]);
  }
  if (filters?.region) {
    q = q.eq('region', filters.region);
  }
  if (filters?.limit) {
    q = q.limit(filters.limit);
  }

  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as Volunteer[];
}

/* ── Submit assistance request via RPC ── */
export async function submitRequest(
  _userId: string,
  req: Partial<AssistanceRequest>
): Promise<string> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase.rpc as any)('submit_social_request', {
    p_request_type: req.request_type ?? 'other',
    p_description: req.description ?? '',
    p_urgency_level: req.urgency_level ?? 'flexible',
    p_location_type: req.location_type ?? 'home',
    p_location_address: req.location_address ?? null,
    p_is_flexible_timing: req.is_flexible_timing ?? true,
    p_duration_estimate_minutes: req.duration_estimate_minutes ?? 60,
    p_is_recurring: req.is_recurring ?? false,
    p_helper_should_know: req.helper_should_know ?? null,
    p_is_anonymous: req.is_anonymous ?? false,
    p_require_background_check: req.require_background_check ?? true,
  });

  if (error) throw error;
  return data as string;
}

/* ── AI match volunteers (client-side scoring for demo) ── */
export async function matchVolunteers(
  requestType: string,
  _urgency: string,
  _region?: string
): Promise<(Volunteer & { match_score: number; match_reasoning: string })[]> {
  const vols = await fetchVolunteers({ skill: requestType, limit: 20 });

  // Client-side scoring (in production: Edge Function)
  const scored = vols.map((v) => {
    let score = 50;
    if (v.skills.includes(requestType)) score += 25;
    if (v.rating >= 4.8) score += 10;
    if (v.completion_rate >= 95) score += 5;
    if (v.response_rate >= 90) score += 5;
    if (v.background_check_status === 'cleared') score += 5;

    const reasons: string[] = [];
    if (v.skills.includes(requestType)) reasons.push(`${REQUEST_TYPES.find((r) => r.value === requestType)?.label ?? requestType} bo'yicha tajribali`);
    if (v.rating >= 4.8) reasons.push(`Yuqori baho: ${v.rating}/5`);
    if (v.requests_completed > 20) reasons.push(`${v.requests_completed} so'rov bajargan`);
    if (v.background_check_status === 'cleared') reasons.push('Tekshiruvdan o\'tgan');

    return {
      ...v,
      match_score: Math.min(score, 100),
      match_reasoning: reasons.join('. ') || 'Mos ko\'ngilli',
    };
  });

  return scored
    .sort((a, b) => b.match_score - a.match_score)
    .slice(0, 5);
}

/* ── My requests ── */
export async function fetchMyRequests(userId: string): Promise<AssistanceRequest[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase.from as any)('soc_assistance_requests')
    .select('*')
    .eq('requester_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as AssistanceRequest[];
}

/* ── Stats ── */
export async function fetchVolunteerStats(): Promise<{ activeVolunteers: number; completedRequests: number; avgRating: number }> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (supabase.from as any)('soc_volunteers')
    .select('rating, requests_completed')
    .eq('is_active', true);

  const vols = data ?? [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const totalCompleted = vols.reduce((s: number, v: any) => s + (v.requests_completed || 0), 0);
  const avgR = vols.length > 0
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ? vols.reduce((s: number, v: any) => s + (v.rating || 0), 0) / vols.length
    : 0;

  return {
    activeVolunteers: vols.length,
    completedRequests: totalCompleted,
    avgRating: Math.round(avgR * 10) / 10,
  };
}
