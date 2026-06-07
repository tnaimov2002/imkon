/**
 * Localization helpers for USL signs.
 *
 * Sign `word` is a single Uzbek-Latin string in the DB; `description` is a
 * JSONB object keyed by locale (uz/ru/en). These helpers resolve the best
 * value for the active UI language with sensible fallbacks.
 */

import type { SignRow, SignDescription } from './uslApi';

function descKeyFor(lang: string): keyof SignDescription {
  if (lang.startsWith('ru')) return 'ru';
  if (lang.startsWith('en')) return 'en';
  return 'uz';
}

/**
 * The displayed word. The dictionary stores a single canonical word; we keep
 * it as-is (transliteration of the headword is out of scope) but expose a hook
 * point so callers do not reach into the row shape directly.
 */
export function localizedWord(sign: Pick<SignRow, 'word'>, _lang: string): string {
  return sign.word;
}

/** Localized description with uz → ru → en → empty fallback. */
export function localizedDescription(
  description: SignDescription | null | undefined,
  lang: string,
): string {
  if (!description) return '';
  const key = descKeyFor(lang);
  return description[key] ?? description.uz ?? description.ru ?? description.en ?? '';
}
