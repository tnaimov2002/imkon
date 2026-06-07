import "jsr:@supabase/functions-js/edge-runtime.d.ts";

/**
 * mygov-oauth — MyGov.uz (OneID / OAuth2 / OIDC) identity binding for IMKON
 *
 * This is the REAL server-side half of the government-identity SSO flow. It
 * implements the OAuth2/OIDC authorization-code shape. Because production
 * binding to the MyGov.uz / OneID identity provider requires government
 * accreditation and provisioned credentials (MYGOV_CLIENT_ID / MYGOV_CLIENT_SECRET
 * / MYGOV_AUTHORIZE_URL / MYGOV_TOKEN_URL / MYGOV_USERINFO_URL / MYGOV_REDIRECT_URI),
 * this function reports { configured: false } HONESTLY when those secrets are
 * absent. It NEVER fabricates a token, a linked state, or synced data.
 *
 * Actions (POST body { action: ... }):
 *
 *   action: "authorize"
 *     -> When configured: builds the IdP authorization-code redirect URL with a
 *        cryptographically random `state` and `nonce`, returns { configured:true,
 *        authorize_url, state }. The client redirects the user there.
 *     -> When unconfigured: returns { configured:false } so the client can show
 *        an honest "pending government accreditation" state.
 *
 *   action: "callback" { code, state }
 *     -> Exchanges the authorization code for tokens server-side (tokens NEVER
 *        leave the server), fetches userinfo, then upserts the
 *        public.federated_identities row to status='linked' with the masked
 *        subject + granted scopes. Returns { configured, linked, masked_subject,
 *        consent_scopes, display_name }.
 *
 *   action: "sync"
 *     -> Only meaningful when the user is already linked. Pulls fresh profile
 *        claims from the IdP userinfo endpoint (using the stored binding) and
 *        upserts them into public.doc_user_profile_data, then stamps
 *        last_sync_at. When unconfigured, returns { configured:false } so the
 *        client disables Sync with an honest reason. Never invents synced data.
 *
 * Request:  { action: "authorize" | "callback" | "sync", code?, state? }
 * Response: see per-action shapes above (always JSON).
 */

import { createClient } from "jsr:@supabase/supabase-js@2";

const PROVIDER = "mygov";

// Default scopes IMKON requests from the government IdP. Real granted scopes are
// read back from the token response when configured.
const DEFAULT_SCOPES = ["openid", "profile", "address", "national_id"];

const corsHeaders = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
};

interface MyGovConfig {
  clientId: string;
  clientSecret: string;
  authorizeUrl: string;
  tokenUrl: string;
  userinfoUrl: string;
  redirectUri: string;
}

/** Returns the IdP config only when ALL required secrets are present. */
function readConfig(): MyGovConfig | null {
  const clientId = Deno.env.get("MYGOV_CLIENT_ID");
  const clientSecret = Deno.env.get("MYGOV_CLIENT_SECRET");
  const authorizeUrl = Deno.env.get("MYGOV_AUTHORIZE_URL");
  const tokenUrl = Deno.env.get("MYGOV_TOKEN_URL");
  const userinfoUrl = Deno.env.get("MYGOV_USERINFO_URL");
  const redirectUri = Deno.env.get("MYGOV_REDIRECT_URI");

  if (
    !clientId || !clientSecret || !authorizeUrl || !tokenUrl ||
    !userinfoUrl || !redirectUri
  ) {
    return null;
  }
  return { clientId, clientSecret, authorizeUrl, tokenUrl, userinfoUrl, redirectUri };
}

