# Remediation Log — crisis (P0 SAFETY-CRITICAL)

Route: `/dashboard/crisis` · i18n namespace: `crisis` (4 locales populated)
Verified live DB before coding (project `dlvcdapagepotuzwhzzr`):
- `emergency_shelters` (5 rows, RLS read where `is_active=true`) — name/address/region/city/lat/lng/capacity/current_occupancy/accessibility_features[]/phone/status.
- `emergency_alerts` (0 rows BY DESIGN, RLS read where `is_active=true`) — title/body/severity/region/starts_at/ends_at/source/created_at.
- `emergency_contacts` (RLS `auth.uid()=user_id`, ALL) — name/phone/relationship/is_primary/notify_on_crisis.
- `emergency_plans` (RLS `auth.uid()=user_id`, ALL) — `steps` jsonb + `supplies_checklist` jsonb + last_reviewed_at + updated_at → plan sections + kit checklist stored here.
- `soc_volunteers` (20 active) — full_name/skills[]/availability(jsonb weekday→windows)/response_time_avg_minutes/requests_completed.
- RPC `submit_social_request(...11 params)` → uuid (resolves identity internally; used for the beacon).

## Architecture (additive — original single file split into cohesive modules; named export `CrisisResponsePage` preserved, route untouched)
New files (all inside feature folder):
- `crisisApi.ts` — typed reads/writes + geolocation + haversine + beacon RPC + plan normalize/upsert.
- `useReducedMotion.ts` — honors OS `prefers-reduced-motion` + app `data-reduce-motion`.
- `useEmergencyPlan.ts` — single plan controller (shared by plan + kit cards), optimistic + rollback.
- `HelpBeacon.tsx`, `EmergencyContactsList.tsx`, `AlertsSection.tsx`, `EmergencyPlanSection.tsx`, `EmergencyKitSection.tsx`, `SheltersSection.tsx`, `VolunteersSection.tsx`.

## Findings addressed (before → after)

### P0 — HelpBeacon fake control (CrisisResponsePage.tsx:57 old)
Before: `onClick={() => setActive(!active)}`; falsely claimed "YORDAM CHAQIRILDI — Joylashuvingiz yuborildi / volunteers & family notified" with no network call.
After: `HelpBeacon.tsx`. Real flow — accessible confirm `Dialog` → `getCurrentPosition()` (graceful denial via `toast.message`) → `dispatchBeacon()` calls RPC `submit_social_request(request_type='emergency', urgency='urgent', location_type='other', location_address='geo:lat,lng')`. TRUE states `idle→locating→sending→success|error` in `role="status" aria-live="assertive"`. Success shows the returned request id and whether location was attached; NEVER claims success before the awaited RPC resolves. On error → `role="alert"` + retry + national numbers (101/102/103/1050) as `tel:` links. Auth guard: unauthenticated → honest toast + error state + numbers (HelpBeacon.tsx:54-61).

### P0 — Hardcoded ALERTS array (CrisisResponsePage.tsx:15 old)
Before: 2 fabricated alerts with literal dates presented as live regional warnings.
After: `AlertsSection.tsx` queries `public.emergency_alerts` (`is_active=true`). Honest empty state ("no active alerts" + hint) — table is 0 rows by design, so the empty branch is now REACHABLE and correct. Freshness via `alerts.updated` timestamp; loading skeletons; error + retry; manual refresh button. `crisisApi.fetchActiveAlerts`.

### P0 — Hardcoded SHELTERS array (CrisisResponsePage.tsx:35 old)
Before: 3 invented shelters, fake distances/capacity, emoji-only "Tayyor".
After: `SheltersSection.tsx` queries `public.emergency_shelters` (5 real rows). Straight-line distance via `haversineKm` when geolocation granted (sorted nearest-first); `distanceUnknown` otherwise. Real `tel:` links with `aria-label`. Status as translated text Badge (`shelters.status.*`, falls back to `unknown`). Accessibility features as translated text Badges (`shelters.features.*`, unknown features render raw). Loading/error/empty states.

### P0 — Hardcoded VOLUNTEERS array (CrisisResponsePage.tsx:42 old)
Before: 3 fake volunteers all "Tayyor", invented skills/distances.
After: `VolunteersSection.tsx` queries `soc_volunteers` (status='active', is_active). Real availability computed from `availability` jsonb vs today's weekday (`isAvailableToday`); available-today first, then fastest response time. Real response-time + completed-count + translated skills. Availability conveyed with icon **and** text **and** `aria-label` (no color/emoji-only). Loading/error/empty states.

