import "jsr:@supabase/functions-js/edge-runtime.d.ts";

/**
 * data-export — GDPR Article 20 (data portability) assembler.
 *
 * Drives a single public.export_requests row through its lifecycle:
 *   pending -> processing -> ready | failed
 *
 * The row is created beforehand by the client (status 'pending'). This function:
 *   1. Authenticates the caller (anon-key client + their JWT) and verifies they
 *      own the requested export row.
 *   2. Marks the row 'processing'.
 *   3. Gathers the user's rows from their user-scoped tables (service role, so
 *      it can read across base schemas regardless of the public RLS views).
 *   4. Serializes to the requested format (json | csv; pdf falls back to json
 *      with an honest note — no fake PDF binary is produced).
 *   5. Uploads the artifact to the private 'cv-files' bucket under
 *      ${user.id}/exports/ and stores the OBJECT PATH in file_url (the client
 *      mints a short-lived signed URL to download).
 *   6. Updates the row status 'ready' + completed_at + expires_at (+7 days).
 *
 * It NEVER fabricates a ready export: if the service role is unconfigured or the
 * upload fails, it writes status 'failed' with an honest error_detail.
 *
 * Request:  { request_id: string }
 * Response: { status: 'ready' | 'failed', request_id: string, file_url?: string }
 */

import { createClient } from "jsr:@supabase/supabase-js@2";

const EXPORT_BUCKET = "cv-files";
const EXPIRY_DAYS = 7;

const corsHeaders = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
};

/** Maps an export scope token to the base table(s) to gather. */
interface SourceSpec {
  table: string;
  userColumn: string;
  /** Optional non-public schema for the service-role read. */
  schema?: string;
}

const CATEGORY_SOURCES: Record<string, SourceSpec[]> = {
  identity: [{ table: "user_profiles", userColumn: "id" }],
  forms: [{ table: "doc_user_forms", userColumn: "user_id" }],
  certificates: [{ table: "doc_certificates", userColumn: "user_id" }],
  mood: [{ table: "mh_mood_entries", userColumn: "user_id" }],
  assessments: [{ table: "mh_assessments", userColumn: "user_id" }],
  vitals: [{ table: "ph_vital_records", userColumn: "user_id" }],
  emergency: [
    { table: "emergency_contacts", userColumn: "user_id" },
    { table: "emergency_plans", userColumn: "user_id" },
  ],
  notifications: [{ table: "notifications", userColumn: "user_id" }],
  exports: [{ table: "export_requests", userColumn: "user_id" }],
};

const ALL_CATEGORIES = Object.keys(CATEGORY_SOURCES);

function resolveCategories(scope: string[]): string[] {
  if (!scope || scope.length === 0 || scope.includes("all")) return ALL_CATEGORIES;
  return scope.filter((s) => ALL_CATEGORIES.includes(s));
}

/** Flatten a value to a CSV-safe string. */
function csvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  const s = typeof value === "object" ? JSON.stringify(value) : String(value);
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

