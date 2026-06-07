/**
 * Locale + date/time formatting helpers for the dashboard.
 * Maps the i18n language code to a BCP-47 tag so dates respect the active UI
 * language instead of being hardcoded to Uzbek.
 */
import type { TFunction } from 'i18next';

const LOCALE_MAP: Record<string, string> = {
  uz: 'uz-UZ',
  'uz-cyrl': 'uz-Cyrl-UZ',
  ru: 'ru-RU',
  en: 'en-US',
};

export function localeFor(language: string | undefined): string {
  if (!language) return 'uz-UZ';
  return LOCALE_MAP[language] ?? LOCALE_MAP[language.split('-')[0] ?? ''] ?? 'uz-UZ';
}

/** "5 may" style short date. */
export function formatShortDate(iso: string, locale: string): string {
  try {
    return new Date(iso).toLocaleDateString(locale, { day: 'numeric', month: 'short' });
  } catch {
    return iso;
  }
}

/** Full weekday + date for the hero. */
export function formatLongDate(iso: string, locale: string): string {
  try {
    return new Date(iso).toLocaleDateString(locale, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return iso;
  }
}

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/**
 * Localized relative time ("2 hours ago", "yesterday") using translation keys
 * from the dashboard namespace so all four locales render correctly.
 */
export function formatRelativeTime(iso: string, locale: string, t: TFunction): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return iso;
  const diff = Date.now() - then;

  if (diff < HOUR) {
    const mins = Math.max(1, Math.floor(diff / MINUTE));
    return t('time.minutesAgo', { count: mins });
  }
  if (diff < DAY) {
    const hrs = Math.floor(diff / HOUR);
    return t('time.hoursAgo', { count: hrs });
  }
  if (diff < 2 * DAY) {
    return t('time.yesterday');
  }
  if (diff < 7 * DAY) {
    const days = Math.floor(diff / DAY);
    return t('time.daysAgo', { count: days });
  }
  return formatShortDate(iso, locale);
}
