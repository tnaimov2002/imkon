/**
 * Crisis Response — typed data access layer.
 *
 * All reads/writes go through supabaseAny (generated public types are empty).
 * RLS reality (verified live):
 *   - emergency_shelters / emergency_alerts: readable when is_active = true
 *   - emergency_contacts / emergency_plans:  auth.uid() = user_id (read + write)
 *   - soc_volunteers: public active roster
 *   - the HelpBeacon dispatch goes through RPC submit_social_request which
 *     resolves identity internally (soc_assistance_requests.requester_id is an
 *     identity.users.id, NOT auth.uid()).
 */
import { supabaseAny } from '@/lib/supabase';

/* ── Row shapes (match live DB columns) ── */

export interface EmergencyShelter {
  id: string;
  name: string;
  address: string;
  region: string;
  city: string;
  latitude: number | null;
  longitude: number | null;
  capacity: number;
  current_occupancy: number;
  accessibility_features: string[];
  phone: string | null;
  status: string;
  is_active: boolean;
}

export interface EmergencyAlert {
  id: string;
  title: string;
  body: string;
  severity: string;
  region: string | null;
  starts_at: string;
  ends_at: string | null;
  is_active: boolean;
  source: string;
  created_at: string;
}

export interface EmergencyContact {
  id: string;
  user_id: string;
  name: string;
  phone: string;
  relationship: string | null;
  is_primary: boolean | null;
  notify_on_crisis: boolean | null;
  created_at: string | null;
}

export interface CrisisVolunteer {
  id: string;
  full_name: string;
  skills: string[];
  availability: Record<string, string[]> | null;
  region: string;
  district: string;
  status: string;
  is_active: boolean;
  rating: number | string;
  requests_completed: number;
  response_time_avg_minutes: number | null;
  languages: string[];
}

/** A single plan section (stored in emergency_plans.steps jsonb). */
export interface PlanSection {
  key: string;
  done: boolean;
  /** User-entered content for the section (optional). */
  detail?: string;
}

/** A single kit item (stored in emergency_plans.supplies_checklist jsonb). */
export interface KitItem {
  key: string;
  checked: boolean;
}

export interface EmergencyPlan {
  id?: string;
  user_id?: string;
  plan_type: string;
  steps: PlanSection[];
  supplies_checklist: KitItem[];
  evacuation_routes: string | null;
  notes: string | null;
  last_reviewed_at: string | null;
}

/* ── Canonical section / kit keys (translated in UI via t()) ── */

export const PLAN_SECTION_KEYS = [
  'personal_info',
  'emergency_contacts',
  'medical_info',
  'evacuation',
  'shelter',
  'emergency_kit',
  'important_documents',
] as const;

export const KIT_ITEM_KEYS = [
  'medication',
  'medical_devices',
  'water',
  'documents',
  'assistive_devices',
  'communication',
  'first_aid',
  'flashlight',
] as const;

/* ── Geolocation ── */

export interface Coords {
  lat: number;
  lng: number;
}

/**
 * Request the browser's current position.
 * Resolves to null when geolocation is unsupported, denied, or times out —
 * never throws, so callers degrade gracefully.
 */
export function getCurrentPosition(timeoutMs = 10000): Promise<Coords | null> {
  return new Promise((resolve) => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      resolve(null);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: timeoutMs, maximumAge: 60000 },
    );
  });
}

/** Straight-line (haversine) distance in km between two coordinates. */
export function haversineKm(a: Coords, b: Coords): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

/* ── Reads ── */

