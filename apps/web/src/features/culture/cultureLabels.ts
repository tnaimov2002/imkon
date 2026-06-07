/**
 * Code → i18n-key mappings for Culture & Arts enum-like DB columns.
 *
 * DB stores stable lowercase codes (event_type, genre, category, art_form,
 * accessibility feature flags). The UI resolves these to localized labels and
 * decorative (aria-hidden) emoji. Keeping the maps here avoids scattering
 * magic strings across components.
 */

/** Known event_type codes seeded in cul_events. */
export const EVENT_TYPES = ['exhibition', 'theatre', 'festival', 'concert'] as const;

/** Known film genre codes seeded in cul_films. */
export const FILM_GENRES = ['documentary', 'drama', 'family'] as const;

/** Known artwork category codes seeded in cul_artworks. */
export const ARTWORK_CATEGORIES = ['painting', 'ceramics', 'textile', 'woodwork', 'miniature'] as const;

/** Known workshop art_form codes seeded in cul_workshops. */
export const WORKSHOP_FORMS = ['painting', 'ceramics', 'textile', 'woodwork'] as const;

/**
 * Accessibility feature flag → decorative emoji. The human-readable label comes
 * from i18n (`a11y.<code>`); the emoji is always rendered aria-hidden.
 */
export const A11Y_EMOJI: Record<string, string> = {
  wheelchair: '♿', // ♿
  sign_language: '🤟', // 🤟
  audio_description: '🔊', // 🔊
  braille: '⠿', // ⠿
  loop_system: '🔁', // 🔁
  quiet_room: '🤫', // 🤫
  subtitles: '📝', // 📝
  open_captions: '💬', // 💬
  tactile: '🤲', // 🤲
};

/** Event boolean columns → a11y code, used to derive the badge list. */
export const EVENT_A11Y_FLAGS: ReadonlyArray<{ field: keyof EventA11yFlags; code: string }> = [
  { field: 'has_wheelchair_access', code: 'wheelchair' },
  { field: 'has_sign_language', code: 'sign_language' },
  { field: 'has_audio_description', code: 'audio_description' },
  { field: 'has_braille_program', code: 'braille' },
  { field: 'has_loop_system', code: 'loop_system' },
  { field: 'has_quiet_room', code: 'quiet_room' },
];

export interface EventA11yFlags {
  has_wheelchair_access: boolean | null;
  has_sign_language: boolean | null;
  has_audio_description: boolean | null;
  has_braille_program: boolean | null;
  has_loop_system: boolean | null;
  has_quiet_room: boolean | null;
}

/** Film boolean columns → a11y code, used to derive the badge list. */
export const FILM_A11Y_FLAGS: ReadonlyArray<{ field: keyof FilmA11yFlags; code: string }> = [
  { field: 'has_subtitles', code: 'subtitles' },
  { field: 'has_audio_description', code: 'audio_description' },
  { field: 'has_sign_language', code: 'sign_language' },
  { field: 'has_open_captions', code: 'open_captions' },
];

export interface FilmA11yFlags {
  has_subtitles: boolean | null;
  has_audio_description: boolean | null;
  has_sign_language: boolean | null;
  has_open_captions: boolean | null;
}

/** Format an integer UZS amount with thin-space grouping. Returns '' for null. */
export function formatUzs(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) return '';
  return new Intl.NumberFormat('uz-UZ').format(amount);
}

/** Coerce a numeric-or-string rating to a fixed-1 string, or null if absent. */
export function formatRating(rating: number | string | null | undefined): string | null {
  if (rating === null || rating === undefined) return null;
  const n = typeof rating === 'string' ? Number(rating) : rating;
  if (Number.isNaN(n)) return null;
  return n.toFixed(1);
}
