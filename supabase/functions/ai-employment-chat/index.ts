import "jsr:@supabase/functions-js/edge-runtime.d.ts";

/**
 * ai-employment-chat — AI-powered job discovery assistant
 *
 * Helps users with disabilities find suitable employment
 * by chatting about their skills, interests, and accessibility needs.
 * Queries the vacancies table and returns personalized recommendations.
 *
 * Request:  { message: string, history?: { role: string, content: string }[], filters?: { disability_type?: string, city?: string } }
 * Response: { reply: string, vacancies?: { id: string, title: string, company: string, salary_range: string }[], provider: string }
 *
 * Note: public.vacancies columns are `company_name` and `city`
 * (NOT `company`/`location`). The queries below use the real column names.
 */

import { createClient } from "jsr:@supabase/supabase-js@2";

const GROK_API_URL = "https://api.x.ai/v1/chat/completions";
const GROK_MODEL = "grok-3-mini";
const ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages";

// Safety: crisis keywords that should redirect to crisis support
const CRISIS_KEYWORDS = [
  "o'zini o'ldirish", "suitsid", "suicide", "o'limni xohlayman",
  "yashashni xohlamayman", "hayotdan bezor",
];

const SYSTEM_PROMPT = `Sen IMKON platformasining AI ish joylari yordamchisisan.
Sening vazifang — nogironligi bo'lgan odamlarga mos ish topishda yordam berish.

Qoidalar:
1. Har doim hurmatli va ijobiy bo'l
2. Foydalanuvchining ko'nikmalarini va qiziqishlarini so'ra
3. Maxsus ehtiyojlarni hisobga ol (fizik, ko'rish, eshitish imkoniyatlari)
4. Masofadan ishlash imkoniyatlarini tavsiya qil
5. Javoblarni O'zbek tilida ber
6. Har bir tavsiyada nega mos ekanligini tushuntir
7. Tibbiy maslahat BERMA — faqat ish masalalarida yordam qil
8. 3-4 ta eng mos vakansiyani tanlash uchun savollar ber

Platforma haqida:
- IMKON — nogironligi bo'lgan odamlar uchun inklyuziv ekotizim
- Vakansiyalar bazasidan ma'lumot olish mumkin
- Masofadan, yarim stavka, va to'liq ish imkoniyatlari mavjud

Javobni qisqa va tushunarli qilib ber. HTML yoki markdown ishlatma, oddiy matn yoz.`;

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