### P1 — PLAN_STATUS hardcoded (CrisisResponsePage.tsx:21 old) + dead "To'ldirish" button (line 148 old)
Before: static 5/7 plan, identical for all users; "To'ldirish" had no handler.
After: `EmergencyPlanSection.tsx` + `useEmergencyPlan.ts` load the authed user's row from `public.emergency_plans` (`steps` jsonb). Every section button opens a real editor `Dialog` (react-hook-form + zod) that persists detail + marks done via `savePlan` (insert first time, update after) and refreshes `last_reviewed_at`. Real progress badge, last-reviewed date, loading/error/unauthenticated/empty states, success/error toasts.

### P1 — Hero CTAs dead (CrisisResponsePage.tsx:105-106 old)
Before: "Mening rejam" / "Ogohlantirishlar" had no onClick/href.
After: `CrisisResponsePage.tsx` `focusSection()` scrolls to and moves keyboard focus into the Plan / Alerts sections (sections are `tabIndex=-1` focus targets). Smooth scroll gated by reduced-motion.

### P1 — Emergency Kit hardcoded + non-interactive (CrisisResponsePage.tsx:161 old)
Before: 8 static items, no onChange.
After: `EmergencyKitSection.tsx` renders the user's `supplies_checklist` (same plan row). Each item is a real `role="checkbox"` button with `aria-checked` + per-item `aria-label`; toggling persists via `toggleKitItem` with OPTIMISTIC update + ROLLBACK on failure (`useEmergencyPlan.ts`) and error toast. Per-item pending disable; progress badge; loading/error/unauthenticated states.

### P2 — No aria-live on beacon (CrisisResponsePage.tsx:63 old)
After: beacon status wrapped in `role="status" aria-live="assertive" aria-atomic`; error block also `role="alert"`. State conveyed by icon + text (not color/emoji alone).

### P2 — Emoji/color-only status on shelters & volunteers (lines 191/212 old)
After: all statuses use translated text + `aria-label`; accessibility features are text Badges; no emoji-only signaling.

### P2 — Unguarded pulse/scale animation (CrisisResponsePage.tsx:63 old)
After: `useReducedMotion.ts` + `motion-safe:`/`motion-reduce:` Tailwind variants. Beacon pulse only when idle and motion allowed; spinner respects `motion-reduce:animate-none`.

### P3 — Uzbek-only hardcoded strings, unused t() (CrisisResponsePage.tsx:89 old)
After: every user-facing string via `useTranslation('crisis')`. All 4 locales populated with real translations (uz default, proper ru/en, uz-cyrl Cyrillic transliteration). Namespace already registered in `extraNamespaces.ts`. Emergency numbers stay literal; their labels are translated.

### P2 — No loading/error/empty states (whole page)
After: every fetch (contacts, alerts, shelters, volunteers, plan, kit) has Skeleton loading, error + retry, and genuine empty state. Beacon has confirm Dialog + true pending + honest failure with national-number fallback.

## a11y
- Touch targets ≥44px (Button kit, beacon 112px, `min-h-[44px]` on tel links / kit toggles).
- Visible focus rings on all interactives; Dialog traps focus + restores (existing kit).
- Lists use semantic `<ul>/<li>`; sections use `<section aria-labelledby>`; SR-only done/not-done text.

## Verification
- `pnpm -F @imkon/web type-check`: **0 errors in `src/features/crisis/**` and `packages/i18n` (crisis)**. (Repo-wide tsc still exits 2 due to pre-existing/in-flight errors in `src/features/health/**` and `src/features/predictive-health/**` — NOT my feature, NOT my file ownership; see `shared-requests-health.md`. My changes add zero TS errors.)
- ESLint on `src/features/crisis/**`: **0 problems** (introduced one `no-undef` for `React.RefObject`, fixed by importing `type RefObject`). Repo-wide lint error count not increased by crisis.
- All 4 `crisis.json` locale files validated as parseable JSON.

## Open / not done (with reason)
- Repo-wide `type-check` cannot reach exit 0 from within this batch: blocking errors live in `health`/`predictive-health`, which are outside crisis file ownership and being remediated by their own batches. Crisis contributes 0 errors.
- Beacon dispatch persists a real `soc_assistance_requests` row via the deployed RPC, but downstream volunteer/family NOTIFICATION fan-out is server-side and not part of this feature; the UI never claims contacts were notified — it only confirms the request was received and always surfaces national numbers. A future notification edge function would be a shared/back-end request (none required for the controls to be real today).
- Emergency contacts are read-only here (add/edit lives in profile settings per the existing app structure); empty state directs the user there.
