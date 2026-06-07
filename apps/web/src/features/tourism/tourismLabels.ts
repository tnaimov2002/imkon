/**
 * Code → i18n-key mappings and display helpers for IMKON Sayohat.
 *
 * The DB stores stable lowercase codes (category, transport_type,
 * accessibility_features[], topics[]). The UI resolves these to localized labels
 * and decorative (aria-hidden) emoji. Keeping the maps here avoids scattering
 * magic strings across components. Unknown codes degrade gracefully: the raw
 * code is shown and a neutral bullet emoji is used.
 */

/** Known destination category codes seeded in tour_destinations. */
export const DESTINATION_CATEGORIES = ['historic_city', 'capital_city', 'nature'] as const;

/** Known transport_type codes seeded in tour_transport. */
export const TRANSPORT_TYPES = ['metro', 'bus', 'taxi'] as const;

/**
 * Accessibility feature code → decorative emoji. The human-readable label always
 * comes from i18n (`a11y.<code>`); the emoji is rendered aria-hidden and is only
 * a visual hint. Codes without an explicit emoji fall back to a neutral bullet.
 */
export const A11Y_EMOJI: Record<string, string> = {
  wheelchair_access: '♿',
  accessible_toilets: '🚻',
  accessible_bathroom: '🚿',
  ramps: '♿',
  ramp: '♿',
  partial_ramps: '♿',
  wheelchair_ramp: '♿',
  tactile_paths: '🦯',
  accessible_metro: '🚇',
  accessible_parking: '🅿️',
  rest_areas: '🪑',
  accessible_cafe: '☕',
  audio_guide: '🔊',
  audio_announcements: '📢',
  braille_signage: '⠿',
  elevator: '🛗',
  ground_floor_rooms: '🏠',
  securing_straps: '🔒',
  securing_area: '🔒',
  trained_driver: '🧑‍✈️',
  low_floor: '🚌',
  priority_seating: '💺',
};

/** Decorative emoji per destination category (aria-hidden). */
export const CATEGORY_EMOJI: Record<string, string> = {
  historic_city: '🏛️',
  capital_city: '🏙️',
  nature: '🏞️',
};

/** Decorative emoji per transport type (aria-hidden). */
export const TRANSPORT_EMOJI: Record<string, string> = {
  metro: '🚇',
  bus: '🚌',
  taxi: '🚕',
};

/** Decorative gradient per destination category — keeps banners visually distinct. */
export const CATEGORY_GRADIENT: Record<string, string> = {
  historic_city: 'linear-gradient(135deg, #b45309, #f59e0b)',
  capital_city: 'linear-gradient(135deg, #4338ca, #6366f1)',
  nature: 'linear-gradient(135deg, #059669, #10b981)',
};

/** Stable fallback gradient when no category-specific one applies. */
export const DEFAULT_GRADIENT = 'linear-gradient(135deg, #0284c7, #0ea5e9)';

/** Resolve the decorative emoji for an accessibility code, defaulting to a bullet. */
export function a11yEmoji(code: string): string {
  return A11Y_EMOJI[code] ?? '•';
}

/** Format an integer UZS amount with locale grouping. Returns '' for null. */
export function formatUzs(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) return '';
  return new Intl.NumberFormat('uz-UZ').format(amount);
}

/** Coerce a numeric-or-string rating to a fixed-1 string, or null if absent/invalid. */
export function formatRating(rating: number | string | null | undefined): string | null {
  if (rating === null || rating === undefined) return null;
  const n = typeof rating === 'string' ? Number(rating) : rating;
  if (Number.isNaN(n)) return null;
  return n.toFixed(1);
}
