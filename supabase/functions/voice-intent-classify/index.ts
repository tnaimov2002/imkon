import "jsr:@supabase/functions-js/edge-runtime.d.ts";

/**
 * voice-intent-classify — AI fallback intent classifier
 *
 * Called when local IntentClassifier confidence < 0.6
 * Uses Grok API to understand ambiguous Uzbek voice commands
 *
 * Request: { transcript: string, context: { currentPath: string, recentCommands: string[] } }
 * Response: { intent: string, target: string | null, confidence: number, parameters: Record<string, string | number | boolean> }
 */

const GROK_API_URL = 'https://api.x.ai/v1/chat/completions';
const GROK_MODEL = 'grok-3-mini';

interface ClassifyRequest {
  transcript: string;
  context: {
    currentPath: string;
    recentCommands: string[];
    language: string;
  };
}

interface ClassifyResponse {
  intent: string;
  target: string | null;
  confidence: number;
  parameters: Record<string, string | number | boolean>;
  clarification_needed: boolean;
  clarification_question: string | null;
}

const SYSTEM_PROMPT = `Sen IMKON platformasining ovoz buyruqlari klassifikatorisan.
Foydalanuvchi O'zbek tilida gapiradi. Uning aytgan so'zlarini tahlil qilib, quyidagi intent turlaridan birini aniqlashing kerak:

Intent turlari:
- navigate: Sahifaga o'tish (target = path)
- click_element: Tugmani bosish
- click_number: Raqam bilan bosish
- read_aloud: Sahifani o'qish
- read_pause: O'qishni to'xtatish
- read_resume: O'qishni davom ettirish
- form_fill: Forma to'ldirish
- form_next: Keyingi maydon
- form_submit: Formani yuborish
- search: Qidirish
- help: Yordam
- where_am_i: Qayerdaman
- stop_voice: Ovoz rejimini o'chirish
- unknown: Tushunilmadi

Platforma sahifalari:
- /dashboard — Bosh sahifa
- /dashboard/education — Ta'lim
- /dashboard/employment — Ish joylari
- /dashboard/health — Sog'liq
- /dashboard/social — Ijtimoiy yordam
- /dashboard/recovery — Sog'ayish yo'li
- /dashboard/accessibility — Maxsus imkoniyatlar
- /dashboard/profile — Profil
- /dashboard/settings — Sozlamalar

Javobni faqat JSON formatida ber:
{
  "intent": "...",
  "target": "..." | null,
  "confidence": 0.0-1.0,
  "parameters": {},
  "clarification_needed": true/false,
  "clarification_question": "..." | null
}`;

Deno.serve(async (req: Request) => {
  // CORS
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      },
    });
  }

  try {
    const grokApiKey = Deno.env.get('GROK_API_KEY');
    if (!grokApiKey) {
      return new Response(
        JSON.stringify({ error: 'GROK_API_KEY not configured' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const body: ClassifyRequest = await req.json();
    if (!body.transcript) {
      return new Response(
        JSON.stringify({ error: 'transcript is required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const userMessage = [
      `Foydalanuvchi aytdi: "${body.transcript}"`,
      `Joriy sahifa: ${body.context?.currentPath ?? '/dashboard'}`,
      body.context?.recentCommands?.length
        ? `Oxirgi buyruqlar: ${body.context.recentCommands.join(', ')}`
        : '',
      `Til: ${body.context?.language ?? 'uz-UZ'}`,
    ].filter(Boolean).join('\n');

    const startTime = Date.now();

    const grokResponse = await fetch(GROK_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${grokApiKey}`,
      },
      body: JSON.stringify({
        model: GROK_MODEL,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userMessage },
        ],
        temperature: 0.1,
        max_tokens: 200,
        response_format: { type: 'json_object' },
      }),
    });

    if (!grokResponse.ok) {
      const errText = await grokResponse.text();
      console.error('Grok API error:', errText);

      // Return unknown intent as fallback
      return new Response(
        JSON.stringify({
          intent: 'unknown',
          target: null,
          confidence: 0,
          parameters: {},
          clarification_needed: true,
          clarification_question: "Kechirasiz, tushunmadim. Iltimos qaytaring.",
          latency_ms: Date.now() - startTime,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const grokData = await grokResponse.json();
    const content = grokData.choices?.[0]?.message?.content;

    let parsed: ClassifyResponse;
    try {
      parsed = JSON.parse(content);
    } catch {
      parsed = {
        intent: 'unknown',
        target: null,
        confidence: 0,
        parameters: {},
        clarification_needed: true,
        clarification_question: "Kechirasiz, tushunmadim.",
      };
    }

    return new Response(
      JSON.stringify({
        ...parsed,
        latency_ms: Date.now() - startTime,
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
      }
    );
  } catch (error) {
    console.error('voice-intent-classify error:', error);
    return new Response(
      JSON.stringify({
        intent: 'unknown',
        target: null,
        confidence: 0,
        parameters: {},
        clarification_needed: true,
        clarification_question: "Xatolik yuz berdi. Iltimos qaytaring.",
        error: String(error),
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
});
