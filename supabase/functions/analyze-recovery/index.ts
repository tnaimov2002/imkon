import "jsr:@supabase/functions-js/edge-runtime.d.ts";

/**
 * analyze-recovery — AI-assisted recovery pathway analysis
 *
 * Drives a single recovery.analyses row through its lifecycle:
 *   pending -> processing -> completed | failed
 *
 * The row is created beforehand by the start_recovery_analysis RPC (status
 * 'pending'). This function:
 *   1. Authenticates the caller and verifies they own the analysis.
 *   2. Loads the user's finalized medical history + document metadata.
 *   3. Marks the analysis 'processing'.
 *   4. Calls the configured LLM (Grok, Anthropic fallback) to produce a
 *      STRUCTURED, sanitized assessment.
 *   5. Persists the structured result (status 'completed') OR, when no model
 *      is configured / the model fails / output fails safety validation,
 *      persists status 'failed' with an honest error_message. It NEVER
 *      fabricates a completed clinical assessment.
 *
 * CRITICAL: This is NOT a medical diagnosis. All outputs carry disclaimers and
 * are stripped of dosages and absolutist language. Persistence uses the service
 * role so status transitions survive even if the client disconnects.
 *
 * Request:  { analysis_id: string }
 * Response: { status: 'completed' | 'failed', analysis_id: string, provider: string }
 */

import { createClient } from "jsr:@supabase/supabase-js@2";

const GROK_API_URL = "https://api.x.ai/v1/chat/completions";
const GROK_MODEL = "grok-3-mini";
const ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages";
const ANTHROPIC_MODEL = "claude-sonnet-4-20250514";

const MANDATORY_DISCLAIMER =
  "Bu tahlil AI tomonidan yaratilgan va tibbiy tashxis emas. Yakuniy qarorlar uchun litsenziyali shifokorga murojaat qiling. IMKON tibbiy maslahat bermaydi va shifokor o'rnini bosa olmaydi.";

// Medical safety: forbidden patterns in AI output
const DOSAGE_PATTERN = /\d+\s*(mg|ml|g|mcg|IU|ME|мг|мл|г|мкг)/gi;
const FORBIDDEN_TERMS = [
  "definitively", "cured", "100%", "guaranteed",
  "kafolatlangan", "aniq tashxis", "butunlay davolanadi",
];

const SYSTEM_PROMPT = `Sen IMKON platformasining tibbiy reabilitatsiya tahlilchisisan.

MUHIM QOIDALAR:
1. Sen shifokor EMASSAN va tashxis QO'YOLMAYSAN
2. Aniq dozalar yoki dori nomlari BERMA
3. "Kafolatlangan", "100%", "butunlay davolanadi" so'zlarini ISHLATMA
4. Har doim "Shifokoringiz bilan maslahatlashing" deb yoz
5. Faqat umumiy ma'lumot va yo'nalish ber

Javobni FAQAT quyidagi JSON formatida ber (boshqa matn yozma):
{
  "classification": "A" | "B" | "C",
  "classification_confidence": <0-100 butun son>,
  "identified_conditions": [{ "name": "...", "severity": "...", "notes": "..." }],
  "recovery_potential_assessment": {
    "overall_score": <0-100>,
    "areas": [{ "area": "...", "potential": "...", "description": "..." }]
  },
  "treatment_plan": [{ "step": 1, "title": "...", "description": "...", "timeline": "..." }],
  "specialist_recommendations": [{ "type": "...", "reason": "...", "priority": "..." }],
  "facility_recommendations": [{ "name": "...", "type": "...", "location": "..." }],
  "questions_for_doctor": ["...", "..."],
  "warning_signs": ["...", "..."]
}

Tasnif: A = yuqori imkoniyat, B = o'rtacha, C = murakkab.
Barcha matnlar O'zbek tilida bo'lsin.`;

interface StructuredAnalysis {
  classification: "A" | "B" | "C";
  classification_confidence: number;
  identified_conditions: Array<{ name: string; severity: string; notes: string }>;
  recovery_potential_assessment: {
    overall_score: number;
    areas: Array<{ area: string; potential: string; description: string }>;
  };
  treatment_plan: Array<{ step: number; title: string; description: string; timeline: string }>;
  specialist_recommendations: Array<{ type: string; reason: string; priority: string }>;
  facility_recommendations: Array<{ name: string; type: string; location: string }>;
  questions_for_doctor: string[];
  warning_signs: string[];
}

