# Shared requests — business-portal

These items are outside the business-portal feature folder / i18n namespace and need
owner action. The feature ships working today with client-side defense-in-depth and
honest empty/pending states; these requests harden it for production.

## 1. Enable RLS on all `biz_*` public tables (SECURITY — HIGH)

RLS is currently **DISABLED** on every `biz_*` table and there are **zero policies**
(verified via `pg_class.relrowsecurity` + `pg_policies` on 2026-06-07). With the anon
key, any authenticated user could read/write across companies.

The web client scopes every query by `owner_id` / `company_id` as defense-in-depth,
but server-side RLS is required. Draft `ENABLE ROW LEVEL SECURITY` + owner/company
policies are in `audit/raw/db-requests-business-portal.sql` (mirrors the original
`business.*` migration 202604220000200). **Review and execute.**

## 2. Add `id` / `created_at` column defaults (DATA INTEGRITY — MEDIUM)

The public `biz_*` mirror dropped the `gen_random_uuid()` / `now()` defaults present
in the migration. The client compensates with `crypto.randomUUID()` + explicit
`created_at`, but other writers (edge functions, SQL) would fail or insert nulls.
Draft `ALTER COLUMN ... SET DEFAULT` statements are in the same SQL file.

## 3. Seed `biz_training_courses` (CONTENT — MEDIUM)

`biz_training_courses` has **0 rows**, so the Employee Training screen shows an honest
"no courses yet" empty state. A draft seed of 6 disability-awareness courses is in
`audit/raw/db-requests-business-portal.sql` (section 3). **Review wording/durations
then execute** to populate the catalog. Enrollment already works against real rows.

## 4. `ai-chat` edge function (NO ACTION unless keys missing)

The AI inclusive-language check calls the already-deployed `ai-chat` function with
`context: 'employment'`. When `GROK_API_KEY` / `ANTHROPIC_API_KEY` are unset the
function returns `provider: 'fallback'` and the UI shows an honest "AI unavailable"
message (posting still works). No new function needed; only confirm the provider keys
are configured in Supabase function secrets for the check to return real feedback.

## 5. (Optional) `applications_count` maintenance

The dashboard reads `biz_vacancies.applications_count` for the per-row count and also
counts `biz_applications` live for totals. If applications are inserted elsewhere,
consider a trigger to keep `applications_count` in sync; the live count is correct
regardless.
