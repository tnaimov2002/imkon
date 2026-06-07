/**
 * @imkon/ai — AI integration layer for IMKON.
 *
 * Implements the "Rule of Three Paths":
 * 1. Primary: Grok API (xAI)
 * 2. Fallback: Anthropic Claude
 * 3. Cache/Default: In-memory cached response or pre-computed default
 *
 * All AI calls across the platform MUST go through the LLM Router.
 * Direct API calls are forbidden.
 */

export const AI_VERSION = '0.2.0';

/* ── Types ── */

export interface LLMRequest {
  prompt: string;
  systemPrompt?: string;
  module: string;
  userId?: string;
  /** Max tokens to generate */
  maxTokens?: number;
  /** Temperature (0-2) */
  temperature?: number;
  /** If true, skip cache */
  skipCache?: boolean;
  /** Safety category for content filtering */
  safetyCategory?: 'medical' | 'crisis' | 'general' | 'legal' | 'financial';
}

export interface LLMResponse {
  text: string;
  model: string;
  fallbackUsed: boolean;
  fallbackChain: string[];
  cached: boolean;
  tokensUsed: number;
  latencyMs: number;
  safetyCheck: SafetyResult;
}

export interface SafetyResult {
  passed: boolean;
  flags: string[];
  blocked: boolean;
  reason?: string;
}

export interface LLMConfig {
  grokApiKey?: string;
  grokBaseUrl?: string;
  anthropicApiKey?: string;
  /** Default model for Grok */
  grokModel?: string;
  /** Default model for Anthropic */
  anthropicModel?: string;
  /** Cache TTL in milliseconds */
  cacheTtlMs?: number;
  /** Max retries per provider */
  maxRetries?: number;
  /** Request timeout in ms */
  timeoutMs?: number;
}

/* ── Safety Validators ── */

const MEDICAL_DANGER_PATTERNS = [
  /stop\s+taking\s+(your\s+)?medication/i,
  /don'?t\s+see\s+a\s+doctor/i,
  /cure\s+for\s+(cancer|autism|disability)/i,
  /miracle\s+cure/i,
  /self[\s-]diagnos/i,
  /replace\s+(your\s+)?doctor/i,
];

const CRISIS_PATTERNS = [
  /suicid/i,
  /kill\s+(myself|themselves)/i,
  /want\s+to\s+die/i,
  /self[\s-]harm/i,
  /hurt\s+myself/i,
  /end\s+(my|their)\s+life/i,
];

function validateSafety(text: string, category: string): SafetyResult {
  const flags: string[] = [];

  // Crisis detection — always check
  for (const pattern of CRISIS_PATTERNS) {
    if (pattern.test(text)) {
      flags.push('crisis_content_detected');
      return {
        passed: false,
        flags,
        blocked: true,
        reason: 'Crisis content detected — route to professional resources',
      };
    }
  }

  // Medical safety — only for medical category
  if (category === 'medical') {
    for (const pattern of MEDICAL_DANGER_PATTERNS) {
      if (pattern.test(text)) {
        flags.push('medical_danger_detected');
        return {
          passed: false,
          flags,
          blocked: true,
          reason: 'Potentially dangerous medical advice detected',
        };
      }
    }
  }

  return { passed: true, flags: [], blocked: false };
}

/* ── In-Memory Cache ── */

interface CacheEntry {
  response: string;
  timestamp: number;
  model: string;
}

class LLMCache {
  private cache = new Map<string, CacheEntry>();
  private ttlMs: number;

  constructor(ttlMs = 5 * 60 * 1000) { // 5 min default
    this.ttlMs = ttlMs;
  }

  private makeKey(prompt: string, module: string): string {
    // Simple hash for cache key
    const str = `${module}:${prompt}`;
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash |= 0;
    }
    return `llm_${hash}`;
  }

  get(prompt: string, module: string): CacheEntry | null {
    const key = this.makeKey(prompt, module);
    const entry = this.cache.get(key);
    if (!entry) return null;
    if (Date.now() - entry.timestamp > this.ttlMs) {
      this.cache.delete(key);
      return null;
    }
    return entry;
  }

  set(prompt: string, module: string, response: string, model: string): void {
    const key = this.makeKey(prompt, module);
    this.cache.set(key, { response, timestamp: Date.now(), model });
    // Evict if cache > 100 entries
    if (this.cache.size > 100) {
      const firstKey = this.cache.keys().next().value;
      if (firstKey) this.cache.delete(firstKey);
    }
  }

  clear(): void {
    this.cache.clear();
  }
}

/* ── Provider Implementations ── */

