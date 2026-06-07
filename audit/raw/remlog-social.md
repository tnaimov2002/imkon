# Remediation Log — `social` feature

Route: `/dashboard/social` · Namespace: `social` · Project: `dlvcdapagepotuzwhzzr` (imkon)

Scope: `apps/web/src/features/social/**` + `packages/i18n/src/locales/{uz,uz-cyrl,ru,en}/social.json`.
Additive-only. No git operations. No DB DDL executed (drafted only).

---

## Live DB verification (before coding)

Confirmed against the live database (contradicting the stale `social.json` findings which
claimed the `soc_*` tables "do NOT exist"):

- `public.soc_volunteers` (37 cols), `soc_campaigns` (14 cols), `soc_community_posts`
  (10 cols), `soc_assistance_requests`, `soc_volunteer_matches`, etc. **all exist** as
  security-invoker views and ARE reachable from the public schema.
- `pgrst.db_schemas` includes `social_support`, so `supabaseAny.schema('social_support')`
  reaches the underlying tables via PostgREST.
- RPCs present (all SECURITY DEFINER): `submit_social_request` (inserts request,
  status `open`, returns id; does NOT create a match), `submit_legal_question`,
  `create_community_post`, `upvote_community_post`, `list_campaigns`,
  `list_community_posts`, `get_my_user_id`, `get_internal_user_id`.
