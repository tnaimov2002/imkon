import "jsr:@supabase/functions-js/edge-runtime.d.ts";

/**
 * eimzo-sign — E-IMZO digital signing request handler (HONEST).
 *
 * This implements the REAL flow shape for Uzbekistan's E-IMZO (PKCS#7) signing
 * service. It NEVER fabricates a signature.
 *
 *   - The client computes a REAL SHA-256 of the uploaded document (crypto.subtle)
 *     and POSTs { documentHash, certificateRef, formId, fileName }.
 *   - This function verifies the caller's JWT, then:
 *       * If EIMZO_API_KEY (+ EIMZO_API_URL) is configured, it forwards the hash
 *         + certificate reference to the government E-IMZO signing service and
 *         relays the real PKCS#7 result.
 *       * If NOT configured, it returns { configured:false, status:
 *         'pending_accreditation' } so the UI can show an HONEST "pending
 *         government accreditation" state — no fake signature, no fake cert.
 *   - In BOTH cases it durably records the signing ATTEMPT/result against the
 *     user's doc_user_forms row (service role) and writes a defensive audit row,
 *     so the client reads a real persisted record rather than synthesizing one.
 *
 * Request:  { documentHash: string(64 hex), certificateRef?: string,
 *             formId?: string(uuid), fileName?: string, filePath?: string }
 * Response (configured):    { configured:true, status:'signed', signatureHash,
 *                             signedAt, persisted, formId }
 * Response (unconfigured):  { configured:false, status:'pending_accreditation',
 *                             documentHash, persisted, formId, message }
 */

import { createClient } from "jsr:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};
const JSON_HEADERS = { "Content-Type": "application/json", ...CORS };

const HEX64 = /^[0-9a-f]{64}$/i;

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}

