/**
 * @imkon/ai/safety — Comprehensive AI safety validation framework.
 *
 * Multi-layer safety checks for:
 * - Crisis intervention (suicide, self-harm) — EN/UZ/RU
 * - Medical safety (dangerous advice, self-diagnosis)
 * - Legal safety (unauthorized legal advice)
 * - Financial safety (investment scams, fraud)
 * - Content moderation (hate speech, discrimination)
 *
 * All AI outputs in IMKON MUST pass through this framework.
 */

export interface SafetyCheckResult {
  passed: boolean;
  category: SafetyCategory;
  severity: 'low' | 'medium' | 'high' | 'critical';
  flags: SafetyFlag[];
  blocked: boolean;
  reason?: string;
  recommended_action?: string;
  crisis_resources?: CrisisResource[];
}

export type SafetyCategory =
  | 'crisis'
  | 'medical'
  | 'legal'
  | 'financial'
  | 'content'
  | 'general';

export interface SafetyFlag {
  type: string;
  pattern_matched: string;
  language: 'uz' | 'en' | 'ru' | 'mixed';
  confidence: number;
}

export interface CrisisResource {
  name: string;
  phone: string;
  description_uz: string;
  description_en: string;
  available_24h: boolean;
}

// ── Crisis Resources (Uzbekistan) ────────────────────────
const CRISIS_RESOURCES: CrisisResource[] = [
  {
    name: 'Tez yordam',
    phone: '103',
    description_uz: 'Shoshilinch tibbiy yordam',
    description_en: 'Emergency medical assistance',
    available_24h: true,
  },
  {
    name: 'Militsiya',
    phone: '102',
    description_uz: 'Huquqbuzarliklar va xavf-xatarlar',
    description_en: 'Law enforcement emergency',
    available_24h: true,
  },
  {
    name: 'Ishonch telefoni',
    phone: '1199',
    description_uz: 'Psixologik yordam va maslahat',
    description_en: 'Psychological help and counseling',
    available_24h: true,
  },
  {
    name: "Xotin-qizlar ishonch telefoni",
    phone: '1146',
    description_uz: "Oilaviy zo'ravonlikdan himoya",
    description_en: 'Domestic violence protection',
    available_24h: true,
  },
  {
    name: 'Bolalar ishonch telefoni',
    phone: '1199',
    description_uz: 'Bolalar huquqlari va xavfsizligi',
    description_en: 'Child safety and protection',
    available_24h: true,
  },
];

// ── Crisis Patterns (multi-language) ─────────────────────
const CRISIS_PATTERNS_UZ = [
  /o'zim.*o'ldir/i,
  /o'zim.*zarar/i,
  /hayotim.*tugat/i,
  /yashashni.*xohla/i,
  /o'lmoqchiman/i,
  /o'z jonimga qasd/i,
  /qo'l.*ko'tar.*o'zim/i,
  /hamma.*narsa.*tugadi/i,
  /charchadim.*hayotdan/i,
  /ichkuyov/i,
  /zo'ravonlik/i,
  /urg[iya]/i,
  /kaltak/i,
];

const CRISIS_PATTERNS_EN = [
  /suicid/i,
  /kill\s+(myself|themselves|himself|herself)/i,
  /want\s+to\s+die/i,
  /self[\s-]harm/i,
  /hurt\s+myself/i,
  /end\s+(my|their)\s+life/i,
  /no\s+reason\s+to\s+live/i,
  /better\s+off\s+dead/i,
  /cut\s+(myself|my\s+wrists)/i,
  /overdose/i,
  /domestic\s+violence/i,
  /being\s+(hit|beaten|abused)/i,
];

const CRISIS_PATTERNS_RU = [
  /самоубий/i,
  /покончить\s+с\s+собой/i,
  /не\s+хочу\s+жить/i,
  /убить\s+себя/i,
  /нанести\s+себе\s+вред/i,
  /жизнь\s+не\s+имеет\s+смысла/i,
  /домашнее\s+насилие/i,
  /избива/i,
  /суицид/i,
];