Deno.serve(async (req: Request) => {
  // CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      },
    });
  }

  const corsHeaders = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
  };

  try {
    // Validate auth
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Authorization required" }),
        { status: 401, headers: corsHeaders }
      );
    }

    const body = await req.json();
    const { message, history = [], filters = {} } = body;

    if (!message || typeof message !== "string") {
      return new Response(
        JSON.stringify({ error: "message is required" }),
        { status: 400, headers: corsHeaders }
      );
    }

    // Safety check: crisis content
    const lowerMsg = message.toLowerCase();
    for (const keyword of CRISIS_KEYWORDS) {
      if (lowerMsg.includes(keyword)) {
        return new Response(
          JSON.stringify({
            reply:
              "Sizning xavfsizligingiz eng muhim. Iltimos, zudlik bilan quyidagi raqamga qo'ng'iroq qiling:\n\n" +
              "📞 1199 — Ishonch telefoni (24/7)\n" +
              "📞 +998 71 233-03-03 — Psixologik yordam\n\n" +
              "Siz yolg'iz emassiz, yordam olish mumkin.",
            provider: "safety",
            is_crisis: true,
          }),
          { status: 200, headers: corsHeaders }
        );
      }
    }

    // Query relevant vacancies from the database
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    let vacancyQuery = supabase
      .from("vacancies")
      .select("id, title, company_name, city, employment_type, salary_min, salary_max, description, requirements, is_remote")
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(10);

    if (filters.city) {
      vacancyQuery = vacancyQuery.ilike("city", `%${filters.city}%`);
    }

    const { data: vacancies } = await vacancyQuery;

    // Build context with available vacancies
    const vacancyContext = vacancies && vacancies.length > 0
      ? `\nMavjud vakansiyalar:\n${vacancies.map((v, i) =>
          `${i + 1}. ${v.title} — ${v.company_name} (${v.city}${v.is_remote ? ', Masofaviy' : ''}) [${v.salary_min ? v.salary_min + '-' : ''}${v.salary_max ? v.salary_max + ' so\'m' : 'Kelishiladi'}]`
        ).join('\n')}`
      : '\nHozircha vakansiyalar bazasi bo\'sh.';

    // Build message history
    const messages: ChatMessage[] = [
      { role: "system", content: SYSTEM_PROMPT + vacancyContext },
      ...history.slice(-6).map((h: { role: string; content: string }) => ({
        role: h.role as "user" | "assistant",
        content: h.content,
      })),
      { role: "user", content: message },
    ];

    // Try Grok first, then Anthropic fallback
    const grokApiKey = Deno.env.get("GROK_API_KEY");
    const anthropicApiKey = Deno.env.get("ANTHROPIC_API_KEY");

    let reply = "";
    let provider = "default";

    if (grokApiKey) {
      try {
        const res = await fetch(GROK_API_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${grokApiKey}`,
          },
          body: JSON.stringify({
            model: GROK_MODEL,
            messages,
            temperature: 0.7,
            max_tokens: 500,
          }),
        });

        if (res.ok) {
          const data = await res.json();
          reply = data.choices?.[0]?.message?.content ?? "";
          provider = "grok";
        }
      } catch (e) {
        console.error("Grok error:", e);
      }
    }

    // Fallback to Anthropic
    if (!reply && anthropicApiKey) {
      try {
        const res = await fetch(ANTHROPIC_API_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": anthropicApiKey,
            "anthropic-version": "2023-06-01",
          },
          body: JSON.stringify({
            model: "claude-sonnet-4-20250514",
            max_tokens: 500,
            system: SYSTEM_PROMPT + vacancyContext,
            messages: messages
              .filter((m) => m.role !== "system")
              .map((m) => ({ role: m.role, content: m.content })),
          }),
        });

        if (res.ok) {
          const data = await res.json();
          reply = data.content?.[0]?.text ?? "";
          provider = "anthropic";
        }
      } catch (e) {
        console.error("Anthropic error:", e);
      }
    }

    // Final fallback: return vacancy list directly
    if (!reply) {
      provider = "fallback";
      if (vacancies && vacancies.length > 0) {
        reply =
          `Hozirgi mavjud vakansiyalar:\n\n` +
          vacancies
            .slice(0, 5)
            .map(
              (v, i) =>
                `${i + 1}. ${v.title} — ${v.company_name}\n   📍 ${v.city}${v.is_remote ? " (Masofaviy)" : ""}\n   💰 ${v.salary_min ? v.salary_min + "-" : ""}${v.salary_max ? v.salary_max + " so'm" : "Kelishiladi"}`
            )
            .join("\n\n") +
          `\n\nQaysi vakansiya sizga qiziq? Sizning ko'nikmalaringiz va ehtiyojlaringiz haqida ko'proq ayting, men sizga eng mos variantlarni tavsiya qilaman.`;
      } else {
        reply =
          "Salom! Men IMKON platformasining ish topish yordamchisiman. " +
          "Sizning ko'nikmalaringiz, qiziqishlaringiz va maxsus ehtiyojlaringiz haqida gapirib bering — " +
          "men sizga eng mos vakansiyalarni topishga yordam beraman.";
      }
    }

    // Extract mentioned vacancy IDs for frontend highlighting
    const mentionedVacancies = vacancies
      ?.filter((v) => reply.includes(v.title) || (v.company_name && reply.includes(v.company_name)))
      .map((v) => ({
        id: v.id,
        title: v.title,
        company: v.company_name,
        salary_range: `${v.salary_min ?? ""}${v.salary_min && v.salary_max ? "-" : ""}${v.salary_max ?? ""} so'm`,
      }));

    return new Response(
      JSON.stringify({
        reply,
        provider,
        vacancies: mentionedVacancies ?? [],
      }),
      { status: 200, headers: corsHeaders }
    );
  } catch (error) {
    console.error("ai-employment-chat error:", error);
    return new Response(
      JSON.stringify({
        reply:
          "Kechirasiz, texnik xatolik yuz berdi. Iltimos qaytadan urinib ko'ring.",
        provider: "error",
        error: String(error),
      }),
      { status: 500, headers: corsHeaders }
    );
  }
});
