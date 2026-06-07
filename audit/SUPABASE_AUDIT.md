# IMKON — Supabase Audit (Phase 1)

> Project: `dlvcdapagepotuzwhzzr` (imkon, ap-northeast-1, Postgres 17.6, ACTIVE_HEALTHY)
> Status: **read-only inventory in progress** — additive fixes follow after triage.
> Last updated: 2026-06-07

## 1. Inventory

### 1.1 Schemas & tables
- **188 application tables across 27 schemas.** `public` (36 tables) + domain schemas:
  `accessibility(2), ai_memory(3), ar_navigation(5), audit(2), business(7), content(4), culture(8), documents(5), education(11), emotion_aware(4), employment(11), enterprise(5), health(7), housing(4), identity(4), marketplace(8), mental_health(7), notifications(1), parenting(6), predictive_health(7), recovery(7), social_support(10), sports(8), support(4), tourism(5), twin(5), usl_translator(5)`.
- **RLS enabled on all application tables** except `audit.log_2026` (partition of `audit.log` — flagged §3.4).
- **All tables contain 0 rows.** A comprehensive `supabase/seed.sql` exists locally but has never run against the live DB.

### 1.2 Architecture: RPC bridge layer
The intended data path is **client → `public` RPCs (SECURITY DEFINER) → domain schemas**. PostgREST exposes only `public`; domain schemas are reached through 43 app RPC functions (full signatures: `audit/raw/rpc-inventory.json`). Key families:
- Education: `list_courses`, `list_institutions`, `get_course_by_slug`, `get_institution_by_slug`, `enroll_in_course`, `get_my_enrollments`, `toggle_education_bookmark`, `save_interest_assessment`, `save_quiz_response`, `get_education_status`, `get_recommended_institutions`
- Employment: `list_vacancies`, `get_vacancy`, `apply_to_vacancy`, `get_my_applications`
- Recovery: `start_recovery_analysis`, `get_recovery_status`, `record_recovery_consent`, `save_medical_history`, `save_progress_entry`, `get_progress_entries`, `submit_recovery_document`, `create_doctor_share_link`, `get_share_links`, `revoke_share_link`, `get_analysis_status`
- Social: `submit_social_request`, `submit_assistance_request`, `submit_legal_question`, `list_campaigns`, `list_community_posts`, `create_community_post`, `upvote_community_post`
- Misc: `get_dashboard_stats`, `get_recent_activity`, `get_my_user_id`, `get_internal_user_id`, `get_my_accessibility_prefs`, `save_my_accessibility_prefs`

### 1.3 Schema USAGE grants (anon / authenticated)
| Schema | anon | authenticated |
|---|---|---|
| public, education, employment, identity, social_support | ✓ | ✓ |
| accessibility, ai_memory, health | ✗ | ✓ |
| documents, marketplace, mental_health, predictive_health, recovery, twin | ✗ | ✗ |

(Domain schemas are still not PostgREST-exposed; grants matter for RPC bodies and future exposure.)

### 1.4 Extensions
- `vector` 0.8.0 **installed in `public`** (advisor: extension_in_public — move not required, flag only), `pgcrypto`, `uuid-ossp`, `pg_stat_statements`, `supabase_vault`. `pgvector` HNSW/IVFFlat available; no app vector indexes yet (no embedding columns populated).

### 1.5 Storage buckets
| Bucket | Public | Policies |
|---|---|---|
| avatars | yes | read public; insert/update/delete own-folder (`auth.uid()` prefix) ✓ |
| course-assets | yes | read public; insert any authenticated ("instructor_upload" has **no instructor check** — §3.5) |
| campaign-documents | no | read **all authenticated** (§3.5); insert any authenticated |
| certificates | no | read own-folder only; no client insert (service-role writes) ✓ |
| cv-files | no | read/insert own-folder ✓ |
| medical-documents | no | read/insert own-folder ✓ |

### 1.6 Migrations (live)
15 applied: 13 × `2026042200001xx` domain schemas (ar_navigation → voice_first), `20260423090000 core_modules_schema`, `20260423090100 community_cultural_schema`. Local `supabase/migrations` comparison: see `audit/raw/migrations-functions.json` (agent in flight).

## 2. Confirmed findings (inline verification)

