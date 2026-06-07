/**
 * artisanalFormat.ts — Locale + number formatting + decorative-glyph helpers for
 * the artisanal marketplace. All currency is UZS (so'm); never the ₿ glyph.
 */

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

/** Group-separated integer for UZS prices (no symbol; caller appends so'm/сўм). */
export function formatPrice(value: number | null | undefined, locale: string): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  try {
    return new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(value);
  } catch {
    return String(value);
  }
}

/** Rating shown only when it is a real, non-zero number. */
export function hasRating(rating: number | null | undefined): boolean {
  return typeof rating === 'number' && rating > 0;
}

/**
 * Decorative glyph for a catalog item placeholder when no image is available.
 * Purely visual (always rendered aria-hidden); item titles carry the meaning.
 */
const CRAFT_GLYPHS: Record<string, string> = {
  textiles: '🧶',
  handicraft: '🏺',
  ceramics: '🏺',
  metalwork: '⚒️',
  woodwork: '🪵',
  paintings: '🎨',
  jewelry: '💍',
};

export function craftGlyph(craftType: string | null | undefined): string {
  if (!craftType) return '🎨';
  return CRAFT_GLYPHS[craftType.toLowerCase()] ?? '🎨';
}

/** Stable gradient for a placeholder image, derived from a key. */
const PLACEHOLDER_GRADIENTS = [
  'linear-gradient(135deg, #b45309, #f59e0b)',
  'linear-gradient(135deg, #92400e, #d97706)',
  'linear-gradient(135deg, #78350f, #b45309)',
  'linear-gradient(135deg, #9a3412, #ea580c)',
];

export function gradientFor(key: string): string {
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  return PLACEHOLDER_GRADIENTS[hash % PLACEHOLDER_GRADIENTS.length]!;
}
