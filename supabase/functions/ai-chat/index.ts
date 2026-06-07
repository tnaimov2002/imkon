import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const GROK_API_URL = "https://api.x.ai/v1/chat/completions";
const CLAUDE_API_URL = "https://api.anthropic.com/v1/messages";

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface AIRequest {
  messages: ChatMessage[];
  context?: string; // e.g. "education", "employment", "health", "social", "general"
  max_tokens?: number;
  temperature?: number;
  user_id?: string;
  stream?: boolean;
}

/**
 * Medical output safety validator.
 * Rejects responses containing specific dosages, guarantees, or diagnostic claims.
 */
function validateMedicalOutput(text: string): { valid: boolean; reason?: string } {
  // Check for specific dosages
  const dosagePattern = /\b\d+\s*(mg|ml|g|mcg|IU|мг|мл|г|мкг)\b/gi;
  if (dosagePattern.test(text)) {
    return { valid: false, reason: "Contains specific dosage information" };
  }

  // Forbidden absolute claims
  const forbiddenTerms = [
    /\b(definitively|100%|guaranteed|cured|we can confirm)\b/gi,
    /\b(kafolatlangan|100%|aniq tashxis|butunlay davolanadi)\b/gi,
    /\b(гарантированно|100%|точный диагноз|полностью вылечен)\b/gi,
  ];
  for (const pattern of forbiddenTerms) {
    if (pattern.test(text)) {
      return { valid: false, reason: "Contains absolute medical claims" };
    }
  }

  return { valid: true };
}

/**
 * Call Grok API (primary provider)
 */
async function callGrok(
  messages: ChatMessage[],
  maxTokens: number,
  temperature: number
): Promise<{ content: string; provider: string; tokens_used: number }> {
  const apiKey = Deno.env.get("GROK_API_KEY");
  if (!apiKey) throw new Error("GROK_API_KEY not configured");

  const response = await fetch(GROK_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "grok-3-fast",
      messages,
      max_tokens: maxTokens,
      temperature,
    }),
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Grok API error ${response.status}: ${errorText}`);
  }

  const data = await response.json();
  return {
    content: data.choices?.[0]?.message?.content ?? "",
    provider: "grok",
    tokens_used: (data.usage?.total_tokens ?? 0) as number,
  };
}

/**
 * Call Claude API (fallback provider)
 */
async function callClaude(
  messages: ChatMessage[],
  maxTokens: number,
  temperature: number
): Promise<{ content: string; provider: string; tokens_used: number }> {
  const apiKey = Deno.env.get("ANTHROPIC_API_KEY");
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY not configured");

  // Extract system message
  const systemMsg = messages.find((m) => m.role === "system");
  const nonSystemMsgs = messages.filter((m) => m.role !== "system");

  const response = await fetch(CLAUDE_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: maxTokens,
      temperature,
      system: systemMsg?.content ?? "",
      messages: nonSystemMsgs.map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
    }),
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Claude API error ${response.status}: ${errorText}`);
  }

  const data = await response.json();
  return {
    content: data.content?.[0]?.text ?? "",
    provider: "claude",
    tokens_used: (data.usage?.input_tokens ?? 0) + (data.usage?.output_tokens ?? 0),
  };
}

/**
 * System prompts per context
 */
