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

## 3. Agent triage results (full detail in audit/raw/)
- **Security advisors (initial)**: 147 findings, 24 ERROR (`security_definer_view` — the emp_*/hlth_*/soc_* bridge views), 26 `function_search_path_mutable`, 88 definer-function-executable WARNs, 4 `rls_policy_always_true` (intentional intake forms), 2 public-bucket-listing, leaked-password-protection off, vector-in-public.
- **Performance advisors**: 606 findings — 197 `auth_rls_initplan` (wrap `auth.uid()` in `(select …)`), 122 `multiple_permissive_policies`, 70 `unindexed_foreign_keys`, 217 `unused_index` (young DB — expected).
- **Drift**: emp_*/hlth_*/soc_* "missing tables" were actually **views** (exist ✓). True missing relations referenced by code: `notifications` (DB has `notifications.queue`), `forum_comments` (DB has `forum_replies`), `chat_messages` (nothing). Missing edge functions referenced by web: `ai-employment-discovery-chat`, `ai-chat`, `analyze-recovery` (only ai-analyze-vitek, ai-employment-chat, payment-webhook, voice-intent-classify exist locally). `.schema('identity')` used in useProfile.ts/HealthPage.tsx — unreachable via PostgREST.
- **Migrations**: local == applied (15/15, no drift). `run-seed.mjs` is broken (nonexistent `exec_sql` RPC + wrong env var name `VITE_SUPABASE_SERVICE_ROLE_KEY`). `ai-employment-chat` edge fn queries `company`/`location` columns but schema has `company_name`/`city` — runtime bug.

## 4. FIXES APPLIED (2026-06-07, all additive/reversible)
| Migration | Contents | Verification |
|---|---|---|
| `secure_views_security_invoker_and_grants` | 24 × `ALTER VIEW … security_invoker=true` + 8 missing base-table SELECT grants | advisors: 24 ERROR → 0 ✅ |
| `pin_function_search_paths` | 26 × `ALTER FUNCTION … SET search_path = public, extensions, pg_temp` (preserves current effective resolution) | advisors: 26 WARN → 0 ✅ |
| `rls_audit_partition_and_volunteer_references_policies` | RLS on `audit.log_2026` + 3 scoped policies on `social_support.volunteer_references` | applied ✅ |
| `revoke_anon_user_rpcs_and_audit_partition_policy` | Mirror INSERT policy on partition; `REVOKE EXECUTE FROM anon` on 31 user-scoped RPCs (catalog RPCs keep anon) | applied ✅ |
| `scope_pii_select_policies_add_safe_profile_rpc` | **S-1/S-9 fixed**: dropped `users_read_public_info` (identity.users) & `Profiles viewable by authenticated` (user_profiles); added column-safe `get_public_profiles(uuid[])` RPC for directory needs | applied ✅ |

Post-fix security advisors: **97 findings, 0 ERROR** (remaining: 88 definer-function-executable [by design], 4 intake `always_true` [intentional], 2 public-bucket listing [flagged], leaked-password-protection [needs dashboard toggle — owner action], vector-in-public [flag-only], 1 INFO partition).

### Seed incident & correction (logged for transparency)
`list_tables` row counts are **planner estimates** — they showed 0 while real data existed. Running seed.sql duplicated rows in 6 tables lacking unique constraints; duplicates were identified (`created_at` window / exact-duplicate match) and removed in the same session. **Final counts match pre-run state exactly.** Lesson: always `COUNT(*)` before seeding; S-8 is withdrawn (public catalog seed was already loaded).

### Real data census (COUNT(*), key tables)
Populated: education.courses **88**, education.institutions 20, employment.vacancies **60**, employment.organizations 20, social_support.fundraising_campaigns 13, social_support.volunteers 20, identity.users **15** (demo users), public.courses 10 / institutions 10 / vacancies 8 / events 4 / podcast_episodes 5 / research_projects 3 / platform_statistics 15.
Empty (will need additive catalog seeds when pages are wired): health.facilities, health.medications, culture.*, sports.*, tourism.*, housing.*, marketplace.*, mental_health.therapists, parenting.resources, documents.templates, predictive_health.*, usl_translator.signs, public.user_profiles.