export async function fetchShelters(): Promise<EmergencyShelter[]> {
  const { data, error } = await supabaseAny
    .from('emergency_shelters')
    .select('*')
    .eq('is_active', true)
    .order('region', { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as EmergencyShelter[];
}

export async function fetchActiveAlerts(): Promise<EmergencyAlert[]> {
  const { data, error } = await supabaseAny
    .from('emergency_alerts')
    .select('*')
    .eq('is_active', true)
    .order('starts_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as EmergencyAlert[];
}

export async function fetchContacts(userId: string): Promise<EmergencyContact[]> {
  const { data, error } = await supabaseAny
    .from('emergency_contacts')
    .select('*')
    .eq('user_id', userId)
    .order('is_primary', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as EmergencyContact[];
}

export async function fetchVolunteers(): Promise<CrisisVolunteer[]> {
  const { data, error } = await supabaseAny
    .from('soc_volunteers')
    .select(
      'id, full_name, skills, availability, region, district, status, is_active, rating, requests_completed, response_time_avg_minutes, languages',
    )
    .eq('status', 'active')
    .eq('is_active', true)
    .order('response_time_avg_minutes', { ascending: true })
    .limit(20);
  if (error) throw new Error(error.message);
  return (data ?? []) as CrisisVolunteer[];
}

/* ── Plan: build a default plan skeleton when none exists ── */

export function emptyPlan(): EmergencyPlan {
  return {
    plan_type: 'personal',
    steps: PLAN_SECTION_KEYS.map((key) => ({ key, done: false })),
    supplies_checklist: KIT_ITEM_KEYS.map((key) => ({ key, checked: false })),
    evacuation_routes: null,
    notes: null,
    last_reviewed_at: null,
  };
}

/**
 * Normalize whatever is stored into a complete plan with every canonical
 * section/kit key present, preserving stored done/checked/detail values.
 */
function normalizePlan(raw: Record<string, unknown> | null): EmergencyPlan {
  const base = emptyPlan();
  if (!raw) return base;

  const storedSteps = Array.isArray(raw.steps) ? (raw.steps as PlanSection[]) : [];
  const storedKit = Array.isArray(raw.supplies_checklist)
    ? (raw.supplies_checklist as KitItem[])
    : [];

  const steps = PLAN_SECTION_KEYS.map((key) => {
    const found = storedSteps.find((s) => s && s.key === key);
    return {
      key,
      done: found?.done ?? false,
      ...(found?.detail !== undefined ? { detail: found.detail } : {}),
    };
  });

  const supplies_checklist = KIT_ITEM_KEYS.map((key) => {
    const found = storedKit.find((k) => k && k.key === key);
    return { key, checked: found?.checked ?? false };
  });

  return {
    ...(typeof raw.id === 'string' ? { id: raw.id } : {}),
    ...(typeof raw.user_id === 'string' ? { user_id: raw.user_id } : {}),
    plan_type: typeof raw.plan_type === 'string' ? raw.plan_type : 'personal',
    steps,
    supplies_checklist,
    evacuation_routes:
      typeof raw.evacuation_routes === 'string' ? raw.evacuation_routes : null,
    notes: typeof raw.notes === 'string' ? raw.notes : null,
    last_reviewed_at:
      typeof raw.last_reviewed_at === 'string' ? raw.last_reviewed_at : null,
  };
}

export async function fetchPlan(userId: string): Promise<EmergencyPlan> {
  const { data, error } = await supabaseAny
    .from('emergency_plans')
    .select('*')
    .eq('user_id', userId)
    .eq('plan_type', 'personal')
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return normalizePlan((data as Record<string, unknown> | null) ?? null);
}

/* ── Plan: upsert (insert on first save, update thereafter) ── */

export async function savePlan(
  userId: string,
  plan: EmergencyPlan,
): Promise<EmergencyPlan> {
  const payload = {
    user_id: userId,
    plan_type: plan.plan_type || 'personal',
    steps: plan.steps,
    supplies_checklist: plan.supplies_checklist,
    evacuation_routes: plan.evacuation_routes,
    notes: plan.notes,
    last_reviewed_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  if (plan.id) {
    const { data, error } = await supabaseAny
      .from('emergency_plans')
      .update(payload)
      .eq('id', plan.id)
      .eq('user_id', userId)
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return normalizePlan(data as Record<string, unknown>);
  }

  const { data, error } = await supabaseAny
    .from('emergency_plans')
    .insert(payload)
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return normalizePlan(data as Record<string, unknown>);
}

/* ── Help Beacon dispatch ── */

export interface BeaconInput {
  description: string;
  coords: Coords | null;
}

/**
 * Dispatch an emergency assistance request via the hardened RPC.
 * Returns the new request id (uuid). Throws on any failure so the caller can
 * surface an HONEST error state and fall back to national numbers.
 */
export async function dispatchBeacon(input: BeaconInput): Promise<string> {
  const locationAddress = input.coords
    ? `geo:${input.coords.lat.toFixed(6)},${input.coords.lng.toFixed(6)}`
    : null;

  const { data, error } = await supabaseAny.rpc('submit_social_request', {
    p_request_type: 'emergency',
    p_description: input.description,
    p_urgency_level: 'urgent',
    p_location_type: 'other',
    p_location_address: locationAddress,
    p_is_flexible_timing: false,
    p_duration_estimate_minutes: 60,
    p_is_recurring: false,
    p_helper_should_know: null,
    p_is_anonymous: false,
    p_require_background_check: false,
  });

  if (error) throw new Error(error.message);
  if (!data || typeof data !== 'string') {
    throw new Error('Dispatch returned no request id');
  }
  return data;
}

/* ── National emergency numbers (labels translated in UI) ── */

export const NATIONAL_NUMBERS = [
  { number: '103', key: 'ambulance' },
  { number: '102', key: 'police' },
  { number: '101', key: 'fire' },
  { number: '1050', key: 'mes' },
] as const;
