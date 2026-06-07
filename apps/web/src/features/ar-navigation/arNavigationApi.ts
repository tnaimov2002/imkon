/**
 * AR-Navigation Module — API Layer
 * Centralized data access for the ar-navigation feature.
 *
 * Reaches the live `ar_navigation.*` schema through public bridge views/tables
 * (`arn_buildings`, `arn_waypoints`, `arn_routes`, `arn_obstacle_reports`,
 * `arn_navigation_sessions`) via the untyped `supabaseAny` escape hatch — the
 * same established pattern used across this codebase (see healthApi.ts).
 *
 * PostgREST only exposes the `public` schema, so the standard typed client and
 * the `useSupabase` hooks cannot reach `ar_navigation.*` directly. Every read and
 * write here FEATURE-DETECTS a missing bridge (PostgREST PGRST205 / PGRST202) and
 * returns an honest `backendMissing` result instead of fabricating success.
 *
 * HONESTY: this module never synthesizes obstacle reports, buildings, routes, or
 * sessions. Lists come from real queries; inserts persist real rows scoped to the
 * authenticated user under RLS.
 */
import { z } from 'zod';
import { supabaseAny } from '@/lib/supabase';

const db = supabaseAny;

/* ═══ Public bridge relation names (public schema) ═══ */
export const ARN_BUILDINGS = 'arn_buildings';
export const ARN_WAYPOINTS = 'arn_waypoints';
export const ARN_ROUTES = 'arn_routes';
export const ARN_OBSTACLE_REPORTS = 'arn_obstacle_reports';
export const ARN_NAVIGATION_SESSIONS = 'arn_navigation_sessions';

/* ═══ Error helpers ═══ */

/** PostgREST code for "relation does not exist" (missing table/view). */
const PGRST_TABLE_MISSING = 'PGRST205';
/** PostgREST code for "function does not exist" (missing RPC). */
const PGRST_FN_MISSING = 'PGRST202';

interface PgErrorLike {
  code?: string;
  message?: string;
}

/** True when the error means the bridge view / RPC has not been deployed yet. */
export function isBackendMissing(error: unknown): boolean {
  const e = error as PgErrorLike | null;
  if (!e) return false;
  if (e.code === PGRST_TABLE_MISSING || e.code === PGRST_FN_MISSING) return true;
  const msg = (e.message ?? '').toLowerCase();
  return (
    msg.includes('could not find the table') ||
    msg.includes('does not exist') ||
    msg.includes('schema cache')
  );
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  const e = error as PgErrorLike | null;
  if (e?.message) return e.message;
  return 'Unexpected error';
}

/* ═══ Localized JSONB name ═══ */

export type LocalizedText = Partial<Record<'uz' | 'uz-cyrl' | 'ru' | 'en', string>>;

/** Resolve a JSONB localized name with graceful language fallback. */
export function localized(value: unknown, lang: string): string {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'object') {
    const obj = value as Record<string, string>;
    return obj[lang] ?? obj['uz'] ?? obj['en'] ?? obj['ru'] ?? Object.values(obj)[0] ?? '';
  }
  return String(value);
}

/* ═══ Types (defensive — columns rendered only when present) ═══ */

export interface ArnBuilding {
  id: string;
  name: unknown;
  address: string | null;
  building_type: string | null;
  latitude: number | null;
  longitude: number | null;
  floor_count: number | null;
  a11y_score: number | null;
  accessibility_features: string[] | null;
  has_indoor_nav: boolean | null;
  floor_plans: unknown;
}

export interface ArnWaypoint {
  id: string;
  building_id: string | null;
  floor_number: number;
  name: unknown;
  waypoint_type: string | null;
  x_position: number | null;
  y_position: number | null;
  accessibility_info: unknown;
  is_accessible: boolean | null;
}

export interface ArnRoute {
  id: string;
  building_id: string | null;
  from_waypoint_id: string | null;
  to_waypoint_id: string | null;
  distance_meters: number | null;
  estimated_time_seconds: number | null;
  route_type: string | null;
  path_data: unknown;
  accessibility_notes: string | null;
}

export interface ArnObstacleReport {
  id: string;
  reporter_id: string;
  obstacle_type: string;
  description: string | null;
  latitude: number | null;
  longitude: number | null;
  building_id: string | null;
  floor_number: number | null;
  photo_url: string | null;
  status: string;
  upvotes: number | null;
  created_at: string;
}

