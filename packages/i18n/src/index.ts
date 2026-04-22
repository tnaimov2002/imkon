import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Import translation files
import uzCommon from './locales/uz/common.json';
import uzAuth from './locales/uz/auth.json';
import uzLanding from './locales/uz/landing.json';
import uzPages from './locales/uz/pages.json';
import uzRecovery from './locales/uz/recovery.json';
import uzEducation from './locales/uz/education.json';
import uzEmployment from './locales/uz/employment.json';
import uzVoice from './locales/uz/voice.json';
import uzCyrlCommon from './locales/uz-cyrl/common.json';
import uzCyrlAuth from './locales/uz-cyrl/auth.json';
import uzCyrlLanding from './locales/uz-cyrl/landing.json';
import uzCyrlPages from './locales/uz-cyrl/pages.json';
import uzCyrlRecovery from './locales/uz-cyrl/recovery.json';
import uzCyrlEducation from './locales/uz-cyrl/education.json';
import uzCyrlEmployment from './locales/uz-cyrl/employment.json';
import uzCyrlVoice from './locales/uz-cyrl/voice.json';
import ruCommon from './locales/ru/common.json';
import ruAuth from './locales/ru/auth.json';
import ruLanding from './locales/ru/landing.json';
import ruPages from './locales/ru/pages.json';
import ruRecovery from './locales/ru/recovery.json';
import ruEducation from './locales/ru/education.json';
import ruEmployment from './locales/ru/employment.json';
import ruVoice from './locales/ru/voice.json';
import enCommon from './locales/en/common.json';
import enAuth from './locales/en/auth.json';
import enLanding from './locales/en/landing.json';
import enPages from './locales/en/pages.json';
import enRecovery from './locales/en/recovery.json';
import enEducation from './locales/en/education.json';
import enEmployment from './locales/en/employment.json';
import enVoice from './locales/en/voice.json';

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
  uz: { common: uzCommon, auth: uzAuth, landing: uzLanding, pages: uzPages, recovery: uzRecovery, education: uzEducation, employment: uzEmployment, voice: uzVoice },
  'uz-cyrl': { common: uzCyrlCommon, auth: uzCyrlAuth, landing: uzCyrlLanding, pages: uzCyrlPages, recovery: uzCyrlRecovery, education: uzCyrlEducation, employment: uzCyrlEmployment, voice: uzCyrlVoice },
  ru: { common: ruCommon, auth: ruAuth, landing: ruLanding, pages: ruPages, recovery: ruRecovery, education: ruEducation, employment: ruEmployment, voice: ruVoice },
  en: { common: enCommon, auth: enAuth, landing: enLanding, pages: enPages, recovery: enRecovery, education: enEducation, employment: enEmployment, voice: enVoice },
};

i18n.use(initReactI18next).init({
  resources,
  lng: DEFAULT_LANGUAGE,
  fallbackLng: ['uz', 'uz-cyrl', 'ru', 'en'],
  defaultNS: 'common',
  ns: ['common', 'auth', 'landing', 'pages', 'recovery', 'education', 'employment', 'voice'],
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