function getSystemPrompt(context: string, language: string): string {
  const base = `You are IMKON AI — an intelligent assistant for people with disabilities in Uzbekistan. Always respond in ${language}. Be warm, helpful, and respectful. Never make assumptions about a person's capabilities based on their disability.`;

  const contextPrompts: Record<string, string> = {
    education: `${base} You specialize in educational guidance. Help users find courses, assess their interests, and plan learning paths. Consider accessibility needs when recommending courses.`,
    employment: `${base} You specialize in career coaching. Help users build CVs, prepare for interviews, find suitable jobs, and understand workplace accommodation rights under Uzbekistan law.`,
    health: `${base} You specialize in health guidance. CRITICAL RULES: Never prescribe medications or dosages. Never make diagnostic claims. Always recommend consulting a qualified physician. Provide general guidance about treatment CATEGORIES only. Include disclaimers.`,
    social: `${base} You help connect users with volunteer services, legal aid, and community support. Know Uzbekistan disability rights law (O'zR "Nogironligi bo'lgan shaxslar huquqlari to'g'risida"gi Qonun).`,
    general: base,
  };

  return contextPrompts[context] ?? contextPrompts.general;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: CORS_HEADERS });
  }

  try {
    const body: AIRequest = await req.json();
    const {
      messages,
      context = "general",
      max_tokens = 1024,
      temperature = 0.7,
    } = body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return new Response(
        JSON.stringify({ error: "messages array is required" }),
        { status: 400, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
      );
    }

    // Detect language from last user message
    const lastUserMsg = [...messages].reverse().find((m) => m.role === "user");
    const language = /[а-яА-ЯЎўҚқҒғҲҳ]/.test(lastUserMsg?.content ?? "")
      ? (lastUserMsg?.content?.match(/[ЎўҚқҒғҲҳ]/) ? "O'zbek tili (kirill)" : "Русский язык")
      : "O'zbek tili (lotin)";

    // Prepend system prompt if not already present
    const systemPrompt = getSystemPrompt(context, language);
    const fullMessages: ChatMessage[] = messages[0]?.role === "system"
      ? messages
      : [{ role: "system", content: systemPrompt }, ...messages];

    let result: { content: string; provider: string; tokens_used: number };

    // Try Grok first, fall back to Claude
    try {
      result = await callGrok(fullMessages, max_tokens, temperature);
    } catch (grokError) {
      console.warn("Grok failed, falling back to Claude:", (grokError as Error).message);
      try {
        result = await callClaude(fullMessages, max_tokens, temperature);
      } catch (claudeError) {
        console.error("Claude also failed:", (claudeError as Error).message);
        // Final fallback: static helpful response
        result = {
          content: language.includes("Русский")
            ? "Извините, сервис AI временно недоступен. Пожалуйста, попробуйте позже или свяжитесь с нами через страницу контактов."
            : "Kechirasiz, AI xizmati vaqtincha ishlamayapti. Iltimos, keyinroq qayta urinib ko'ring yoki bog'lanish sahifasi orqali murojaat qiling.",
          provider: "fallback",
          tokens_used: 0,
        };
      }
    }

    // For health context, validate medical output
    if (context === "health") {
      const validation = validateMedicalOutput(result.content);
      if (!validation.valid) {
        console.warn("Medical validation failed:", validation.reason);
        // Regenerate with stricter prompt - one retry
        try {
          const strictMessages: ChatMessage[] = [
            {
              role: "system",
              content: systemPrompt + "\n\nSTRICT RULE: Do NOT include any specific dosage numbers (mg, ml, g). Provide ONLY general treatment categories and specialist recommendations.",
            },
            ...messages.filter((m) => m.role !== "system"),
          ];
          result = await callGrok(strictMessages, max_tokens, temperature);
          const recheck = validateMedicalOutput(result.content);
          if (!recheck.valid) {
            result.content += "\n\n⚠️ Muhim: Aniq dori dozalari va davolash rejasi uchun mutaxassis shifokorga murojaat qiling.";
          }
        } catch {
          // Keep original but add disclaimer
          result.content += "\n\n⚠️ Muhim: Aniq dori dozalari va davolash rejasi uchun mutaxassis shifokorga murojaat qiling.";
        }
      }
    }

    // Log AI usage (non-blocking)
    try {
      const { createClient } = await import("jsr:@supabase/supabase-js@2");
      const supabase = createClient(
        Deno.env.get("SUPABASE_URL") ?? "",
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
      );
      await supabase.schema("ai_memory").from("messages").insert({
        role: "assistant",
        content: result.content.substring(0, 500),
        provider: result.provider,
        tokens_used: result.tokens_used,
        context,
        metadata: { language, model: result.provider === "grok" ? "grok-3-fast" : "claude-sonnet-4" },
      });
    } catch (logErr) {
      console.warn("Failed to log AI usage:", logErr);
    }

    return new Response(
      JSON.stringify({
        content: result.content,
        provider: result.provider,
        tokens_used: result.tokens_used,
      }),
      { headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("AI Chat error:", err);
    return new Response(
      JSON.stringify({ error: "AI xizmatida xatolik yuz berdi" }),
      { status: 500, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
    );
  }
});
