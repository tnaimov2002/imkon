/**
 * Voice command presets for each major module
 *
 * Each module exports an array of VoiceCommand objects
 * to be used with useVoiceCommands(commands, routeScope).
 *
 * HONEST CATALOG: a command may only appear here if it has genuine behavior —
 * either a concrete `defaultTarget` route that the VoiceNavigator can reach, or
 * an `action` callback that performs a real effect. Commands whose only behavior
 * would be an in-page screen switch that the owning page does not yet consume
 * (e.g. enroll/apply/filter forms) are intentionally NOT advertised here, so the
 * help panel never lists a command that does nothing. See
 * audit/raw/shared-requests-voice-first.md for the page-side wiring needed to
 * restore them.
 */
import type { VoiceCommand } from '@imkon/voice-first';

/* ── Education Module ── */
export const EDUCATION_COMMANDS: VoiceCommand[] = [
  {
    id: 'edu-start-assessment',
    patterns: ["qiziqishlarni aniqlash", "test boshlash", "baholash"],
    keywords: ['qiziqish', 'test', 'baholash'],
    intentType: 'navigate',
    defaultTarget: 'discovery',
    activeRoutes: ['/dashboard/education*'],
    description: "Qiziqishlar testini boshlash",
    emoji: '🧠',
    category: 'navigation',
    priority: 8,
  },
  {
    id: 'edu-browse-courses',
    patterns: ["kurslarni ko'rsat", "kurslar katalogi", "onlayn kurslar"],
    keywords: ['kurs', 'katalog', 'onlayn'],
    intentType: 'navigate',
    defaultTarget: 'courses',
    activeRoutes: ['/dashboard/education*'],
    description: "Kurslar katalogini ochish",
    emoji: '📚',
    category: 'navigation',
    priority: 8,
  },
  {
    id: 'edu-browse-institutions',
    patterns: ["universitetlar", "ta'lim muassasalari", "institutlar"],
    keywords: ['universitet', 'muassasa', 'institut'],
    intentType: 'navigate',
    defaultTarget: 'institutions',
    activeRoutes: ['/dashboard/education*'],
    description: "Ta'lim muassasalarini ko'rish",
    emoji: '🏫',
    category: 'navigation',
    priority: 8,
  },
  // NOTE: 'edu-enroll' (kursga yozilish) was removed — it was a form_fill command
  // with defaultTarget:null and no action, so it appeared in the help panel but
  // did nothing. Re-add it once EducationPage consumes the form_fill intent to
  // open the real enrollment form. See shared-requests-voice-first.md.
];

/* ── Employment Module ── */
export const EMPLOYMENT_COMMANDS: VoiceCommand[] = [
  {
    id: 'emp-browse-vacancies',
    patterns: ["vakansiyalarni ko'rsat", "ish o'rinlari", "ishlar ro'yxati"],
    keywords: ['vakansiya', 'ish', "o'rin"],
    intentType: 'navigate',
    defaultTarget: 'vacancies',
    activeRoutes: ['/dashboard/employment*'],
    description: "Vakansiyalarni ko'rish",
    emoji: '💼',
    category: 'navigation',
    priority: 8,
  },
  {
    id: 'emp-skills-chat',
    patterns: ["ko'nikmalarni aniqlash", "mahorat testi", "skills testi"],
    keywords: ["ko'nikma", 'mahorat', 'skill'],
    intentType: 'navigate',
    defaultTarget: 'skills-chat',
    activeRoutes: ['/dashboard/employment*'],
    description: "Ko'nikmalar testini boshlash",
    emoji: '🎯',
    category: 'navigation',
    priority: 8,
  },
  // NOTE: 'emp-apply' (ish uchun ariza — form_fill) and 'emp-filter-remote'
  // (masofaviy ishlar — filter) were removed: both had no action and no
  // reachable route (the catalog/filter live in EmploymentPage screen state,
  // which does not consume voice intents), so they were advertised no-ops.
  // Re-add once EmploymentPage subscribes to form_fill / filter intents. See
  // shared-requests-voice-first.md.
];

