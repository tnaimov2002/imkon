/**
 * statsApi — data layer for the Government Statistics surface.
 *
 * Reads the real, public-readable `public.platform_statistics` table (RLS:
 * "Stats viewable by all", USING (true)). Every value rendered on the page
 * comes from this table — no fabricated metrics, regions, people, or trends.
 *
 * The table shape (verified live):
 *   metric_name   text    e.g. 'total_users', 'jobs_placed', 'active_users_monthly'
 *   metric_value  bigint
 *   dimension     text    e.g. 'overall', 'employment', 'education'
 *   region        text    nullable — present only for region-broken-out rows
 *   period        text    e.g. '2026-04'
 *   recorded_at   timestamptz
 *
 * What is genuinely available today: a set of overall (region=null) platform
 * metrics, plus `total_users` broken out by region. There is NO disability-type
 * breakdown and NO per-region employment/education/health series in this table;
 * those surfaces render honest "official statistics integration pending" panels
 * rather than invented numbers. See identity.disability_profiles bridge request
 * in audit/raw/shared-requests-gov-statistics.md.
 */

import { supabaseAny } from '@/lib/supabase';

/* ── Row type ── */

export interface StatRow {
  id: string;
  metric_name: string;
  metric_value: number;
  dimension: string | null;
  region: string | null;
  period: string | null;
  recorded_at: string | null;
}

/* ── Result envelope ── */

export interface StatsResult {
  rows: StatRow[];
  error: string | null;
}

const TABLE = 'platform_statistics';

/**
 * Fetch all statistics rows (public read). Optionally constrained to a period.
 * Returns a result envelope — never throws — so callers can render honest
 * error states.
 */
export async function fetchStatistics(period?: string): Promise<StatsResult> {
  try {
    let query = supabaseAny
      .from(TABLE)
      .select('id, metric_name, metric_value, dimension, region, period, recorded_at')
      .order('metric_name', { ascending: true });

    if (period) {
      query = query.eq('period', period);
    }

    const { data, error } = await query;

    if (error) {
      return { rows: [], error: error.message };
    }

    const rows = ((data as StatRow[] | null) ?? []).map((r) => ({
      ...r,
      // bigint can arrive as string from PostgREST; coerce defensively.
      metric_value:
        typeof r.metric_value === 'string'
          ? Number.parseInt(r.metric_value, 10)
          : Number(r.metric_value),
    }));

    return { rows, error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return { rows: [], error: message };
  }
}

/* ── Selectors (pure, operate on already-fetched rows) ── */

/** Distinct periods present, newest first (string sort works for YYYY-MM). */
export function listPeriods(rows: readonly StatRow[]): string[] {
  const set = new Set<string>();
  for (const r of rows) {
    if (r.period) set.add(r.period);
  }
  return Array.from(set).sort((a, b) => (a < b ? 1 : a > b ? -1 : 0));
}

/**
 * Overall (region-agnostic) value for a metric. Prefers the explicit
 * region=null row; returns null when the metric is absent for the period.
 */
export function getOverallMetric(
  rows: readonly StatRow[],
  metricName: string,
): number | null {
  const overall = rows.find((r) => r.metric_name === metricName && r.region === null);
  if (overall) return overall.metric_value;
  // Fallback: if only regional rows exist, sum them rather than invent a total.
  const regional = rows.filter((r) => r.metric_name === metricName && r.region !== null);
  if (regional.length === 0) return null;
  return regional.reduce((sum, r) => sum + r.metric_value, 0);
}

export interface RegionDatum {
  region: string;
  value: number;
}

/**
 * Region-aware grouping for a metric: returns one datum per region that has a
 * non-null `region` row, sorted by value descending. Empty array when the
 * metric has no regional breakdown — callers render an honest empty/pending
 * state instead of fabricating regions.
 */
export function groupByRegion(
  rows: readonly StatRow[],
  metricName: string,
): RegionDatum[] {
  const out: RegionDatum[] = [];
  for (const r of rows) {
    if (r.metric_name === metricName && r.region !== null && r.region !== '') {
      out.push({ region: r.region, value: r.metric_value });
    }
  }
  return out.sort((a, b) => b.value - a.value);
}

/** Sum of regional values for a metric (for a table footer total). */
export function sumRegional(data: readonly RegionDatum[]): number {
  return data.reduce((sum, d) => sum + d.value, 0);
}

/** Metric names that carry a per-region breakdown in the current data. */
export function metricsWithRegions(rows: readonly StatRow[]): string[] {
  const set = new Set<string>();
  for (const r of rows) {
    if (r.region !== null && r.region !== '') set.add(r.metric_name);
  }
  return Array.from(set);
}

/* ── CSV export (real client-side Blob from the real query) ── */

const CSV_HEADER = ['metric_name', 'metric_value', 'dimension', 'region', 'period', 'recorded_at'] as const;

/** RFC-4180-ish field escaping. */
function csvField(value: unknown): string {
  const s = value === null || value === undefined ? '' : String(value);
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

/**
 * Build a CSV string from real rows. The first line is a UTF-8 BOM-friendly
 * header; numbers are emitted verbatim (no thousands separators) for machine
 * re-import.
 */
export function buildCsv(rows: readonly StatRow[]): string {
  const lines: string[] = [];
  lines.push(CSV_HEADER.join(','));
  for (const r of rows) {
    lines.push(
      [
        csvField(r.metric_name),
        csvField(r.metric_value),
        csvField(r.dimension),
        csvField(r.region),
        csvField(r.period),
        csvField(r.recorded_at),
      ].join(','),
    );
  }
  return lines.join('\r\n');
}

/**
 * Trigger a real client-side download of the given CSV via a Blob URL.
 * Prepends a UTF-8 BOM (built at runtime from char code 0xFEFF, never a literal
 * BOM in source) so Excel detects UTF-8 and renders Cyrillic/Latin region names.
 * Returns true on success, false if the browser blocked the download.
 */
const UTF8_BOM = String.fromCharCode(0xfeff);

export function downloadCsv(csv: string, filename: string): boolean {
  if (typeof document === 'undefined' || typeof URL === 'undefined') return false;
  try {
    const blob = new Blob([`${UTF8_BOM}${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    // Revoke after a tick so the download has a chance to start.
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch {
    return false;
  }
}