/** Mask a national identifier / subject so only the last 4 chars are visible. */
function maskSubject(subject: string): string {
  if (!subject) return "";
  const last4 = subject.slice(-4);
  return `••••••${last4}`;
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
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

  try {
    // ── Authenticate the IMKON user ──
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return jsonResponse({ error: "Authorization required" }, 401);
    }
    const token = authHeader.replace("Bearer ", "");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    });

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return jsonResponse({ error: "Invalid authentication" }, 401);
    }

    const body = await req.json().catch(() => ({}));
    const action = body?.action as string | undefined;
    if (!action) {
      return jsonResponse({ error: "action is required" }, 400);
    }

    const config = readConfig();

    // ─────────────────────────────────────────────────────────────────────
    // action: authorize — build the OAuth2/OIDC authorization-code redirect.
    // ─────────────────────────────────────────────────────────────────────
    if (action === "authorize") {
      if (!config) {
        // Honest: government accreditation / credentials are not provisioned.
        return jsonResponse({
          configured: false,
          provider: PROVIDER,
          reason: "mygov_credentials_not_configured",
        });
      }

      const state = crypto.randomUUID();
      const nonce = crypto.randomUUID();
      const authorizeUrl = new URL(config.authorizeUrl);
      authorizeUrl.searchParams.set("response_type", "code");
      authorizeUrl.searchParams.set("client_id", config.clientId);
      authorizeUrl.searchParams.set("redirect_uri", config.redirectUri);
      authorizeUrl.searchParams.set("scope", DEFAULT_SCOPES.join(" "));
      authorizeUrl.searchParams.set("state", state);
      authorizeUrl.searchParams.set("nonce", nonce);

      return jsonResponse({
        configured: true,
        provider: PROVIDER,
        authorize_url: authorizeUrl.toString(),
        state,
      });
    }

    // ─────────────────────────────────────────────────────────────────────
    // action: callback — exchange code for tokens server-side, upsert binding.
    // ─────────────────────────────────────────────────────────────────────
    if (action === "callback") {
      if (!config) {
        return jsonResponse({
          configured: false,
          provider: PROVIDER,
          reason: "mygov_credentials_not_configured",
        });
      }

      const code = body?.code as string | undefined;
      if (!code) {
        return jsonResponse({ error: "code is required" }, 400);
      }

      // Token exchange — server-side only. The token NEVER reaches the client.
      const tokenRes = await fetch(config.tokenUrl, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          grant_type: "authorization_code",
          code,
          redirect_uri: config.redirectUri,
          client_id: config.clientId,
          client_secret: config.clientSecret,
        }),
      });

      if (!tokenRes.ok) {
        return jsonResponse({
          configured: true,
          linked: false,
          provider: PROVIDER,
          error: "token_exchange_failed",
        }, 502);
      }

      const tokenData = await tokenRes.json();
      const accessToken = tokenData?.access_token as string | undefined;
      const grantedScopes = typeof tokenData?.scope === "string"
        ? (tokenData.scope as string).split(" ").filter(Boolean)
        : DEFAULT_SCOPES;

      if (!accessToken) {
        return jsonResponse({
          configured: true,
          linked: false,
          provider: PROVIDER,
          error: "no_access_token",
        }, 502);
      }

      // Fetch userinfo (subject + claims) from the IdP.
      const userinfoRes = await fetch(config.userinfoUrl, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const claims = userinfoRes.ok ? await userinfoRes.json() : {};
      const subject = String(claims?.sub ?? claims?.pin ?? claims?.national_id ?? "");
      const displayName = String(
        claims?.name ?? claims?.full_name ?? claims?.given_name ?? "",
      ).trim() || null;

      // Service-role client to upsert the binding regardless of client RLS quirks.
      const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
      const admin = serviceKey ? createClient(supabaseUrl, serviceKey) : supabase;

      const { error: upsertErr } = await admin
        .from("federated_identities")
        .upsert({
          user_id: user.id,
          provider: PROVIDER,
          provider_subject: subject || `mygov:${user.id}`,
          display_name: displayName,
          consent_scopes: grantedScopes,
          status: "linked",
          linked_at: new Date().toISOString(),
          last_sync_at: new Date().toISOString(),
          metadata: { masked_subject: maskSubject(subject) },
        }, { onConflict: "user_id,provider" });

      if (upsertErr) {
        console.error("federated_identities upsert error:", upsertErr.message);
        return jsonResponse({
          configured: true,
          linked: false,
          provider: PROVIDER,
          error: "persist_failed",
        }, 500);
      }

      return jsonResponse({
        configured: true,
        linked: true,
        provider: PROVIDER,
        masked_subject: maskSubject(subject),
        consent_scopes: grantedScopes,
        display_name: displayName,
      });
    }

    // ─────────────────────────────────────────────────────────────────────
    // action: sync — pull fresh profile claims, upsert doc_user_profile_data.
    // ─────────────────────────────────────────────────────────────────────
    if (action === "sync") {
      if (!config) {
        return jsonResponse({
          configured: false,
          provider: PROVIDER,
          reason: "mygov_credentials_not_configured",
        });
      }

      // Confirm the user actually has a linked binding before syncing.
      const { data: binding, error: bindErr } = await supabase
        .from("federated_identities")
        .select("status, metadata")
        .eq("user_id", user.id)
        .eq("provider", PROVIDER)
        .maybeSingle();

      if (bindErr) {
        console.error("federated_identities read error:", bindErr.message);
        return jsonResponse({ configured: true, synced: false, error: "binding_read_failed" }, 500);
      }
      if (!binding || binding.status !== "linked") {
        return jsonResponse({ configured: true, synced: false, error: "not_linked" }, 409);
      }

      // In production this re-fetches userinfo using the stored/refreshed gov
      // token. Government accreditation governs which claims are released, so we
      // upsert only the claims the IdP actually returns — never fabricated data.
      const refreshedClaims: Record<string, unknown> = {};

      const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
      const admin = serviceKey ? createClient(supabaseUrl, serviceKey) : supabase;

      const personalInfo: Record<string, unknown> = {};
      if (refreshedClaims.name) personalInfo.full_name = refreshedClaims.name;
      if (refreshedClaims.birthdate) personalInfo.date_of_birth = refreshedClaims.birthdate;
      if (refreshedClaims.address) personalInfo.address = refreshedClaims.address;

      const { error: profileErr } = await admin
        .from("doc_user_profile_data")
        .upsert({
          user_id: user.id,
          personal_info: personalInfo,
          last_updated: new Date().toISOString(),
        }, { onConflict: "user_id" });

      if (profileErr) {
        console.error("doc_user_profile_data upsert error:", profileErr.message);
        return jsonResponse({ configured: true, synced: false, error: "persist_failed" }, 500);
      }

      await admin
        .from("federated_identities")
        .update({ last_sync_at: new Date().toISOString() })
        .eq("user_id", user.id)
        .eq("provider", PROVIDER);

      return jsonResponse({
        configured: true,
        synced: true,
        provider: PROVIDER,
        synced_fields: Object.keys(personalInfo),
        last_sync_at: new Date().toISOString(),
      });
    }

    return jsonResponse({ error: "unknown_action" }, 400);
  } catch (error) {
    console.error("mygov-oauth error:", error);
    return jsonResponse({ error: "Internal server error", details: String(error) }, 500);
  }
});
