/**
 * @imkon/i18n — Internationalization for IMKON.
 *
 * Supported languages:
 * - uz    — O'zbek tili (Lotin yozuvi)
 * - uz-cyrl — Ўзбек тили (Кирил ёзуви)
 * - ru    — Русский язык
 * - en    — English
 *
 * Fallback chain: uz → uz-cyrl → ru → en
 *
 * Detection priority:
 * 1. User preference (from DB)
 * 2. URL parameter (?lang=uz)
 * 3. Browser language
 * 4. Default: uz
 *
 * Namespaces: common, auth, education, employment, health,
 *             social, accessibility, errors, medical_disclaimers
 *
 * Full i18next setup will be implemented in Phase 1.
 */

export const I18N_VERSION = '0.1.0';

export const SUPPORTED_LANGUAGES = ['uz', 'uz-cyrl', 'ru', 'en'] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export const DEFAULT_LANGUAGE: SupportedLanguage = 'uz';

export const LANGUAGE_NAMES: Record<SupportedLanguage, string> = {
  uz: "O'zbekcha",
  'uz-cyrl': 'Ўзбекча',
  ru: 'Русский',
  en: 'English',
};
