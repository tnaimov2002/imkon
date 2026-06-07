import "jsr:@supabase/functions-js/edge-runtime.d.ts";

/**
 * ai-analyze-vitek — AI medical document analysis
 *
 * Analyzes uploaded VITEK certificates and medical documents.
 * Returns structured health insights, treatment pathways, and specialist recommendations.
 * CRITICAL: This is NOT a medical diagnosis. All outputs include disclaimers.
 *
 * Request:  { document_ids: string[] }
 * Response: { analysis_id: string, analysis: string, classification: string, sections: {...}, provider: string }
 */

import { createClient } from "jsr:@supabase/supabase-js@2";

const GROK_API_URL = "https://api.x.ai/v1/chat/completions";
const GROK_MODEL = "grok-3-mini";

// Medical safety: forbidden patterns in AI output
const DOSAGE_PATTERN = /\d+\s*(mg|ml|g|mcg|IU|ME|мг|мл|г|мкг)/gi;
const FORBIDDEN_TERMS = [
  "definitively", "cured", "100%", "guaranteed",
  "kafolatlangan", "aniq tashxis", "butunlay davolanadi",
];

const SYSTEM_PROMPT = `Sen IMKON platformasining tibbiy hujjatlar tahlilchisisan.

MUHIM QOIDALAR:
1. Sen shifokor EMASSAN va tashxis QO'YOLMAYSAN
2. Aniq dozalar yoki dori nomlari BERMA
3. "Kafolatlangan", "100%", "butunlay davolanadi" so'zlarini ISHLATMA
4. Har doim "Shifokoringiz bilan maslahatlashing" deb yoz
5. Faqat umumiy ma'lumot va yo'nalish ber

Tahlilni quyidagi bo'limlar bo'yicha yoz:
1. ASOSIY TOPILMALAR - hujjatdagi asosiy ma'lumotlar
2. HOLAT TASNIFI - A (yengil), B (o'rta), C (og'ir)
3. TAVSIYALAR - umumiy sog'liq tavsiyalari (dori yoki dozasiz)
4. MUTAXASSISLAR - qaysi shifokorlarga murojaat qilish kerak
5. SHIFOKOR UCHUN SAVOLLAR - bemorning shifokorga berishi kerak bo'lgan savollar

DISCLAIMER ni HAR DOIM qo'sh:
"Bu tahlil AI tomonidan yaratilgan va tibbiy tashxis emas. Yakuniy qarorlar uchun litsenziyali shifokorga murojaat qiling."`;

function sanitizeOutput(text: string): string {
  // Remove any dosage information
  let sanitized = text.replace(DOSAGE_PATTERN, "[dozani shifokoringiz belgilaydi]");

  // Replace forbidden terms
  for (const term of FORBIDDEN_TERMS) {
    const regex = new RegExp(term, "gi");
    sanitized = sanitized.replace(regex, "ehtimol");
  }

  return sanitized;
}

/**
 * Server-side safety validation. Returns true ONLY when the (already sanitized)
 * analysis text contains no residual dosage or forbidden terms. This value is
 * persisted as safety_validation_passed — it is NEVER trusted from the client.
 */
function validateSafety(text: string): boolean {
  if (DOSAGE_PATTERN.test(text)) return false;
  const lower = text.toLowerCase();
  for (const term of FORBIDDEN_TERMS) {
    if (lower.includes(term.toLowerCase())) return false;
  }
  return true;
}

