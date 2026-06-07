/**
 * Shared display helpers for the Housing module.
 *
 * Pure functions only — formatting prices, deriving accessibility feature
 * chips from the boolean flags on a property, and mapping listing/service
 * types to icons. No fabricated values: a chip only renders when the
 * underlying flag is true.
 */

import type { PropertyRow } from './housingApi';

/** Group thousands with a regular space for UZS amounts. Null → null. */
export function formatUzs(amount: number | null | undefined): string | null {
  if (amount === null || amount === undefined || Number.isNaN(amount)) return null;
  // `ru-RU` groups thousands; ICU may emit a narrow/no-break space as the
  // separator. Normalize any Unicode space separator to a plain ASCII space so
  // the output contains no irregular whitespace and renders consistently.
  return new Intl.NumberFormat('ru-RU').format(amount).replace(/\s/g, ' ');
}

/** Coerce a numeric/string rating to a number, or null when absent/zero. */
export function ratingValue(rating: number | string | null | undefined): number | null {
  if (rating === null || rating === undefined) return null;
  const n = typeof rating === 'string' ? Number.parseFloat(rating) : rating;
  if (Number.isNaN(n) || n <= 0) return null;
  return n;
}

/** Emoji + i18n key for each accessibility flag present on a property. */
export interface AccessibilityChip {
  flag: keyof PropertyRow;
  emoji: string;
  labelKey: string;
}

const CHIP_DEFS: AccessibilityChip[] = [
  { flag: 'has_wide_doors', emoji: '🚪', labelKey: 'features.wide_doors' },
  { flag: 'has_ramp', emoji: '📐', labelKey: 'features.ramp' },
  { flag: 'has_elevator', emoji: '🛗', labelKey: 'features.elevator' },
  { flag: 'has_accessible_bathroom', emoji: '🚿', labelKey: 'features.accessible_bathroom' },
  { flag: 'has_parking', emoji: '🅿️', labelKey: 'features.parking' },
];

/** Return only the chips whose flag is truthy on the property. */
export function accessibilityChips(property: PropertyRow): AccessibilityChip[] {
  return CHIP_DEFS.filter((c) => property[c.flag] === true);
}

/** Banner emoji by property type (house vs apartment), with a safe default. */
export function propertyEmoji(propertyType: string | null | undefined): string {
  if (propertyType === 'house') return '🏠';
  if (propertyType === 'apartment') return '🏢';
  return '🏘️';
}

/** Service-type → emoji map for adaptation services, with a safe default. */
export function serviceEmoji(serviceType: string | null | undefined): string {
  switch (serviceType) {
    case 'ramp':
      return '📐';
    case 'bathroom':
      return '🚿';
    case 'stair_lift':
      return '🛗';
    case 'smart_home':
      return '💡';
    default:
      return '🔧';
  }
}