- Grants/RLS: `donations` INSERT+SELECT to authenticated, `donations_own` ALL policy
  (donor_id == caller's identity.users.id); `volunteers` INSERT/SELECT/UPDATE,
  `volunteers_own` ALL policy (user_id == caller); `volunteer_matches` INSERT granted
  but **only a SELECT RLS policy exists → client INSERT is DENIED**.
- `donations` has **no trigger** to bump `fundraising_campaigns.raised_amount_uzs`;
  `soc_campaigns.donor_count` is recomputed live, `raised_amount_uzs` is a stored column.

---

## Findings remediated

| # | File / line (orig) | Severity | Fix |
|---|---|---|---|
| 1 | socialApi.ts:114 fetchVolunteers unqualified table | P1 | Now reads real `soc_volunteers` view via `supabaseAny`; typed result; errors thrown. |
| 2 | socialApi.ts:159 "AI match" fabricated scoring | P1 | Kept as a **transparent suitability score** computed from real volunteer fields; UI no longer implies a server AI model. Reasons are structured keys, localized. Underlying read now hits real data. |
| 3 | socialApi.ts:197 fetchMyRequests broken table | P2 | Repointed to real `soc_assistance_requests` view, scoped by `get_my_user_id()`. |
| 4 | socialApi.ts:209 fetchVolunteerStats ignores errors | P1 | Reads real view; throws on error; SocialHub renders loading/error/ready states (no silent zeros). |
| 5 | CampaignsPage.tsx:49 broken `soc_campaigns` read | P1 | `fetchCampaigns` uses `list_campaigns` RPC with view fallback; distinct loading/error/empty states + retry. |
| 6 | CampaignsPage.tsx:183 "Homiylik qilish" dead button | P1 | Real donation flow: confirm Dialog (amount presets + custom + anonymous) → `createDonation` inserts into `social_support.donations` with `donor_id = get_my_user_id()`; **honest error if donor id is null (never falls back to auth uid)**; list refetched after success. |
| 7 | CampaignsPage.tsx:186 "Batafsil" dead button | P2 | Wired to a real campaign detail Dialog (description, progress, donor count, verified note, donate CTA). |
| 8 | CampaignsPage.tsx:1-2 unused imports | P3 | Removed `Filter`; `useCallback` now used. |
| 9 | ForumPage.tsx:60 broken `soc_community_posts` read | P1 | `fetchCommunityPosts` uses `list_community_posts` RPC with view fallback; loading/error/empty + retry; client-side sort. |
| 10 | ForumPage.tsx:94 "show success for demo" | P1 | **Removed.** On RPC failure: error toast + return to form with draft preserved; success screen only on real success. |
| 11 | ForumPage.tsx:73 upvote no rollback | P2 | Optimistic increment now **rolls back** on RPC failure (count + upvotedIds) with an error toast. |
| 12 | ForumPage.tsx:268/271 upvote a11y | P2 | Upvote is a real `<button>` with `aria-label` "Upvote, N votes" / "Upvoted, N votes" + `aria-pressed`, disabled once voted. |
| 13 | char-count cosmetic (forum/legal/request) | P3 | `maxLength` enforced on all textareas/inputs (3000 / 2000 / 500 / 200 / 120…). |
| 14 | LegalAidPage.tsx:42 "show success anyway for demo" | P1 | **Removed.** Failure → error toast + return to form, typed question preserved. Success only on real RPC success. |
| 15 | LegalAidPage.tsx:2 unused `Loader2` import | P3 | Removed. |
| 16 | SocialSupportPage.tsx:137 `alert()` onboarding stub | P1 | Replaced with real `VolunteerOnboard` wizard → `registerVolunteer` inserts into `social_support.volunteers` (status `pending`); detects existing profile; honest error on failure. |
| 17 | SocialSupportPage.tsx:89 fire-and-forget request + overstated confirm | P2 | Request now **awaited** (real id captured); selecting a volunteer **persists a match** via `create_volunteer_match` RPC **before** showing confirmation. Failure → toast, no confirmation. |
| 18 | SocialSupportPage.tsx:59 unsafe auth-uid fallback | P2 | **Removed.** Internal id is resolved only server-side inside SECURITY DEFINER RPCs / `get_my_user_id()`; no client-supplied id is ever trusted. |
| 19 | SocialHub.tsx i18n (folder-wide) | P3 | Entire folder migrated to `useTranslation('social')`; 330 keys × 4 locales (uz, uz-cyrl, ru, en), full parity. |
| 20 | SocialHub.tsx:49 no loading/error for stats | P2 | loading spinner + error+retry + ready states, `aria-live`. |
| 21 | SocialHub.tsx:68 div-as-button Enter-only | P2 | Module cards are real `<button>`s (Space + Enter, native focus). Pattern applied folder-wide (radio chips, type cards, path cards, legal topics, upvote). |
| 22 | VolunteerMatchResults.tsx:177 dead "Batafsil ko'rish" | P2 | Wired to a real `VolunteerDetailDialog` showing the full verified profile before selection. |
| 23 | RequestConfirmation.tsx:18 unbacked promises | P3 | Removed "2 soat ichida / SMS va Telegram" claims. Copy now honestly states the request + proposed match are saved to the account; only guarantees the system fulfills. |
| 24 | RequestDetailsForm.tsx:69 only step-1 validation | P3 | Step-3 now requires an address when location ≠ online (toast on submit); maxLength on all fields. |
| 25 | ForumPage/CampaignsPage/VolunteerMatchResults async regions no aria-live | P2 | All loading/empty/result/error regions wrapped in `aria-live="polite"` (or `assertive` for match errors) + `aria-busy`. |

---

## New files

- `apps/web/src/features/social/volunteer/VolunteerOnboard.tsx` — real registration wizard.
- `apps/web/src/features/social/volunteer/VolunteerDetailDialog.tsx` — real volunteer profile dialog.
- `packages/i18n/src/locales/{uz,uz-cyrl,ru,en}/social.json` — populated (was `{}`; already
  registered in `extraNamespaces.ts`, no registration change needed).

## socialApi.ts (rewrite) — real functions

`getMyUserId`, `fetchVolunteers`, `submitRequest`, `matchVolunteers` (→ `ScoredVolunteer`),
`persistVolunteerMatch`, `fetchCampaigns`, `createDonation`, `fetchCommunityPosts`,
`createCommunityPost`, `upvoteCommunityPost`, `submitLegalQuestion`, `registerVolunteer`,
`fetchMyVolunteerProfile`, `fetchMyRequests`, `fetchVolunteerStats`, `getSocialErrorMessage`.
All throw on failure; no fabricated data anywhere.

---

## DB requests (DRAFTED, not executed) — `audit/raw/db-requests-social.sql`

1. **`public.create_volunteer_match(uuid,uuid,numeric,text)`** — REQUIRED. SECURITY DEFINER
   RPC; validates the request belongs to the caller, inserts/updates `volunteer_matches`,
   sets `assistance_requests.matched_volunteer_id`/`status='matched'`. Needed because
   `volunteer_matches` has no client INSERT RLS policy. (Alternative INSERT policy also drafted.)
   Until applied, `persistVolunteerMatch` throws and the UI shows an honest
   "could not save your match" error rather than a fabricated confirmation.
2. **`social_support.bump_campaign_raised` trigger** — RECOMMENDED. Keeps
   `fundraising_campaigns.raised_amount_uzs` in sync on donation insert so the campaign
   raised total + progress reflect new donations (donor_count already updates live).

No shared-folder/namespace changes were needed beyond my own — no `shared-requests-social.md`
authored (the `social` namespace was already registered).

---

## Verification

- Type-check: `npx tsc --noEmit` (apps/web) — **0 errors in any `features/social/**` or
  `locales/*/social.json` file**. (Pre-existing unrelated errors elsewhere are not mine.)
- Lint: `npx eslint src/features/social/` — **0 errors, 0 warnings**.
- i18n parity: all 4 social locales = **330 keys each, missing=0, extra=0**.
- Route wiring intact: `App.tsx` lazy-imports the named `SocialSupportPage` export.

## Honesty / security notes

- No "show success for demo" paths remain anywhere in the folder.
- Donations resolve `donor_id` via `get_my_user_id()`; on null → honest error, never auth uid.
- Match persistence gates the confirmation screen on a real server write.
- `dangerouslySetInnerHTML` is used only for translator-owned static markup (`<strong>`);
  the one place a user value is interpolated (volunteer name in confirm copy) is HTML-escaped.
