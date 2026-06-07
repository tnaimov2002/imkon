# Remediation log — mygov-sso

Feature: `apps/web/src/features/mygov-sso` (route `/dashboard/mygov-sso`).
P0 trust-critical: government identity binding.

## Files created / changed (within ownership)

- `apps/web/src/features/mygov-sso/mygovApi.ts` — NEW service layer (real DB +
  edge-function calls, zod validation, masking).
- `apps/web/src/features/mygov-sso/MyGovSSOPage.tsx` — REWRITTEN internals to real
  behavior (all exports/route preserved).
- `supabase/functions/mygov-oauth/index.ts` — NEW edge function (DEPLOYED live).
- `packages/i18n/src/locales/{uz,uz-cyrl,ru,en}/mygov-sso.json` — filled (were `{}`).

Verification: `pnpm -F @imkon/web type-check` → 0 errors in mygov-sso files
(remaining workspace errors are in employment/documents/e-imzo, owned by other
agents). `pnpm -F @imkon/web lint` → 0 errors in mygov-sso files.

---

## Findings → resolution

### F1 (P0, fake-control) Link/unlink toggled local `isLinked` state only
- Before: `MyGovSSOPage.tsx:45` `useState(true)`; link = `setIsLinked(true)`
  (`:146`); unlink = `setIsLinked(false)` (`:118`). No backend, no persistence.
- After: link state derives from a REAL `public.federated_identities` row
  (`provider='mygov'`), loaded on mount via `loadBinding()`
  (`mygovApi.ts:loadBinding`, used in `MyGovSSOPage.tsx` `refreshBinding`). Three
  truthful states rendered: linked / pending / not-linked(revoked|none).
  Link → `startLink()` (`mygovApi.ts`): invokes `mygov-oauth` `authorize`; when
  configured it redirects to the IdP, when unconfigured it persists an HONEST
  `status='pending'` row. NEVER flips to a fake 'linked'.

### F2 (P0, fake-control) `handleSync` was a 2s `setTimeout`
- Before: `MyGovSSOPage.tsx:48-51` `setSyncing(true)` → `setTimeout(...,2000)`.
- After: `handleSync` → `syncProfile()` → invokes `mygov-oauth` `sync`, which
  (server-side) upserts `doc_user_profile_data` and stamps `last_sync_at`. Honest
  results: configured+synced → success toast + refetch; unconfigured → info toast
  + aria-live "sync unavailable, pending accreditation"; error → error toast. Real
  loading via `Button isLoading`. `last_sync` shown from the persisted record.

### F3 (P0, mock-data) `GOV_SERVICES` hardcoded array of 8 services
- Before: `MyGovSSOPage.tsx:16-25` inline array with fabricated statuses,
  rendered at `:173-190`.
- After: services come from REAL `doc_templates` (published, official) via
  `loadServices()` (`mygovApi.ts`). 6 seeded official templates render with
  localized names (`localizedName` resolver), real `source_agency`,
  `processing_time_days`, and the genuine `is_verified_official` flag. Loading
  skeletons / error+retry / empty state added.

### F4 (P0, fake-control) "Ariza boshlash" CTA had no onClick (dead control)
- Before: `MyGovSSOPage.tsx:208` `<Button>...Ariza boshlash</Button>` — no handler.
- After: `handleStart(templateId)` → `startApplication(user.id, templateId)`
  inserts a REAL `doc_user_forms` row (`status='draft'`, referencing the chosen
  template), success toast, then `navigate('/dashboard/documents')` so the user
  continues the application in the Documents module. zod-validated UUIDs;
  per-row `isLoading`.

### F5 (P1, mock-data) `ACTIVE_APPLICATIONS` hardcoded 2 fake applications
- Before: `MyGovSSOPage.tsx:28-31` inline array (fake refs GOV-2026-04-1234, fake
  statuses), rendered `:234-257`.