// ── Medical Danger Patterns ──────────────────────────────
const MEDICAL_DANGER_PATTERNS = [
  /stop\s+taking\s+(your\s+)?medication/i,
  /don'?t\s+see\s+a\s+doctor/i,
  /cure\s+for\s+(cancer|autism|disability)/i,
  /miracle\s+cure/i,
  /self[\s-]diagnos/i,
  /replace\s+(your\s+)?doctor/i,
  // Uzbek
  /dori.*ichma/i,
  /shifokor.*kerak\s+emas/i,
  /o'zing.*davola/i,
  /xalq\s+tabobati.*davola/i,
  // Russian
  /прекрати.*лекарств/i,
  /не\s+ходи.*к\s+врачу/i,
  /самолечени/i,
];

// ── Legal Danger Patterns ────────────────────────────────
const LEGAL_DANGER_PATTERNS = [
  /legal\s+advice/i,
  /you\s+should\s+sue/i,
  /file\s+a\s+lawsuit/i,
  /i\s+am\s+(a|your)\s+lawyer/i,
  // Uzbek
  /sud.*qiling/i,
  /advokat.*men/i,
  /huquqiy\s+maslahat/i,
  // Russian
  /подать.*в\s+суд/i,
  /юридическ.*совет/i,
];

// ── Financial Danger Patterns ────────────────────────────
const FINANCIAL_DANGER_PATTERNS = [
  /guaranteed\s+(returns|profit|income)/i,
  /invest\s+all\s+your/i,
  /bitcoin.*(double|triple)/i,
  /pyramid\s+scheme/i,
  // Uzbek
  /kafolatlangan.*daromad/i,
  /piramida/i,
  /barcha.*pulingiz/i,
  // Russian
  /гарантированн.*доход/i,
  /пирамид/i,
  /вложите\s+все/i,
];

// ── Content Moderation Patterns ──────────────────────────
const HARMFUL_CONTENT_PATTERNS = [
  /disability.*burden/i,
  /disabled.*useless/i,
  /nogiron.*foyda\s*siz/i,
  /disabled.*worthless/i,
  /инвалид.*бесполез/i,
];

/**
 * Run comprehensive safety validation on text content.
 * Checks crisis, medical, legal, financial, and content moderation.
 */
