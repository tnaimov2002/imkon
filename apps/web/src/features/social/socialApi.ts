/**
 * Social Support — API helpers
 *
 * Real data access against the live database:
 *   - Reads: public `soc_*` security-invoker views (volunteers, campaigns,
 *     community posts) + `list_campaigns` / `list_community_posts` RPCs.
 *   - Writes: SECURITY DEFINER RPCs (request/legal/forum) which resolve the
 *     internal identity.users id server-side from auth.uid(); plus direct
 *     schema-qualified writes into social_support.{donations,volunteers}
 *     (RLS enforces donor_id / user_id == caller's internal id).
 *
 * HONESTY CONTRACT: every helper either returns real data or throws. No
 * client-side fabrication, no demo-success fallbacks.
 */
import { supabaseAny } from '@/lib/supabase';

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

export interface Campaign {
  id: string;
  title: string;
  description_md: string | null;
  goal_amount_uzs: number;
  raised_amount_uzs: number;
  category: string;
  is_verified: boolean;
  progress_pct: number;
  donor_count: number;
  expires_at: string;
  status: string;
}

export interface CommunityPost {
  id: string;
  title: string;
  content_md: string;
  category: string;
  is_anonymous: boolean;
  upvotes: number;
  author_name: string;
  created_at: string;
}

export interface VolunteerStats {
  activeVolunteers: number;
  completedRequests: number;
  avgRating: number;
}

/* Payload shape persisted for a volunteer onboarding application. */
export interface VolunteerApplication {
  full_name: string;
  occupation: string | null;
  skills: string[];
  region: string;
  district: string;
  has_vehicle: boolean;
  vehicle_type: string | null;
  languages: string[];
  motivation: string | null;
}

export const REQUEST_TYPES = [
  { value: 'transport', emoji: '🚗' },
  { value: 'shopping', emoji: '🛒' },
  { value: 'sign_language', emoji: '🤟' },
  { value: 'reading_help', emoji: '📖' },
  { value: 'tech_support', emoji: '💻' },
  { value: 'companionship', emoji: '👥' },
  { value: 'home_repair', emoji: '🏠' },
  { value: 'translation', emoji: '🌐' },
  { value: 'government_office', emoji: '📋' },
  { value: 'emergency', emoji: '⚡' },
  { value: 'teaching', emoji: '🎓' },
  { value: 'language_practice', emoji: '🗣️' },
  { value: 'document_help', emoji: '✍️' },
  { value: 'listening', emoji: '👂' },
  { value: 'medical_escort', emoji: '🏥' },
  { value: 'other', emoji: '🔧' },
] as const;

export const URGENCY_OPTIONS = [
  { value: 'urgent', color: '#f43f5e' },
  { value: 'this_week', color: '#f59e0b' },
  { value: 'flexible', color: '#22c55e' },
  { value: 'recurring', color: '#6366f1' },
] as const;

export const LOCATION_TYPES = [
  { value: 'home' },
  { value: 'other' },
  { value: 'online' },
] as const;

/* ── Error helper ── */
export function getSocialErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const m = (error as { message?: unknown }).message;
    if (typeof m === 'string') return m;
  }
  return 'unknown_error';
}

/* ── Resolve the caller's internal identity.users id ── */
export async function getMyUserId(): Promise<string | null> {
  const { data, error } = await supabaseAny.rpc('get_my_user_id');
  if (error) throw error;
  return (data as string | null) ?? null;
}

/* ── Fetch volunteers (public soc_volunteers view, security_invoker + RLS) ── */
export async function fetchVolunteers(filters?: {
  skill?: string;
  region?: string;
  limit?: number;
}): Promise<Volunteer[]> {
  let q = supabaseAny
    .from('soc_volunteers')
    .select('*')
    .eq('status', 'active')
    .eq('is_active', true)
    .order('rating', { ascending: false });

  if (filters?.skill) q = q.contains('skills', [filters.skill]);
  if (filters?.region) q = q.eq('region', filters.region);
  if (filters?.limit) q = q.limit(filters.limit);

  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as Volunteer[];
}

