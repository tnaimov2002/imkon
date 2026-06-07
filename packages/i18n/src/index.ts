import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { EXTRA_NS, EXTRA_RESOURCES } from './extraNamespaces';

// Import translation files
import uzCommon from './locales/uz/common.json';
import uzAuth from './locales/uz/auth.json';
import uzLanding from './locales/uz/landing.json';
import uzPages from './locales/uz/pages.json';
import uzRecovery from './locales/uz/recovery.json';
import uzEducation from './locales/uz/education.json';
import uzEmployment from './locales/uz/employment.json';
import uzVoice from './locales/uz/voice.json';
import uzSports from './locales/uz/sports.json';
import uzCulture from './locales/uz/culture.json';
import uzMarketplace from './locales/uz/marketplace.json';
import uzTourism from './locales/uz/tourism.json';
import uzHousing from './locales/uz/housing.json';
import uzParenting from './locales/uz/parenting.json';
import uzMentalHealth from './locales/uz/mental-health.json';
import uzARNav from './locales/uz/ar-navigation.json';
import uzUSL from './locales/uz/usl-translator.json';
import uzPH from './locales/uz/predictive-health.json';
import uzDocs from './locales/uz/documents.json';
import uzEmo from './locales/uz/emotion-aware.json';
import uzTwin from './locales/uz/digital-twin.json';
import uzBiz from './locales/uz/business-portal.json';
import uzEnt from './locales/uz/enterprise.json';
import uzDashboard from './locales/uz/dashboard.json';
import uzHealth from './locales/uz/health.json';
import uzCyrlCommon from './locales/uz-cyrl/common.json';
import uzCyrlAuth from './locales/uz-cyrl/auth.json';
import uzCyrlLanding from './locales/uz-cyrl/landing.json';
import uzCyrlPages from './locales/uz-cyrl/pages.json';
import uzCyrlRecovery from './locales/uz-cyrl/recovery.json';
import uzCyrlEducation from './locales/uz-cyrl/education.json';
import uzCyrlEmployment from './locales/uz-cyrl/employment.json';
import uzCyrlVoice from './locales/uz-cyrl/voice.json';
import uzCyrlSports from './locales/uz-cyrl/sports.json';
import uzCyrlCulture from './locales/uz-cyrl/culture.json';
import uzCyrlMarketplace from './locales/uz-cyrl/marketplace.json';
import uzCyrlTourism from './locales/uz-cyrl/tourism.json';
import uzCyrlHousing from './locales/uz-cyrl/housing.json';
import uzCyrlParenting from './locales/uz-cyrl/parenting.json';
import uzCyrlMentalHealth from './locales/uz-cyrl/mental-health.json';
import uzCyrlARNav from './locales/uz-cyrl/ar-navigation.json';
import uzCyrlUSL from './locales/uz-cyrl/usl-translator.json';
import uzCyrlPH from './locales/uz-cyrl/predictive-health.json';
import uzCyrlDocs from './locales/uz-cyrl/documents.json';
import uzCyrlEmo from './locales/uz-cyrl/emotion-aware.json';
import uzCyrlTwin from './locales/uz-cyrl/digital-twin.json';
import uzCyrlBiz from './locales/uz-cyrl/business-portal.json';
import uzCyrlEnt from './locales/uz-cyrl/enterprise.json';
import uzCyrlDashboard from './locales/uz-cyrl/dashboard.json';
import uzCyrlHealth from './locales/uz-cyrl/health.json';
import ruCommon from './locales/ru/common.json';
import ruAuth from './locales/ru/auth.json';
import ruLanding from './locales/ru/landing.json';
import ruPages from './locales/ru/pages.json';
import ruRecovery from './locales/ru/recovery.json';
import ruEducation from './locales/ru/education.json';
import ruEmployment from './locales/ru/employment.json';
import ruVoice from './locales/ru/voice.json';
import ruSports from './locales/ru/sports.json';
import ruCulture from './locales/ru/culture.json';
import ruMarketplace from './locales/ru/marketplace.json';
import ruTourism from './locales/ru/tourism.json';
import ruHousing from './locales/ru/housing.json';
import ruParenting from './locales/ru/parenting.json';
import ruMentalHealth from './locales/ru/mental-health.json';
import ruARNav from './locales/ru/ar-navigation.json';
import ruUSL from './locales/ru/usl-translator.json';
import ruPH from './locales/ru/predictive-health.json';
import ruDocs from './locales/ru/documents.json';
import ruEmo from './locales/ru/emotion-aware.json';
import ruTwin from './locales/ru/digital-twin.json';
import ruBiz from './locales/ru/business-portal.json';
import ruEnt from './locales/ru/enterprise.json';
import ruDashboard from './locales/ru/dashboard.json';
import ruHealth from './locales/ru/health.json';
import enCommon from './locales/en/common.json';
import enAuth from './locales/en/auth.json';
import enLanding from './locales/en/landing.json';
import enPages from './locales/en/pages.json';
import enRecovery from './locales/en/recovery.json';
import enEducation from './locales/en/education.json';
import enEmployment from './locales/en/employment.json';
import enVoice from './locales/en/voice.json';
import enSports from './locales/en/sports.json';
import enCulture from './locales/en/culture.json';
import enMarketplace from './locales/en/marketplace.json';
import enTourism from './locales/en/tourism.json';
import enHousing from './locales/en/housing.json';
import enParenting from './locales/en/parenting.json';
import enMentalHealth from './locales/en/mental-health.json';
import enARNav from './locales/en/ar-navigation.json';
import enUSL from './locales/en/usl-translator.json';
import enPH from './locales/en/predictive-health.json';
import enDocs from './locales/en/documents.json';
import enEmo from './locales/en/emotion-aware.json';
import enTwin from './locales/en/digital-twin.json';
import enBiz from './locales/en/business-portal.json';
import enEnt from './locales/en/enterprise.json';
import enDashboard from './locales/en/dashboard.json';
import enHealth from './locales/en/health.json';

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
  uz: { common: uzCommon, auth: uzAuth, landing: uzLanding, pages: uzPages, recovery: uzRecovery, education: uzEducation, employment: uzEmployment, voice: uzVoice, sports: uzSports, culture: uzCulture, marketplace: uzMarketplace, tourism: uzTourism, housing: uzHousing, parenting: uzParenting, 'mental-health': uzMentalHealth, 'ar-navigation': uzARNav, 'usl-translator': uzUSL, 'predictive-health': uzPH, documents: uzDocs, 'emotion-aware': uzEmo, 'digital-twin': uzTwin, 'business-portal': uzBiz, enterprise: uzEnt, dashboard: uzDashboard, health: uzHealth },
  'uz-cyrl': { common: uzCyrlCommon, auth: uzCyrlAuth, landing: uzCyrlLanding, pages: uzCyrlPages, recovery: uzCyrlRecovery, education: uzCyrlEducation, employment: uzCyrlEmployment, voice: uzCyrlVoice, sports: uzCyrlSports, culture: uzCyrlCulture, marketplace: uzCyrlMarketplace, tourism: uzCyrlTourism, housing: uzCyrlHousing, parenting: uzCyrlParenting, 'mental-health': uzCyrlMentalHealth, 'ar-navigation': uzCyrlARNav, 'usl-translator': uzCyrlUSL, 'predictive-health': uzCyrlPH, documents: uzCyrlDocs, 'emotion-aware': uzCyrlEmo, 'digital-twin': uzCyrlTwin, 'business-portal': uzCyrlBiz, enterprise: uzCyrlEnt, dashboard: uzCyrlDashboard, health: uzCyrlHealth },
  ru: { common: ruCommon, auth: ruAuth, landing: ruLanding, pages: ruPages, recovery: ruRecovery, education: ruEducation, employment: ruEmployment, voice: ruVoice, sports: ruSports, culture: ruCulture, marketplace: ruMarketplace, tourism: ruTourism, housing: ruHousing, parenting: ruParenting, 'mental-health': ruMentalHealth, 'ar-navigation': ruARNav, 'usl-translator': ruUSL, 'predictive-health': ruPH, documents: ruDocs, 'emotion-aware': ruEmo, 'digital-twin': ruTwin, 'business-portal': ruBiz, enterprise: ruEnt, dashboard: ruDashboard, health: ruHealth },
  en: { common: enCommon, auth: enAuth, landing: enLanding, pages: enPages, recovery: enRecovery, education: enEducation, employment: enEmployment, voice: enVoice, sports: enSports, culture: enCulture, marketplace: enMarketplace, tourism: enTourism, housing: enHousing, parenting: enParenting, 'mental-health': enMentalHealth, 'ar-navigation': enARNav, 'usl-translator': enUSL, 'predictive-health': enPH, documents: enDocs, 'emotion-aware': enEmo, 'digital-twin': enTwin, 'business-portal': enBiz, enterprise: enEnt, dashboard: enDashboard, health: enHealth },
};

/* Merge auto-registered feature namespaces (see extraNamespaces.ts) */
const mergedResources = Object.fromEntries(
  SUPPORTED_LANGUAGES.map((lng) => [
    lng,
    { ...resources[lng], ...EXTRA_RESOURCES[lng] },
  ]),
) as unknown as typeof resources;

i18n.use(initReactI18next).init({
  resources: mergedResources,
  lng: DEFAULT_LANGUAGE,
  fallbackLng: ['uz', 'uz-cyrl', 'ru', 'en'],
  defaultNS: 'common',
  ns: ['common', 'auth', 'landing', 'pages', 'recovery', 'education', 'employment', 'voice', 'sports', 'culture', 'marketplace', 'tourism', 'housing', 'parenting', 'mental-health', 'ar-navigation', 'usl-translator', 'predictive-health', 'documents', 'emotion-aware', 'digital-twin', 'business-portal', 'enterprise', 'dashboard', 'health', ...EXTRA_NS],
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

