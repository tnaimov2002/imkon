import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Import translation files
import uzCommon from './locales/uz/common.json';
import uzAuth from './locales/uz/auth.json';
import uzLanding from './locales/uz/landing.json';
import uzCyrlCommon from './locales/uz-cyrl/common.json';
import uzCyrlAuth from './locales/uz-cyrl/auth.json';
import uzCyrlLanding from './locales/uz-cyrl/landing.json';
import ruCommon from './locales/ru/common.json';
import ruAuth from './locales/ru/auth.json';
import ruLanding from './locales/ru/landing.json';
import enCommon from './locales/en/common.json';
import enAuth from './locales/en/auth.json';
import enLanding from './locales/en/landing.json';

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
  uz: { common: uzCommon, auth: uzAuth, landing: uzLanding },
  'uz-cyrl': { common: uzCyrlCommon, auth: uzCyrlAuth, landing: uzCyrlLanding },
  ru: { common: ruCommon, auth: ruAuth, landing: ruLanding },
  en: { common: enCommon, auth: enAuth, landing: enLanding },
};

i18n.use(initReactI18next).init({
  resources,
  lng: DEFAULT_LANGUAGE,
  fallbackLng: ['uz', 'uz-cyrl', 'ru', 'en'],
  defaultNS: 'common',
  ns: ['common', 'auth', 'landing'],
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
