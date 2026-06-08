# IMKON — Emergency Response Path: Build & Verification Report

**Date:** 2026-06-08
**Scope:** Redesign + build of the emergency response path so the beacon does
something **real, honest, and safe** instead of writing into an unmonitored
table while implying help is coming.
**Constraints honoured:** additive-only, zero-deletion, zero-regression; honest
under failure; consent + privacy; distress-grade accessibility; verified without
sending real SMS or paging responders; all test data removed to zero residue.

---

## 1. The fix, in one line

Before: the beacon persisted an `assistance_requests` row and said "request
received," but **no human was notified and no response was guaranteed.** Now:
the **first, largest, always-visible action is a one-tap call to real emergency
services**, and pressing the beacon sends a **real** alert to the user's own
pre-registered trusted contacts (SMS + in-app), with a **truthful** live status
loop — never claiming a dispatch that has not happened.

---

## 2. What was built (tiered, owner-gated, safe-by-default)

### Tier 0 — always-on safe baseline (shipped ON)
- **`EmergencyCallFirst`** — the real national numbers (103 ambulance, 102
  police, 101 fire, 1050 MES, 1187 mental-health) as large one-tap `tel:` links,
  shown on the beacon, **on success and on failure alike**. Copy states plainly
  that IMKON is **not** a replacement for the emergency services.
- Strictly honest status copy; consented location; full event audit logging.
  With only Tier 0 the platform is already honest and useful.

### Tier 1 — trusted-contact escalation (shipped ON; SMS honest-pending until creds)
- **`EmergencyBeacon`** — confirm-gated (a stray tap cannot fire). On confirm it
  calls `submit_emergency`, which (a) creates an `emergency_events` row, (b)
  mirrors the existing operator `assistance_requests` insert, and (c) fans out to
  the user's active contacts. Honest under failure: on error it re-surfaces the
  real numbers and never reports success.
- **`emergency-dispatch`** edge function — sends SMS via **Eskiz** when
  configured; with no credentials it marks each notification `pending_config`
  (**never `sent`**); `EMERGENCY_SMS_DRY_RUN=1` records intent without sending.
  **In-app alerts are real now** (a `notifications` row per contact-user →
  Realtime bell + deep link).
- **`EmergencyStatusTracker`** — live, truthful status from real DB state: "sent
  to N", "seen by X", "X is responding", "marked resolved by X"; a client-side
  **"call 103 now"** re-prompt (reliable fallback); a persistent **"I'm safe"**
  cancel.
- **`EmergencyContactsManager` + `EmergencyConsent`** — add/edit/remove contacts,
  one-tap **import from family (Oila)**, record informed consent; the consent
  disclosure states exactly what the feature does and **does not** do.
- **`EmergencyRespondPage`** (`/dashboard/emergency/respond/:eventId`) — the SMS
  + in-app deep-link target. RLS only lets an assigned recipient read the event.
  Only an explicit **"I am responding"** makes the requester's status say so.

### Tier 2 — responder network (scaffolding shipped DISABLED, per-region gated)
- **`EmergencyOperatorDashboard`** — shows an honest "responder network not
  active in your region" state until `emergency_region_config.tier2_enabled` is
  true for a genuinely staffed, trained, consenting on-call rota. The
  `emergency_responder_rota` table exists; no region is enabled by default.

---

## 3. Data model (additive, RLS-scoped from day one)

All in the `public` schema (directly PostgREST-exposed), RLS enabled with
policies in the same migration; recursion avoided via SECURITY DEFINER helpers.

| Object | Purpose | RLS |
|---|---|---|
| `emergency_contacts` *(extended, not replaced)* | +`contact_user_id`, `priority`, `source_network`, `notify_channels`, `is_active`, `consent_to_notify`, `consent_recorded_at` | owner `auth.uid() = user_id` (unchanged) |
| `emergency_events` | the help request + lifecycle + consented location | owner full; **recipient read** via `is_emergency_event_recipient()` |
| `emergency_notifications` | per-recipient delivery truth (sms/in_app) | event owner full; recipient reads own |
| `emergency_acknowledgments` | seen / responding / resolved | event owner reads; responder manages own |
| `emergency_responder_rota` *(Tier 2)* | on-call rota | responder manages own |
| `emergency_region_config` | per-region tier gating + timeouts (`tier2_enabled` default **false**) | authenticated read |

