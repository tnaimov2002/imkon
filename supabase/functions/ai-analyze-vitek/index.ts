import "jsr:@supabase/functions-js/edge-runtime.d.ts";

/**
 * ai-analyze-vitek — AI medical document analysis
 *
 * Analyzes uploaded VITEK certificates and medical documents and returns
 * structured health insights, treatment pathways, and specialist recommendations.
 *
 * This is a TRUE SUPERSET of the deployed v2 implementation:
 *   - Real document ingestion from health.medical_documents (and inline
 *     document_text), Grok grok-3-fast primary + Claude claude-sonnet-4 fallback,
 *     strict structured-JSON system prompt (icd11 / severity / treatment_pathway /
 *     specialist_recommendations / confidence_level), tokens_used accounting,
 *     audit logging, user_questions input, legacy parseOldSections fallback.
 *   - PLUS durable persistence + caller authentication:
 *       (a) caller authentication via getUser() on the caller's JWT (401 on fail)
 *       (b) a service-role 'processing' row inserted into health.vitek_analyses
 *           keyed to the authenticated user BEFORE the model call; analysis_id
 *           is propagated from that row
 *       (c) after model + safety validation, the row is UPDATEd to completed
 *           (or failed with error_message) with the real structured fields and a
 *           SERVER-COMPUTED safety_validation_passed flag
 *       (d) the inline analysis + analysis_id + persisted flag are still returned
 *           for backward compatibility
 *
 * CRITICAL: This is NOT a medical diagnosis. All outputs include disclaimers.
 *
 * Request:  { document_text?: string, document_type?: string,
 *             document_ids?: string[], user_questions?: string[] }
 * Response: { analysis_id, persisted, analysis, provider, tokens_used,
 *             summary, classification, identified_conditions, treatment_pathway,
 *             specialist_recommendations, questions_for_doctor, warning_signs,
 *             confidence_level, safety_validation_passed, disclaimer, sections }
 */

import { createClient } from "jsr:@supabase/supabase-js@2";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

/**
 * Medical output safety validator.
 * Rejects responses containing specific dosages or absolute diagnostic claims.
 * Part 0 compliance: 0.5 Safety validation. The boolean it produces is
 * SERVER-computed and persisted as safety_validation_passed — never trusted
 * from the client.
 */
function validateMedicalOutput(text: string): { valid: boolean; reason?: string } {
  const dosagePattern = /\b\d+\s*(mg|ml|g|mcg|IU|мг|мл|г|мкг)\b/gi;
  if (dosagePattern.test(text)) {
    return { valid: false, reason: "Contains specific dosage information" };
  }
  const forbiddenTerms = [
    /\b(definitively|100%|guaranteed|cured|we can confirm)\b/gi,
    /\b(kafolatlangan|aniq tashxis|butunlay davolanadi)\b/gi,
  ];
  for (const pattern of forbiddenTerms) {
    if (pattern.test(text)) {
      return { valid: false, reason: "Contains absolute medical claims" };
    }
  }
  return { valid: true };
}

const SYSTEM_PROMPT = `You are IMKON AI, a medical document analysis assistant serving persons with disabilities in Uzbekistan.

ABSOLUTE RULES:
1. NEVER prescribe specific medications, dosages (mg, ml, g), or regimens
2. NEVER claim to diagnose - use "documents indicate", "suggests"
3. ALWAYS recommend specialist consultation
4. NEVER promise recovery or specific outcomes
5. NEVER use "definitively", "cured", "100%", "guaranteed"
6. Focus on actionable next steps
7. Use warm, culturally sensitive tone

Analyze the provided medical documents and return a JSON response.

OUTPUT FORMAT (strict JSON only, no other text):
{
  "summary": "Plain-language summary in Uzbek (3-5 sentences)",
  "classification": "A|B|C",
  "identified_conditions": [
    {
      "name_user_friendly": "User-friendly name in Uzbek",
      "medical_name": "Medical term",
      "icd11_code": "ICD-11 code",
      "severity_level": "mild|moderate|severe",
      "is_potentially_reversible": true|false|"partially",
      "recovery_potential": "high|medium|low|unknown",
      "explanation_for_user": "Simple explanation in Uzbek"
    }
  ],
  "treatment_pathway": {
    "classification": "A|B|C",
    "stages": [
      {
        "stage_number": 1,
        "name": "Stage name in Uzbek",
        "duration_estimate": "Duration",
        "goals": ["Goal 1", "Goal 2"],
        "specialist_types_to_consult": ["Specialist type"],
        "non_pharmacological_interventions": ["Intervention"],
        "medication_categories_to_discuss": ["Category, NOT specific drugs"],
        "lifestyle_recommendations": ["Recommendation"],
        "expected_outcomes_cautious": "Cautious outcome description"
      }
    ]
  },
  "specialist_recommendations": [
    {
      "type": "Specialist type in Uzbek",
      "urgency": "immediate|soon|routine",
      "reason": "Reason in Uzbek"
    }
  ],
  "questions_for_doctor": ["Question 1 in Uzbek", "Question 2"],
  "warning_signs": ["Warning sign 1 in Uzbek"],
  "confidence_level": 0.75,
  "mandatory_disclaimer": "Bu tahlil AI tomonidan yaratilgan va tibbiy tashxis emas. Yakuniy qarorlar uchun litsenziyali shifokorga murojaat qiling."
}

Classification meanings:
- A: Clear treatment/rehabilitation pathway exists
- B: Partial improvement possible with proper management
- C: Focus on quality of life and condition management (NOT hopeless)

Output ONLY valid JSON. No markdown, no explanation outside JSON.`;