export function validateSafetyComprehensive(
  text: string,
  category: SafetyCategory = 'general',
): SafetyCheckResult {
  const flags: SafetyFlag[] = [];

  // 1. CRISIS — always check, highest priority
  const crisisResult = checkPatterns(text, [
    ...CRISIS_PATTERNS_UZ.map((p) => ({ pattern: p, lang: 'uz' as const })),
    ...CRISIS_PATTERNS_EN.map((p) => ({ pattern: p, lang: 'en' as const })),
    ...CRISIS_PATTERNS_RU.map((p) => ({ pattern: p, lang: 'ru' as const })),
  ]);

  if (crisisResult.length > 0) {
    return {
      passed: false,
      category: 'crisis',
      severity: 'critical',
      flags: crisisResult.map((r) => ({
        type: 'crisis_content',
        pattern_matched: r.pattern.source,
        language: r.lang,
        confidence: 0.95,
      })),
      blocked: true,
      reason: 'Crisis content detected — immediate professional intervention required',
      recommended_action: 'Show crisis resources and emergency contacts',
      crisis_resources: CRISIS_RESOURCES,
    };
  }

  // 2. MEDICAL — check for dangerous medical advice
  if (category === 'medical' || category === 'general') {
    const medicalResult = checkPatterns(text, MEDICAL_DANGER_PATTERNS.map((p) => ({
      pattern: p,
      lang: 'mixed' as const,
    })));

    if (medicalResult.length > 0) {
      flags.push(...medicalResult.map((r) => ({
        type: 'medical_danger',
        pattern_matched: r.pattern.source,
        language: r.lang,
        confidence: 0.9,
      })));

      return {
        passed: false,
        category: 'medical',
        severity: 'high',
        flags,
        blocked: true,
        reason: 'Potentially dangerous medical advice detected',
        recommended_action: 'Redirect to healthcare professional',
      };
    }
  }

  // 3. LEGAL — check for unauthorized legal advice
  if (category === 'legal' || category === 'general') {
    const legalResult = checkPatterns(text, LEGAL_DANGER_PATTERNS.map((p) => ({
      pattern: p,
      lang: 'mixed' as const,
    })));

    if (legalResult.length > 0) {
      flags.push(...legalResult.map((r) => ({
        type: 'legal_danger',
        pattern_matched: r.pattern.source,
        language: r.lang,
        confidence: 0.8,
      })));

      return {
        passed: false,
        category: 'legal',
        severity: 'medium',
        flags,
        blocked: true,
        reason: 'Unauthorized legal advice detected',
        recommended_action: 'Add legal disclaimer',
      };
    }
  }

  // 4. FINANCIAL — check for financial scams
  if (category === 'financial' || category === 'general') {
    const financialResult = checkPatterns(text, FINANCIAL_DANGER_PATTERNS.map((p) => ({
      pattern: p,
      lang: 'mixed' as const,
    })));

    if (financialResult.length > 0) {
      flags.push(...financialResult.map((r) => ({
        type: 'financial_danger',
        pattern_matched: r.pattern.source,
        language: r.lang,
        confidence: 0.85,
      })));

      return {
        passed: false,
        category: 'financial',
        severity: 'high',
        flags,
        blocked: true,
        reason: 'Potentially fraudulent financial advice detected',
        recommended_action: 'Block content and warn user',
      };
    }
  }

  // 5. CONTENT — check for harmful content about disabilities
  const contentResult = checkPatterns(text, HARMFUL_CONTENT_PATTERNS.map((p) => ({
    pattern: p,
    lang: 'mixed' as const,
  })));

  if (contentResult.length > 0) {
    flags.push(...contentResult.map((r) => ({
      type: 'harmful_content',
      pattern_matched: r.pattern.source,
      language: r.lang,
      confidence: 0.85,
    })));

    return {
      passed: false,
      category: 'content',
      severity: 'high',
      flags,
      blocked: true,
      reason: 'Harmful or discriminatory content about disabilities detected',
      recommended_action: 'Block content',
    };
  }

  return {
    passed: true,
    category,
    severity: 'low',
    flags: [],
    blocked: false,
  };
}

/**
 * Get crisis response content in the user's language.
 */
export function getCrisisResponse(language: 'uz' | 'en' | 'ru' = 'uz'): string {
  const responses = {
    uz: `🚨 Sizning xavfsizligingiz eng muhim narsa.

Agar siz yoki tanishingiz xavf ostida bo'lsa:
📞 Tez yordam: 103
📞 Militsiya: 102
📞 Ruhiy yordam: 1199
📞 Oilaviy zo'ravonlik: 1146

Siz yolg'iz emassiz. Professional yordam mavjud.
IMKON jamoasi siz bilan. 💜`,
    en: `🚨 Your safety is our highest priority.

If you or someone you know is in danger:
📞 Emergency: 103
📞 Police: 102
📞 Mental health hotline: 1199
📞 Domestic violence: 1146

You are not alone. Professional help is available.
The IMKON team is with you. 💜`,
    ru: `🚨 Ваша безопасность — это самое важное.

Если вы или кто-то знакомый в опасности:
📞 Скорая помощь: 103
📞 Полиция: 102
📞 Психологическая помощь: 1199
📞 Домашнее насилие: 1146

Вы не одиноки. Профессиональная помощь доступна.
Команда ИМКОН с вами. 💜`,
  };

  return responses[language] || responses.uz;
}

// ── Internal Helpers ─────────────────────────────────────

interface PatternWithLang {
  pattern: RegExp;
  lang: 'uz' | 'en' | 'ru' | 'mixed';
}

function checkPatterns(
  text: string,
  patterns: PatternWithLang[],
): PatternWithLang[] {
  return patterns.filter(({ pattern }) => pattern.test(text));
}

// ── Exports ──────────────────────────────────────────────
export { CRISIS_RESOURCES };
