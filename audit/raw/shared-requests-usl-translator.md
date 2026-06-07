# Shared-resource requests — usl-translator

## 1. DB migration (APPLIED to live, file committed)

**File:** `supabase/migrations/202604220001250_usl_translator_public_bridge.sql`
**Status:** Applied to live project `dlvcdapagepotuzwhzzr` via Supabase MCP `apply_migration`
(name `usl_translator_public_bridge_views`). Round-trip verified under simulated
`authenticated` role + RLS; test rows cleaned up (baseline 20 signs / 0 user rows restored).

### What it adds (additive only — no data mutated, no existing object altered)
PostgREST only exposes the `public` schema, so the `usl_translator.*` tables were
unreachable from the browser. This mirrors the established `mh_*` bridge-view pattern
used by mental-health.

- `GRANT USAGE ON SCHEMA usl_translator TO anon, authenticated`
- Table grants on `usl_translator.*` (SELECT on signs to anon+authenticated;
  SELECT/INSERT(/UPDATE) to authenticated on the user-scoped tables). RLS still gates rows.
- `public.usl_signs`, `public.usl_translation_sessions`, `public.usl_learning_progress`,
  `public.usl_sign_attempts`, `public.usl_contributions` — all `WITH (security_invoker = true)`
  so the existing RLS policies on the underlying tables apply unchanged.
- `public.usl_dictionary_stats()` — `SECURITY INVOKER`, `STABLE`, fixed `search_path`;
  returns real aggregate counts (total_signs, total_categories, by_category jsonb) for the
  landing page (replaces fabricated "500+/95%" metrics).
- View grants to anon/authenticated matching the table grants.

Security advisors re-run: **no new findings** reference any `usl_*` object.

**Action for orchestrator:** none required — already deployed. The committed migration keeps
local/CI in sync if the DB is rebuilt from migrations.

## 2. Shared package touched — packages/i18n (namespace files only)

- Expanded the 4 existing `usl-translator` namespace JSON files
  (`uz`, `uz-cyrl`, `ru`, `en`). The `usl-translator` namespace was already registered in
  `packages/i18n/src/index.ts` (lines 22/47/72/97/119-122/138) before this batch — **no edit
  to index.ts or extraNamespaces.ts was needed**. JSON files validated (parse OK).

No other shared files were modified.