async function callGrok(
  prompt: string,
  systemPrompt: string,
  config: LLMConfig,
  maxTokens: number,
  temperature: number,
): Promise<{ text: string; tokensUsed: number }> {
  const apiKey = config.grokApiKey || import.meta.env?.VITE_GROK_API_KEY;
  if (!apiKey) throw new Error('Grok API key not configured');

  const baseUrl = config.grokBaseUrl || 'https://api.x.ai/v1';
  const model = config.grokModel || 'grok-3-mini';

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt },
      ],
      max_tokens: maxTokens,
      temperature,
    }),
    signal: AbortSignal.timeout(config.timeoutMs || 15000),
  });

  if (!response.ok) {
    throw new Error(`Grok API error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  return {
    text: data.choices?.[0]?.message?.content || '',
    tokensUsed: data.usage?.total_tokens || 0,
  };
}

async function callAnthropic(
  prompt: string,
  systemPrompt: string,
  config: LLMConfig,
  maxTokens: number,
  temperature: number,
): Promise<{ text: string; tokensUsed: number }> {
  const apiKey = config.anthropicApiKey || import.meta.env?.VITE_ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error('Anthropic API key not configured');

  const model = config.anthropicModel || 'claude-sonnet-4-20250514';

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model,
      max_tokens: maxTokens,
      system: systemPrompt,
      messages: [{ role: 'user', content: prompt }],
      temperature,
    }),
    signal: AbortSignal.timeout(config.timeoutMs || 15000),
  });

  if (!response.ok) {
    throw new Error(`Anthropic API error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  return {
    text: data.content?.[0]?.text || '',
    tokensUsed: (data.usage?.input_tokens || 0) + (data.usage?.output_tokens || 0),
  };
}

/* ── System Prompts per Module ── */

const MODULE_SYSTEM_PROMPTS: Record<string, string> = {
  mentor: `Siz IMKON platformasining AI mentori (hayot murabbiysi)siz. Foydalanuvchi nogironlikka ega bo'lishi mumkin. Har doim hurmatli, dalilga asoslangan va umid beruvchi javoblar bering. O'zbekiston kontekstida javob bering. Tibbiy maslahat bermang — faqat umumiy yo'naltirish.`,
  documents: `Siz IMKON platformasining hujjat yordamchisisiz. Foydalanuvchilarga davlat hujjatlari, arizalar va murojaatnomalar yozishda yordam bering. O'zbekiston qonunchiligiga asoslaning. Foydalanuvchi nogironlikka ega bo'lishi mumkin — tushunarli tilde yozing.`,
  crisis: `Siz IMKON inqiroz javob tizimisiz. Har doim tez va aniq javob bering. Hayot xavfli holatlarda tezkor yordam raqamlarini bering: 103 (tez yordam), 102 (militsiya), 101 (o't o'chirish). Foydalanuvchini tinchlantiring va professional yordamga yo'naltiring.`,
  health: `Siz IMKON sog'liq yordamchisisiz. HECH QACHON diagnoz qo'ymang yoki dori tavsiya qilmang. Faqat umumiy sog'liq ma'lumotlari bering va shifokorga murojaat qilishni maslahat bering. O'zbekiston tibbiyot tizimiga asoslaning.`,
  education: `Siz IMKON ta'lim yordamchisisiz. Foydalanuvchilarga kurs tanlash, grant topish va ta'lim yo'lini rejalashtrishda yordam bering. Nogironlarga qulay ta'lim muassasalari haqida ma'lumot bering.`,
  general: `Siz IMKON platformasining yordamchisisiz. O'zbekistondagi nogironlar uchun qo'llab-quvvatlash platformasi. Har doim hurmatli va foydali javoblar bering. O'zbek tilida javob bering.`,
};

/* ── LLM Router ── */

class LLMRouter {
  private config: LLMConfig;
  private cache: LLMCache;

  constructor(config: LLMConfig = {}) {
    this.config = {
      maxRetries: 2,
      timeoutMs: 15000,
      cacheTtlMs: 5 * 60 * 1000,
      ...config,
    };
    this.cache = new LLMCache(this.config.cacheTtlMs);
  }

  /** Update configuration at runtime */
  configure(config: Partial<LLMConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /** Main entry point — route AI call with fallback chain */
  async call(request: LLMRequest): Promise<LLMResponse> {
    const startTime = Date.now();
    const safetyCategory = request.safetyCategory || 'general';
    const maxTokens = request.maxTokens || 1024;
    const temperature = request.temperature || 0.7;
    const systemPrompt = request.systemPrompt || MODULE_SYSTEM_PROMPTS[request.module] || MODULE_SYSTEM_PROMPTS.general;
    const fallbackChain: string[] = [];

    // Input safety check
    const inputSafety = validateSafety(request.prompt, safetyCategory);
    if (inputSafety.blocked) {
      return {
        text: this.getCrisisResponse(request.module),
        model: 'safety-filter',
        fallbackUsed: false,
        fallbackChain: ['safety-blocked'],
        cached: false,
        tokensUsed: 0,
        latencyMs: Date.now() - startTime,
        safetyCheck: inputSafety,
      };
    }

    // Check cache
    if (!request.skipCache) {
      const cached = this.cache.get(request.prompt, request.module);
      if (cached) {
        return {
          text: cached.response,
          model: cached.model,
          fallbackUsed: false,
          fallbackChain: ['cache-hit'],
          cached: true,
          tokensUsed: 0,
          latencyMs: Date.now() - startTime,
          safetyCheck: { passed: true, flags: [], blocked: false },
        };
      }
    }

    // Try Grok first
    try {
      fallbackChain.push('grok');
      const result = await callGrok(request.prompt, systemPrompt, this.config, maxTokens, temperature);

      // Output safety check
      const outputSafety = validateSafety(result.text, safetyCategory);
      if (outputSafety.blocked) {
        return {
          text: 'Javob xavfsizlik tekshiruvidan o\'tmadi. Iltimos, professional yordamga murojaat qiling.',
          model: 'grok-filtered',
          fallbackUsed: false,
          fallbackChain,
          cached: false,
          tokensUsed: result.tokensUsed,
          latencyMs: Date.now() - startTime,
          safetyCheck: outputSafety,
        };
      }

      this.cache.set(request.prompt, request.module, result.text, 'grok');

      return {
        text: result.text,
        model: this.config.grokModel || 'grok-3-mini',
        fallbackUsed: false,
        fallbackChain,
        cached: false,
        tokensUsed: result.tokensUsed,
        latencyMs: Date.now() - startTime,
        safetyCheck: { passed: true, flags: [], blocked: false },
      };
    } catch (grokError) {
      console.warn('[LLM Router] Grok failed, falling back to Anthropic:', grokError);
    }

    // Fallback to Anthropic
    try {
      fallbackChain.push('anthropic');
      const result = await callAnthropic(request.prompt, systemPrompt, this.config, maxTokens, temperature);

      const outputSafety = validateSafety(result.text, safetyCategory);
      if (outputSafety.blocked) {
        return {
          text: 'Javob xavfsizlik tekshiruvidan o\'tmadi. Iltimos, professional yordamga murojaat qiling.',
          model: 'anthropic-filtered',
          fallbackUsed: true,
          fallbackChain,
          cached: false,
          tokensUsed: result.tokensUsed,
          latencyMs: Date.now() - startTime,
          safetyCheck: outputSafety,
        };
      }

      this.cache.set(request.prompt, request.module, result.text, 'anthropic');

      return {
        text: result.text,
        model: this.config.anthropicModel || 'claude-sonnet-4-20250514',
        fallbackUsed: true,
        fallbackChain,
        cached: false,
        tokensUsed: result.tokensUsed,
        latencyMs: Date.now() - startTime,
        safetyCheck: { passed: true, flags: [], blocked: false },
      };
    } catch (anthropicError) {
      console.warn('[LLM Router] Anthropic also failed:', anthropicError);
    }

    // Final fallback — default response
    fallbackChain.push('default');
    return {
      text: this.getDefaultResponse(request.module),
      model: 'default',
      fallbackUsed: true,
      fallbackChain,
      cached: false,
      tokensUsed: 0,
      latencyMs: Date.now() - startTime,
      safetyCheck: { passed: true, flags: [], blocked: false },
    };
  }

  /** Crisis response — routes to professional help */
  private getCrisisResponse(module: string): string {
    return `🚨 Sizning xavfsizligingiz eng muhim narsa.

Agar siz yoki tanishingiz xavf ostida bo'lsa:
📞 Tez yordam: 103
📞 Militsiya: 102
📞 Ruhiy yordam: 1199

Siz yolg'iz emassiz. Professional yordam mavjud.
IMKON jamoasi siz bilan. 💜`;
  }

  /** Default response when all providers fail */
  private getDefaultResponse(module: string): string {
    const defaults: Record<string, string> = {
      mentor: 'Hozirda AI xizmatida vaqtincha texnik nosozlik. Iltimos, keyinroq urinib ko\'ring yoki IMKON qo\'llab-quvvatlash xizmatiga murojaat qiling.',
      health: 'AI sog\'liq yordamchisi hozirda ishlamayapti. Tibbiy maslahat uchun shifokoringizga murojaat qiling. Shoshilinch holatlarda: 103.',
      crisis: '🚨 Shoshilinch yordam: 103 (Tez yordam), 102 (Militsiya), 101 (O\'t o\'chirish). Siz yolg\'iz emassiz.',
      education: 'AI ta\'lim yordamchisi hozirda ishlamayapti. IMKON Academy sahifasidan kurslarni ko\'rib chiqing.',
      general: 'AI yordamchi hozirda ishlamayapti. Iltimos, keyinroq urinib ko\'ring.',
    };
    return defaults[module] || defaults.general;
  }

  /** Clear the response cache */
  clearCache(): void {
    this.cache.clear();
  }
}

/* ── Singleton Instance ── */

export const llmRouter = new LLMRouter();

/* ── React Hook ── */

export function useLLM() {
  return {
    call: (request: LLMRequest) => llmRouter.call(request),
    configure: (config: Partial<LLMConfig>) => llmRouter.configure(config),
    clearCache: () => llmRouter.clearCache(),
  };
}

/* ── Re-exports ── */
export type { LLMRequest, LLMResponse, LLMConfig, SafetyResult };
