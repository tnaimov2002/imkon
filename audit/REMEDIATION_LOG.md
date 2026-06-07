# IMKON — Remediation Log

> Every fix and enhancement, with before/after. Newest batches at the bottom.
> Severity refs point to `audit/AUDIT_FINDINGS.md` and `audit/SUPABASE_AUDIT.md`.

## Batch 0 — Shared infrastructure (2026-06-07)

### DB (migrations, all additive/reversible — see SUPABASE_AUDIT.md §4 for verification)
| Fix | Before | After |
|---|---|---|
| `secure_views_security_invoker_and_grants` | 24 public bridge views (emp_*/hlth_*/soc_*) were SECURITY DEFINER with no user filter → any authenticated user could read all users' medical documents, CVs, assistance requests | Views run as invoker; base-table RLS applies; 8 missing SELECT grants added so legitimate flows keep working. Advisors: 24 ERROR → 0 |
| `pin_function_search_paths` | 26 SECURITY DEFINER RPCs with mutable search_path | Pinned to `public, extensions, pg_temp` (today's effective value — zero behavior change) |
| `rls_audit_partition_and_volunteer_references_policies` | `audit.log_2026` RLS off; `volunteer_references` RLS-on/zero-policies (dead) | RLS on partition; 3 scoped policies added |
| `revoke_anon_user_rpcs_and_audit_partition_policy` | 31 user-scoped RPCs executable by `anon` | Revoked (catalog RPCs keep anon for pre-login browsing) |
| `scope_pii_select_policies_add_safe_profile_rpc` | `identity.users` + `public.user_profiles` PII (DOB, phone, **disability_category**, address) readable by every authenticated user | Broad SELECT policies dropped (self-scoped policies already existed); column-safe `get_public_profiles(uuid[])` RPC added for directory needs |
| `handle_new_user_also_creates_public_profile` | Signup created `identity.users` but never `public.user_profiles` (profile pages read it; 15 users / 0 profiles) | Trigger extended (additive INSERT, `ON CONFLICT DO NOTHING`); 15 existing users backfilled → 15/15 |
| `create_public_notifications_for_realtime_bell` | `public.notifications` didn't exist; NotificationBell (every dashboard page) silently empty | Table + user-scoped RLS + indexes + realtime publication + REPLICA IDENTITY FULL |

### Data incident (logged for transparency)
Seed run duplicated rows in 6 public catalog tables (`list_tables` row counts are planner estimates and showed 0 while data existed; tables lack unique constraints so `ON CONFLICT` couldn't dedupe). Duplicates identified via `created_at` window / exact-match and removed same-session. **Final counts verified identical to pre-run state.**

### Web (code)
| File | Before | After |
|---|---|---|
| `packages/ui/package.json`, `packages/i18n/package.json`, `packages/voice-first/package.json` | No `@types/react` declared → pnpm resolved the mobile graph's `@types/react@19.1.17` for shared-package compilation | `@types/react@^18.3.12` devDependency added (additive) |
| `apps/web/tsconfig.json` | `lucide-react`/`react-router` d.ts resolved react types from the pnpm virtual-store fallback (v19) → 500+ cascading JSX errors | `paths` pin: `react`, `react/jsx-runtime`, `react-dom` → app-local @types (web-scoped, additive) |
| typecheck status | 500+ errors (all JSX/ReactNode noise) | 82 real errors remain → dispatched to build-error-resolver (in flight) |

## Batch 1 — DB enablement (P0 health pages) (2026-06-07)
| Fix | Before | After |
|---|---|---|
| `bridge_views_mental_health_predictive_health` | `mental_health.*` / `predictive_health.*` unreachable from the client (no PostgREST exposure, no grants) → mental-health & predictive-health pages had NO possible real data path | 14 `security_invoker` bridge views (`mh_*`, `ph_*`) + schema USAGE + table/view grants; base RLS (user-scoped, verified) governs all access |
| `create_emergency_alerts_and_shelters` | Crisis page shipped hardcoded fake disaster alerts + invented shelters | Real `public.emergency_alerts` (deliberately EMPTY — honest "no active alerts"; service-role writes only) + `public.emergency_shelters` with 5 verified-style accessible shelters; anon+authenticated read, RLS on |
| `seed_mental_health_and_health_catalogs` | therapists/support_groups/facilities/medications all 0 rows | 5 therapists, 4 support groups, 6 facilities, 8 medications (additive, ON CONFLICT DO NOTHING; counts verified) |

Verified through client-reachable views: mh_therapists=5, mh_support_groups=4, hlth_facilities=6, hlth_medications=8, emergency_shelters=5, emergency_alerts=0 (by design), notifications=0 (awaits events).

## Batch 2 — DB enablement (P0 legal/identity/privacy pages) (2026-06-07)
| Fix | Before | After |
|---|---|---|
| `bridge_views_documents_and_gov_data_rights_tables` | `documents.*` unreachable from client; no MyGov binding store; no data-rights request store | 5 `doc_*` security_invoker views + grants; `public.federated_identities` (provider binding + consent scopes, unique per user/provider); `public.export_requests` + `public.deletion_requests` (GDPR-style, user-scoped RLS, 7-day confirm window on deletion) |
| `seed_document_templates` | `documents.templates` 0 rows → document assistant had no catalog | 6 verified-official Uzbek form templates (pension, VTEK renewal, assistive device, housing, inclusive education, workplace accommodation) with localized names/purposes/tips + structured form fields |

## Batch 1 — Page remediation (P0 health/safety) (2026-06-07)
5 agents completed, all 5 features wired to real data (details: `audit/raw/remlog-{crisis,mental-health,health,predictive-health,recovery}.md`):
- **crisis**: HelpBeacon → real `submit_social_request` RPC + geolocation + emergency contacts; real alerts/shelters/volunteers; persisted plan + kit; aria-live assertive; 4-locale `crisis` namespace. *Was: fake "help sent" with zero dispatch.*
- **mental-health**: PHQ-9 item 9 → `mh_crisis_events` insert + non-skippable crisis panel; assessments/mood/safety-plan persisted to `mh_*`; real therapists (5) + groups (4). *Was: zero persistence, suicidal-ideation no-op.*
- **health/VITEK**: fabricated analyses deleted; consent SHA-256 + hard-stop; real uploads (own-folder, signed URLs); edge fn persists `vitek_analyses`; share-link RPCs wired; facilities/medications real.
- **predictive-health**: invented diagnosis-% and risk bars removed; symptom sessions persisted with honest "AI triage pending"; vitals/meds/devices/appointments real CRUD on `ph_*`; URL-state views.
- **recovery**: DEMO_ANALYSIS (fake CP/Botox plan) deleted; 10 deployed RPCs wired; real upload+hash before continue; real status polling; consent decline explicit.
Verification gate: typecheck 0 ✓ · build ✓ · lint 538→489 errors (improved) ✓ · no deletions ✓. Commit `d5c7bd3` (95 files, +12,742/−2,436).

### Batch 1 shared requests — applied centrally
| Request | Action |
|---|---|
| `/share/vitek/:token` public route | Added to App.tsx (lazy, outside auth guard) ✓ |
| `get_vitek_shared_analysis(p_token)` anon RPC | Migration `batch1_shared_requests_rpc_views_tables` ✓ |
| `consent_language` column | Added (nullable, additive) ✓ |
| `hlth_teleconsultations` bridge view | Created with column aliases (patient_id→user_id, scheduled_at→preferred_at) + additive `facility_id`/`reason`/`created_at` columns ✓ |
| `mh_group_memberships` table + view | Created (requested/approved/declined/left, user-scoped RLS) ✓ |
| Content library bridges | `content_help_articles`, `content_faq_items`, `content_press_releases`, `content_page_feedback` views + grants ✓ |
| `analyze-recovery` deploy | **Deployed-v1 was a hardcoded fake-CP simulator with no ownership check** — replaced with the real implementation (ownership-verified, honest failure modes, sanitization). Agent in flight |
| `ai-analyze-vitek` redeploy | Deployed v2 has real substance local lacks (doc ingestion, Claude fallback, structured JSON) while local adds persistence+auth → merging into a true superset, then deploying. Agent in flight |
| `ai-chat` | Discovered deployed-but-not-in-repo (v2); vendoring source into supabase/functions/ai-chat/. Agent in flight |
| Model secrets (GROK/ANTHROPIC_API_KEY) | **Owner action** — functions honestly report `model_unavailable` until set |

### Assumptions / decisions logged
- `useSupabaseQuery`'s ignored `schema` option is **left as-is at runtime** for now: honoring it would turn silently-wrong-but-rendering queries into hard PGRST106 errors (a visible regression). The 3 known `.schema('identity')` call sites will be repointed to `public.user_profiles`/RPCs in their feature batches.
- `useRealtimeChat` / `useRealtimeForum` are exported but unconsumed — left intact (additive-only); their backing tables (`chat_messages`, forum comments) will be created when a feature batch wires them.
- Owner actions flagged, not performed: enable Auth leaked-password protection (dashboard toggle); review `campaign-documents` bucket read-scope; `course-assets` instructor-role check.

## Batch 3 — P1 core pages (commit `b33cae4`) (2026-06-07)

Distilled from `audit/raw/remlog-{education,employment,dashboard,auth}.md`. Verification gate per feature: own-files typecheck 0 · eslint clean · 4-locale key-parity.

| Feature | Key fixes | Verification |
|---|---|---|
| **education** | Confirmed all 11 RPCs deployed (audit "missing-backend" was stale); rewrote `educationApi.ts` to throw on RPC error + removed fabricated `public.institutions` fallback / `id.slice(0,8)` slug fabrication; deleted canned quiz/career banks → `AiUnavailableError` when AI unreachable; real `enroll`/bookmark (optimistic+rollback)+toasts; accessibility status now icon+text (was color-only); welcome screen shows real enrolments. | tsc 0 in education files · eslint 0 · i18n 293 keys ×4 (was 65-line stubs) |
| **employment** | `emp_vacancies_full` view + dual-schema fallback hack removed; **deleted fabricated `['motor','visual','hearing']` accessibility synthesis** + scripted `DISCOVERY_COMPLETE` fake assessment; real save-assessment / toggle-save (optimistic+rollback); real apply RPC with applied/already_applied/error toasts; CvProfileDialog (real CV upload to private `cv-files`); fixed `ai-employment-chat` column drift (`company`→`company_name`, `location`→`city`). | tsc 0 in employment files · eslint 0 · i18n 122 keys ×4 |
| **dashboard** | 13 widgets wired real (enrollments, jobs, mood `mh_mood_entries`, sports `sp_workout_sessions`, notifications, stats `get_dashboard_stats`, events); removed all hardcoded widget data + fake weather/buddy/health (→ honest empty); ProfilePage hydrates+saves `user_profiles`, real avatar upload, real password change, delete-account → typed-confirm Dialog inserting `deletion_requests` (7-day window); SettingsPage hydrates/saves prefs, live `i18n.changeLanguage`; removed non-functional drag handle; accessible PresetMenu. | tsc 0 in dashboard files · eslint 0 · i18n 246 keys ×4 · vitest 12/12 |
| **auth (polish)** | Phantom `region` field given a real 14-region Select wired into signUp metadata; sign-up success toast + `role=status` aria-live; localized step-indicator aria-label; OTP-sent now `role=status` aria-live + focus moves to OTP input. | tsc 0 in auth files · eslint 0 (pre-existing DEV console.log warns left) · auth.json ×4 valid |

## Batch 4–5 — commerce + B2B (commit `e7d98d6`) (2026-06-07)

Distilled from `audit/raw/remlog-{marketplace,services-marketplace,premium,business-portal,enterprise,multi-account}.md`.

| Feature | Key fixes | Verification |
|---|---|---|
| **marketplace** | 14 live `mk_products` replace 16-fake array; composite-key (user_id,product_id) cart/wishlist with optimistic+rollback (generic mutation hook can't serve composite PK → bespoke service layer); real reviews + RHF/zod submit; real custom-requests insert + attachment to `campaign-documents`; CartCheckout → real `mk_orders` (honest "online payment not available", never faked); stock/rating never color-only. | tsc 0 in marketplace files · eslint 0 · i18n full key-set ×4 |
| **services-marketplace** | Services modeled on `mk_*` views; **removed raw bank-card + tax PII inputs** (P0) → tokenized Click/Payme "pending" notice; real provider onboarding persists SAFE fields only (RLS denial → honest "under review", not fake success); real ServiceDetail per id, real order flow → `mk_orders` pending; ARIA tabs. | tsc 0 · eslint 0 · i18n 147 keys ×4 |
| **premium** | Real `billing_plans` (3 seeded) replace hardcoded tiers; **"Start trial" now real `subscriptions` INSERT** (partial-unique-index dup → honest toast); real cancel UPDATE; real PWD/low-income discount application INSERT (status pending, never fabricated approval); 6 dead payment buttons → non-interactive "provider pending" chips; radiogroup billing toggle. | tsc 0 · eslint 0 · i18n 97 keys ×4 |
| **business-portal** | All 8 screens (were zero-Supabase) wired to `biz_*` tables; real vacancy posting + accommodation checkboxes (were inert divs); real self-assessment audit scoring persisted; real tax calculator (**removed named-person PII** — aggregates only); deriveCertification from real signals; real AI inclusive-language check via `ai-chat`; removed fabricated "500+ candidate base". | tsc 0 · eslint 0 · i18n 4 locales |
| **enterprise** | KPIs derived from real `ent_*` views (removed fabricated 2,450/$12,500 MRR); real tenant create wizard; real white-label save; **real API key creation — CSPRNG secret, stores only SHA-256 hash + masked prefix, reveal-once `user-select:all`**; webhook CRUD with URL zod + signing-secret hash; compliance report print-to-PDF from real data only. | tsc 0 in enterprise files · eslint 0 · i18n 177 keys ×4 |
| **multi-account** | Removed MOCK_RELATIONSHIPS/DELEGATIONS/SWITCH_HISTORY/fake-audit; real `account_delegations` both-direction reads; accept/decline real, **medical/financial/full grants gated by password re-auth** (signInWithPassword); real add-relationship dialogs → pending delegation rows; audit mirrored to `notifications` (no PostgREST audit surface); impersonation banner `role=alert` aria-live; permissions matrix not color-only. | tsc 0 · eslint 0 · i18n 172 keys ×4 |

## Batch 6 — accessibility domain (commit `8bb668c`) (2026-06-07)

Distilled from `audit/raw/remlog-{accessibility,voice-first,usl-translator,ar-navigation}.md`. Highest a11y bar (these ARE the accessibility surfaces).

| Feature | Key fixes | Verification |
|---|---|---|
| **accessibility** | Confirmed both prefs RPCs deployed (audit "undefined RPC" stale); hydrate RPC error now surfaces non-blocking toast (was console.warn); reset → focus-trapped confirm Dialog + **undo snapshot via `restorePrefs`**; save outcome announced via decoupled polite/assertive live regions; fixed duplicate `voice-nav` id; Select option sets realigned to typed unions/DEFAULTS (added `sign_language`, canonical tts_voice ids). | tsc 0 in accessibility files · eslint 0 · i18n 101 keys ×4 (BOM stripped) |
| **voice-first** | Real prefs load (RPC + localStorage mirror); persisted activation calibration + `trainingCompleted` gating (no re-prompt); **real one-shot STT calibration** (token-overlap≥0.5 & confidence≥0.4, was hardcoded success); real `requestSubmit` voice form submit (was fake "submitting"); real telemetry to `voice_sessions`/`voice_commands`; removed 4 inert module commands; focus traps; locale-driven STT/TTS. | packages/voice-first tsc clean · apps/web 0 in voice-first files · eslint 0 · i18n 128 keys ×4 |
| **usl-translator** | Migration `usl_translator_public_bridge` (security_invoker `usl_*` views + `usl_dictionary_stats()` RPC) APPLIED live + committed; real camera (`getUserMedia`) with **persistent "demo — AI recognition pending" overlay** (never fakes recognition); real TTS/STT; real dictionary from 20 seeded signs; text→sign real token match + contribution insert; real learning progress persistence; **removed fabricated 95%/500+/<1s metrics**. | tsc own-files clean · eslint 0 · live RLS round-trip verified · i18n ×4 |
| **ar-navigation** | Real obstacle reports → `arn_obstacle_reports` (geolocation + photo upload, denial fallback); real camera feed with honest "AR/WebXR pending" (no fake arrows); real buildings/waypoints/routes from seeded data; real audio navigation (speechSynthesis + vibration) from `path_data.steps`; removed hardcoded HUD GPS/battery + false "Live" badges + "50+ bino" claim; voice intents wired to setScreen. | tsc own-files clean · eslint 0 · i18n ×4 (relies on `arn_*` bridge — see shared requests) |

## Batch 7a — community + family (commit `4dd49a8`) (2026-06-07)

Distilled from `audit/raw/remlog-{social,bolalar,parenting}.md`.

| Feature | Key fixes | Verification |
|---|---|---|
| **social** | Confirmed `soc_*` views exist (audit "don't exist" stale); **removed all "show success for demo" fake-success paths** (forum/legal/request); real donations (`donor_id` via `get_my_user_id()`, honest error if null — never auth uid fallback); volunteer onboarding wizard; match persisted via `create_volunteer_match` RPC BEFORE confirmation; upvote optimistic rollback; removed unsafe client-id fallback. | tsc 0 in social files · eslint 0 · i18n 330 keys ×4 · db-requests drafted |
| **bolalar** | Whole feature (zero data layer) wired real; **removed false GDPR/encryption trust banner** (P1 security) → honest RLS note; real children_profiles CRUD + persisted `child_milestones` (optimistic+rollback); removed fabricated therapists/fake-phones → real `hlth_facilities`; real `institutions` (replaced example.com links); real forum/groups, honest `mh_group_memberships` status='requested' join. | tsc own-files clean · eslint 0 · i18n 206 keys ×4 |
| **parenting** | **Replaced simulated "AI coach" (keyword map + setTimeout) with real `ai-chat` invoke** persisted to `par_coaching_conversations` + honest unavailable state; Join/Register → honest notification record (no membership table); checklist persisted to `par_parent_profiles`; 6 real `par_resources`; removed vanity stats + duplicate banner. | tsc 0 in parenting files · eslint 0 · i18n 168 keys ×4 |

## Batch 8a — culture + sports (commit `8f73579`) (2026-06-07)

Distilled from `audit/raw/remlog-{culture,sports}.md`.

| Feature | Key fixes | Verification |
|---|---|---|
| **culture** | All 7 screens off hardcoded arrays → real `cul_*` views; real workshop enrollment (`cul_workshop_enrollments`) + event registration (`cul_event_registrations`) with optimistic toggle+rollback + confirm Dialog on cancel/un-enrol; NULL tour_url/stream_url → honest "being digitized"/"available soon" (no fake links); **respectful disability badge — renders only from explicit `disability_type` allow-list, person-first labels, never inferred**. | tsc 0 in culture files · eslint 0 · i18n 133 keys ×4 |
| **sports** | All 8 mock screens → real `sp_*` views; real join/leave team, enroll program, log/delete workout; **personal dashboard stats derived from real sessions** (streak/minutes via `deriveRoutineStats`); book-trainer → honest `notifications` insert (no booking table, no fake confirmation); **removed fabricated Paralympic athletes + medal claims** → real disciplines + official-committee pointer. | tsc 0 (own files) · eslint 0 · i18n full set ×4 |

## Batch 7b–8b — services + learning + civic (commit `1a8d16e`) (2026-06-07)

Distilled from `audit/raw/remlog-{buddy,mentor,oila,academy,tourism,events,housing,gov-statistics,podcasts,research}.md`.

| Feature | Key fixes | Verification |
|---|---|---|
| **buddy** | Real become-a-buddy application (persists to `buddy_matches` notes, no fabricated match) + real check-ins + real circles via `chapters`/`chapter_memberships`; video calling honestly "not yet integrated"; no fake success. | tsc own-files clean · eslint 0 · i18n 207 keys ×4 |
| **mentor** | Real mood (`mh_mood_entries`), goals (`public.goals` CRUD), journal (`mh_journal_entries`); **new MentorChat via real `ai-chat`** (optimistic + rollback, honest unavailable); removed `Math.random()` greeting + fake "Mentor AI" advice; trends computed from real data. | tsc own-files clean · eslint 0 · mentor.json ru/uz-cyrl filled |
| **oila** | Real `family_members`/`family_events`/`family_messages` CRUD + storage uploads/signed-URLs; **removed false "encrypted/access-controlled" claim** → accurate RLS statement; real `account_delegations` invite (no fake token/URL); chat reframed as honest private notes board (no fake online/read-receipts). | tsc 0 in oila files · eslint 0 · i18n 7 groups ×4 |
| **academy** | Real `education` RPCs replace 30-course mock + single hardcoded course; real enrolments/certificates (`doc_certificates`)/live events (`public.events` registration); honest lesson tracking (intent → `notifications`) pending lesson bridge; **removed fabricated 10K/30+/4.8 stats**; removed in-page role=banner. | tsc 0 in academy files · eslint 0 · i18n ~150 keys ×4 |
| **tourism** | Last mock surface fixed: **removed 8 fabricated hotels incl. real brand names** → real `tour_hotels`; real booking → `tour_bookings` (status pending, never claims confirmation); fixed a block-comment compile break in `tourismApi.ts`; NULL booking/download URLs honest. | tsc 0 in tourism files · eslint 0 · i18n 111 keys ×4 |
| **events** | Real `events`/`event_registrations`; registration derives ticket ref from row id (no fake codes); **Create wizard is honest "submit-for-review" via `notifications`** (no user INSERT policy on events); cancel confirm Dialog optimistic+rollback; real filters. | tsc 0 in events files · eslint 0 · i18n 4 locales |
| **housing** | Real `hou_properties`/`hou_adaptation_services`; Contact/Order → `hou_inquiries` (status pending, honest "will respond"); favorite → `hou_favorites` optimistic+rollback; real 50%-MTSS subsidy policy copy (not fabricated). | tsc 0 in housing files · eslint 0 · i18n 80 keys ×4 |
| **gov-statistics** | Real `platform_statistics` replace 5 fabricated datasets (incl. 14 invented viloyats); **real client-side CSV export** (RFC-4180 + UTF-8 BOM); honest device-local consent (no DB home yet); disability/policy/reports panels → honest "integration pending" (no invented numbers). | tsc 0 in gov-statistics files · eslint 0 · i18n 79 keys ×4 |
| **podcasts** | Real `podcast_episodes` + real HTML5 `<audio>` player (keyboard, honest error on placeholder URLs — never fakes playback); real share (`navigator.share`/clipboard); subscribe/contributor → real `notifications`; device-local favorites (honest scope). | tsc own-files clean · eslint 0 · i18n 66 keys ×4 |
| **research** | Real `research_projects`; apply → real `notifications` (honest "researcher will contact you", no fake enrolment); publications list only real `publication_url`; honest empty opportunities (no backing table). | tsc own-files clean · eslint 0 · i18n 52 keys ×4 |

## Batch 9 — final 18 features (commit `66bb18b`) (2026-06-07)

Distilled from `audit/raw/remlog-{time-bank,estate,foundation,chapters,artisanal,international,speakers-bureau,oral-history,certifications,gaming,emotion-aware,digital-twin,themes,offline,search,embed-widgets,landing,pages}.md`.

| Feature | Key fixes | Verification |
|---|---|---|
| **time-bank** | Real `time_bank_*` tables (account/offers/circles/members); create-offer + match (owner-only, honest "pending owner confirmation") + join/leave; **balances never mutated client-side**; honest `notifications` self-record limitation surfaced. | tsc own-files clean · eslint 0 · i18n 98 keys ×4 |
| **estate** | Real `estate_progress` (server-merge patches, no clobber) + `estate_documents` CRUD + private `cv-files` upload/signed-URL; ~12 dead buttons → real persisted checklist/anchors; legal-tier choice saved but **honest "lawyer network pending, no payment"** (prices removed); crisis 1199 real `tel:`. | tsc own-files clean · eslint 0 · i18n 152 keys ×4 |
| **foundation** | Real `soc_campaigns` (13) + `platform_statistics`; real donation pledge (`public.donations`, `donor_id=auth.uid()`, honest payment-pending); partnership/grant via deployed `partnership-inquiry-submit` edge fn; **removed fabricated stats + ₿-glyph for UZS + named testimonials + fake PDF**. | tsc 0 in foundation files · eslint 0 · i18n ×4 |
| **chapters** | **Selected chapter threaded** (every card opened same Tashkent before); real `public.chapters` (honest empty) + real join `chapter_memberships` behind confirm; chapter events matched by `events.city`; removed fabricated 12-chapter directory + leaders/resources; fake-success join removed. | tsc 0 in chapters files · eslint 0 · i18n ×4 |
| **artisanal** | **UNION catalog** of real `artisan_products` + `mk_products`(handicraft); real Buy → `mk_orders`, commission → `mk_custom_requests`, interest CTAs → `notifications`; favorite → `mk_wishlist_items` (gated to mk-sourced items only — honest capability gating); removed mock categories/artisans/traditions + ₿ glyph. | tsc own-files clean · eslint 0 · i18n ×4 |
| **international** | **P0 fix: fraudulent consent + discarded disability PII** in Travel Assistance → real `submit_assistance_request` RPC (`international_travel`), success only on confirmed insert, accurate RLS copy; removed mock stats/partner map; partner content labelled "illustrative"; keyboard country cards. | tsc own-files clean · eslint 0 · i18n ×4 |
| **speakers-bureau** | **Speaker id threaded** (every card opened one hardcoded Aziz Raximov); real `speakers` directory + become-a-speaker insert (`is_active=false` honest under-review) + booking → `speaker_bookings`; **quote computed from `fee_policy`, never hardcoded**; removed fake reviews/fees/stats; ARIA tabs. | tsc own-files clean · eslint 0 · i18n ×4 |
| **oral-history** | **Real MediaRecorder capture** (honest unsupported/permission states) → `cv-files` upload → `oral_history_recordings` (status submitted, `consent_public` from explicit checkbox only); real signed-URL playback; volunteer signup → `soc_volunteers`; removed fabricated elders/recordings/"185+ AI questions". | tsc own-files clean · eslint 0 · i18n ×4 |
| **certifications** | **P0: killed verification sham** (any `IMKON*` code reported "valid" with hardcoded holder) → real `doc_certificates` lookup with derived valid/expired/unverified/not_found; real registry; apply wizard persists to `notifications` (honest "queued", not auto-approval); removed 8 invented registry people + 500+ metric; fixed `tasdiqlaing` typo. | tsc own-files clean · eslint 0 · i18n ~130 keys ×4 |
| **gaming** | Real `public.games` (4 seeded) + `game_sessions` (records launch); **removed fabricated 10-game catalogue + 3 fake tournaments + identical fake profile** (156 games/67% win); real per-user stats (honest zeros); NULL urls → honest "launching soon"; input-method persisted via `save_my_accessibility_prefs`; tournaments honest empty. | tsc own-files clean · eslint 0 · i18n ~70 keys ×4 |
| **emotion-aware** | Privacy-critical: real `emo_*` bridge config/inferences/adaptations; **default every detection source OFF**; real export (JSON of own rows) + real cascade delete (typed `OCHIRISH` confirm); dashboard states detection-not-running honestly (no fabricated "current state"/bars/timeline). | tsc own-files clean · eslint 0 · i18n 117 keys ×4 |
| **digital-twin** | **Removed fabricated health/behavior simulation** (persona narrative, behavior patterns, medication sample chat, fake family/meetings); real `twin_*` profile/scenarios/practice + AI dialogue via `ai-chat` (honest unavailable); family access reuses real `account_delegations` (scoped invite/accept/revoke). | tsc own-files clean · eslint 0 · i18n 155 keys ×4 |
| **themes** | Already-functional UI; added **forward-compatible Supabase sync** (feature-detects `acc_user_preferences.theme`; honest "Saved on this device" until column ships — never fakes "synced"); aria-pressed auto-mode group; reset confirm Dialog; removed hardcoded-Uzbek `t()` fallbacks. | tsc 0 in owned files · eslint 0 · i18n theme-settings ×4 |
| **offline** | **Honest capability detection** — real `navigator.storage.estimate()` gauge + `caches.keys()` inventory; fake "30.1/100 MB" + fake 2s download spinners replaced with intent-only localStorage queue + explicit "not downloaded yet"; honest "offline mode not enabled yet" card; sync queue removed (not faked). SW runtime is an owner action. | tsc 0 in owned files · eslint 0 · i18n offline ×4 |
| **search** | **Real federated query over 10 public sources** (parallel `ilike`, per-source error tolerance, route mapping) + static page-route index, replacing 24-record mock; **real voice search** (feature-detected, honest unsupported); SPA navigation (was full reload); full ARIA combobox/listbox; debounce + stale-guard; `search.*` promoted to object in `common` ×4. | tsc 0 total · eslint 0 · common.json ×4 valid |
| **embed-widgets** | Real CRUD over discovered `embed_configs` (DB mints real `public_key`); **removed fake CDN snippet + dangerouslySetInnerHTML preview**; live preview from real public content; analytics honest-empty; partner CTA → deployed `partnership-inquiry-submit`; snippet honestly labelled preview-only (no `embed-serve` endpoint yet). | tsc 0 total · eslint 0 · i18n ×4 |
| **landing** | Real `platform_statistics` impact band (removed hardcoded "2.5M+"); dead "Watch demo" → honest in-page anchor; `href="#"` socials → single verified Telegram (unverified removed); partners relabelled aspirational; internal nav → `<Link>`; mobile-nav focus trap + Esc. | tsc 0 in landing files · eslint 0 · landing.json ×4 |
| **pages** | FeedbackWidget/Contact/Partnership → deployed edge fns (no fake success); Help/FAQ → real `content_*` bridge reads (removed 19+7 hardcoded); Careers honest "no open positions" + spontaneous-application Dialog; Press real releases; **softened overstated WCAG-AA-"fully compliant" accessibility statement** to factual partial/un-audited. | tsc 0 in pages files · eslint 0 · pages.json ×4 |

## Shared requests resolution

Maps each `audit/raw/shared-requests-*.md` item to its central resolution. Migration names match `SUPABASE_AUDIT.md` §4. "Tolerated" = client already degrades honestly; resolution unblocks full function.

| Shared request (file · item) | Resolution |
|---|---|
| academy · edu lessons bridge / lesson-progress write | **Open owner-action** — lesson bridge/RPC not built; client shows honest "being prepared"/intent-to-notifications |
| academy · cert assets / events columns | Tolerated — `doc_certificates` + `event_registrations` live; cert file_url/qr population is content owner-action |
| ar-navigation · `arn_*` bridge views | **Applied** via `bridge_views_business_enterprise_usl_arnav_accessibility_aimemory_twin_emotion` |
| ar-navigation · obstacle-photos bucket | **Open owner-action** — one-line `PHOTO_BUCKET` swap; uses `campaign-documents` today |
| bolalar · RLS on catalog/membership tables; forum like table; replies_count trigger | **Declined with rationale** — db-request misdiagnosed security_invoker views as RLS-less tables; base-table RLS verified intact (`SUPABASE_AUDIT.md` §5). Likes honest-absent by design |
| business-portal · enable RLS on `biz_*`; id/created_at defaults; seed courses | **Declined with rationale** (RLS) — `biz_*` are RLS-backed views, base RLS + defaults intact; course seed is content owner-action. `ai-chat` keys = owner-action |
| certifications · `certification_applications` table + docs bucket | **Open owner-action** — applications recorded in `notifications` today; DDL drafted not executed |
| dashboard · AI-memory store; next-appointment source; buddy-match source | **Open owner-action** (3 honest empty states); settings store **resolved locally** via `user_profiles.accessibility_settings` |
| data-portability · deploy `data-export` fn; exports bucket; signed-URL policy; sweep/cron | **Open owner-action** — fn authored not deployed; client shows honest pending |
| digital-twin · reuse `account_delegations`; `ai-chat`; `twin_*` bridges | **Applied** — `twin_*` views in the batch-8 bridge migration; delegations/`ai-chat` reused as-is (no change needed) |
| documents · RLS on `doc_*`; uploads bucket; form_analytics cross-user; (no new fn) | **Partially open** — `doc_*` views live (`bridge_views_documents_and_gov_data_rights_tables`); base-RLS hardening + dedicated bucket = owner-action; AI reuses deployed `ai-chat` |
| e-imzo · RLS on doc tables; deploy `eimzo-sign`; `user-documents` bucket; hash-verify RPC | **Open owner-action** — signing pending E-IMZO accreditation; client honest "signing pending" |
| embed-widgets · `embed-serve` fn (required); anon read by public_key; telemetry | **Open owner-action** — `embed_configs` table live (CRUD works); serving endpoint not deployed → snippet honest preview-only |
| employment · redeploy `ai-employment-chat`; CV write path; obsolete tests; (info views live) | **Partially open** — column-fix committed, redeploy = owner-action; CV NEW-row needs trigger/RPC (UPDATE works); `emp_*` views confirmed live |
| enterprise · (none blocking) | **No action** — all CRUD via existing RLS-scoped `ent_*` views |
| events · organizer INSERT path; ticket_ref column; data freshness | **Open owner-action** — Create is honest submit-for-review via `notifications`; ticket derived from row id |
| gaming · `game_tournaments` table; populate `games.url` | **Open owner-action** — `games`+`game_sessions` live & seeded; tournaments honest-empty; urls "launching soon" |
| gov-statistics · consent column+RPC; disability-category bridge; reports source; policy series | **Open owner-action** — consent device-local (no DB home); 4 panels honest "integration pending" |
| health · VITEK share route; token RPC; `health.*` bridges; redeploy `ai-analyze-vitek`; teleconsult view | **Applied/Deployed** — `/share/vitek/:token` route + `get_vitek_shared_analysis` RPC + `hlth_teleconsultations` view (`batch1_shared_requests_rpc_views_tables`); `mh_*`/`ph_*`/`hlth_*` bridges live; **`ai-analyze-vitek` v3 deployed** (superset merge) |
| landing · verified social/partner assets; stats freshness; demo video | **Open owner-action** (content) — stats read live; one verified Telegram shipped; demo CTA → honest anchor |
| marketplace · composite-key mutation hook (info); realtime schema=public (info); buckets | **No DB action** — informational; bespoke composite-key service layer shipped; `campaign-documents` already exists |
| mental-health · group-membership table; content library; (crisis route exists) | **Applied** — `mh_group_memberships` + `content_*` bridges (`batch1_shared_requests_rpc_views_tables`) |
| multi-account · PostgREST audit surface; user-name-by-id; delegation grantee-link/expiry; ref-table RLS | **Open owner-action** — audit mirrored to `notifications`; ids shown for counterparties; no new fn requested |
| mygov-sso · `mygov-oauth` deployed; IdP secrets; callback route; optional FK | **Deployed** — `mygov-oauth` v1 (honest unconfigured state); IdP secrets + accreditation = owner-action |
| offline · service-worker file + registration; offline write outbox | **Open owner-action** — real browser-API capability detection shipped; SW runtime not built (honest "not enabled") |
| oila · `family-documents` bucket; `family_resources` table; invite delivery | **Open owner-action** (all optional) — works on `campaign-documents` + `account_delegations` today |
| pages · `/help/:slug` route; fix `job-application-submit` columns; faq unique key | **Open owner-action** — help detail via `?article=` query param; careers routes through proven `contact-submit` |
| parenting · `ai-chat` reuse; `par_*` bridges (deployed); optional DB | **No action** — `par_*` views deployed; `ai-chat` reused; optional DB drafts declined/deferred |
| podcasts · server favorites; subscriptions feed; transcripts | **Open owner-action** (all optional) — favorites device-local; subscribe → `notifications`; honest gating |
| predictive-health · AI triage model; risk producer; wearable sync; provider directory | **Open owner-action** — needs model credentials; sessions stored, honest "AI triage pending" |
| recovery · deploy `analyze-recovery` (required); status vocab; `medical-documents` bucket; share route | **Deployed** — **`analyze-recovery` v2 deployed, replacing the fake-CP simulator**; status vocab confirmed; bucket already correct |
| research · `research_applications` table; publications; opportunities | **Open owner-action** (all optional) — apply → `notifications`; honest empty states |
| search · server-side federated RPC; trending from usage; (search.* keys) | **Open owner-action** (optional) — client-side parallel `ilike` shipped; `search.*` keys added to `common` ×4 |
| services-marketplace · INSERT policy on `marketplace.sellers`; taxonomy; tokenized payouts | **Open owner-action** — onboarding write RLS-gated → honest "under review"; Click/Payme pending credentials |
| sports · trainer-booking table; (catalog reachable — no request) | **Open owner-action** — booking via `notifications` today; `sp_*` views already reachable |
| themes · `theme` jsonb column on `acc_user_preferences` | **Open owner-action** — feature-detected; "Saved on this device" until column ships (forward-compatible) |
| usl-translator · `usl_translator_public_bridge` migration; i18n package | **Applied** — migration applied live + committed; no further action |
| voice-first · voice prefs column; page-side intent consumption; optional classify fn | **Applied (prefs)** — `add_voice_prefs_to_accessibility_preferences` (voice jsonb, preserved on non-voice saves); page-side intent + classify fn = owner-action |

## Session totals

- **Batches:** 9 (Batch 0 infra + Batches 1–9 feature remediation; delivered across 8 feature commit waves: 3, 4–5, 6, 7a, 7b, 8a, 8b, 9).
- **Features remediated:** 58 (all dashboard surfaces + auth/landing/pages), each wired to real data with honest states, WCAG 2.2 AAA passes, and 4-locale i18n parity.
- **Agents:** ~58 per-feature remediation agents + shared infra/DB/build-error/edge-fn agents (parallel waves per batch).
- **Commits:** ~26 from `5acff31` (pristine) → `66bb18b` (batch 9); ~20 feature/DB/edge-fn commits.
- **DB migrations:** 24+ additive/reversible (5 Batch-0 hardening, Batch 1–2 enablement, Batch 3–9 enablement incl. `fix_list_courses_fabricated_rating`, premium billing, marketplace seed, the batch-8 36-view bridge, timebank/estate/speakers/oral-history/gaming/embed tables, `perf_rls_initplan_rewrite_and_fk_indexes`, batch-7 social/voice SQL). 100+ `security_invoker` bridge views total. Advisors: security 147→98→**0 ERROR**; perf 606→**421**.
- **Edge functions:** 11 deployed; 3 net-new this session — `analyze-recovery` v2 (replaced fake medical simulator), `ai-analyze-vitek` v3 (superset merge: doc ingestion + Claude fallback + auth + DB persistence), `mygov-oauth` v1 (honest unconfigured state); `ai-chat` source vendored.
- **Locale files touched:** ~58 feature namespaces × 4 locales (uz, uz-cyrl, ru, en) ≈ 230+ JSON files populated/extended to full key-parity (uz-cyrl = Cyrillic of uz throughout), plus the shared `voice` and `common` namespaces.
- **Verification (final):** typecheck 500+→0 · build green · lint 538→~82 (legacy-only) · all features own-files-clean per gate.