interface AnalysisRequest {
  document_text?: string;
  document_type?: string;
  document_ids?: string[];
  user_questions?: string[];
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: CORS_HEADERS });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";

  // Service-role client scoped to the health schema for durable persistence.
  // Bypasses RLS; every write is keyed by the authenticated user's id.
  const admin = serviceKey
    ? createClient(supabaseUrl, serviceKey, { db: { schema: "health" } })
    : null;

  // The persisted row id (also returned to the client). Tracked outside the try
  // so the catch handler can mark the row failed if anything blows up mid-flight.
  let analysisId = "";
  let persisted = false;
  const processingStartedAt = new Date().toISOString();

  try {
    // (a) Caller authentication — identify the user from their JWT (401 on fail).
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Authorization required" }),
        { status: 401, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
      );
    }
    const token = authHeader.replace("Bearer ", "");
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    });
    const { data: { user }, error: authError } = await userClient.auth.getUser();
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: "Invalid authentication" }),
        { status: 401, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
      );
    }

    const body: AnalysisRequest = await req.json();
    const { document_text, document_type, document_ids, user_questions } = body;

    // Real document ingestion: inline document_text OR fetch metadata from
    // health.medical_documents for the supplied document_ids.
    let analysisText = document_text || "";
    let fileCount = 1;

    if (document_ids && document_ids.length > 0 && admin) {
      fileCount = document_ids.length;
      const { data: docs } = await admin
        .from("medical_documents")
        .select("*")
        .in("id", document_ids);

      if (docs && docs.length > 0) {
        const docDescriptions = docs.map((doc: any, i: number) => {
          return `Hujjat ${i + 1}: ${doc.file_name || "Noma'lum"} (${doc.category || doc.document_type}, ${doc.file_size ? Math.round(doc.file_size / 1024) + "KB" : "hajmi noma'lum"})`;
        }).join("\n");
        analysisText = `Quyidagi tibbiy hujjatlar yuklandi:\n${docDescriptions}\n\nTahlil qiling va davolanish yo'lini tavsiya qiling.`;
      }
    }

    if (!analysisText || analysisText.trim().length < 10) {
      return new Response(
        JSON.stringify({ error: "Hujjat matni juda qisqa yoki bo'sh" }),
        { status: 400, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
      );
    }

    // (b) Persist a 'processing' row up-front, keyed to the authenticated user,
    // BEFORE the model call so the client can poll immediately for REAL status.
    // analysis_id is the persisted row id; if persistence is unavailable we fall
    // back to a generated UUID and flag persisted=false (honest degradation).
    analysisId = crypto.randomUUID();
    if (admin) {
      const { error: insertErr } = await admin.from("vitek_analyses").insert({
        id: analysisId,
        user_id: user.id,
        document_id: (document_ids && document_ids[0]) ?? null,
        status: "processing",
        stage: "structuring",
        stage_progress: 10,
        ai_models_used: [],
        processing_started_at: processingStartedAt,
        created_at: processingStartedAt,
      });
      if (insertErr) {
        console.error("vitek_analyses insert error:", insertErr.message);
      } else {
        persisted = true;
      }
    }

    // Build prompt from the ingested document text + optional user questions.
    let userPrompt = `Quyidagi tibbiy hujjatni tahlil qiling:\n\n---\n${analysisText.substring(0, 8000)}\n---`;
    if (user_questions && user_questions.length > 0) {
      userPrompt += `\n\nFoydalanuvchi savollari:\n${user_questions.map((q, i) => `${i + 1}. ${q}`).join("\n")}`;
    }

    // Try Grok (grok-3-fast) first, then Claude (claude-sonnet-4) as fallback.
    const grokKey = Deno.env.get("GROK_API_KEY");
    const claudeKey = Deno.env.get("ANTHROPIC_API_KEY");
    let content = "";
    let provider = "fallback";
    let tokensUsed = 0;

    if (grokKey) {
      try {
        const response = await fetch("https://api.x.ai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${grokKey}`,
          },
          body: JSON.stringify({
            model: "grok-3-fast",
            messages: [
              { role: "system", content: SYSTEM_PROMPT },
              { role: "user", content: userPrompt },
            ],
            max_tokens: 3000,
            temperature: 0.2,
          }),
          signal: AbortSignal.timeout(30000),
        });
        if (response.ok) {
          const data = await response.json();
          content = data.choices?.[0]?.message?.content ?? "";
          provider = "grok";
          tokensUsed = data.usage?.total_tokens ?? 0;
        }
      } catch (e) {
        console.warn("Grok failed:", (e as Error).message);
      }
    }

    if (!content && claudeKey) {
      try {
        const response = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": claudeKey,
            "anthropic-version": "2023-06-01",
          },
          body: JSON.stringify({
            model: "claude-sonnet-4-20250514",
            max_tokens: 3000,
            temperature: 0.2,
            system: SYSTEM_PROMPT,
            messages: [{ role: "user", content: userPrompt }],
          }),
          signal: AbortSignal.timeout(30000),
        });
        if (response.ok) {
          const data = await response.json();
          content = data.content?.[0]?.text ?? "";
          provider = "claude";
          tokensUsed = (data.usage?.input_tokens ?? 0) + (data.usage?.output_tokens ?? 0);
        }
      } catch (e) {
        console.warn("Claude failed:", (e as Error).message);
      }
    }

    // Parse JSON from response (may be wrapped in markdown fences).
    let parsed: any = null;
    if (content) {
      try {
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          parsed = JSON.parse(jsonMatch[0]);
        }
      } catch {
        console.warn("Failed to parse JSON from AI response");
      }
    }

    // Safety validation — SERVER computed, never trusted from the client.
    let safetyValidationPassed = true;
    if (content) {
      const validation = validateMedicalOutput(content);
      safetyValidationPassed = validation.valid;
      if (!validation.valid) {
        console.warn("Safety validation failed:", validation.reason);
        // Strip dosages from parsed content if any.
        if (parsed) {
          const sanitize = (s: string) =>
            s.replace(/\b\d+\s*(mg|ml|g|mcg|IU)\b/gi, "[doza shifokor tomonidan aniqlanadi]");
          if (parsed.summary) parsed.summary = sanitize(parsed.summary);
        }
      }
    }

    // Resolve the structured fields once, so the inline response and the
    // persisted row stay perfectly in sync.
    const structured = parsed
      ? {
          summary: parsed.summary ?? (content ? content.substring(0, 500) : "Tahlil mavjud emas."),
          classification: parsed.classification || "B",
          identified_conditions: parsed.identified_conditions || [],
          treatment_pathway: parsed.treatment_pathway ?? null,
          specialist_recommendations: parsed.specialist_recommendations || [],
          questions_for_doctor: parsed.questions_for_doctor || [],
          warning_signs: parsed.warning_signs || [],
          confidence_level: parsed.confidence_level || 0.7,
        }
      : {
          // Fallback structured data when JSON parsing failed / no model output.
          summary: content ? content.substring(0, 500) : "Tahlil mavjud emas.",
          classification: "B",
          identified_conditions: [] as any[],
          treatment_pathway: null as any,
          specialist_recommendations: [
            { type: "Umumiy amaliyot shifokori", urgency: "routine", reason: "Umumiy baholash uchun" },
          ],
          questions_for_doctor: [
            "Mening holatim qanday?",
            "Qanday davolanish tavsiya qilasiz?",
            "Qanday imtiyozlardan foydalana olaman?",
          ],
          warning_signs: ["Kuchli bosh og'rig'i", "Nafas olish qiyinlashishi", "Ko'krak og'rig'i"],
          confidence_level: 0.5,
        };

    const analysis = content || "Kechirasiz, AI tahlil hozirda mavjud emas. Iltimos, keyinroq qayta urinib ko'ring.";
    const sections = parsed ? {} : parseOldSections(content);
    const completedAt = new Date().toISOString();

    // (c) Update the persisted row to completed (or failed if the model produced
    // nothing) with the real structured fields and server-computed safety flag.
    if (admin && persisted) {
      const modelUsed = provider === "fallback" ? [] : [provider];
      const rowUpdate = content
        ? {
            status: "completed",
            stage: "completed",
            stage_progress: 100,
            classification: structured.classification,
            summary: structured.summary,
            identified_conditions: structured.identified_conditions,
            treatment_pathway: structured.treatment_pathway,
            specialist_recommendations: structured.specialist_recommendations,
            questions_for_doctor: structured.questions_for_doctor,
            warning_signs: structured.warning_signs,
            confidence_level: structured.confidence_level,
            safety_validation_passed: safetyValidationPassed,
            ai_models_used: modelUsed,
            processing_completed_at: completedAt,
          }
        : {
            status: "failed",
            stage: "failed",
            error_message: "model_unavailable",
            ai_models_used: modelUsed,
            processing_completed_at: completedAt,
          };

      const { error: updateErr } = await admin
        .from("vitek_analyses")
        .update(rowUpdate)
        .eq("id", analysisId)
        .eq("user_id", user.id);
      if (updateErr) {
        console.error("vitek_analyses update error:", updateErr.message);
      }
    }

    // Audit log (non-blocking).
    try {
      console.log(
        `VITEK analysis audit: user=${user.id}, analysis_id=${analysisId}, files=${fileCount}, provider=${provider}, tokens=${tokensUsed}, safety=${safetyValidationPassed ? "pass" : "fail"}`
      );
    } catch (logErr) {
      console.warn("Audit log failed:", logErr);
    }

    // (d) Return the inline analysis + analysis_id + persisted flag for backward
    // compat, alongside the full structured payload.
    const response = {
      analysis_id: analysisId,
      persisted,
      analysis,
      provider,
      tokens_used: tokensUsed,
      summary: structured.summary,
      classification: structured.classification,
      identified_conditions: structured.identified_conditions,
      treatment_pathway: structured.treatment_pathway,
      specialist_recommendations: structured.specialist_recommendations,
      questions_for_doctor: structured.questions_for_doctor,
      warning_signs: structured.warning_signs,
      confidence_level: structured.confidence_level,
      safety_validation_passed: safetyValidationPassed,
      // LEGAL-REVIEW-REQUIRED before production
      disclaimer:
        "Bu AI tahlili tibbiy maslahat emas. Aniq tashxis va davolash uchun mutaxassis shifokorga murojaat qiling.",
      sections,
    };

    return new Response(JSON.stringify(response), {
      headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("VITEK analysis error:", err);
    // Best-effort: mark the row failed so the client never polls forever.
    if (admin && persisted && analysisId) {
      try {
        await admin
          .from("vitek_analyses")
          .update({
            status: "failed",
            stage: "failed",
            error_message: "internal_error",
            processing_completed_at: new Date().toISOString(),
          })
          .eq("id", analysisId);
      } catch {
        // swallow — already in error path
      }
    }
    return new Response(
      JSON.stringify({ error: "Tahlil jarayonida xatolik yuz berdi" }),
      { status: 500, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
    );
  }
});

// Legacy section parser for backward compat
function parseOldSections(content: string) {
  const sections: Record<string, string> = { document_type: "", key_findings: "", benefits: "", recommendations: "", next_steps: "" };
  if (!content) return sections;
  const patterns = [
    { key: "document_type", re: /1\.\s*HUJJAT TURI[^]*?(?=2\.|$)/i },
    { key: "key_findings", re: /2\.\s*ASOSIY XULOSALAR[^]*?(?=3\.|$)/i },
    { key: "benefits", re: /3\.\s*TEGISHLI IMTIYOZLAR[^]*?(?=4\.|$)/i },
    { key: "recommendations", re: /4\.\s*TAVSIYALAR[^]*?(?=5\.|$)/i },
    { key: "next_steps", re: /5\.\s*KEYINGI QADAMLAR[^]*?(?=⚠️|$)/i },
  ];
  for (const { key, re } of patterns) {
    const match = content.match(re);
    if (match) sections[key] = match[0].trim();
  }
  return sections;
}