export interface ArnRouteStep {
  /** Localized instruction text resolved for display + speech. */
  instruction: LocalizedText | string;
}

/* ═══ Generic result envelope ═══ */

export interface ListResult<T> {
  items: T[];
  error: string | null;
  backendMissing: boolean;
}

export interface WriteResult<T> {
  data: T | null;
  error: string | null;
  backendMissing: boolean;
}

function listError<T>(error: unknown): ListResult<T> {
  return { items: [], error: getErrorMessage(error), backendMissing: isBackendMissing(error) };
}

/* ═══ Reads ═══ */

/** Real list of active buildings (RLS: public read where is_active). */
export async function getBuildings(): Promise<ListResult<ArnBuilding>> {
  try {
    const { data, error } = await db
      .from(ARN_BUILDINGS)
      .select('*')
      .order('a11y_score', { ascending: false });
    if (error) return listError<ArnBuilding>(error);
    return { items: (data ?? []) as ArnBuilding[], error: null, backendMissing: false };
  } catch (err) {
    return listError<ArnBuilding>(err);
  }
}

/** Real waypoints for a building, ordered by floor then name. */
export async function getWaypoints(buildingId: string): Promise<ListResult<ArnWaypoint>> {
  try {
    const { data, error } = await db
      .from(ARN_WAYPOINTS)
      .select('*')
      .eq('building_id', buildingId)
      .order('floor_number', { ascending: true });
    if (error) return listError<ArnWaypoint>(error);
    return { items: (data ?? []) as ArnWaypoint[], error: null, backendMissing: false };
  } catch (err) {
    return listError<ArnWaypoint>(err);
  }
}

/** Real active routes, optionally scoped to a building. */
export async function getRoutes(buildingId?: string): Promise<ListResult<ArnRoute>> {
  try {
    let query = db.from(ARN_ROUTES).select('*');
    if (buildingId) query = query.eq('building_id', buildingId);
    const { data, error } = await query;
    if (error) return listError<ArnRoute>(error);
    return { items: (data ?? []) as ArnRoute[], error: null, backendMissing: false };
  } catch (err) {
    return listError<ArnRoute>(err);
  }
}

/** Real recent active obstacle reports (RLS: public read where status active). */
export async function getRecentObstacleReports(limit = 10): Promise<ListResult<ArnObstacleReport>> {
  try {
    const { data, error } = await db
      .from(ARN_OBSTACLE_REPORTS)
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) return listError<ArnObstacleReport>(error);
    return { items: (data ?? []) as ArnObstacleReport[], error: null, backendMissing: false };
  } catch (err) {
    return listError<ArnObstacleReport>(err);
  }
}

/* ═══ Writes ═══ */

/** Zod schema for a new obstacle report — validated at the system boundary. */
export const obstacleReportSchema = z.object({
  obstacle_type: z.string().min(1, 'obstacle_type required'),
  description: z.string().trim().max(1000).optional(),
  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),
  building_id: z.string().uuid().nullable().optional(),
  floor_number: z.number().int().nullable().optional(),
  photo_url: z.string().url().nullable().optional(),
  /** Free-text location used when geolocation is denied/unavailable. */
  location_text: z.string().trim().max(300).optional(),
});

export type ObstacleReportInput = z.infer<typeof obstacleReportSchema>;

/**
 * Persist a real obstacle report scoped to the authenticated user.
 * The manual `location_text` (denial fallback) is appended to the description so
 * no information is lost when lat/lng are unavailable.
 */
