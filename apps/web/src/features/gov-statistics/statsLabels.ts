/**
 * Code → i18n-key maps and formatting helpers for the Government Statistics
 * surface. Metric names and region names come verbatim from the live
 * `platform_statistics` table; this module maps them to translatable labels and
 * decorative (aria-hidden) icons. Unknown codes fall back to the raw value so
 * new seeded metrics still render honestly rather than disappearing.
 */

import type { LucideIcon } from 'lucide-react';
import {
  Users,
  Activity,
  Briefcase,
  GraduationCap,
  HeartHandshake,
  CalendarDays,
  HandHeart,
  Clock,
  UserCheck,
  BarChart3,
} from 'lucide-react';

/* ── Overall (region=null) metrics shown as headline cards ── */
/* Order is intentional; only metrics actually present are rendered. */
export const OVERVIEW_METRIC_NAMES = [
  'total_users',
  'active_users_monthly',
  'jobs_placed',
  'courses_completed',
  'support_requests_resolved',
  'events_held',
  'buddy_matches',
  'time_bank_hours_exchanged',
  'donations_total_uzs',
] as const;

/** i18n key (under metrics.*) for a metric_name. */
export function metricLabelKey(metricName: string): string {
  return `metrics.${metricName}`;
}

/** Decorative icon for a metric_name (aria-hidden in UI). */
const METRIC_ICONS: Record<string, LucideIcon> = {
  total_users: Users,
  active_users_monthly: Activity,
  jobs_placed: Briefcase,
  courses_completed: GraduationCap,
  support_requests_resolved: HeartHandshake,
  events_held: CalendarDays,
  buddy_matches: UserCheck,
  time_bank_hours_exchanged: Clock,
  donations_total_uzs: HandHeart,
};

export function metricIcon(metricName: string): LucideIcon {
  return METRIC_ICONS[metricName] ?? BarChart3;
}

/** Metrics expressed in UZS — formatted as currency rather than a plain count. */
export function isCurrencyMetric(metricName: string): boolean {
  return metricName.endsWith('_uzs');
}

/* ── Region localization ──
 * Region values are stored as Latin Uzbek strings (e.g. "Farg'ona",
 * "Toshkent", "Boshqa"). We expose them through an i18n key so ru / en /
 * uz-cyrl can show the localized form; unknown regions fall back to the raw
 * stored string (never dropped).
 */
const REGION_KEY_MAP: Record<string, string> = {
  Toshkent: 'regions.tashkent',
  Samarqand: 'regions.samarkand',
  Buxoro: 'regions.bukhara',
  "Farg'ona": 'regions.fergana',
  Xorazm: 'regions.khorezm',
  Boshqa: 'regions.other',
};

/** Returns the i18n key for a region, or null when it should render verbatim. */
export function regionLabelKey(region: string): string | null {
  return REGION_KEY_MAP[region] ?? null;
}

/* ── Number / currency formatting (locale-aware) ── */

export function intlLocale(lang: string): string {
  if (lang.startsWith('ru')) return 'ru-RU';
  if (lang.startsWith('en')) return 'en-US';
  return 'uz-UZ';
}

export function formatCount(value: number, lang: string): string {
  return new Intl.NumberFormat(intlLocale(lang)).format(value);
}

export function formatUzs(value: number, lang: string): string {
  // Show as grouped integer + UZS; avoid fractional tiyin for big aggregates.
  return `${new Intl.NumberFormat(intlLocale(lang)).format(value)} UZS`;
}

export function formatMetricValue(metricName: string, value: number, lang: string): string {
  return isCurrencyMetric(metricName) ? formatUzs(value, lang) : formatCount(value, lang);
}
