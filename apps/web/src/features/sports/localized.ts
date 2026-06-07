/**
 * Localization helpers for IMKON Sport va Fitness.
 *
 * Sport catalog rows store localized text as JSONB keyed by locale {uz, ru, en}.
 * The UI also has an `uz-cyrl` language which has no stored translation, so it
 * falls back to the Latin Uzbek value (per IMKON canon). These helpers resolve
 * the best string for the active UI language and never throw on missing keys.
 */

/** A localized JSONB value: { uz, ru, en }. */
export interface LocalizedText {
  uz?: string;
  ru?: string;
  en?: string;
}

/** A localized JSONB list: { uz: [], ru: [], en: [] }. */
export interface LocalizedList {
  uz?: string[];
  ru?: string[];
  en?: string[];
}

/** Resolve which stored locale key to read for a given UI language. */
function localeKey(lang: string): keyof LocalizedText {
  if (lang.startsWith('ru')) return 'ru';
  if (lang.startsWith('en')) return 'en';
  // uz and uz-cyrl both read the Latin Uzbek value.
  return 'uz';
}

/**
 * Localized string with `<lang> → uz → ru → en → ''` fallback.
 * Accepts the raw JSONB value (which may be null/undefined or a plain string).
 */
export function localizedText(
  value: LocalizedText | string | null | undefined,
  lang: string,
): string {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  const key = localeKey(lang);
  return value[key] ?? value.uz ?? value.ru ?? value.en ?? '';
}

/**
 * Localized string array with `<lang> → uz → ru → en → []` fallback.
 * Accepts the raw JSONB value (which may be null/undefined or a plain array).
 */
export function localizedList(
  value: LocalizedList | string[] | null | undefined,
  lang: string,
): string[] {
  if (value == null) return [];
  if (Array.isArray(value)) return value;
  const key = localeKey(lang);
  return value[key] ?? value.uz ?? value.ru ?? value.en ?? [];
}
