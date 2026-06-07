/**
 * Landing impact-statistics data layer.
 *
 * Reads public.platform_statistics (anon-readable). We surface a small set of
 * real, overall (region = null) metrics for the landing impact band. Each value
 * is the live `metric_value`; nothing is fabricated. If the read fails or a
 * metric is missing, the UI shows an honest fallback rather than a fake number.
 *
 * The "5 modules" and "4 languages / 24-7 assistant" figures are intrinsic
 * product facts (not user metrics) and remain static in the UI — they are not
 * tracked rows in platform_statistics.
 */

import { supabaseAny } from '@/lib/supabase';

export interface Result<T> {
  data: T;
  error: string | null;
}

function errMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  return 'Unexpected error';
}

export interface PlatformStatRow {
  metric_name: string;
  metric_value: number;
  dimension: string | null;
  region: string | null;
  period: string | null;
}

/** Metrics we surface on the landing impact band, in display order. */
export const LANDING_IMPACT_METRICS = [
  'total_users',
  'jobs_placed',
  'courses_completed',
  'support_requests_resolved',
] as const;

export type LandingImpactMetric = (typeof LANDING_IMPACT_METRICS)[number];

/**
 * Fetch the latest overall (region = null) value for each landing metric.
 * Returns a map metric_name → value. Missing metrics are simply absent so the
 * UI can render an honest fallback.
 */
export async function fetchLandingImpactStats(): Promise<Result<Record<string, number>>> {
  try {
    const { data, error } = await supabaseAny
      .from('platform_statistics')
      .select('metric_name, metric_value, region, period')
      .is('region', null)
      .in('metric_name', LANDING_IMPACT_METRICS as unknown as string[])
      .order('period', { ascending: false });
    if (error) return { data: {}, error: errMessage(error) };

    const rows = (data ?? []) as PlatformStatRow[];
    const map: Record<string, number> = {};
    // First (latest period) row per metric wins.
    for (const row of rows) {
      if (!(row.metric_name in map) && typeof row.metric_value === 'number') {
        map[row.metric_name] = row.metric_value;
      }
    }
    return { data: map, error: null };
  } catch (error) {
    return { data: {}, error: errMessage(error) };
  }
}

/** Compact human formatting: 12543 → "12.5K", 3456 → "3.4K", 287 → "287". */
export function formatStat(value: number): string {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  }
  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  return String(value);
}
