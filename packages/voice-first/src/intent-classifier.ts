/**
 * IntentClassifier — Local rules engine for voice command classification
 *
 * Fast, offline-capable pattern matching for 50+ Uzbek voice commands.
 * Falls back to Grok edge function for ambiguous/unknown commands.
 *
 * Matching strategy:
 * 1. Exact pattern match → confidence 1.0
 * 2. Fuzzy match (Levenshtein) → confidence 0.7-0.95
 * 3. Keyword extraction → confidence 0.5-0.8
 * 4. No match → unknown intent, confidence 0
 */
import type { VoiceIntent, VoiceIntentType, VoiceRoute } from './types';

/** Command pattern definition */
interface CommandPattern {
  patterns: string[];
  keywords: string[];
  intentType: VoiceIntentType;
  defaultTarget: string | null;
  extractTarget?: (text: string) => string | null;
  extractParams?: (text: string) => Record<string, string | number | boolean>;
}

/** Route catalog for navigation intents */
const ROUTE_CATALOG: VoiceRoute[] = [
  { path: '/dashboard', aliases: ["bosh sahifa", "uy", "asosiy"], label: "Bosh sahifa", emoji: '🏠' },
  { path: '/dashboard/recovery', aliases: ["sog'ayish", "sog'ayish yo'li", "recovery"], label: "Sog'ayish yo'li", emoji: '🧭' },
  { path: '/dashboard/education', aliases: ["ta'lim", "kurs", "o'qish", "education"], label: "Ta'lim", emoji: '📚' },
  { path: '/dashboard/employment', aliases: ["ish", "ish joylari", "vakansiya", "employment"], label: 'Ish joylari', emoji: '🏢' },
  { path: '/dashboard/health', aliases: ["sog'liq", "salomatlik", "tibbiy", "health"], label: "Sog'liq", emoji: '🏥' },
  { path: '/dashboard/social', aliases: ["ijtimoiy", "ijtimoiy yordam", "social"], label: 'Ijtimoiy yordam', emoji: '🤝' },
  { path: '/dashboard/accessibility', aliases: ["maxsus", "maxsus imkoniyatlar", "imkoniyatlar"], label: 'Maxsus imkoniyatlar', emoji: '♿' },
  { path: '/dashboard/profile', aliases: ["profil", "shaxsiy", "profile"], label: 'Profil', emoji: '👤' },
  { path: '/dashboard/settings', aliases: ["sozlamalar", "settings"], label: 'Sozlamalar', emoji: '⚙️' },
];