| # | Severity | Finding | Evidence | Fix path (additive) |
|---|---|---|---|---|
| S-1 | **P0** | `identity.users` PII (full_name, DOB, gender, phone, email, address, guardian link) readable by **every authenticated user** via policy `users_read_public_info` (`qual=true`) | pg_policies | Requires policy replacement → **needs approval** (auth-behavior change). Mitigation: additive safe view `identity.users_public` + app uses view; then tighten base policy upon approval |
| S-2 | P1 | ~24 of 43 SECURITY DEFINER RPCs lack `SET search_path = ''` (mutable search_path) | pg_proc.proconfig | `ALTER FUNCTION ... SET search_path = ''` — additive, reversible |
| S-3 | P1 | Client hook `useSupabaseQuery` silently ignores its `schema` option → any non-public table reference breaks at runtime | apps/web/src/hooks/useSupabase.ts:74 | Fix hook additively (`supabase.schema(s).from(t)`); note PostgREST exposure still required |
| S-4 | P2 | `audit.log_2026` partition has RLS disabled (parent `audit.log` has RLS) | pg_tables | `ALTER TABLE audit.log_2026 ENABLE ROW LEVEL SECURITY` (+ policies inherited queries go through parent; direct partition access blocked) |
| S-5 | P2 | `campaign-documents` bucket readable by all authenticated users — verify intent (fundraising docs may contain personal medical justifications) | storage.objects policies | Add owner/admin-scoped policy guidance; flag |
| S-6 | P2 | `course-assets` insert policy named "instructor_upload" enforces no instructor role | storage.objects policies | Add role check via additive policy revision — needs care; flag |
| S-7 | P3 | `vector` extension installed in `public` schema | list_extensions | Flag only (move is disruptive) |
| S-8 | P0-data | **Live DB completely empty (0 rows in all 188 tables)** — every page renders empty/mock regardless of wiring; `supabase/seed.sql` never executed | row counts | Run seed (additive inserts) after review — candidate for early action. Verified: seed.sql = 7 pure `INSERT ... ON CONFLICT DO NOTHING` blocks into public.courses/institutions/vacancies/podcast_episodes/research_projects/events/platform_statistics |
| S-9 | **P0** | `public.user_profiles` exposes `disability_category`, `date_of_birth`, `phone`, `accessibility_settings` to **every authenticated user** via policy `Profiles viewable by authenticated` | pg_policies + columns | Same class as S-1 — needs policy tightening (approval) or additive safe-view + column-level grants |
| S-10 | P2 | `social_support.volunteer_references` has RLS enabled but **zero policies** → all access blocked (functional dead-end if referenced) | pg_policies | Add appropriate scoped policies when feature is wired |
| S-11 | P2 | `public.list_courses()` **fabricates ratings** (`AVG(4.5 + random())`) instead of aggregating `education.reviews` | pg_get_functiondef | Replace expression with real AVG over education.reviews (CREATE OR REPLACE — reversible) |

### Positive verifications
- Sensitive `public.*` user tables (health_records, medications, emergency_contacts/plans, estate_documents, children_profiles, mentor_conversations, recovery_plans, resumes, support_requests) all correctly scoped `auth.uid() = user_id` (ALL).
- Storage own-folder pattern correct for avatars/cv-files/medical-documents/certificates.
- `/dashboard` routes guarded client-side (DashboardLayout.tsx:158 → Navigate /sign-in) + RLS server-side.

### Build baseline (pre-existing, recorded 2026-06-07)
- `vite build` ✅ green · `tsc --noEmit` ❌ fails (duplicate `@types/react@19.1.17` from apps/mobile graph leaking into shared-package compilation; fix: declare `@types/react@^18` devDep in packages/ui, i18n, voice-first) · `eslint` ❌ 538 errors / 37 warnings (predominantly unused imports)

## 3. Pending (agents in flight)
- Full security advisors triage (137KB) → `audit/raw/advisors-security.json`
- Performance advisors → `audit/raw/advisors-performance.json`
- Code↔DB drift → `audit/raw/drift.json`
- Local migrations/functions/seed review → `audit/raw/migrations-functions.json`

## 4. Decisions requested from owner
1. **S-1 `identity.users`**: approve replacing `users_read_public_info` (SELECT-all) with self-or-guardian-scoped policy + a public-safe view? (Reversible, but changes auth behavior for any feature relying on cross-user reads.)
2. **S-8 seed**: approve executing `supabase/seed.sql` against live (pure INSERTs, additive)?
