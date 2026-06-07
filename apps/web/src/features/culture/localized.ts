/**
 * Localization helpers for Culture & Arts content.
 *
 * Localized DB fields (name/title/description/bio/museum_name) are JSONB objects
 * keyed by locale {uz, ru, en}. The UI supports four languages; uz-cyrl is the
 * Cyrillic script of Uzbek and has no separate DB column, so it falls back to
 * the Latin `uz` value (per IMKON canon).
 */

export interface LocalizedText {
  uz?: string | null;
  ru?: string | null;
  en?: string | null;
}

/** Maps the active i18n language to the JSONB key actually present in the DB. */
function dbKeyFor(lang: string): keyof LocalizedText {
  if (lang.startsWith('ru')) return 'ru';
  if (lang.startsWith('en')) return 'en';
  // 'uz' and 'uz-cyrl' both resolve to the Latin uz column.
  return 'uz';
}

/**
 * Resolve a localized JSONB field for the active UI language.
 * Order: requested key → uz → ru → en → fallback.
 */
export function localized(
  field: LocalizedText | null | undefined,
  lang: string,
  fallback = '',
): string {
  if (!field || typeof field !== 'object') return fallback;
  const key = dbKeyFor(lang);
  return (
    field[key] ??
    field.uz ??
    field.ru ??
    field.en ??
    fallback
  ) as string;
}