RPCs (SECURITY DEFINER, pinned `search_path`, **anon execute revoked**):
`submit_emergency`, `acknowledge_emergency`, `cancel_emergency`,
`process_emergency_escalations`. Indexes on every FK and `(user_id, status)`.
**Advisors: 0 ERROR**; the emergency objects carry only the platform-standard
`security_definer_function` WARN (same as every other IMKON RPC).

Migrations (reversible) in `supabase/migrations/`:
`20260608000100_emergency_response_core_schema.sql`,
`…000200_emergency_response_rpcs_and_escalation.sql`,
`…000300_emergency_response_enable_cron_escalation.sql`,
`…000400_emergency_response_revoke_anon_execute.sql`.

---

## 4. Escalation state machine + timeouts

`draft → submitted → notifying → delivered → acknowledged → responding →
resolved`, plus `cancelled` (self-safe) and `expired_unanswered`.

- **Server-side**: `process_emergency_escalations()` (pure SQL, no outbound
  dependency) is scheduled by **pg_cron every minute**. Overdue, unanswered
  events re-arm (`escalation_level++`, deadline pushed, `prompt_call_103 = true`)
  and expire to `expired_unanswered` past the total window. Defaults: 120 s
  notify timeout, 900 s total window (owner-configurable).
- **Reliable fallback**: the status view also computes the "call 103 now"
  re-prompt from the event deadlines on a 1-second clock, so the prompt works
  even if the cron job is disabled.

---

## 5. Honest-copy taxonomy (§7) — localized in all 4 locales (uz / uz-cyrl / ru / en, 119-key parity)

- **Allowed / required:** "Call 103 now" (always one tap), "Request logged",
  "Sent to N contacts — waiting for someone to respond", "X has seen your
  request", "X is responding" (explicit accept only), "No one has responded yet
  — call 103 now", "Marked resolved by X", "You marked yourself safe."
- **Forbidden (verified absent in code + all locales):** "Help is on the way",
  "Responders dispatched", "Volunteers notified", or any phrasing implying
  guaranteed rescue.

---

## 6. Verification — hard evidence, no real SMS, no responders paged

**Run mode:** DB-layer (role-simulated RLS) + function-layer (authenticated
REST/edge invokes) + browser UI (Playwright). Two throwaway users were seeded
(requester **R**, contact **C**), then deleted.

| # | Assertion | Verdict | Evidence |
|---|---|---|---|
| EV1 | Beacon submit persists a real event + operator mirror | **PASS** | `submit_emergency` (R) → event `notifying`, `consented_location=true`, location attached, `assistance_request` mirror `emergency/urgent/open`, `queued_count=2`. |
| EV2 | Fan-out queues SMS + in-app; in-app alert is real now | **PASS** | `emergency_notifications`: sms `queued` (has phone) + in_app `queued` to C; a real `public.notifications` row delivered to C with the responder deep-link. |
| EV3 | SMS is honest-pending without a provider key | **PASS** | `emergency-dispatch` (R) → `{status: pending_config, sms_configured: false, sent: 0}`; the sms notification became `pending_config / eskiz_not_configured` — **never `sent`.** |
| EV4 | Edge fn enforces auth + ownership | **PASS** | no-auth → **401**; as non-owner C → **404**. |
| EV5 | Acknowledgment loop is truthful | **PASS** | C `acknowledge_emergency('responding')` → event `responding`, ack row, and a truthful "X is responding" notification to owner R. |
| EV6 | Cross-user reads denied at the DB layer | **PASS** | Role-simulated non-recipient: reads of the event **and** its notifications both returned **0 rows**. Recipient C read = 1 row. |
| EV7 | Escalation re-arms + re-surfaces 103, expires unanswered | **PASS** | `process_emergency_escalations()`: within-window event → `escalation_level 1`, `prompt_call_103=true`, deadline pushed future; past-expiry event → `expired_unanswered`. |
| EV8 | UI renders honestly (Tier 0 + gate + no false copy) | **PASS** | Playwright `e2e/emergency/` (4 passed / 1 live-gated): real `tel:103/1187/102` first; beacon confirm-gate; contacts manager present; **zero** "responders dispatched / help is on the way / volunteers notified" copy. |
| EV9 | No regression to the existing crisis flow | **PASS** | `submit_social_request` + `assistance_requests` untouched; `HelpBeacon` / `EmergencyContactsList` files retained; typecheck 0, eslint 0, build green. |

