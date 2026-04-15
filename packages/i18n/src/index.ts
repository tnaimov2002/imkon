import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Import translation files
import uzCommon from './locales/uz/common.json';
import uzAuth from './locales/uz/auth.json';
import uzCyrlCommon from './locales/uz-cyrl/common.json';
import uzCyrlAuth from './locales/uz-cyrl/auth.json';
import ruCommon from './locales/ru/common.json';
import ruAuth from './locales/ru/auth.json';
import enCommon from './locales/en/common.json';
import enAuth from './locales/en/auth.json';

export const SUPPORTED_LANGUAGES = ['uz', 'uz-cyrl', 'ru', 'en'] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];
export const DEFAULT_LANGUAGE: SupportedLanguage = 'uz';

export const LANGUAGE_NAMES: Record<SupportedLanguage, string> = {
  uz: "O'zbekcha",
  'uz-cyrl': 'Ўзбекча',
  ru: 'Русский',
  en: 'English',
};

const resources = {
  uz: { common: uzCommon, auth: uzAuth },
  'uz-cyrl': { common: uzCyrlCommon, auth: uzCyrlAuth },
  ru: { common: ruCommon, auth: ruAuth },
  en: { common: enCommon, auth: enAuth },
};

i18n.use(initReactI18next).init({
  resources,
  lng: DEFAULT_LANGUAGE,
  fallbackLng: ['uz', 'uz-cyrl', 'ru', 'en'],
  defaultNS: 'common',
  ns: ['common', 'auth'],
  interpolation: {
    escapeValue: false, // React already escapes
  },
  detection: {
    order: ['localStorage', 'querystring', 'navigator'],
    lookupLocalStorage: 'imkon_language',
    lookupQuerystring: 'lang',
  },
});

export { i18n };
export default i18n;