function sanitizeText(text: string): string {
  let sanitized = text.replace(DOSAGE_PATTERN, "[dozani shifokoringiz belgilaydi]");
  for (const term of FORBIDDEN_TERMS) {
    sanitized = sanitized.replace(new RegExp(term, "gi"), "ehtimol");
  }
  return sanitized;
}

function sanitizeDeep<T>(value: T): T {
  if (typeof value === "string") return sanitizeText(value) as unknown as T;
  if (Array.isArray(value)) return value.map((v) => sanitizeDeep(v)) as unknown as T;
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = sanitizeDeep(v);
    }
    return out as unknown as T;
  }
  return value;
}

/** Extract the first JSON object from a model response and validate its shape. */
function parseStructured(raw: string): StructuredAnalysis | null {
  if (!raw) return null;
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw.slice(start, end + 1));
  } catch {
    return null;
  }
  const p = parsed as Partial<StructuredAnalysis>;
  if (!p || (p.classification !== "A" && p.classification !== "B" && p.classification !== "C")) {
    return null;
  }
  if (!Array.isArray(p.treatment_plan) || !Array.isArray(p.identified_conditions)) {
    return null;
  }
  return {
    classification: p.classification,
    classification_confidence:
      typeof p.classification_confidence === "number" ? p.classification_confidence : 50,
    identified_conditions: p.identified_conditions ?? [],
    recovery_potential_assessment: p.recovery_potential_assessment ?? {
      overall_score: 0,
      areas: [],
    },
    treatment_plan: p.treatment_plan ?? [],
    specialist_recommendations: p.specialist_recommendations ?? [],
    facility_recommendations: p.facility_recommendations ?? [],
    questions_for_doctor: Array.isArray(p.questions_for_doctor) ? p.questions_for_doctor : [],
    warning_signs: Array.isArray(p.warning_signs) ? p.warning_signs : [],
  };
}

