/**
 * Helpers for rendering localized jsonb fields stored in the parenting views.
 * DB jsonb uses { uz, ru, en } shape (no uz-cyrl); uz-cyrl falls back to uz.
 */

export type LocalizedText = { uz?: string; ru?: string; en?: string } | null | undefined;

/** Map app language (incl. uz-cyrl) to the DB jsonb key, falling back to uz. */
function dbLangKey(language: string): 'uz' | 'ru' | 'en' {
  if (language.startsWith('ru')) return 'ru';
  if (language.startsWith('en')) return 'en';
  return 'uz';
}

/**
 * Resolve a localized jsonb value for the active language.
 * Falls back: requested → uz → ru → en → empty string.
 */
export function localize(value: LocalizedText, language: string): string {
  if (!value || typeof value !== 'object') return '';
  const key = dbLangKey(language);
  return value[key] ?? value.uz ?? value.ru ?? value.en ?? '';
}
