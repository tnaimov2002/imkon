/**
 * format.ts — Locale + number/date formatting helpers for the marketplace.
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

/** Group-separated integer for UZS prices (no currency symbol; caller appends so'm/сўм). */
export function formatPrice(value: number | null | undefined, locale: string): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  try {
    return new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(value);
  } catch {
    return String(value);
  }
}

export function formatDate(iso: string, locale: string): string {
  try {
    return new Date(iso).toLocaleDateString(locale, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

/** Rating shown only when it is a real, non-zero number. */
export function hasRating(rating: number | null | undefined): boolean {
  return typeof rating === 'number' && rating > 0;
}

/**
 * Decorative glyph for a product image placeholder when no image is available.
 * The emoji is purely visual; product names always carry the meaning.
 */
const CATEGORY_GLYPHS: Record<string, string> = {
  mobility: '🦽',
  hearing: '🦻',
  vision: '🦯',
  prosthetics: '🦿',
  home: '🏠',
  transport: '🚗',
  technology: '💻',
  sport: '🏋️',
  gaming: '🎮',
  daily: '🛏️',
};

export function productGlyph(categorySlug: string | null | undefined): string {
  if (!categorySlug) return '🛍️';
  return CATEGORY_GLYPHS[categorySlug] ?? '🛍️';
}

/** Stable gradient for a placeholder image, derived from a key. */
const PLACEHOLDER_GRADIENTS = [
  'linear-gradient(135deg, #b45309, #f59e0b)',
  'linear-gradient(135deg, #6366f1, #8b5cf6)',
  'linear-gradient(135deg, #059669, #10b981)',
  'linear-gradient(135deg, #dc2626, #f43f5e)',
  'linear-gradient(135deg, #0369a1, #0ea5e9)',
  'linear-gradient(135deg, #7c3aed, #d946ef)',
];

export function gradientFor(key: string): string {
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  return PLACEHOLDER_GRADIENTS[hash % PLACEHOLDER_GRADIENTS.length]!;
}