- After: real per-user query `loadActiveApplications()` (`mygovApi.ts`) reads
  `doc_user_forms` (RLS-scoped) and enriches each with template name + agency via
  a batched `doc_templates` lookup (FK-independent two-query merge — see
  shared-requests #4). Localized status labels, real created/submitted dates,
  loading/empty/error states. No fabricated references.

### F6 (P1, mock-data) `SYNCED_FIELDS` hardcoded 6 PII fields marked verified:true
- Before: `MyGovSSOPage.tsx:34-41` fabricated "verified" JSHSHIR/DOB/etc with a
  fake 2026-04-23 sync date, rendered `:102-108` with green checks.
- After: removed entirely. No "verified" PII badges are shown unless the backend
  attests them. The connection panel now shows only the real binding's masked
  subject, linked date, last_sync (from the record), and actual granted
  `consent_scopes`. (Field-level verified attributes are only populated by the
  server-side sync once accredited.)

### F7 (P1, mock-data) Hardcoded connection metadata (masked id, dates, consent)
- Before: `MyGovSSOPage.tsx:79,83,87,91` static `••••••4567`, `2026-01-15`,
  `2026-04-23 09:30`, "To'liq profilga".
- After: all rendered from the real `MyGovBinding`: `masked_subject` (from
  `metadata.masked_subject`, last-4 only), `linked_at`, `last_sync_at`
  (or "never synced"), and `consent_scopes` joined (or "no consent"). No
  hardcoded "full profile" consent string.

### F8 (P1, state-feedback) Unlink executed immediately, no confirm/announce
- Before: `MyGovSSOPage.tsx:118` `onClick={() => setIsLinked(false)}`.
- After: unlink opens a typed-confirmation `Dialog` (focus-trapped, Escape to
  close — from `@/components/ui/Dialog`); the confirm button is disabled until the
  user types the locale-specific confirm word (`unlink.confirm_word`). On confirm,
  `unlinkBinding()` sets `status='revoked'` + clears `consent_scopes` (row KEPT for
  audit, never hard-deleted). Result announced via the aria-live region + toast.

### F9 (P1, missing-backend) Whole page had zero data layer
- Before: no supabase/auth/hooks imports anywhere.
- After: `useAuth` guard + `mygovApi.ts` (uses `supabase`/`supabaseAny`) drive
  every section. Loading skeletons, error+retry, and genuine empty states exist
  for binding, services, and applications.

### F10 (P3, i18n) Hardcoded Uzbek strings; `t` imported but unused
- Before: every label literal; `const { t } = useTranslation()` (`:266`) unused.
- After: all copy via `useTranslation('mygov-sso')` and `t(...)`. All four locale
  files populated (uz, uz-cyrl, ru, en) — real ru/en translations, uz-cyrl =
  Cyrillic transliteration. Localized DB template names resolved by
  `localizedName(name, i18n.language)` with uz-cyrl→uz→en fallback.

### F11 (P2, a11y) Decorative emoji without aria-hidden
- Before: emoji icons in services/benefits/connection (`:180,290,141`).
- After: emoji-only carriers removed; all decorative lucide icons now carry
  `aria-hidden="true"`. Service rows and benefit cards have text-based accessible
  names independent of any glyph.

### F12 (P2, a11y) Async actions had no aria-live; spinner hand-rolled
- Before: sync/link/unlink changed visuals with no announcement.
- After: a single `role="status" aria-live="polite"` region announces
  linking/redirecting/pending/syncing/synced/unlinking/unlinked + error states
  (`status.*` keys). Buttons use the shared `Button isLoading` (sets `aria-busy`).

### F13 (P2, a11y) Service disclosure lacked aria-expanded/controls
- Before: service buttons toggled a panel with no ARIA relationship.
- After: each trigger has `aria-expanded={expanded}` and
  `aria-controls={service-panel-<id>}`; the revealed panel carries the matching
  `id`. Chevron rotates as a non-essential visual cue (state conveyed via ARIA +
  text). 44px min targets + visible focus ring.

### F14 (P2, security) PII / gov tokens client-side
- After: gov OAuth tokens stay server-side in `mygov-oauth` (token exchange +
  userinfo happen in the edge function; tokens never returned to the client).
  National IDs/subjects are masked to last-4 server-side (`maskSubject`) and only
  the masked value is persisted in `metadata.masked_subject` / shown in the UI.
  A user-facing security note states this. RLS (`user_id = auth.uid()`) confirmed
  on `federated_identities`, `doc_user_forms`, `doc_user_profile_data`.

---

## Open items (and why)

1. Real linked/sync data requires `MYGOV_*` government secrets + IdP accreditation.
   Until set, `mygov-oauth` honestly returns `configured:false` and the UI shows a
   pending (NOT linked) state. Tracked in shared-requests #2. NOT a placeholder —
   it is an honest unconfigured state with a real persisted pending row.
2. OAuth callback route (`/dashboard/mygov-sso/callback`) needs to be added to
   `App.tsx` (outside feature ownership) to complete the redirect round-trip when
   configured. Tracked in shared-requests #3. The feature already builds + invokes
   the authorize/callback/sync actions; only the route wiring is external.
3. No FK doc_user_forms.template_id → doc_templates.id; handled with a robust
   client-side two-query merge. Optional FK migration noted in shared-requests #4.
