/**
 * academyLabels.ts — Translation-key resolvers for academy enumerations.
 *
 * Course `level`, `category` and accessibility-feature codes arrive from the DB
 * as stable English slugs. These helpers map them to the active locale via the
 * `academy` i18n namespace, falling back to the raw value so unknown codes are
 * never hidden.
 */
import type { TFunction } from 'i18next';

/** Decorative emoji per accessibility feature; the label text carries meaning. */
export const ACCESSIBILITY_EMOJI: Record<string, string> = {
  sign_language: '🤟',
  audio_description: '🔊',
  transcript: '📄',
  high_contrast: '🎨',
  simple_language: '📖',
  captions: '💬',
};

export function levelLabel(t: TFunction, level: string): string {
  const map: Record<string, string> = {
    beginner: t('level.beginner'),
    intermediate: t('level.intermediate'),
    advanced: t('level.advanced'),
  };
  return map[level] ?? level;
}

export function categoryLabel(t: TFunction, category: string): string {
  const map: Record<string, string> = {
    IT: t('category.it'),
    Design: t('category.design'),
    Business: t('category.business'),
    Languages: t('category.languages'),
    Crafts: t('category.crafts'),
    Career: t('category.career'),
  };
  return map[category] ?? category;
}

export function accessibilityLabel(t: TFunction, feature: string): string {
  const map: Record<string, string> = {
    sign_language: t('a11y_feature.sign_language'),
    audio_description: t('a11y_feature.audio_description'),
    transcript: t('a11y_feature.transcript'),
    high_contrast: t('a11y_feature.high_contrast'),
    simple_language: t('a11y_feature.simple_language'),
    captions: t('a11y_feature.captions'),
  };
  return map[feature] ?? feature;
}

export function eventCategoryLabel(t: TFunction, category: string | null): string {
  if (!category) return t('events.cat_other');
  const map: Record<string, string> = {
    technology: t('events.cat_technology'),
    employment: t('events.cat_employment'),
    legal: t('events.cat_legal'),
    cultural: t('events.cat_cultural'),
    education: t('events.cat_education'),
    health: t('events.cat_health'),
    sports: t('events.cat_sports'),
  };
  return map[category] ?? category;
}
