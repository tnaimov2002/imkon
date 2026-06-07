/**
 * Date/time formatting helpers for the Events feature.
 *
 * All formatting is locale-aware (Intl) and defensive: invalid/empty timestamps
 * return safe placeholders rather than throwing or rendering "Invalid Date".
 */

/** Map the active i18n language to a BCP-47 locale for Intl. */
export function intlLocale(lang: string): string {
  if (lang.startsWith('ru')) return 'ru-RU';
  if (lang.startsWith('en')) return 'en-US';
  return 'uz-UZ';
}

/** "25 Apr 2026" style date, or '' when invalid. */
export function formatDate(iso: string | null, locale: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

/** "09:00 – 12:00" style range, or single time when no end, or '' when invalid. */
export function formatTimeRange(start: string | null, end: string | null, locale: string): string {
  if (!start) return '';
  const s = new Date(start);
  if (Number.isNaN(s.getTime())) return '';
  const fmt = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' });
  const startStr = fmt.format(s);
  if (!end) return startStr;
  const e = new Date(end);
  if (Number.isNaN(e.getTime())) return startStr;
  return `${startStr} – ${fmt.format(e)}`;
}

/** Day-of-month + short month, for compact calendar/date blocks. */
export function dateBlock(iso: string | null, locale: string): { day: string; month: string } {
  if (!iso) return { day: '—', month: '' };
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { day: '—', month: '' };
  return {
    day: String(d.getDate()),
    month: new Intl.DateTimeFormat(locale, { month: 'short' }).format(d),
  };
}

/** Stable month-group key + label, e.g. { key: '2026-04', label: 'April 2026' }. */
export function monthGroup(iso: string, locale: string): { key: string; label: string } {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { key: 'unknown', label: '' };
  const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  const label = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(d);
  return { key, label };
}

/** True when the event's start_time is in the past. */
export function isPast(iso: string | null): boolean {
  if (!iso) return false;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return false;
  return d.getTime() < Date.now();
}