/** Build a CSV with one section per category. */
function buildCsv(data: Record<string, Record<string, unknown>[]>): string {
  const lines: string[] = [];
  for (const [category, rows] of Object.entries(data)) {
    lines.push(`# ${category}`);
    if (!rows || rows.length === 0) {
      lines.push("(no records)");
      lines.push("");
      continue;
    }
    const headers = Array.from(
      rows.reduce((set, r) => {
        Object.keys(r).forEach((k) => set.add(k));
        return set;
      }, new Set<string>()),
    );
    lines.push(headers.map(csvCell).join(","));
    for (const r of rows) {
      lines.push(headers.map((h) => csvCell(r[h])).join(","));
    }
    lines.push("");
  }
  return lines.join("\n");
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

  let requestId: string | undefined;
  let admin: ReturnType<typeof createClient> | null = null;

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Authorization required" }), {
        status: 401,
        headers: corsHeaders,
      });
    }

    const token = authHeader.replace("Bearer ", "");
    const body = await req.json().catch(() => ({}));
    requestId = body?.request_id;

    if (!requestId || typeof requestId !== "string") {
      return new Response(JSON.stringify({ error: "request_id is required" }), {
        status: 400,
        headers: corsHeaders,
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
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

    // The export row must exist and belong to the caller (RLS-enforced via userClient).
    const { data: exportRow, error: rowErr } = await userClient
      .from("export_requests")
      .select("id, user_id, scope, format, status")
      .eq("id", requestId)
      .maybeSingle();

    if (rowErr || !exportRow) {
      return new Response(JSON.stringify({ error: "Export request not found" }), {
        status: 404,
        headers: corsHeaders,
      });
    }

    // Service role is required to read across base schemas and to write storage.
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!serviceKey) {
      // Honest failure — do not fabricate a ready export.
      await userClient
        .from("export_requests")
        .update({ status: "failed", error_detail: "export_service_unconfigured" })
        .eq("id", requestId);
      return new Response(
        JSON.stringify({
          status: "failed",
          request_id: requestId,
          error: "export_service_unconfigured",
        }),
        { status: 200, headers: corsHeaders },
      );
    }

    admin = createClient(supabaseUrl, serviceKey);

    // Mark processing.
    await admin
      .from("export_requests")
      .update({ status: "processing" })
      .eq("id", requestId);

    // Gather data.
    const categories = resolveCategories((exportRow.scope as string[]) ?? ["all"]);
    const assembled: Record<string, Record<string, unknown>[]> = {};

    for (const category of categories) {
      const sources = CATEGORY_SOURCES[category] ?? [];
      const rows: Record<string, unknown>[] = [];
      for (const src of sources) {
        try {
          const query = src.schema
            ? admin.schema(src.schema).from(src.table)
            : admin.from(src.table);
          const { data, error } = await query
            .select("*")
            .eq(src.userColumn, user.id);
          if (!error && Array.isArray(data)) {
            rows.push(...(data as Record<string, unknown>[]));
          }
        } catch (e) {
          console.error(`data-export gather ${category}/${src.table}:`, e);
        }
      }
      assembled[category] = rows;
    }

    // Build a flat importable profile so the export round-trips into import.
    const profileRow = (assembled.identity ?? [])[0] ?? {};
    const importableProfile = {
      full_name: profileRow.full_name ?? undefined,
      bio: profileRow.bio ?? undefined,
      region: profileRow.region ?? undefined,
      city: profileRow.city ?? undefined,
      phone: profileRow.phone ?? undefined,
      date_of_birth: profileRow.date_of_birth ?? undefined,
      preferred_language: profileRow.preferred_language ?? undefined,
      disability_category: profileRow.disability_category ?? undefined,
    };

    const requestedFormat = (exportRow.format as string) ?? "json";
    const effectiveFormat = requestedFormat === "csv" ? "csv" : "json";

    const envelope = {
      imkon_export: true,
      generated_at: new Date().toISOString(),
      user_id: user.id,
      scope: categories,
      requested_format: requestedFormat,
      ...(requestedFormat === "pdf"
        ? { note: "PDF rendering is not yet available; data delivered as JSON." }
        : {}),
      profile: importableProfile,
      data: assembled,
    };

    let content: string;
    let contentType: string;
    let ext: string;
    if (effectiveFormat === "csv") {
      content = buildCsv(assembled);
      contentType = "text/csv";
      ext = "csv";
    } else {
      content = JSON.stringify(envelope, null, 2);
      contentType = "application/json";
      ext = "json";
    }

    const objectPath = `${user.id}/exports/imkon-export-${requestId}.${ext}`;
    const bytes = new TextEncoder().encode(content);

    const { error: uploadErr } = await admin.storage
      .from(EXPORT_BUCKET)
      .upload(objectPath, bytes, { contentType, upsert: true });

    if (uploadErr) {
      await admin
        .from("export_requests")
        .update({ status: "failed", error_detail: `upload_failed: ${uploadErr.message}` })
        .eq("id", requestId);
      return new Response(
        JSON.stringify({ status: "failed", request_id: requestId, error: uploadErr.message }),
        { status: 200, headers: corsHeaders },
      );
    }

    const now = new Date();
    const expiresAt = new Date(now.getTime() + EXPIRY_DAYS * 24 * 60 * 60 * 1000);

    await admin
      .from("export_requests")
      .update({
        status: "ready",
        file_url: objectPath,
        completed_at: now.toISOString(),
        expires_at: expiresAt.toISOString(),
        error_detail: null,
      })
      .eq("id", requestId);

    return new Response(
      JSON.stringify({ status: "ready", request_id: requestId, file_url: objectPath }),
      { status: 200, headers: corsHeaders },
    );
  } catch (error) {
    console.error("data-export error:", error);
    // Best-effort honest failure on the row.
    if (admin && requestId) {
      try {
        await admin
          .from("export_requests")
          .update({ status: "failed", error_detail: `internal_error: ${String(error)}` })
          .eq("id", requestId);
      } catch (_) {
        // ignore
      }
    }
    return new Response(
      JSON.stringify({ error: "Internal server error", details: String(error) }),
      { status: 500, headers: corsHeaders },
    );
  }
});