/* ── Health Module ── */
export const HEALTH_COMMANDS: VoiceCommand[] = [
  {
    id: 'health-find-doctor',
    patterns: ["shifokor topish", "doktorlar", "mutaxassislar"],
    keywords: ['shifokor', 'doktor', 'mutaxassis'],
    intentType: 'search',
    defaultTarget: 'doctors',
    activeRoutes: ['/dashboard/health*'],
    description: "Shifokor qidirish",
    emoji: '👨‍⚕️',
    category: 'search',
    priority: 8,
  },
  {
    id: 'health-rehabilitation',
    patterns: ["reabilitatsiya", "sog'ayish dasturlari", "davolash"],
    keywords: ['reabilitatsiya', "sog'ayish", 'davolash'],
    intentType: 'navigate',
    defaultTarget: 'rehabilitation',
    activeRoutes: ['/dashboard/health*'],
    description: "Reabilitatsiya dasturlarini ko'rish",
    emoji: '🏥',
    category: 'navigation',
    priority: 8,
  },
  // NOTE: 'health-appointment' (qabulga yozilish — form_fill) was removed for the
  // same reason as edu-enroll/emp-apply: no action, no reachable target. Re-add
  // once HealthPage consumes the form_fill intent. See shared-requests-voice-first.md.
];

/* ── Social Module ── */
export const SOCIAL_COMMANDS: VoiceCommand[] = [
  {
    id: 'social-campaigns',
    patterns: ["kampaniyalar", "xayriya", "yordamlar"],
    keywords: ['kampaniya', 'xayriya', 'yordam'],
    intentType: 'navigate',
    defaultTarget: '/dashboard/social/campaigns',
    activeRoutes: ['/dashboard/social*'],
    description: "Kampaniyalarni ko'rish",
    emoji: '📢',
    category: 'navigation',
    priority: 8,
  },
  {
    id: 'social-forum',
    patterns: ["forum", "hamjamiyat", "muhokama"],
    keywords: ['forum', 'hamjamiyat', 'muhokama'],
    intentType: 'navigate',
    defaultTarget: '/dashboard/social/forum',
    activeRoutes: ['/dashboard/social*'],
    description: "Forumga o'tish",
    emoji: '💬',
    category: 'navigation',
    priority: 8,
  },
  {
    id: 'social-volunteer',
    patterns: ["volontyorlik", "koʻngillib", "ko'makchi"],
    keywords: ["volontyor", "ko'ngilli"],
    intentType: 'navigate',
    defaultTarget: '/dashboard/social/volunteer',
    activeRoutes: ['/dashboard/social*'],
    description: "Volontyorlik imkoniyatlari",
    emoji: '🤝',
    category: 'navigation',
    priority: 8,
  },
  {
    id: 'social-legal',
    patterns: ["huquqiy yordam", "advokat", "huquqiy maslahat"],
    keywords: ['huquqiy', 'advokat', 'maslahat'],
    intentType: 'navigate',
    defaultTarget: '/dashboard/social/legal',
    activeRoutes: ['/dashboard/social*'],
    description: "Huquqiy yordam olish",
    emoji: '⚖️',
    category: 'navigation',
    priority: 8,
  },
];

/* ── Recovery Module ── */
export const RECOVERY_COMMANDS: VoiceCommand[] = [
  {
    id: 'recovery-upload-docs',
    patterns: ["hujjat yuklash", "hujjatlarimni ko'rsat", "hujjatlar"],
    keywords: ['hujjat', 'yuklash'],
    intentType: 'navigate',
    defaultTarget: 'documents',
    activeRoutes: ['/dashboard/recovery*'],
    description: "Hujjatlarni boshqarish",
    emoji: '📂',
    category: 'navigation',
    priority: 8,
  },
  {
    id: 'recovery-analysis',
    patterns: ["tahlil boshlash", "huquqlarni tekshirish", "tahlil"],
    keywords: ['tahlil', 'tekshirish'],
    intentType: 'navigate',
    defaultTarget: 'analysis',
    activeRoutes: ['/dashboard/recovery*'],
    description: "Huquqlar tahlilini boshlash",
    emoji: '🔍',
    category: 'navigation',
    priority: 8,
  },
  {
    id: 'recovery-roadmap',
    patterns: ["yo'l xaritasi", "bosqichlar", "reja"],
    keywords: ["yo'l", 'xarita', 'bosqich', 'reja'],
    intentType: 'navigate',
    defaultTarget: 'roadmap',
    activeRoutes: ['/dashboard/recovery*'],
    description: "Sog'ayish rejasini ko'rish",
    emoji: '🗺️',
    category: 'navigation',
    priority: 8,
  },
];