export async function submitObstacleReport(
  reporterId: string,
  input: ObstacleReportInput,
): Promise<WriteResult<ArnObstacleReport>> {
  const parsed = obstacleReportSchema.safeParse(input);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0]?.message ?? 'Validation failed', backendMissing: false };
  }
  const v = parsed.data;

  const descriptionParts = [v.description?.trim(), v.location_text?.trim()].filter(Boolean);
  const row: Record<string, unknown> = {
    reporter_id: reporterId,
    obstacle_type: v.obstacle_type,
    description: descriptionParts.length ? descriptionParts.join(' — ') : null,
    latitude: v.latitude ?? null,
    longitude: v.longitude ?? null,
    building_id: v.building_id ?? null,
    floor_number: v.floor_number ?? null,
    photo_url: v.photo_url ?? null,
    status: 'active',
  };

  try {
    const { data, error } = await db
      .from(ARN_OBSTACLE_REPORTS)
      .insert(row)
      .select()
      .single();
    if (error) {
      return { data: null, error: getErrorMessage(error), backendMissing: isBackendMissing(error) };
    }
    return { data: data as ArnObstacleReport, error: null, backendMissing: false };
  } catch (err) {
    return { data: null, error: getErrorMessage(err), backendMissing: isBackendMissing(err) };
  }
}

/** Telemetry payload for an audio/indoor/camera navigation session. */
export const navigationSessionSchema = z.object({
  navigation_mode: z.enum(['audio', 'indoor', 'camera']),
  route_type: z.string().optional(),
  from_location: z.record(z.string(), z.unknown()).nullable().optional(),
  to_location: z.record(z.string(), z.unknown()).nullable().optional(),
  distance_meters: z.number().nullable().optional(),
});

export type NavigationSessionInput = z.infer<typeof navigationSessionSchema>;

/** Persist a real navigation session start (telemetry). Best-effort, never blocks UX. */
export async function startNavigationSession(
  userId: string,
  input: NavigationSessionInput,
): Promise<WriteResult<{ id: string }>> {
  const parsed = navigationSessionSchema.safeParse(input);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0]?.message ?? 'Validation failed', backendMissing: false };
  }
  const v = parsed.data;
  const row: Record<string, unknown> = {
    user_id: userId,
    navigation_mode: v.navigation_mode,
    route_type: v.route_type ?? null,
    from_location: v.from_location ?? null,
    to_location: v.to_location ?? null,
    distance_meters: v.distance_meters ?? null,
  };
  try {
    const { data, error } = await db
      .from(ARN_NAVIGATION_SESSIONS)
      .insert(row)
      .select('id')
      .single();
    if (error) {
      return { data: null, error: getErrorMessage(error), backendMissing: isBackendMissing(error) };
    }
    return { data: data as { id: string }, error: null, backendMissing: false };
  } catch (err) {
    return { data: null, error: getErrorMessage(err), backendMissing: isBackendMissing(err) };
  }
}

/** Mark a session completed (best-effort). */
export async function completeNavigationSession(sessionId: string): Promise<void> {
  try {
    await db
      .from(ARN_NAVIGATION_SESSIONS)
      .update({ completed_at: new Date().toISOString() })
      .eq('id', sessionId);
  } catch {
    /* telemetry best-effort — never surfaced to the user */
  }
}

/* ═══ Geolocation capture (with denial fallback) ═══ */

export interface GeoResult {
  status: 'ok' | 'denied' | 'unsupported' | 'error';
  latitude: number | null;
  longitude: number | null;
}

/**
 * Capture the device location once. Resolves (never rejects) with an honest
 * status so the caller can fall back to manual location text on denial/unsupported.
 */
export function captureLocation(timeoutMs = 10000): Promise<GeoResult> {
  return new Promise((resolve) => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      resolve({ status: 'unsupported', latitude: null, longitude: null });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          status: 'ok',
          latitude: Number(pos.coords.latitude.toFixed(7)),
          longitude: Number(pos.coords.longitude.toFixed(7)),
        });
      },
      (err) => {
        // 1 = PERMISSION_DENIED
        resolve({ status: err.code === 1 ? 'denied' : 'error', latitude: null, longitude: null });
      },
      { enableHighAccuracy: true, timeout: timeoutMs, maximumAge: 60000 },
    );
  });
}

/* ═══ Route → turn-by-turn steps ═══ */

/**
 * Extract ordered, localizable step instructions from a route's path_data JSONB.
 * Returns an empty array when no structured steps exist (honest empty state).
 */
export function extractRouteSteps(route: ArnRoute): ArnRouteStep[] {
  const pd = route.path_data as { steps?: Array<{ instruction?: LocalizedText | string }> } | null;
  if (!pd || !Array.isArray(pd.steps)) return [];
  return pd.steps
    .filter((s) => s && s.instruction != null)
    .map((s) => ({ instruction: s.instruction as LocalizedText | string }));
}
