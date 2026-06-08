// IMKON — emergency-dispatch
//
// Sends the QUEUED SMS notifications for one emergency event. Honesty rules:
//   - No Eskiz credentials  -> mark each as `pending_config` (NEVER `sent`).
//   - EMERGENCY_SMS_DRY_RUN=1 -> record the intended payload, mark `sent` with a
//     `dry-run:` provider_ref, perform NO real send (for safe verification).
//   - Credentials present + not dry-run -> real Eskiz send; status reflects the
//     actual provider response (`sent` or `failed`).
// In-app notifications are already delivered instantly by submit_emergency via
// the notifications table + Realtime, so this function only handles SMS.
//
// Caller must own the event. Secrets are read server-side only and never logged.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

const ESKIZ_BASE = "https://notify.eskiz.uz/api";

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
}

/** Honest, truthful SMS body — a help REQUEST, never a guaranteed dispatch. */
function buildMessage(requesterName: string, lat: number | null, lng: number | null): string {
  const loc =
    lat != null && lng != null
      ? `Joylashuv: https://maps.google.com/?q=${lat},${lng}`
      : "Joylashuv ulashilmadi";
  // Kept deliberately factual: someone has REQUESTED help and listed you.
  return `IMKON: ${requesterName} favqulodda yordam soʻradi va sizni aloqa shaxsi sifatida koʻrsatdi. ${loc}. Iltimos, bogʻlaning yoki zarur boʻlsa 103 ga qoʻngʻiroq qiling.`;
}

async function eskizLogin(email: string, password: string): Promise<string | null> {
  try {
    const form = new FormData();
    form.append("email", email);
    form.append("password", password);
    const res = await fetch(`${ESKIZ_BASE}/auth/login`, { method: "POST", body: form });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.data?.token ?? null;
  } catch {
    return null;
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
  const admin = createClient(supabaseUrl, serviceRoleKey);

  try {
    // 1. Authenticate the caller.
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return json({ error: "Authorization required" }, 401);
    const token = authHeader.replace("Bearer ", "");
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    });
    const { data: { user }, error: authErr } = await userClient.auth.getUser();
    if (authErr || !user) return json({ error: "Invalid authentication" }, 401);

    const body = await req.json().catch(() => ({}));
    const eventId = (body?.event_id ?? "").toString();
    if (!eventId) return json({ error: "event_id is required" }, 400);

    // 2. Verify ownership of the event.
    const { data: ev } = await admin
      .from("emergency_events")
      .select("id, user_id, consented_location, location_lat, location_lng")
      .eq("id", eventId)
      .maybeSingle();
    if (!ev || ev.user_id !== user.id) return json({ error: "event not found" }, 404);

    // 3. Pull the queued SMS notifications for this event.
    const { data: queued } = await admin
      .from("emergency_notifications")
      .select("id, recipient_phone")
      .eq("event_id", eventId)
      .eq("channel", "sms")
      .eq("status", "queued");
    const list = (queued ?? []).filter((n: { recipient_phone?: string }) => n.recipient_phone);

    // 4. Resolve the requester's display name (no PII logged).
    const { data: prof } = await admin
      .from("user_profiles")
      .select("full_name")
      .eq("id", user.id)
      .maybeSingle();
    const requesterName = (prof?.full_name && String(prof.full_name).trim()) || "IMKON foydalanuvchisi";
    const lat = ev.consented_location ? (ev.location_lat ?? null) : null;
    const lng = ev.consented_location ? (ev.location_lng ?? null) : null;
    const message = buildMessage(requesterName, lat, lng);

    const eskizEmail = Deno.env.get("ESKIZ_EMAIL");
    const eskizPassword = Deno.env.get("ESKIZ_PASSWORD");
    const eskizFrom = Deno.env.get("ESKIZ_SENDER") ?? "4546";
    const dryRun = Deno.env.get("EMERGENCY_SMS_DRY_RUN") === "1";

    // 5a. HONEST PENDING — no credentials. Never report a delivery that did not happen.
    if (!eskizEmail || !eskizPassword) {
      if (list.length > 0) {
        await admin
          .from("emergency_notifications")
          .update({ status: "pending_config", error: "eskiz_not_configured" })
          .in("id", list.map((n: { id: string }) => n.id));
      }
      return json({ status: "pending_config", sms_configured: false, dry_run: dryRun, queued: list.length, sent: 0 });
    }

    // 5b. DRY RUN — record intent, send nothing real (safe verification).
    if (dryRun) {
      for (const n of list) {
        await admin
          .from("emergency_notifications")
          .update({ status: "sent", provider_ref: `dry-run:${n.recipient_phone}`, sent_at: new Date().toISOString() })
          .eq("id", n.id);
      }
      return json({ status: "dry_run", sms_configured: true, dry_run: true, queued: list.length, sent: list.length });
    }

    // 5c. REAL SEND — status reflects the actual provider response.
    const eskizToken = await eskizLogin(eskizEmail, eskizPassword);
    if (!eskizToken) {
      if (list.length > 0) {
        await admin
          .from("emergency_notifications")
          .update({ status: "failed", error: "eskiz_auth_failed" })
          .in("id", list.map((n: { id: string }) => n.id));
      }
      return json({ status: "failed", sms_configured: true, dry_run: false, queued: list.length, sent: 0, error: "eskiz_auth_failed" }, 502);
    }

    let sent = 0;
    for (const n of list) {
      try {
        const form = new FormData();
        form.append("mobile_phone", String(n.recipient_phone).replace(/\D/g, ""));
        form.append("message", message);
        form.append("from", eskizFrom);
        const res = await fetch(`${ESKIZ_BASE}/message/sms/send`, {
          method: "POST",
          headers: { Authorization: `Bearer ${eskizToken}` },
          body: form,
        });
        const out = await res.json().catch(() => ({}));
        if (res.ok) {
          sent++;
          await admin
            .from("emergency_notifications")
            .update({ status: "sent", provider_ref: String(out?.id ?? out?.message ?? "sent"), sent_at: new Date().toISOString() })
            .eq("id", n.id);
        } else {
          await admin
            .from("emergency_notifications")
            .update({ status: "failed", error: String(out?.message ?? `http_${res.status}`) })
            .eq("id", n.id);
        }
      } catch (e) {
        await admin
          .from("emergency_notifications")
          .update({ status: "failed", error: e instanceof Error ? e.message : "send_error" })
          .eq("id", n.id);
      }
    }

    return json({ status: "completed", sms_configured: true, dry_run: false, queued: list.length, sent });
  } catch (e) {
    console.error("emergency-dispatch error:", e instanceof Error ? e.message : "unknown");
    return json({ status: "failed", error: "internal_error" }, 500);
  }
});