/** All command patterns */
const COMMAND_PATTERNS: CommandPattern[] = [
  // ── Navigation ──
  {
    patterns: ["bosh sahifaga o't", "bosh sahifa", "uyga qayt", "asosiy sahifa"],
    keywords: ['bosh', 'uy', 'asosiy'],
    intentType: 'navigate',
    defaultTarget: '/dashboard',
  },
  {
    patterns: ["ta'lim modulini och", "ta'limga bor", "ta'lim", "kurslarni ko'rsat"],
    keywords: ["ta'lim", 'kurs', "o'qish"],
    intentType: 'navigate',
    defaultTarget: '/dashboard/education',
  },
  {
    patterns: ["ish joylarini ko'rsat", "vakansiyalar", "ishga bor"],
    keywords: ['ish', 'vakansiya'],
    intentType: 'navigate',
    defaultTarget: '/dashboard/employment',
  },
  {
    patterns: ["sog'liqqa boraman", "sog'liq", "tibbiy"],
    keywords: ["sog'liq", 'tibbiy', 'salomatlik'],
    intentType: 'navigate',
    defaultTarget: '/dashboard/health',
  },
  {
    patterns: ["ijtimoiy yordam", "yordam modulini och"],
    keywords: ['ijtimoiy', 'yordam'],
    intentType: 'navigate',
    defaultTarget: '/dashboard/social',
  },
  {
    patterns: ["orqaga qayt", "orqaga", "oldingisi"],
    keywords: ['orqaga'],
    intentType: 'navigate',
    defaultTarget: 'back',
  },
  {
    patterns: ["oldingi sahifa", "oldinga"],
    keywords: ['oldinga', 'oldingi'],
    intentType: 'navigate',
    defaultTarget: 'forward',
  },

  // ── Element interaction ──
  {
    patterns: ["tugmalarni sana", "raqamlash", "elementlarni sana"],
    keywords: ['sana', 'raqamla', 'tugma'],
    intentType: 'number_elements',
    defaultTarget: null,
  },
  {
    patterns: ["havolalarni ayt", "linklar", "havolalar"],
    keywords: ['havola', 'link'],
    intentType: 'read_links',
    defaultTarget: null,
  },

  // ── Content consumption ──
  {
    patterns: ["o'qib ber", "matnni o'qi", "o'qi"],
    keywords: ["o'qi", "o'qib"],
    intentType: 'read_aloud',
    defaultTarget: null,
  },
  {
    patterns: ["to'xtat", "pauza"],
    keywords: ["to'xta", 'pauza'],
    intentType: 'read_pause',
    defaultTarget: null,
  },
  {
    patterns: ["davom et", "davom ettir"],
    keywords: ['davom'],
    intentType: 'read_resume',
    defaultTarget: null,
  },
  {
    patterns: ["tezroq", "tezlashtir"],
    keywords: ['tezroq', 'tez'],
    intentType: 'read_faster',
    defaultTarget: null,
  },
  {
    patterns: ["sekinroq", "sekinlashtir"],
    keywords: ['sekin'],
    intentType: 'read_slower',
    defaultTarget: null,
  },
  {
    patterns: ["qaytar", "qaytaring", "takrorla"],
    keywords: ['qaytar', 'takrorla'],
    intentType: 'read_repeat',
    defaultTarget: null,
  },

  // ── Form interaction ──
  {
    patterns: ["keyingi maydon", "keyingi"],
    keywords: ['keyingi', 'maydon'],
    intentType: 'form_next',
    defaultTarget: null,
  },
  {
    patterns: ["orqaga maydon", "oldingi maydon"],
    keywords: ['oldingi'],
    intentType: 'form_prev',
    defaultTarget: null,
  },
  {
    patterns: ["tasdiqlash", "yuborish", "jo'natish"],
    keywords: ['tasdiqlash', 'yuborish'],
    intentType: 'form_submit',
    defaultTarget: null,
  },
  {
    patterns: ["tozalash", "o'chirish", "tozala"],
    keywords: ['tozala', "o'chir"],
    intentType: 'form_clear',
    defaultTarget: null,
  },

  // ── System ──
  {
    patterns: ["yordam", "help", "buyruqlar"],
    keywords: ['yordam', 'help'],
    intentType: 'help',
    defaultTarget: null,
  },
  {
    patterns: ["qayerdaman", "qayer", "qayerdaman?"],
    keywords: ['qayer'],
    intentType: 'where_am_i',
    defaultTarget: null,
  },
  {
    patterns: ["ovoz rejimini o'chir", "ovozni o'chir", "voice off"],
    keywords: ["o'chir", "off"],
    intentType: 'stop_voice',
    defaultTarget: null,
  },
  {
    patterns: ["chiqish", "chiqaman", "xayr", "yoqimli tun"],
    keywords: ['chiqish', 'xayr'],
    intentType: 'sign_out',
    defaultTarget: null,
  },

  // ── Confirmations ──
  {
    patterns: ["ha", "tasdiqlayman", "to'g'ri", "shunday"],
    keywords: ['ha', 'tasdiq'],
    intentType: 'confirm_yes',
    defaultTarget: null,
  },
  {
    patterns: ["yo'q", "bekor", "bekor qilaman", "emas"],
    keywords: ["yo'q", 'bekor'],
    intentType: 'confirm_no',
    defaultTarget: null,
  },

  // ── AI ──
  {
    patterns: ["imkon menga savolim bor", "ai bilan gaplash", "savolim bor"],
    keywords: ['savol', 'gaplash', 'ai'],
    intentType: 'ai_chat',
    defaultTarget: null,
  },
];