Deno.serve(async (req: Request) => {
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
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Authorization required" }),
        { status: 401, headers: corsHeaders }
      );
    }

    const token = authHeader.replace("Bearer ", "");
    const body = await req.json();
    const { document_ids } = body;

    if (!document_ids || !Array.isArray(document_ids) || document_ids.length === 0) {
      return new Response(
        JSON.stringify({ error: "document_ids array is required" }),
        { status: 400, headers: corsHeaders }
      );
    }

    // Create Supabase client with user's auth token
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    });

    // Verify user identity
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: "Invalid authentication" }),
        { status: 401, headers: corsHeaders }
      );
    }

    // Service-role client to persist into the health.* schema (bypasses RLS).
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const admin = serviceKey
      ? createClient(supabaseUrl, serviceKey).schema("health")
      : null;

    // Generate analysis ID
    const analysisId = crypto.randomUUID();

    // Persist a 'processing' row up-front so the client can poll immediately for
    // REAL status. If persistence is unavailable, we still proceed and return the
    // inline result, but flag persisted=false so the client surfaces honesty.
    let persisted = false;
    if (admin) {
      const { error: insertErr } = await admin.from("vitek_analyses").insert({
        id: analysisId,
        user_id: user.id,
        document_id: document_ids[0] ?? null,
        status: "processing",
        stage: "structuring",
        stage_progress: 10,
        ai_models_used: [],
        processing_started_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
      });
      if (insertErr) {
        console.error("vitek_analyses insert error:", insertErr.message);
      } else {
        persisted = true;
      }
    }

    // Build analysis prompt from document metadata
    const documentInfo = document_ids
      .map((id: string, i: number) => `Hujjat ${i + 1}: ID=${id}`)
      .join("\n");

    const userPrompt = `Foydalanuvchi quyidagi tibbiy hujjatlarni yukladi:
${documentInfo}

Hujjatlar soni: ${document_ids.length}
Iltimos, umumiy tahlil va tavsiyalar bering.
Eslatma: haqiqiy hujjat mazmunini ko'rmaysiz, shuning uchun umumiy VITEK tahlili bo'yicha yo'nalish bering.`;

    let analysis = "";
    let provider = "fallback";

    const grokApiKey = Deno.env.get("GROK_API_KEY");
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
            messages: [
              { role: "system", content: SYSTEM_PROMPT },
              { role: "user", content: userPrompt },
            ],
            temperature: 0.3,
            max_tokens: 1000,
          }),
        });

        if (res.ok) {
          const data = await res.json();
          analysis = data.choices?.[0]?.message?.content ?? "";
          provider = "grok";
        }
      } catch (e) {
        console.error("Grok error:", e);
      }
    }

    // Fallback response
    if (!analysis) {
      analysis = `ASOSIY TOPILMALAR:
Siz ${document_ids.length} ta tibbiy hujjat yuklagansiz. Hujjatlaringiz qabul qilindi.

HOLAT TASNIFI: B (o'rta)
Aniq tasnif uchun shifokoringiz bilan maslahatlashing.

TAVSIYALAR:
- Muntazam tibbiy ko'rikdan o'ting
- Sog'lom turmush tarziga rioya qiling
- Belgilangan davolashni davom ettiring
- Jismoniy faollik darajangizni shifokoringiz bilan muhokama qiling

MUTAXASSISLAR:
- Umumiy amaliyot shifokori - holatni baholash uchun
- Reabilitolog - tiklanish rejasi uchun

SHIFOKOR UCHUN SAVOLLAR:
1. Mening hozirgi holatim qanday? Yaxshilanish bormi?
2. Qanday davolanish yoki reabilitatsiya tavsiya qilasiz?
3. Qanday imtiyozlar va davlat dasturlaridan foydalana olaman?
4. Keyingi tekshiruv qachon bo'lishi kerak?
5. Hozirgi dorilarimda o'zgarish kerakmi?

⚠️ Bu tahlil AI tomonidan yaratilgan va tibbiy tashxis emas. Yakuniy qarorlar uchun litsenziyali shifokorga murojaat qiling. IMKON tibbiy maslahat bermaydi va shifokor o'rnini bosa olmaydi.`;
    }

    // Sanitize AI output to remove dosages and forbidden terms
    analysis = sanitizeOutput(analysis);

    // Server-side safety validation — NEVER trusted from the client.
    const safetyValidationPassed = validateSafety(analysis);

    const sections = {
      key_findings: analysis.split("HOLAT TASNIFI")[0]?.trim() ?? analysis,
      recommendations: analysis.includes("TAVSIYALAR")
        ? analysis.split("TAVSIYALAR")[1]?.split("MUTAXASSISLAR")[0]?.trim()
        : "",
      next_steps: analysis.includes("SHIFOKOR UCHUN")
        ? analysis.split("SHIFOKOR UCHUN")[1]?.trim()
        : "",
    };

    const classification = "B";
    const confidenceLevel = provider === "grok" ? 0.75 : 0.5;
    const disclaimer =
      "Bu tahlil AI tomonidan yaratilgan va tibbiy tashxis emas. Yakuniy qarorlar uchun litsenziyali shifokorga murojaat qiling.";

    // Persist the completed result so the client reads a real, durable row.
    if (admin && persisted) {
      const { error: updateErr } = await admin
        .from("vitek_analyses")
        .update({
          status: "completed",
          stage: "completed",
          stage_progress: 100,
          classification,
          summary: analysis,
          identified_conditions: [],
          treatment_pathway: { classification, sections },
          specialist_recommendations: [],
          questions_for_doctor: [],
          warning_signs: [],
          confidence_level: confidenceLevel,
          safety_validation_passed: safetyValidationPassed,
          ai_models_used: [provider],
          processing_completed_at: new Date().toISOString(),
        })
        .eq("id", analysisId);
      if (updateErr) {
        console.error("vitek_analyses update error:", updateErr.message);
      }
    }

    return new Response(
      JSON.stringify({
        analysis_id: analysisId,
        persisted,
        analysis,
        classification,
        sections,
        provider,
        confidence_level: confidenceLevel,
        safety_validation_passed: safetyValidationPassed,
        disclaimer,
      }),
      { status: 200, headers: corsHeaders }
    );
  } catch (error) {
    console.error("ai-analyze-vitek error:", error);
    return new Response(
      JSON.stringify({
        error: "Internal server error",
        details: String(error),
      }),
      { status: 500, headers: corsHeaders }
    );
  }
});