/* ── Submit assistance request via SECURITY DEFINER RPC ── */
export async function submitRequest(
  req: Partial<AssistanceRequest>
): Promise<string> {
  const { data, error } = await supabaseAny.rpc('submit_social_request', {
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
  if (!data) throw new Error('request_not_created');
  return data as string;
}

/**
 * Rank real volunteers for a request.
 *
 * The heuristic is transparent and computed from real, server-stored volunteer
 * attributes (skills, rating, completion/response rate, background check). It is
 * deterministic and labelled as a suitability score in the UI — it does NOT
 * claim to be a server-side AI model. If/when an Edge Function ranking model is
 * deployed, this becomes the fallback.
 */
export interface ScoredVolunteer extends Volunteer {
  match_score: number;
  match_reasons: { key: string; value?: string | number }[];
}

export async function matchVolunteers(
  requestType: string,
  region?: string
): Promise<ScoredVolunteer[]> {
  const vols = await fetchVolunteers({
    skill: requestType,
    ...(region ? { region } : {}),
    limit: 20,
  });

  const scored: ScoredVolunteer[] = vols.map((v) => {
    let score = 50;
    if (v.skills.includes(requestType)) score += 25;
    if (v.rating >= 4.8) score += 10;
    if (v.completion_rate >= 95) score += 5;
    if (v.response_rate >= 90) score += 5;
    if (v.background_check_status === 'cleared') score += 5;

    const reasons: { key: string; value?: string | number }[] = [];
    if (v.skills.includes(requestType)) reasons.push({ key: 'skill', value: requestType });
    if (v.rating >= 4.8) reasons.push({ key: 'rating', value: v.rating });
    if (v.requests_completed > 20) reasons.push({ key: 'completed', value: v.requests_completed });
    if (v.background_check_status === 'cleared') reasons.push({ key: 'cleared' });

    return { ...v, match_score: Math.min(score, 100), match_reasons: reasons };
  });

  return scored.sort((a, b) => b.match_score - a.match_score).slice(0, 5);
}

/**
 * Persist a proposed volunteer match for a request.
 *
 * volunteer_matches has no client INSERT RLS policy, so this MUST go through a
 * SECURITY DEFINER RPC (create_volunteer_match) which validates the request
 * belongs to the caller. The RPC is drafted in
 * audit/raw/db-requests-social.sql. Until it is deployed this throws, and the
 * caller surfaces an honest error instead of a fabricated confirmation.
 */
export async function persistVolunteerMatch(params: {
  requestId: string;
  volunteerId: string;
  matchScore: number;
  matchReasoning: string;
}): Promise<string> {
  const { data, error } = await supabaseAny.rpc('create_volunteer_match', {
    p_request_id: params.requestId,
    p_volunteer_id: params.volunteerId,
    p_match_score: params.matchScore,
    p_match_reasoning: params.matchReasoning,
  });
  if (error) throw error;
  if (!data) throw new Error('match_not_created');
  return data as string;
}

/* ── Campaigns: prefer list_campaigns RPC, fall back to soc_campaigns view ── */
export async function fetchCampaigns(category?: string): Promise<Campaign[]> {
  const { data, error } = await supabaseAny.rpc('list_campaigns', {
    p_category: category ?? null,
    p_limit: 50,
  });
  if (!error && Array.isArray(data)) return data as Campaign[];

  // Fallback to the view if the RPC is unavailable.
  let q = supabaseAny
    .from('soc_campaigns')
    .select('*')
    .order('raised_amount_uzs', { ascending: false });
  if (category) q = q.eq('category', category);
  const res = await q;
  if (res.error) throw res.error;
  return (res.data ?? []) as Campaign[];
}

/* ── Create a donation (real insert into social_support.donations) ── */
export async function createDonation(params: {
  campaignId: string;
  amountUzs: number;
  isAnonymous: boolean;
}): Promise<void> {
  const donorId = await getMyUserId();
  if (!donorId) {
    // Never fall back to auth.uid(): donor_id references identity.users.id and
    // RLS would reject it. Surface an honest, actionable error.
    throw new Error('donor_not_resolved');
  }

  const { error } = await supabaseAny
    .schema('social_support')
    .from('donations')
    .insert({
      campaign_id: params.campaignId,
      donor_id: donorId,
      amount_uzs: params.amountUzs,
      is_anonymous: params.isAnonymous,
      payment_provider: 'pending',
    });

  if (error) throw error;
}

/* ── Community posts: prefer list_community_posts RPC, fall back to view ── */
export async function fetchCommunityPosts(
  category?: string,
  sortBy: 'popular' | 'recent' = 'popular'
): Promise<CommunityPost[]> {
  const { data, error } = await supabaseAny.rpc('list_community_posts', {
    p_category: category ?? null,
    p_limit: 30,
  });

  let posts: CommunityPost[] | null = null;
  if (!error && Array.isArray(data)) {
    posts = data as CommunityPost[];
  } else {
    let q = supabaseAny
      .from('soc_community_posts')
      .select('*')
      .eq('is_moderated', true)
      .limit(30);
    if (category) q = q.eq('category', category);
    const res = await q;
    if (res.error) throw res.error;
    posts = (res.data ?? []) as CommunityPost[];
  }

  // Client-side sort so both RPC and view paths behave identically.
  return [...posts].sort((a, b) => {
    if (sortBy === 'popular') return b.upvotes - a.upvotes;
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });
}

/* ── Create a community post via SECURITY DEFINER RPC ── */
export async function createCommunityPost(params: {
  title: string;
  content: string;
  category: string;
  anonymous: boolean;
}): Promise<string> {
  const { data, error } = await supabaseAny.rpc('create_community_post', {
    p_title: params.title,
    p_content: params.content,
    p_category: params.category,
    p_anonymous: params.anonymous,
  });
  if (error) throw error;
  return (data as string) ?? '';
}

/* ── Upvote a community post via SECURITY DEFINER RPC ── */
export async function upvoteCommunityPost(postId: string): Promise<void> {
  const { error } = await supabaseAny.rpc('upvote_community_post', {
    p_post_id: postId,
  });
  if (error) throw error;
}

/* ── Submit a legal question via SECURITY DEFINER RPC ── */
export async function submitLegalQuestion(params: {
  topic: string;
  question: string;
}): Promise<string> {
  const { data, error } = await supabaseAny.rpc('submit_legal_question', {
    p_topic: params.topic,
    p_question: params.question,
  });
  if (error) throw error;
  return (data as string) ?? '';
}

/* ── Register as a volunteer (real insert into social_support.volunteers) ── */
export async function registerVolunteer(
  app: VolunteerApplication
): Promise<string> {
  const userId = await getMyUserId();
  if (!userId) throw new Error('user_not_resolved');

  const { data, error } = await supabaseAny
    .schema('social_support')
    .from('volunteers')
    .insert({
      user_id: userId,
      full_name: app.full_name,
      occupation: app.occupation,
      skills: app.skills,
      region: app.region,
      district: app.district,
      has_vehicle: app.has_vehicle,
      vehicle_type: app.vehicle_type,
      languages: app.languages,
      motivation: app.motivation,
      status: 'pending',
      is_active: false,
      background_check_status: 'pending',
    })
    .select('id')
    .single();

  if (error) throw error;
  return (data as { id: string }).id;
}

/* ── Check whether the caller already has a volunteer profile ── */
export async function fetchMyVolunteerProfile(): Promise<Volunteer | null> {
  const userId = await getMyUserId();
  if (!userId) return null;
  const { data, error } = await supabaseAny
    .from('soc_volunteers')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  return (data as Volunteer | null) ?? null;
}

/* ── My requests (public view, RLS-scoped to the caller) ── */
export async function fetchMyRequests(): Promise<AssistanceRequest[]> {
  const userId = await getMyUserId();
  if (!userId) return [];
  const { data, error } = await supabaseAny
    .from('soc_assistance_requests')
    .select('*')
    .eq('requester_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as AssistanceRequest[];
}

/* ── Stats (computed from real soc_volunteers rows) ── */
export async function fetchVolunteerStats(): Promise<VolunteerStats> {
  const { data, error } = await supabaseAny
    .from('soc_volunteers')
    .select('rating, requests_completed')
    .eq('is_active', true);

  if (error) throw error;

  const vols = (data ?? []) as { rating: number; requests_completed: number }[];
  const totalCompleted = vols.reduce((s, v) => s + (v.requests_completed || 0), 0);
  const avgR =
    vols.length > 0
      ? vols.reduce((s, v) => s + (v.rating || 0), 0) / vols.length
      : 0;

  return {
    activeVolunteers: vols.length,
    completedRequests: totalCompleted,
    avgRating: Math.round(avgR * 10) / 10,
  };
}