/** Levenshtein distance for fuzzy matching */
function levenshtein(a: string, b: string): number {
  const an = a.length;
  const bn = b.length;
  const matrix: number[][] = [];

  for (let i = 0; i <= an; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= bn; j++) {
    matrix[0]![j] = j;
  }

  for (let i = 1; i <= an; i++) {
    for (let j = 1; j <= bn; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[i]![j] = Math.min(
        (matrix[i - 1]?.[j] ?? 0) + 1,
        (matrix[i]?.[j - 1] ?? 0) + 1,
        (matrix[i - 1]?.[j - 1] ?? 0) + cost
      );
    }
  }

  return matrix[an]?.[bn] ?? 0;
}

/** Calculate similarity 0.0-1.0 */
function similarity(a: string, b: string): number {
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 1;
  return 1 - levenshtein(a, b) / maxLen;
}

export class IntentClassifier {
  /** Classify a voice transcript into a structured intent */
  classify(transcript: string): VoiceIntent {
    const normalized = transcript.toLowerCase().trim();

    // 1. Try click-by-number ("raqam uch", "birinchi", "ikkichini bos")
    const numberMatch = this.tryNumberMatch(normalized);
    if (numberMatch) return numberMatch;

    // 2. Try form fill ("ismimni kirit: ahmad", "email: test@test.com")
    const formFill = this.tryFormFillMatch(normalized);
    if (formFill) return formFill;

    // 3. Try search ("izla: frontend")
    const searchMatch = this.trySearchMatch(normalized);
    if (searchMatch) return searchMatch;

    // 4. Exact pattern match
    const exact = this.tryExactMatch(normalized);
    if (exact) return exact;

    // 5. Fuzzy pattern match
    const fuzzy = this.tryFuzzyMatch(normalized);
    if (fuzzy) return fuzzy;

    // 6. Keyword match
    const keyword = this.tryKeywordMatch(normalized);
    if (keyword) return keyword;

    // 7. Navigation by route alias
    const navMatch = this.tryNavAlias(normalized);
    if (navMatch) return navMatch;

    // 8. Unknown
    return {
      intent: 'unknown',
      target: null,
      confidence: 0,
      parameters: {},
      clarification_needed: true,
      clarification_question: "Kechirasiz, sizni tushunmadim. Iltimos qaytaring yoki 'Yordam' deng.",
      disambiguation_options: [],
    };
  }

  /** Get the route catalog */
  getRoutes(): VoiceRoute[] {
    return ROUTE_CATALOG;
  }

  /* ── Private matchers ── */

  private tryNumberMatch(text: string): VoiceIntent | null {
    const UZ_NUMBERS: Record<string, number> = {
      bir: 1, birinchi: 1,
      ikki: 2, ikkinchi: 2,
      uch: 3, uchinchi: 3,
      to: 4, "to'rt": 4, "to'rtinchi": 4,
      besh: 5, beshinchi: 5,
      olti: 6, oltinchi: 6,
      yetti: 7, yettinchi: 7,
      sakkiz: 8, sakkizinchi: 8,
      toqqiz: 9, toqqizinchi: 9,
      on: 10, oninchi: 10,
    };

    // "raqam uch" or "3" or "birinchini bos"
    const numWordMatch = text.match(/raqam\s+(\S+)/);
    if (numWordMatch && numWordMatch[1]) {
      const num = UZ_NUMBERS[numWordMatch[1]] ?? parseInt(numWordMatch[1]);
      if (!isNaN(num)) {
        return this.makeIntent('click_number', String(num), 0.95, { number: num });
      }
    }

    // Standalone number
    const standaloneNum = text.match(/^(\d+)$/);
    if (standaloneNum && standaloneNum[1]) {
      return this.makeIntent('click_number', standaloneNum[1], 0.9, { number: parseInt(standaloneNum[1]) });
    }

    // Uzbek ordinal "birinchini bos"
    for (const [word, num] of Object.entries(UZ_NUMBERS)) {
      if (text.includes(word) && (text.includes('bos') || text.includes('tanlash'))) {
        return this.makeIntent('click_number', String(num), 0.9, { number: num });
      }
    }

    return null;
  }