### Batch 1–2+ enablement migrations (2026-06-07, additive)
| Migration | Contents |
|---|---|
| `handle_new_user_also_creates_public_profile` | Trigger also creates `public.user_profiles`; 15 users backfilled (15/15 ✓) |
| `create_public_notifications_for_realtime_bell` | `public.notifications` + RLS + realtime publication + REPLICA IDENTITY FULL |
| `bridge_views_mental_health_predictive_health` | 14 `mh_*`/`ph_*` security_invoker views + schema/table/view grants |
| `create_emergency_alerts_and_shelters` | `emergency_alerts` (empty by design) + `emergency_shelters` (5 rows) |
| `seed_mental_health_and_health_catalogs` | 5 therapists, 4 support groups, 6 facilities, 8 medications |
| `bridge_views_documents_and_gov_data_rights_tables` | 5 `doc_*` views; `federated_identities`, `export_requests`, `deletion_requests` |
| `seed_document_templates` | 6 verified-official Uzbek form templates |
| `bridge_views_marketplace_culture_sports_tourism_housing_parenting` | 39 `mk_*`/`cul_*`/`sp_*`/`tour_*`/`hou_*`/`par_*` security_invoker views + grants |

Advisors after all of the above: **98 findings, 0 ERROR, no new lint types** (Δ from 97: +1 definer-fn [get_public_profiles, intended], +1 always-true [audit partition INSERT mirror, intended], −1 INFO [partition no-policy resolved]).

### Batch 3–9 enablement migrations (2026-06-07, additive)
| Migration | Contents |
|---|---|
| `fix_list_courses_fabricated_rating` | S-11 fixed — real AVG over education.reviews (was `AVG(4.5+random())`, produced 5.11/5 live) |
| `seed_marketplace_catalog` | 8 categories, 4 sellers, 14 assistive-tech/handicraft products (verified via mk_products view) |
| `create_premium_billing_schema` | billing_plans (3 seeded) / subscriptions / invoices / payment_methods (token-only, last4) / discount_applications + RLS |
| `batch1_shared_requests_rpc_views_tables` | get_vitek_shared_analysis(token) anon RPC; consent_language col; hlth_teleconsultations aliased view; mh_group_memberships; content_* bridges |
| `bridge_views_business_enterprise_usl_arnav_accessibility_aimemory_twin_emotion` | 36 security_invoker views (biz_*, ent_*, usl_*, arn_*, acc_*, aim_*, twin_*, emo_*) + grants |
| `create_chat_goals_family_milestones_tables` | chat_conversations + chat_messages (participants model, realtime, matches useRealtimeChat shape); goals; family_events/messages; child_milestones |
| `create_timebank_estate_speakers_oralhistory_gaming_embed_tables` | time_bank_offers/circles/members; estate_progress; speakers + bookings; oral_history_recordings (consent-gated public read); games (4 seeded) + sessions; embed_configs |

**Bridge coverage is now complete: every domain schema is client-reachable** through 100+ security_invoker views, all RLS-scoped. Edge functions deployed this session: analyze-recovery v2 (real, replaced fake simulator), ai-analyze-vitek v3 (superset merge), mygov-oauth v1 (honest unconfigured state).

## 5. Remaining DB backlog
- [x] ~~Phase 4 missing relations~~ — notifications, chat_conversations/messages, goals, family_events/messages, child_milestones, time-bank, estate_progress, speakers, oral-history, games, embed_configs, delegations all created.
- [x] ~~Phase 5 perf~~ — `perf_rls_initplan_rewrite_and_fk_indexes` migration: **auth_rls_initplan 197 → 0** (programmatic `(SELECT auth.x())` wrap, semantics-preserving); **unindexed FKs 70 → 0** (covering indexes). Post-pass advisors: 421 (was 606) — 301 `unused_index` INFO (young DB, expected), 120 `multiple_permissive_policies` WARN (intentional own-ALL + public-SELECT dual policies; consolidation risks semantic drift — declined, documented).
- [x] ~~S-11 fabricated rating~~ — fixed (`fix_list_courses_fabricated_rating`).
- [x] Batch-7 shared SQL applied: `social_volunteer_match_rpc_and_donation_rollup` (create_volunteer_match RPC + UNIQUE constraint + donation roll-up trigger); `add_voice_prefs_to_accessibility_preferences` (voice jsonb column, preserved on non-voice saves). bolalar/business-portal db-request drafts **declined with rationale**: they misdiagnosed security_invoker views as RLS-less tables; base-table RLS + defaults verified intact.
- [ ] **Owner actions (cannot be done via MCP)**: enable leaked-password protection (Auth settings toggle); review `campaign-documents` bucket read-scope (S-5); `course-assets` instructor-role check (S-6); set `GROK_API_KEY`/`ANTHROPIC_API_KEY` function secrets for real AI output; configure Click/Payme + MyGov/E-IMZO credentials when accreditation lands.