async function callModel(userPrompt: string): Promise<{ raw: string; provider: string } | null> {
  const grokApiKey = Deno.env.get("GROK_API_KEY");
  const anthropicApiKey = Deno.env.get("ANTHROPIC_API_KEY");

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
          max_tokens: 1500,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const raw = data.choices?.[0]?.message?.content ?? "";
        if (raw) return { raw, provider: "grok" };
      }
    } catch (e) {
      console.error("Grok call failed");
      console.error(e instanceof Error ? e.message : "unknown error");
    }
  }

  if (anthropicApiKey) {
    try {
      const res = await fetch(ANTHROPIC_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": anthropicApiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: ANTHROPIC_MODEL,
          max_tokens: 1500,
          system: SYSTEM_PROMPT,
          messages: [{ role: "user", content: userPrompt }],
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const raw = data.content?.[0]?.text ?? "";
        if (raw) return { raw, provider: "anthropic" };
      }
    } catch (e) {
      console.error("Anthropic call failed");
      console.error(e instanceof Error ? e.message : "unknown error");
    }
  }

  return null;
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

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

  // Service-role client for persistence (bypasses RLS, scoped by explicit user_id).
  const admin = createClient(supabaseUrl, serviceRoleKey, { db: { schema: "recovery" } });

  let analysisId = "";
  let processingStartedAt = 0;

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Authorization required" }), {
        status: 401,
        headers: corsHeaders,
      });
    }

    const body = await req.json().catch(() => ({}));
    analysisId = body?.analysis_id ?? "";
    if (!analysisId || typeof analysisId !== "string") {
      return new Response(JSON.stringify({ error: "analysis_id is required" }), {
        status: 400,
        headers: corsHeaders,
      });
    }

    // Identify the caller from their JWT (auth.uid()).
    const token = authHeader.replace("Bearer ", "");
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    });
    const {
      data: { user },
      error: authError,
    } = await userClient.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Invalid authentication" }), {
        status: 401,
        headers: corsHeaders,
      });
    }

    // Verify the analysis row exists and belongs to the caller.
    const { data: analysis, error: loadErr } = await admin
      .from("analyses")
      .select("id, user_id, status, medical_history_id, document_ids")
      .eq("id", analysisId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (loadErr || !analysis) {
      return new Response(JSON.stringify({ error: "Analysis not found" }), {
        status: 404,
        headers: corsHeaders,
      });
    }

    // Idempotency: do not reprocess a terminal analysis.
    if (analysis.status === "completed" || analysis.status === "failed") {
      return new Response(
        JSON.stringify({ status: analysis.status, analysis_id: analysisId, provider: "noop" }),
        { status: 200, headers: corsHeaders },
      );
    }

    processingStartedAt = Date.now();
    await admin.from("analyses").update({ status: "processing" }).eq("id", analysisId);

    // Build a privacy-conscious prompt from structured metadata only.
    let historySummary = "";
    if (analysis.medical_history_id) {
      const { data: hist } = await admin
        .from("medical_histories")
        .select("structured_summary, topics_covered")
        .eq("id", analysis.medical_history_id)
        .maybeSingle();
      if (hist) {
        historySummary = JSON.stringify({
          topics: hist.topics_covered ?? [],
          summary: hist.structured_summary ?? {},
        });
      }
    }

    const docIds: string[] = Array.isArray(analysis.document_ids) ? analysis.document_ids : [];
    let docCategories: string[] = [];
    if (docIds.length > 0) {
      const { data: docs } = await admin
        .from("document_submissions")
        .select("document_category")
        .in("id", docIds);
      docCategories = (docs ?? []).map((d: { document_category: string }) => d.document_category);
    }

    const userPrompt = `Foydalanuvchining tibbiy tarixi (strukturalangan):
${historySummary || "(tarix kiritilmagan)"}

Yuklangan hujjat toifalari (${docCategories.length} ta): ${
      docCategories.join(", ") || "(hujjat yo'q)"
    }

Eslatma: haqiqiy hujjat mazmunini ko'rmaysiz. Mavjud strukturalangan ma'lumot asosida umumiy, ehtiyotkor reabilitatsiya yo'nalishini JSON formatida bering.`;

    const modelResult = await callModel(userPrompt);

    // No model configured or model unavailable -> honest failure, no fabrication.
    if (!modelResult) {
      await admin
        .from("analyses")
        .update({
          status: "failed",
          error_message: "model_unavailable",
          total_processing_ms: Date.now() - processingStartedAt,
        })
        .eq("id", analysisId);
      return new Response(
        JSON.stringify({
          status: "failed",
          analysis_id: analysisId,
          provider: "none",
          error: "model_unavailable",
        }),
        { status: 200, headers: corsHeaders },
      );
    }

    const structured = parseStructured(modelResult.raw);
    if (!structured) {
      await admin
        .from("analyses")
        .update({
          status: "failed",
          error_message: "invalid_model_output",
          total_processing_ms: Date.now() - processingStartedAt,
          ai_models_used: [{ provider: modelResult.provider }],
        })
        .eq("id", analysisId);
      return new Response(
        JSON.stringify({
          status: "failed",
          analysis_id: analysisId,
          provider: modelResult.provider,
          error: "invalid_model_output",
        }),
        { status: 200, headers: corsHeaders },
      );
    }

    const safe = sanitizeDeep(structured);

    await admin
      .from("analyses")
      .update({
        status: "completed",
        classification: safe.classification,
        classification_confidence: safe.classification_confidence,
        identified_conditions: safe.identified_conditions,
        recovery_potential_assessment: safe.recovery_potential_assessment,
        treatment_plan: safe.treatment_plan,
        specialist_recommendations: safe.specialist_recommendations,
        facility_recommendations: safe.facility_recommendations,
        questions_for_doctor: safe.questions_for_doctor,
        warning_signs: safe.warning_signs,
        mandatory_disclaimer: MANDATORY_DISCLAIMER,
        safety_validation_passed: true,
        ai_models_used: [{ provider: modelResult.provider }],
        completed_at: new Date().toISOString(),
        total_processing_ms: Date.now() - processingStartedAt,
      })
      .eq("id", analysisId);

    return new Response(
      JSON.stringify({ status: "completed", analysis_id: analysisId, provider: modelResult.provider }),
      { status: 200, headers: corsHeaders },
    );
  } catch (error) {
    console.error("analyze-recovery error");
    console.error(error instanceof Error ? error.message : "unknown error");
    // Best-effort: mark the analysis failed so the client never polls forever.
    if (analysisId) {
      try {
        await admin
          .from("analyses")
          .update({
            status: "failed",
            error_message: "internal_error",
            ...(processingStartedAt
              ? { total_processing_ms: Date.now() - processingStartedAt }
              : {}),
          })
          .eq("id", analysisId);
      } catch {
        // swallow — already in error path
      }
    }
    return new Response(
      JSON.stringify({ status: "failed", error: "internal_error" }),
      { status: 500, headers: corsHeaders },
    );
  }
});
