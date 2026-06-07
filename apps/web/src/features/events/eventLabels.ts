/**
 * Code → i18n-key and code → emoji mappings for the Events feature.
 *
 * The DB stores stable lowercase codes (category, accessibility_features). The
 * UI resolves these to localized labels (`category.<code>`, `a11y.<code>`) and
 * decorative, aria-hidden emoji. Keeping the maps here avoids scattering magic
 * strings across components. Unknown codes fall back to the raw code so newly
 * seeded values still render (no crash, no fabrication).
 */

/** Category codes observed in public.events plus submission categories. */
export const KNOWN_CATEGORIES = [
  'technology',
  'employment',
  'legal',
  'cultural',
  'meetup',
  'webinar',
  'workshop',
  'networking',
] as const;

/** Decorative emoji per category (aria-hidden). */
export const CATEGORY_EMOJI: Record<string, string> = {
  technology: '💻',
  employment: '💼',
  legal: '⚖️',
  cultural: '🎭',
  meetup: '💬',
  webinar: '🎥',
  workshop: '🛠️',
  networking: '🤝',
};

/**
 * Accessibility feature code → decorative emoji (aria-hidden). The
 * human-readable label always comes from i18n (`a11y.<code>`).
 */
export const A11Y_EMOJI: Record<string, string> = {
  wheelchair: '♿',
  sign_language: '🤟',
  captions: '📝',
  braille: '⠿',
  audio_guide: '🔊',
  audio_description: '🔊',
  parking: '🅿️',
  quiet_room: '🤫',
  loop_system: '🔁',
  service_animals: '🐕',
};

/** Format derived from the boolean `is_online` column (+ optional location). */
export type DerivedFormat = 'online' | 'in_person' | 'hybrid';

export const FORMAT_EMOJI: Record<DerivedFormat, string> = {
  online: '💻',
  in_person: '📍',
  hybrid: '🔄',
};

/**
 * Derive a display format from the event's online flag and place data.
 * An event marked online that also has a physical location is treated as
 * hybrid; otherwise it is online or in-person.
 */
export function deriveFormat(
  isOnline: boolean | null,
  city: string | null,
  location: string | null,
): DerivedFormat {
  const hasPlace = Boolean((city && city.toLowerCase() !== 'online') || location);
  if (isOnline && hasPlace) return 'hybrid';
  if (isOnline) return 'online';
  return 'in_person';
}