interface SignBody {
  documentHash?: string;
  certificateRef?: string;
  formId?: string;
  fileName?: string;
  filePath?: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: CORS });
  }
  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return json({ error: "Authorization required" }, 401);
    }
    const token = authHeader.replace("Bearer ", "");

    let body: SignBody;
    try {
      body = (await req.json()) as SignBody;
    } catch {
      return json({ error: "Invalid JSON body" }, 400);
    }

    // ── Validate the document hash (must be a real SHA-256 hex digest) ──
    const documentHash = (body.documentHash ?? "").trim().toLowerCase();
    if (!HEX64.test(documentHash)) {
      return json({ error: "documentHash must be a 64-char SHA-256 hex digest" }, 400);
    }
    const certificateRef = (body.certificateRef ?? "").toString().slice(0, 256);
    const fileName = (body.fileName ?? "").toString().slice(0, 512);
    const filePath = (body.filePath ?? "").toString().slice(0, 1024);
    const formId = (body.formId ?? "").toString().slice(0, 64);

    // ── Verify caller identity with their own token (RLS-scoped client) ──
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    });
    const { data: { user }, error: authError } = await userClient.auth.getUser();
    if (authError || !user) {
      return json({ error: "Invalid authentication" }, 401);
    }

    // ── Service-role client for durable persistence + audit (bypasses RLS) ──
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const admin = serviceKey ? createClient(supabaseUrl, serviceKey) : null;

    // ── Call the government E-IMZO service ONLY when configured ──
    const eimzoApiKey = Deno.env.get("EIMZO_API_KEY");
    const eimzoApiUrl = Deno.env.get("EIMZO_API_URL");
    const configured = Boolean(eimzoApiKey && eimzoApiUrl);

    let status = "pending_accreditation";
    let signatureHash: string | null = null;
    let signaturePkcs7: string | null = null;
    let providerError: string | null = null;
    const signedAt = new Date().toISOString();

    if (configured) {
      try {
        const res = await fetch(eimzoApiUrl!, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${eimzoApiKey}`,
          },
          body: JSON.stringify({
            documentHash,
            certificate: certificateRef,
            hashAlgorithm: "SHA-256",
          }),
        });
        if (res.ok) {
          const data = await res.json().catch(() => ({} as Record<string, unknown>));
          // Relay ONLY a real signature returned by the government service.
          const pkcs7 = (data.pkcs7 ?? data.signature ?? null) as string | null;
          if (pkcs7) {
            signaturePkcs7 = pkcs7;
            signatureHash = (data.signatureHash ?? null) as string | null;
            status = "signed";
          } else {
            status = "failed";
            providerError = "E-IMZO service returned no signature";
          }
        } else {
          status = "failed";
          providerError = `E-IMZO service responded ${res.status}`;
        }
      } catch (e) {
        status = "failed";
        providerError = `E-IMZO service unreachable: ${String(e)}`;
      }
    }

    // ── Durably record the signing attempt/result on the user's form row ──
    // We store into doc_user_forms.attachments[] (jsonb) so the client reads a
    // real persisted record. NEVER fabricate a signature — when unconfigured the
    // stored status is honestly 'pending_accreditation'.
    let persisted = false;
    let resolvedFormId = formId || null;

    const attachmentEntry = {
      kind: "eimzo_signature",
      document_hash: documentHash,
      hash_algorithm: "SHA-256",
      certificate_ref: certificateRef || null,
      file_name: fileName || null,
      file_path: filePath || null,
      status, // 'pending_accreditation' | 'signed' | 'failed'
      configured,
      signature_hash: signatureHash,
      signature_pkcs7: signaturePkcs7,
      provider_error: providerError,
      requested_at: signedAt,
    };

    if (admin) {
      try {
        if (resolvedFormId) {
          // Append to an existing owned form's attachments.
          const { data: existing, error: selErr } = await admin
            .from("doc_user_forms")
            .select("id, attachments")
            .eq("id", resolvedFormId)
            .eq("user_id", user.id)
            .maybeSingle();
          if (!selErr && existing) {
            const prev = Array.isArray(existing.attachments) ? existing.attachments : [];
            const { error: updErr } = await admin
              .from("doc_user_forms")
              .update({
                attachments: [...prev, attachmentEntry],
                submission_method: "eimzo",
                updated_at: signedAt,
              })
              .eq("id", resolvedFormId)
              .eq("user_id", user.id);
            persisted = !updErr;
          }
        }
        if (!persisted) {
          // Create a standalone signing record (no template — pure signature log).
          const { data: inserted, error: insErr } = await admin
            .from("doc_user_forms")
            .insert({
              user_id: user.id,
              template_id: null,
              filled_data: { eimzo_document: fileName || null },
              attachments: [attachmentEntry],
              status: status === "signed" ? "completed" : "pending",
              submission_method: "eimzo",
            })
            .select("id")
            .single();
          if (!insErr && inserted) {
            persisted = true;
            resolvedFormId = inserted.id as string;
          }
        }
      } catch (e) {
        console.error("eimzo-sign persistence error:", e);
      }

      // Defensive audit row (write-only trail). Never block the response on it.
      try {
        await admin.schema("audit").from("log").insert({
          user_id: user.id,
          action: "eimzo_sign_request",
          resource_type: "doc_user_forms",
          resource_id: resolvedFormId,
          changes: {
            document_hash: documentHash,
            status,
            configured,
            certificate_ref: certificateRef || null,
          },
        });
      } catch (e) {
        console.error("eimzo-sign audit insert error:", e);
      }
    }

    if (!configured) {
      return json({
        configured: false,
        status: "pending_accreditation",
        documentHash,
        formId: resolvedFormId,
        persisted,
        message:
          "E-IMZO government signing service is not yet connected. Your document " +
          "hash and signing request have been recorded; the binding signature " +
          "will be completed after government accreditation.",
      });
    }

    return json({
      configured: true,
      status,
      documentHash,
      signatureHash,
      signedAt,
      formId: resolvedFormId,
      persisted,
      ...(providerError ? { error: providerError } : {}),
    });
  } catch (error) {
    console.error("eimzo-sign error:", error);
    return json({ error: "Internal server error", details: String(error) }, 500);
  }
});