  private tryFormFillMatch(text: string): VoiceIntent | null {
    // "ismimni kirit: Ahmad" or "email o'rinda: test@mail.com"
    const fillMatch = text.match(/(?:kirit|yoz|o'rinda)[:\s]+(.+)/);
    if (fillMatch && fillMatch[1]) {
      return this.makeIntent('form_fill', null, 0.85, { value: fillMatch[1].trim() });
    }

    // "ism: Ahmad" — field:value shorthand
    const shortMatch = text.match(/^(\S+)[:\s]\s*(.+)$/);
    if (shortMatch && shortMatch[1] && shortMatch[2] && shortMatch[2].length > 1) {
      return this.makeIntent('form_fill', null, 0.7, {
        field: shortMatch[1],
        value: shortMatch[2].trim(),
      });
    }

    return null;
  }

  private trySearchMatch(text: string): VoiceIntent | null {
    const searchMatch = text.match(/(?:izla|qidir|ko'rsat)[:\s]+(.+)/);
    if (searchMatch && searchMatch[1]) {
      return this.makeIntent('search', null, 0.9, { query: searchMatch[1].trim() });
    }
    return null;
  }

  private tryExactMatch(text: string): VoiceIntent | null {
    for (const cmd of COMMAND_PATTERNS) {
      for (const pattern of cmd.patterns) {
        if (text === pattern || text.startsWith(pattern + ' ') || text.endsWith(' ' + pattern)) {
          const target = cmd.extractTarget ? cmd.extractTarget(text) : cmd.defaultTarget;
          const params = cmd.extractParams ? cmd.extractParams(text) : {};
          return this.makeIntent(cmd.intentType, target, 1.0, params);
        }
      }
    }
    return null;
  }

  private tryFuzzyMatch(text: string): VoiceIntent | null {
    let bestMatch: { cmd: CommandPattern; score: number } | null = null;

    for (const cmd of COMMAND_PATTERNS) {
      for (const pattern of cmd.patterns) {
        const score = similarity(text, pattern);
        if (score > 0.75 && (!bestMatch || score > bestMatch.score)) {
          bestMatch = { cmd, score };
        }
      }
    }

    if (bestMatch) {
      const { cmd, score } = bestMatch;
      return this.makeIntent(cmd.intentType, cmd.defaultTarget, score, {});
    }
    return null;
  }

  private tryKeywordMatch(text: string): VoiceIntent | null {
    const words = text.split(/\s+/);
    let bestMatch: { cmd: CommandPattern; matchCount: number } | null = null;

    for (const cmd of COMMAND_PATTERNS) {
      const matchCount = cmd.keywords.filter((kw) =>
        words.some((w) => w.includes(kw) || kw.includes(w))
      ).length;

      if (matchCount > 0 && (!bestMatch || matchCount > bestMatch.matchCount)) {
        bestMatch = { cmd, matchCount };
      }
    }

    if (bestMatch) {
      const { cmd, matchCount } = bestMatch;
      const confidence = Math.min(0.8, 0.5 + matchCount * 0.15);
      return this.makeIntent(cmd.intentType, cmd.defaultTarget, confidence, {});
    }
    return null;
  }

  private tryNavAlias(text: string): VoiceIntent | null {
    for (const route of ROUTE_CATALOG) {
      for (const alias of route.aliases) {
        if (text.includes(alias)) {
          return this.makeIntent('navigate', route.path, 0.85, {});
        }
      }
    }
    return null;
  }

  private makeIntent(
    intent: VoiceIntentType,
    target: string | null,
    confidence: number,
    parameters: Record<string, string | number | boolean>
  ): VoiceIntent {
    return {
      intent,
      target,
      confidence,
      parameters,
      clarification_needed: confidence < 0.6,
      clarification_question: confidence < 0.6
        ? "Siz buni aytdingizmi?"
        : null,
      disambiguation_options: [],
    };
  }
}