**Cleanup:** all test rows + both users deleted; re-verified **0 residue** across
events / notifications / acks / contacts / assistance_requests mirror / auth
users / escalation test events. Production data never touched.

**Re-runnable suite:** `e2e/emergency/emergency.spec.ts` (live submit gated
behind `EMERGENCY_LIVE=1`; SMS stays honest-pending or set
`EMERGENCY_SMS_DRY_RUN=1` on the function for dry-run).

---

## 7. OWNER DECISIONS (set these — defaults are the safe state)

These are founder/operational calls. They are implemented as configuration with
safe defaults; nothing here is silently assumed.

| Decision | Current default | What to set / do |
|---|---|---|
| **Tier enablement** | Tier 0 **ON**, Tier 1 **ON** (SMS honest-pending), Tier 2 **OFF** everywhere | Keep Tier 2 off until a region is genuinely staffed. |
| **Eskiz SMS credentials** | absent → SMS is honest-pending (`pending_config`) | Set `ESKIZ_EMAIL`, `ESKIZ_PASSWORD` (optional `ESKIZ_SENDER`) as function secrets to enable real SMS. Until then, in-app alerts still work. |
| **Dry-run for testing** | off | Set `EMERGENCY_SMS_DRY_RUN=1` on the function to exercise the send path without real SMS. |
| **Escalation timeouts** | notify 120 s, total window 900 s | Adjust `emergency_region_config` (`notify_timeout_seconds`, `total_window_seconds`). |
| **Per-region Tier 2 readiness** | all regions `tier2_enabled = false` | Set `tier2_enabled = true` for a region **only** once it has a real, trained, consenting, staffed on-call rota; populate `emergency_responder_rota`. |
| **Default emergency number per type** | 103 prompted globally; 1187 shown for mental-health | Confirm mapping (medical→103, psychological→1187, safety→102). |
| **Terms of Service / legal** | the in-product consent screen states IMKON is not an emergency service | Obtain legal review of the ToS / disclaimer language for your jurisdiction. |
| **Push notifications** | not wired (depends on the service worker) | Out of scope here; the integration point exists for when the SW ships. |
| **Buddy/Chapter contact linking** | family (Oila) import + manual entry shipped | Optional follow-up: let users also pick contacts directly from Buddy / Chapter coordinators. |

---

## 8. Definition of Done

- [x] The beacon's first, always-visible action is a one-tap call to the correct
  real number — on success and failure paths alike.
- [x] No copy anywhere claims a response that is not verifiably happening.
- [x] Tier 1 notifies real contacts (in-app now; SMS via Eskiz or honest-pending)
  with a working acknowledgment loop and timeout escalation that re-surfaces 103.
- [x] Tier 2 scaffolding exists but is **disabled** and per-region gated;
  "responding" is reachable only via an explicit responder accept.
- [x] Every new table has RLS verified by role-simulation; location + consent
  handled privately.
- [x] Distress-grade accessibility met; all strings localized in 4 locales.
- [x] Verified with hard evidence without sending real SMS or paging responders;
  test data cleaned to zero residue.
- [x] Zero regressions; nothing deleted or broken; existing crisis flow intact.
- [x] This report delivered with the OWNER DECISIONS section.

**Bottom line:** the platform now helps users reach **real** help first, sends a
**real** alert to their **own** trusted network, and tells them only the **truth**
about what is happening — it never pretends rescue is coming.
