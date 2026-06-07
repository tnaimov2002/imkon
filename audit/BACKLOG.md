# IMKON Phase 4 Remediation Backlog

> Ordered batch plan to wire fake/broken controls to real behavior across the IMKON
> Vite + React SPA (`/dashboard/*`). Derived from 58 feature audits + `drift.json`,
> `infra-patterns.json`, `rpc-inventory.json`.

## How to read this

- **Page tiers**: P0 = safety/legal-critical, P1 = primary product flows, P2 = standard,
  P3 = peripheral. Batches run **P0 → P1 → P2 → P3**.
- **Schema reality (critical, applies everywhere)**: `supabase-js` reaches **only the
  `public` schema** and `useSupabaseQuery`/`useSupabaseMutation` **silently ignore their
  `schema` option** (`useSupabase.ts:74`). 43 public RPCs + 24 `security_invoker` bridge
  views already exist. **Every reference to a non-`public` table (`health.*`, `culture.*`,
  `sports.*`, `marketplace.*`, `employment.*`, `documents.*`, `enterprise.*`, `twin.*`,
  `emotion_aware.*`, `ar_navigation.*`, `usl_translator.*`, `mental_health.*`,
  `predictive_health.*`, `business.*`, `tourism.*`, `housing.*`, `parenting.*`, `social_support.*`)
  must go through a public bridge view or a `SECURITY DEFINER` RPC.** This is wired in Batch 0
  and assumed thereafter.
- **i18n strategy (conflict-avoidance)**: Each feature gets **ONE NEW namespace JSON per
  feature, created in all 4 locales** (`uz`, `uz-cyrl`, `ru`, `en`) — never edit existing
  shared `common.json`. New namespaces are **registered once** in Batch 0
  (`packages/i18n/src/index.ts`) so per-page work only adds key files (no merge conflicts).
- **"DB need" legend** per page:
  `[client-only]` = wiring/handlers only, table exists & reachable & has data;
  `[seed]` = table exists but EMPTY, needs additive catalog seed;
  `[bridge]` = needs public view/RPC over non-public schema;
  `[new-table]` = no backing table exists, must be created;
  `[edge-fn]` = needs a new/missing Supabase edge function.

---

## Batch 0 — Shared Infrastructure (blocks everything; do first)

1. **Typecheck / `@types/react` fix** — repair the TS toolchain so `pnpm tsc --noEmit`
   passes clean; this gates every later batch's verification.
2. **`useSupabaseQuery` schema honoring** (`useSupabase.ts:74`) — apply the `schema` option:
   `(opts.schema ? supabase.schema(opts.schema) : supabase).from(table)`; add `schema` to
   `useSupabaseMutation`. Fix the stale-closure refetch foot-gun (key effect on serialized
   options) and the `count:'estimated'` + magic-20 pagination default.
3. **`/forgot-password` route + flow** — add route in `App.tsx`, build `ForgotPasswordForm`
   calling `supabase.auth.resetPasswordForEmail`; convert `SignInForm` raw `<a>` links to
   `<Link>` (kills dead-link → catch-all redirect).
4. **Profile creation on signup** — wire `useProfile.createProfile` (or add an
   `identity.handle_new_user` AFTER INSERT trigger) so an app profile row exists; stop using
   `auth.user_metadata` as system-of-record. Expose a public `get/update_my_profile` RPC since
   `identity.users` is non-public.
5. **ErrorBoundary coverage** — wrap App root / `<Suspense>` / public+auth trees (currently
   only the dashboard `<Outlet>` is wrapped); make fallback i18n-aware; switch to
   `import.meta.env.DEV`.
6. **`notifications` + `chat_messages` DB tables** — create real `public.notifications`,
   `public.chat_messages`, `public.chat_conversations`, and `public.forum_comments` (or alias
   to existing `forum_replies`) so `useRealtimeNotifications`/`useRealtimeChat`/`useRealtimeForum`
   stop silently swallowing errors to empty state. `[new-table]`
7. **Global toast + dialog primitives** — adopt `sonner` (in deps, unused) for success/error
   feedback and reuse `Dialog.tsx` (focus-trap) for all confirmations; establish the
   loading/error/empty + `aria-live` pattern used by every later batch.
8. **i18n namespace registration strategy** — register one new namespace per feature in
   `packages/i18n/src/index.ts` up front (`crisis`, `mentalHealth`, `predictiveHealth`,
   `eimzo`, `mygov`, `documents`, `dataPortability`, `marketplace`, `servicesMarketplace`,
   `premium`, `businessPortal`, `enterprise`, `multiAccount`, `accessibility`, `usl`, `ar`,
   `social`, `voiceFirst`, `search`, `themes`, `offline`, `culture`, `sports`, `tourism`,
   `events`, `housing`, `govStatistics`, `embedWidgets`, `digitalTwin`, `emotionAware`,
   `parenting`, `academy`, `podcasts`, `research`, `buddy`, `mentor`, `timeBank`, `oila`,
   `bolalar`, `estate`, `garden`, `animals`, `foundation`, `chapters`, `international`,
   `speakers`, `certifications`, `artisanal`, `oralHistory`, `gaming`, `pages`, `international`,
   `profile`, `settings`). Switch eager bundling to lazy/per-locale to cut bundle size.
9. **Prod hardening** — set `build.sourcemap` to `hidden`/`false`; remove `console.*` PII/error
   leaks (recovery, education, employment, social, dashboard); add `.catch` to
   `AuthProvider.getSession()`.
10. **PWA** — either add the missing `/icons/*.png` + a real service worker (vite-plugin-pwa)
    or remove the manifest's offline claims (see Offline page in Batch 9).

---

## Batch 1 — P0 Safety/Legal core (mental + physical health)

### crisis (`/dashboard/crisis`) — needs: `[bridge]` + `[seed]` + `[edge-fn]` + `[new-table]`
- Replace fake **HelpBeacon**: capture `navigator.geolocation`, insert `social_support.assistance_requests` (via bridge RPC), dispatch to `notifications`/volunteers; show true pending/success/error — never claim "help sent" until confirmed.
- Replace hardcoded **ALERTS** with a real alerts feed `[new-table public.emergency_alerts]` + freshness/empty states; do not ship static disaster alerts.
- Wire **SHELTERS** to a verified facilities table `[new-table/seed]` with live capacity/distance; wire **VOLUNTEERS** to `social_support.volunteers` `[bridge]` (data exists: 20 volunteers).
- Load personal **PLAN_STATUS** + Emergency Kit from `public.emergency_plans`/`emergency_contacts` `[bridge/seed]`; wire dead "To'ldirish"/hero "Mening rejam"/"Ogohlantirishlar"/kit checkboxes.
- a11y: `aria-live="assertive"` on beacon confirmation; text+`aria-label` for shelter/volunteer status (no color/emoji-only); guard pulse animation behind reduced-motion.
- i18n: create `crisis` namespace (4 locales); safety copy must exist in all locales.

### mental-health (`/dashboard/mental-health`) — needs: `[bridge]` + `[seed]`
- **Suicidal-ideation no-op (PHQ-9 item 9)**: persist `mental_health.crisis_events` + auto-route to crisis surface; persist full result to `mental_health.assessments` `[bridge]`.
- Wire **"Create safety plan"** to a real editor persisted to `mental_health.safety_plans`; load existing via bridge RPC.
- Replace fabricated **therapists** with `mental_health.therapists` (EMPTY → `[seed]`), real verified badge, real `tel:`; wire dead booking button + Join on `support_groups` `[seed]`.
- Persist **mood selector** to `mental_health.mood_entries`; drive Journey weekly chart from real entries (no fake "improving" trend); wire self-help tool cards / psychoeducation to `content.help_articles` `[bridge]` or remove affordances.
- a11y: `role="alert"` on results + self-harm warning; remove false `cursor:pointer`/`tabIndex` on non-actionable cards; reduced-motion; `aria-pressed`/radiogroup on mood buttons.
- i18n: `mentalHealth` namespace; prioritize crisis/safety strings.

### health / VITEK (`/dashboard/health`) — needs: `[bridge]` + `[edge-fn]` + `[seed]`
- **Stop fabricating medical analysis**: remove `defaultAnalysis`/`mockAnalysis`; gate results on a persisted `health.vitek_analyses` row; never default `safety_validation_passed=true` client-side.
- **ai-analyze-vitek edge fn** must persist results to `health.vitek_analyses` and return real `analysis_id`; create `hlth_*` public bridge views/RPCs for `medical_documents`/`vitek_analyses`/`share_links`/`consent_audit_log` `[bridge]` (the `hlth_*` views referenced by code do not exist).
- **Consent**: SHA-256 (`crypto.subtle`) hash, persist to `health.consent_audit_log`, hard-stop if write fails (`VitekConsentScreen` ignores failure today).
- Drive **AnalysisProgress** from real status (Realtime/poll), not a timer; wire dead "Save" button; add `/share/vitek/:token` route + viewer; resolve internal user id via reachable RPC.
- Telemedicine/Facilities/Medications cards: implement against `health.*` (EMPTY → `[seed]`) or mark `aria-disabled` (not dead placeholder).
- a11y: `aria-live` on upload/consent/share/copy; reduced-motion. i18n: use existing `health.json` keys (already 4-locale) — stop bypassing them.

### predictive-health (`/dashboard/predictive-health`) — needs: `[bridge]` + `[seed]` + `[edge-fn]`
- **Remove fabricated medical inference**: SymptomChecker fixed "diagnosis %" (ignores input) and HealthRiskScore invented disease-risk bars must go; replace with triage disclaimer + real edge-fn `[edge-fn]` writing `predictive_health.symptom_sessions`/`risk_assessments`.
- Load vitals/medications/devices/appointments from `predictive_health.*` (EMPTY → `[seed]`/`[bridge]`); wire dead controls: "Qabul qildim" (→ `medication_log`), Add medication, Pair wearable, Book appointment.
- Move screen state to routes/URL; add data layer + `useAuth`.
- a11y: chart `role="img"`/table alt; `aria-pressed`/`aria-live`; text labels for trend/status; reduced-motion; `:focus-visible`. i18n: `predictiveHealth` namespace (translate medical disclaimers).

### recovery (`/dashboard/recovery`) — needs: `[edge-fn]` + `[bridge]`
- **Implement the 10 missing RPCs** (`get_recovery_status`, `save_medical_history`, `submit_recovery_document`, `start_recovery_analysis`, `get_analysis_status`, `create_doctor_share_link`, `revoke_share_link`, `get_share_links`, `save_progress_entry`, `get_progress_entries`) over `recovery.*` `[bridge/edge-fn]` (NOTE: rpc-inventory shows these names — verify deployment).
- Deploy **`analyze-recovery` edge fn** (missing) writing `recovery.analyses`; surface invocation failure (no silent fire-and-forget).
- Delete `DEMO_ANALYSIS` (fabricated CP/Botox plan); fetch real analysis by id; drive ProcessingScreen from real status (no timer); actually upload docs (`uploadMedicalDocument` per file) before allowing continue.
- Security: signed URLs (not public) for PHI; SHA-256 file hash; persist readiness answers (`saveReadinessAssessment` RPC); strip console PII.
- a11y: DoctorShareDialog focus-trap/Esc; Enter+Space on role=button rows; `aria-live`; consent decline → explicit button not 2s redirect. i18n: use existing recovery namespace for the few hardcoded strings.

---

## Batch 2 — P0 Legal/Identity/Privacy (gov + documents + data rights)

### e-imzo (`/dashboard/e-imzo`) — needs: `[bridge]` + `[edge-fn]` + `[new-table]`
- Replace `MOCK_CERTIFICATES`/`MOCK_DOCUMENTS` with real per-user data via bridge over `documents.certificates`/`user_forms` `[bridge]`; never render a fabricated "Faol" cert or fake SHA256.
- Implement real E-IMZO signing (browser client / gov PKCS#7 service) `[edge-fn]`; persist signature + `audit.log`; remove fake "successfully signed" + hardcoded hash.
- Wire dead controls: add-cert, file upload (`useSupabaseStorage`, block advance until valid file), download/QR/view, public hash/QR verification (resolve against signature store, not nothing).
- a11y: label the SHA256 input; `aria-label` icon-only buttons; `aria-live` signing status. i18n: `eimzo` namespace; remove unused `t`.

### mygov-sso (`/dashboard/mygov-sso`) — needs: `[edge-fn]` + `[bridge]` + `[new-table]`
- Implement real MyGov OAuth2/OIDC (server-side token exchange) `[edge-fn]`; persist binding `[new-table federated_identities]`; reflect link state from record (link/unlink/sync currently just flip local state).
- Real **Sync** against MyGov API → upsert `documents.user_profile_data`/`identity.disability_profiles` `[bridge]`; wire dead "Ariza boshlash" → `business.applications` `[bridge]`; load services catalog + active applications from real source.
- Security: keep national ID / gov token server-side, masked-only client; confirmation dialog before unlink.
- a11y: `aria-live` on async; `aria-expanded`/`aria-controls` on service disclosure; `aria-hidden` decorative emoji. i18n: `mygov` namespace.

### documents (`/dashboard/documents`) — needs: `[bridge]` + `[seed]` + `[edge-fn]`
- **Remove hardcoded real-person PII** (`AI_FIELDS` passport/diagnosis); load from `documents.user_profile_data` by `useAuth` `[bridge]`.
- Wire FormFillFlow submit → `documents.user_forms` (status submitted, real reference) `[bridge]`; integrate real E-imzo signing (reuse e-imzo feature); no fake "submitted"/signed states.
- Replace `MyForms`/`CertificateLibrary`/`FormTemplateLibrary`/`DigitalSignatures` mock arrays with `documents.*` `[bridge]` (templates EMPTY → `[seed]`); real upload+analyze in FormUploadAnalyze.
- a11y: keyboard-operable rows (real buttons), `aria-current`/`aria-live` on stepper, remove `role="banner"` misuse. i18n: `documents` namespace across all 8 files.

### data-portability (`/dashboard/data-portability`) — needs: `[edge-fn]` + `[new-table]` + `[bridge]`
- Real **export** (`export_requests` table + assembly edge fn) `[new-table/edge-fn]`; real **erasure** (Article 17) with typed-confirmation + soft-delete + retention; real **processing-restriction** consent persisted to `accessibility.user_preferences` (default sensitive OFF/opt-in) `[bridge]`.
- Real data **inventory counts** via per-table aggregates; real prior-exports history; wire dead Download + import file pickers (`useSupabaseStorage`); implement or remove the advertised Rectification right.
- a11y: `<main>`/`<section aria-labelledby>`, `aria-expanded` accordions, `aria-current` step, confirmation modal. i18n: `dataPortability` namespace.

---

## Batch 3 — P1 Education/Employment (data exists; mostly RPC wiring)

### education (`/dashboard/education` + `/:slug`) — needs: `[bridge]` (RPCs) + `[edge-fn]`
- The depended-on RPCs exist in inventory but code/migration drift makes them fail; verify + wire `list_courses`/`get_course_by_slug`/`enroll_in_course`/`get_education_status`/`save_interest_assessment`/`save_quiz_response`/`get_recommended_institutions`/`toggle_education_bookmark` `[bridge]` (data: 88 courses, institutions 10).
- Fix `listInstitutions` fallback column drift (real slug, no fabricated accessibility_score), reconcile institution-type enum vs UI filter; stop swallowing errors (surface toasts).
- Deploy/confirm **`ai-chat` edge fn**; stop serving fabricated career results silently as "AI"; wire enrolled-courses placeholder.
- Backfill en/ru/uz-cyrl `education.json` (currently ~70% keys missing); fix color-only a11y (audit status, star ratings), radiogroup arrow keys, dialog focus-restore.

### employment (`/dashboard/employment` + `/:id`) — needs: `[bridge]` (RPCs) + `[seed]` + `[edge-fn]`
- Replace all `emp_*` view reads (don't exist) with real RPCs: `list_vacancies`, `get_my_applications`, + new `save_skills_assessment`/`toggle_save_vacancy` RPCs `[bridge]`; remove dual-schema fallback hack.
- **Stop fabricating accessibility-suitability** (`['motor','visual','hearing']` from a boolean).
- Stop scripting fake "AI" discovery/`DISCOVERY_COMPLETE`; gate to real `ai-employment-chat` output; deploy missing `ai-employment-discovery-chat` or drop the legacy path.
- Wire dead "Update resume"; add success/error toasts on apply (`apply_to_vacancy`); data exists (60 vacancies) but live table currently 0 rows → `[seed]` if empty.
- a11y: semantic vacancy card (link/button, Enter+Space), dialog focus mgmt. i18n: move `formatSalary`/label maps + VacancyDetailPage into `employment.json` (4 locales); fix "Ataigi" typo.

### dashboard overview / profile / settings — needs: `[client-only]` + `[bridge]`
- Replace 8 hardcoded widgets (courses/jobs/health/mood/sports/notifications/weather/buddy) with real per-user queries or honest empty states; fix EventsWidget/StatsWidget to drop fake fallbacks + add error states.
- **Profile/Settings**: persist to real domain tables not `auth.user_metadata`; hydrate on mount (currently write-only); wire dead controls — avatar upload, password change (`auth.updateUser({password})`), account delete (typed confirm), data export, clear AI history, connections.
- a11y: ChevronUp/Down icons, localized + named widget controls, accessible preset menu, drag handle real or removed. i18n: `profile`/`settings` namespaces; use existing `dashboard.json` keys for widgets.

### auth (`/sign-in`, `/sign-up`) — needs: `[client-only]` + `[bridge]`
- Covered by Batch 0 (forgot-password, profile creation); additionally: render or remove the phantom `region` field; `aria-live` on OTP-sent; localize show/hide-password + step aria-labels; success toast on signup.

---

## Batch 4 — P1 Commerce (marketplace family; non-public schema)

### marketplace (`/dashboard/marketplace`) — needs: `[bridge]` + `[seed]`
- Bridge `marketplace.products/categories/sellers/custom_requests/cart_items/wishlist_items` (all EMPTY → `[seed]`) via public views/RPCs `[bridge/seed]`.
- Wire dead Add-to-cart, Wishlist, Custom-request submit (react-hook-form+zod), file attach (`useSupabaseStorage`); replace all mock arrays + load/error/empty states.
- a11y: `:focus-visible` on all controls, reduced-motion, real card interaction. i18n: `marketplace` namespace.

### services-marketplace (`/dashboard/services-marketplace`) — needs: `[bridge]` + `[seed]` + `[edge-fn]`
- **P0-within-P1**: wire dead "Place order" → `marketplace.orders` `[bridge]`; **fix BecomeProvider payout step collecting raw bank-card/tax PII** — use tokenized payout provider, never store raw card client-side.
- Pass service id through cards (all open same static detail today); wire tier "Select", controlled onboarding wizard → `marketplace.sellers`; real My Services + Orders queries (currently empty-by-default).
- a11y: ARIA tabs (roles/aria-selected/arrow keys), labeled search/inputs, `aria-current` steps, `aria-live`. i18n: `servicesMarketplace` namespace; move inline styles to CSS.

### premium (`/dashboard/premium`) — needs: `[new-table]` + `[edge-fn]`
- No backing schema exists: create `billing_plans`/`subscriptions`/`invoices`/`payment_methods`/`discount_applications` `[new-table]` + payment-provider integration `[edge-fn]`; until then disable trial/upgrade/payment/discount buttons with explicit "coming soon".
- Load current plan + invoice history from real tables; PWD/low-income discount → real application pipeline.
- a11y: remove duplicate `role="banner"`, radiogroup/`aria-pressed` on billing toggle, reduced-motion. i18n: `premium` namespace (locale-aware currency).

---

## Batch 5 — P1 B2B + identity (non-public schema, bridge-heavy)

### business-portal (`/dashboard/business-portal`) — needs: `[bridge]` + `[seed]` + `[edge-fn]`
- Bridge `business.*` (companies/vacancies/applications/audit_results/training_*/tax_calculations) `[bridge/seed]`; wire VacancyPosting submit + controlled fields + real checkboxes; implement Workplace Audit questionnaire→`audit_results`, Tax calculator compute→`tax_calculations`, training enroll, certification level read.
- **Remove fabricated named PII** (disability group + salary) from Tax screen.
- Implement AI inclusive-language check `[edge-fn]` or drop the claim; route sub-screens via URL.
- a11y: label associations, loading/error/empty + `aria-live`, remove `role="banner"`. i18n: `businessPortal` namespace.

### enterprise (`/dashboard/enterprise`) — needs: `[bridge]`
- Bridge `enterprise.tenants/tenant_users/api_keys/webhooks/compliance_reports` `[bridge]`; replace fabricated KPIs/tenants/revenue/compliance scores (materially misleading) with real queries + loading/error/empty.
- Wire dead "Save & deploy" (white-label config persist), "Create new key" (generate+store, reveal once), "Download PDF"; real module checkboxes.
- Security: list only masked key prefixes, full secret once on create, never log. a11y: focus mgmt on screen change, remove duplicate banner. i18n: expand `enterprise.json` (only 4 keys today).

### multi-account (`/dashboard/multi-account`) — needs: `[bridge]` + `[new-table]`
- Replace mock relationships/delegations/switch-history/members/audit with real reads (`identity.user_roles`/`roles`, `enterprise.tenant_users`, `audit.log`, family/estate tables) `[bridge]`; a delegation/consent table likely `[new-table]`.
- Wire dead consent **Accept/Decline** (medical-access grant), all 4 "add relationship" CTAs, business add-member, 3 legacy-planning buttons; real account-context switch writing `audit.log` (not cosmetic label).
- Confirmation dialogs (+ re-auth) before granting/revoking medical/financial/full access; `aria-live` on impersonation banner; `aria-label` on permissions-matrix cells (no color/icon-only). i18n: `multiAccount` namespace.

---

## Batch 6 — P1 Accessibility-domain features (prefs + AI/edge-heavy)

### accessibility (`/dashboard/accessibility`) — needs: `[bridge]`
- Ship `save_my_accessibility_prefs`/`get_my_accessibility_prefs` RPCs over `accessibility.user_preferences` (referenced but not in migrations) `[bridge]`; reconcile table name; non-blocking warning toast on DB-hydrate failure (client prefs already work).
- Confirm/undo before destructive Reset; `aria-live` on save status; fix duplicate `voice-nav` id; align Select option sets with typed union/DEFAULTS. i18n: create `accessibility.json` (none exists today).

### voice-first (global) — needs: `[bridge]` + `[edge-fn]`
- Load voice prefs from `accessibility.user_preferences` into `VoiceFirstProvider` (currently always DEFAULTS); persist activation calibration + `trainingCompleted` `[bridge]`; log `public.voice_sessions`/`voice_commands` telemetry.
- Real calibration test (currently hardcoded success); real **voice form submit** (FormFiller never submits); give inert module commands (enroll/apply/filter) real `action`s or drop from help panel.
- Fix scroll-drifting number badges; modal focus traps/Esc; de-nest aria-live regions; reduced-motion; drive STT/TTS language + strings from active locale. i18n: `voiceFirst` namespace.

### usl-translator (`/dashboard/usl-translator`) — needs: `[bridge]` + `[seed]` + `[edge-fn]`
- Real camera (`getUserMedia`) + sign-recognition model `[edge-fn]` or honest "Demo" label; load dictionary/lessons from `usl_translator.signs`/`learning_progress` (EMPTY → `[seed]`) via bridge; real sign media per entry.
- Wire dead controls: TTS button (`speechSynthesis`), text→sign mapping, voice input (SpeechRecognition), animation play, lesson rows, two-way chat persist; remove fabricated "95%/500+" metrics.
- a11y: `aria-live` on async output, real buttons for lesson rows, route-based screens. i18n: `usl` namespace; fix "Kechirasz" typo.

### ar-navigation (`/dashboard/ar-navigation`) — needs: `[bridge]` + `[seed]`
- Real obstacle-report submit → `ar_navigation.obstacle_reports` `[bridge]` + photo upload + geolocation; load buildings/routes/destinations/recent-reports from `ar_navigation.*` (EMPTY → `[seed]`).
- Real camera/WebXR or honest demo label; real `speechSynthesis` audio navigation (currently no audio); generate steps from real routes; remove false "50+ bino"/"Jonli" claims; wire voice intents to `setScreen`.
- a11y: keyboard-operable rows/cells, `aria-live`/`role=progressbar` on audio steps, reduced-motion. i18n: `ar` namespace.

---

## Batch 7 — P1/P2 Community + social

### social (`/dashboard/social`) — needs: `[bridge]` + `[seed]`
- Replace broken `soc_*` reads with real `social_support.*` via bridge `[bridge]` (data: 13 campaigns, 20 volunteers); fix volunteer-stats/hub zeros; campaigns/forum/community lists.
- **Stop showing fake success on RPC failure** (forum/legal/request "show success for demo"); roll back optimistic upvote on failure; real donation flow (dead "Homiylik qilish"); real volunteer onboarding (replace `alert()` stub); persist match server-side before confirmation.
- Security: don't fall back to auth uid for internal user id. a11y: real `<button>`s (Enter+Space), `aria-live` on async, upvote `aria-label`. i18n: `social` namespace (whole folder).

### buddy (`/dashboard/buddy`) — needs: `[client-only]` + `[bridge]`
- Real matching query (`public.buddy_matches`/`user_profiles`) from questionnaire; wire send-request, MyBuddy (real match + message/video), check-ins, BecomeBuddy wizard persist, BuddyCircles join (`chapter_memberships` pattern); stats from `platform_statistics`.
- a11y: keyboard-operable selection cards (`aria-pressed`), label associations, remove banner. i18n: `buddy` namespace.

### mentor (`/dashboard/mentor`) — needs: `[bridge]` + `[new-table]`
- Persist DailyCheckIn → `mental_health.mood_entries` (stop fake "saved"), goals → `[new-table goals]` or `mentor_conversations`, journal → `mental_health.journal_entries`; drive hub stats/insights from real data; drop false "Mentor AI" framing or wire real model.
- a11y: keyboard expand controls, complete modal semantics, radiogroup wellness rating, `aria-live`, reduced-motion. i18n: `mentor` namespace.

### oila (`/dashboard/oila`) — needs: `[bridge]` + `[new-table]`
- Persist members→`public.family_members`, calendar events→`[new-table family_events]`, resources→`documents.*`+storage, chat→`[new-table family_messages]`+Realtime; wire dead upload/download/open/attach; real invite token; real stats.
- **Remove false "encrypted/access-controlled" trust claim** until RLS-backed. a11y: dialog focus-trap/Esc/aria-modal, reduced-motion scroll, `aria-pressed` chips. i18n: `oila` namespace.

### bolalar (`/dashboard/bolalar`) — needs: `[bridge]` + `[seed]` + `[new-table]`
- Persist milestones (`public.children_profiles` + `[new-table milestones]`), specialists (`health.facilities` `[seed]`), education (`education.institutions`), forum (`forum_posts/replies`), groups (`support_groups`) `[bridge]`; wire toggle-complete, favorites, like/reply, join.
- **Remove false GDPR/encryption trust banner** for unstored child medical data; replace `example.com` dead links; wire "Batafsil".
- a11y: keyboard expand, ARIA tabs, focus on screen change. i18n: `bolalar` namespace.

### parenting (`/dashboard/parenting`) — needs: `[bridge]` + `[seed]` + `[edge-fn]`
- Real AI coach `[edge-fn]` → `parenting.coaching_conversations` or relabel "curated tips" (no fake setTimeout); wire community Join/meetup Register (`parenting.community_groups`/`meetups` EMPTY → `[seed]`); persist preparation checklist (`parent_profiles`); source hub content from `parenting.resources`.
- a11y: `:focus-visible` on rows, input focus ring, reduced-motion, chat `aria-live`, remove banner, focus on screen change. i18n: `parenting` namespace.

---

## Batch 8 — P2 Catalog/content features (seed-heavy, non-public schema)

### academy (`/dashboard/academy`) — needs: `[bridge]` + `[seed]`
- Bridge `education.*` (courses/lessons/enrollments/lesson_progress/instructors/reviews/saved_items) + `documents.certificates` + events `[bridge]` (courses data exists; some empty → `[seed]`); CourseDetail must use slug (ignores it today); wire Start-learning/enroll, Mark-complete, register/join-live, cert download/PDF/QR, syllabus, path Start, watch recording.
- Route sub-screens; ARIA tabs; remove banner. i18n: `academy` namespace.

### culture (`/dashboard/culture`) — needs: `[bridge]` + `[seed]`
- Bridge `culture.events/films/artworks/artists/workshops/virtual_tours` (all EMPTY → `[seed]`) `[bridge/seed]`; wire dead "Yozilish" (→ `workshop_enrollments`) + "Virtual turni boshlash" (real tour URL); event registration.
- **Make disability/medical artist badge opt-in/RLS-governed** (not default public). a11y: `aria-pressed` filters, `aria-live`, focus mgmt, `aria-hidden` emoji, reduced-motion. i18n: expand `culture.json` (3 keys today).

### sports (`/dashboard/sports`) — needs: `[bridge]` + `[seed]`
- Bridge `sports.*` (activities/events/programs/teams/team_members/trainers/user_programs/workout_sessions, EMPTY → `[seed]`) `[bridge/seed]`; wire Book trainer, Join team, Add/complete workout, Enroll program; derive personal dashboard from real data.
- **Remove invented named Paralympic athletes/medals**. a11y: remove inert tabIndex cards, chart alt, `aria-live`. i18n: expand `sports.json` (~13 keys today).

### tourism (`/dashboard/tourism`) — needs: `[bridge]` + `[seed]`
- Bridge `tourism.destinations/hotels/transport/travel_guides/bookings` (EMPTY → `[seed]`) `[bridge/seed]`; wire dead "Band qilish" (→ `bookings`) + "Yuklab olish (PDF)" (storage URL); dedupe featured.
- a11y: text alternatives for emoji a11y/star badges, loading/error/empty. i18n: `tourism` namespace.

### events (`/dashboard/events`) — needs: `[client-only]` + `[seed]`
- `public.events`/`event_registrations` are reachable & partly seeded (4 events); replace mock landing/calendar/detail/my-events with real queries; pass event id to detail; wire registration (→ `event_registrations`, real ticket code) + EventCreate wizard (→ `events`); real calendar filters.
- a11y: keyboard cards, labeled form fields, `aria-current` wizard, `aria-live` success. i18n: `events` namespace; route sub-screens.

### housing (`/dashboard/housing`) — needs: `[bridge]` + `[seed]`
- Bridge `housing.properties/favorites/inquiries/adaptation_services` (EMPTY → `[seed]`) `[bridge/seed]`; wire dead Contact (→ `inquiries`), Favorite (→ `favorites`), Order adaptation; stable keys.
- a11y: focusable card cleanup + `:focus-visible`, `aria-label` heart, remove banner, reduced-motion. i18n: `housing` namespace.

### gov-statistics (`/dashboard/gov-statistics`) — needs: `[bridge]` + `[seed]`
- Replace 5 mock datasets with `public.platform_statistics` (region-aware, partly seeded: 15 stats) + aggregates of `identity.disability_profiles` via bridge `[bridge]`; wire dead Download + persist consent selector → `accessibility.user_preferences`.
- a11y: radiogroup consent, table caption/scope, `role=progressbar`, trend text labels, reduced-motion. i18n: `govStatistics` namespace; remove dead `text-${color}` class.

### podcasts / research — needs: `[client-only]`/`[bridge]` + `[seed]` + `[new-table]`
- **podcasts**: load `public.podcast_episodes` (5 seeded) `[client-only]`; build real `<audio>` player (play/seek/skip/progress); wire favorite/download/transcript/share/subscribe/create; fix unlabeled icon buttons + slider semantics. i18n: `podcasts` namespace.
- **research**: load `public.research_projects` (3 seeded) `[client-only]`; publications/opportunities need `[new-table]` or removal; wire dead hero/join/apply buttons; `aria-pressed` filters, progressbar. i18n: `research` namespace.

---

## Batch 9 — P3 Peripheral / new-domain (mostly new schema or honest-disable)

### time-bank (`/dashboard/time-bank`) — needs: `[bridge]` + `[new-table]`
- Account/transactions exist (`public.time_bank_accounts/transactions`) → user-scope reads; offers/requests/circles need `[new-table]`; wire dead hero CTAs, offer Request, request Offer-help, circle Join; confirmations on commitments. i18n: `timeBank` (t imported, unused).

### estate (`/dashboard/estate`) — needs: `[bridge]` + `[new-table]`
- Persist sections/will-steps/digital-legacy to `public.estate_documents` + `[new-table estate_progress]`; wire ~12 dead buttons (will, directives, trust, configure, legal-review select); source crisis line `1199` from content; make it a `tel:` link. i18n: `estate` namespace (none exists).

### foundation (`/dashboard/foundation`) — needs: `[bridge]` + `[seed]` + `[edge-fn]`
- Wire dead Donate (→ `public.donations` `[bridge]` + payment `[edge-fn]`), grant Apply, partnership inquiry, annual-report PDF; load programs (`public.campaigns` EMPTY → `[seed]`) + stats (`platform_statistics`); fix `₿`→UZS currency.
- a11y: keyboard cards, labeled inputs, progressbar, remove banner, raise tiny font. i18n: `foundation` namespace; route sub-screens.

### chapters (`/dashboard/chapters`) — needs: `[client-only]` + `[bridge]`
- Load `public.chapters`/`chapter_memberships`/`events` `[bridge]` (chapters EMPTY → `[seed]`); thread chapter id through detail (all cards open Tashkent today); wire Join form → `chapter_memberships` (controlled fields).
- a11y: keyboard cards, label assoc, `aria-live`, reduced-motion, remove banner. i18n: `chapters` namespace.

### artisanal (`/dashboard/artisanal`) — needs: `[bridge]` + `[seed]`
- Bridge `public.artisan_products` + `marketplace.*` (EMPTY → `[seed]`); wire all dead CTAs (buy, commission, patron, apprenticeship apply, become-artisan, register); persist favorites (`wishlist_items`); fix `₿`→so'm currency.
- a11y: `aria-label`/`aria-pressed` favorite, contrast check, `aria-hidden` emoji. i18n: `artisanal` namespace (t unused).

### international (`/dashboard/international`) — needs: `[new-table]`
- **P0-within-P3**: TravelAssistance shows fake lock/consent guarantee while discarding disability PII — remove the consent copy until a real RLS-backed submission exists (`social_support.assistance_requests` `[bridge]` or `[new-table]`); partners need `[new-table]` or "illustrative" labeling.
- a11y: keyboard cards, labeled form + fieldset, `aria-live`, remove banner, reduced-motion. i18n: `international` namespace (none exists).

### speakers-bureau (`/dashboard/speakers-bureau`) — needs: `[new-table]` + `[edge-fn]`
- No backing schema: create `speakers`/`speaker_bookings`/`speaker_applications` `[new-table]` (or speaker-flag `user_profiles`); pass speaker id (all cards open Aziz Raximov); wire search/filter, application wizard (video upload `useSupabaseStorage`), booking wizard (computed quote, not hardcoded).
- a11y: keyboard cards, ARIA tabs, label assoc. i18n: `speakers` namespace.

### certifications (`/dashboard/certifications`) — needs: `[bridge]` + `[new-table]`
- **P0-within-P3**: verification is a string-prefix sham ("IMKON…" = valid + hardcoded holder) — replace with real lookup against `documents.certificates` `[bridge]`; wire QR scan; real registry/status (active/expired/revoked).
- Application wizard → `business.applications` `[bridge]` with real uploads; single source for program catalog/fees. i18n: `certifications` namespace; fix "tasdiqlaing" typo.

### oral-history (`/dashboard/oral-history`) — needs: `[new-table]` + `[edge-fn]`
- No backing table: create `oral_history_storytellers`/`recordings` `[new-table]` + audio storage; build real audio player + record flow (`MediaRecorder` + upload) `[edge-fn]`; wire all dead CTAs; volunteer signup → `social_support.volunteers`; remove dead `browseFilter`/unused imports.
- a11y: `aria-label` icon buttons. i18n: `oralHistory` namespace (t unused).

### gaming (`/dashboard/gaming`) — needs: `[new-table]`
- No backing schema: create `games`/`tournaments` `[new-table]` or honestly disable; per-user stats from `accessibility.usage_telemetry`; wire Play/Join/hero CTAs (or disable with reason); persist input-method to `accessibility.user_preferences`.
- a11y: visible/`aria-label` a11y badges (not title-only), `aria-pressed` filters, theme tokens for high-contrast. i18n: `gaming` namespace; drop unused imports.

### emotion-aware / digital-twin — needs: `[bridge]` + `[new-table]` + `[edge-fn]`
- **emotion-aware**: bridge `emotion_aware.*` (EMPTY); real source toggles + master toggle + delete/export (privacy-critical, currently non-functional/dead); real accessible switches; `aria-live`. i18n: `emotionAware` namespace.
- **digital-twin**: bridge `twin.*` (EMPTY); persist creation wizard (consent toggles/calibration/avatar are inert divs — privacy-critical), scenarios/practice `[edge-fn]`, family-access grants; remove fabricated health/behavior claims; accessible switches. i18n: `digitalTwin` namespace.

### themes / offline / search / embed-widgets — needs: `[client-only]`/`[new-table]`/`[bridge]`
- **themes**: persist `ThemeConfig` to `accessibility.user_preferences` (bridge) for cross-device; `aria-pressed` auto-mode, toast/`aria-live`, confirm Reset, reduced-motion. i18n: drop hardcoded Uz fallbacks.
- **offline**: real service worker + Cache/IndexedDB + `navigator.storage.estimate()` OR honest empty states (storage inventory/gauge/downloads/toggles all faked); persist toggles to `accessibility.user_preferences`; `aria-live` connectivity banner. i18n: `offline` namespace.
- **search**: replace 24-record mock `CONTENT_INDEX` with real aggregated query/RPC over public searchable tables `[bridge]`; wire dead voice-search button; `useNavigate` (no full reload); add missing `search.*` i18n keys (fallbacks always render today); combobox/listbox ARIA + focus trap + `aria-live`.
- **embed-widgets**: real loader.js + `embed_configs` `[new-table]` or mark "preview"; analytics from `accessibility.usage_telemetry`; wire dead partner CTA; clipboard error handling + `aria-live`; inert/iframe preview. i18n: `embedWidgets` namespace.

### landing / pages (public, root-mounted) — needs: `[bridge]` + `[seed]` + `[new-table]`
- **landing**: fix dead "Watch demo" CTA, `#help` nav anchor, `href="#"` social links; impact stats from `platform_statistics`; real partner logos; `<Link>` not raw `<a>`; mobile-nav focus mgmt. i18n: `footer.made_in` etc.
- **pages**: fix broken FeedbackWidget (`Content-Profile` header or edge fn, stop fake success); wire Contact + Partnership forms (→ `support.contact_submissions`/`partnership_inquiries`) with controlled fields; add `/help/:slug` route + load `content.help_articles`/`faq_items`/`press_releases`/`job_postings` `[bridge/seed]`; press-kit download assets; fix anchor-in-button (Careers), ARIA tabs; reconcile/soften accessibility-statement overstatements + complete legal review; move developer photo to Supabase storage. i18n: use the existing complete `pages` namespace (currently bypassed).

---

## DB Enablement Appendix (consolidated across all batches)

### A. New tables to create `[new-table]`
- `public.notifications`, `public.chat_messages`, `public.chat_conversations`, `public.forum_comments` (or alias `forum_replies`) — Batch 0
- `public.emergency_alerts`, verified shelters/facilities table — crisis
- `federated_identities` (MyGov binding + consent scope) — mygov-sso
- `export_requests`, `deletion_requests` — data-portability
- `billing_plans`, `subscriptions`, `invoices`, `payment_methods`, `discount_applications` — premium
- delegation/consent table (inter-account medical/financial grants) — multi-account
- `goals` (mentor) — mentor
- `family_events`, `family_messages` — oila
- `milestones` (child development) — bolalar
- time-bank `offers`, `requests`, `circles`, `circle_members` — time-bank
- `estate_progress` — estate
- `speakers`, `speaker_bookings`, `speaker_applications` — speakers-bureau
- `oral_history_storytellers`, `oral_history_recordings` — oral-history
- `games`, `tournaments`, `tournament_registrations` — gaming
- `embed_configs` — embed-widgets
- research `publications`, `participation_opportunities` (or remove) — research

### B. Public bridge views / RPCs over non-public schemas `[bridge]`
(supabase-js cannot reach these; create `security_invoker` views or `SECURITY DEFINER` RPCs)
- `health.*` → `hlth_*` views/RPCs (medical_documents, vitek_analyses, vitek_share_links, consent_audit_log) — health
- `mental_health.*` (assessments, crisis_events, safety_plans, mood_entries, journal_entries, therapists, support_groups) — mental-health, mentor, garden
- `predictive_health.*` (vital_records, symptom_sessions, risk_assessments, medications, medication_log, wearable_devices, appointments) — predictive-health
- `recovery.*` RPCs (verify the 10 in rpc-inventory are deployed) — recovery
- `documents.*` (templates, user_forms, certificates, form_analytics, user_profile_data) — documents, e-imzo, mygov-sso, academy, certifications
- `identity.*` (users, disability_profiles, user_roles, roles) + `get/update_my_profile` — auth/profile, multi-account, gov-statistics
- `accessibility.user_preferences` + `usage_telemetry` (save/get prefs RPCs) — accessibility, themes, offline, voice-first, emotion-aware, gaming, oral-history
- `marketplace.*` (products, categories, sellers, custom_requests, cart_items, wishlist_items, orders, reviews) — marketplace, services-marketplace, artisanal
- `employment.*` RPCs (`list_vacancies`, `get_my_applications`, `save_skills_assessment`, `toggle_save_vacancy`) — employment
- `education.*` RPCs (verify list_courses/get_course_by_slug/enroll/etc deployed) — education, academy
- `business.*` (companies, vacancies, applications, audit_results, training_*, tax_calculations) — business-portal, certifications
- `enterprise.*` (tenants, tenant_users, api_keys, webhooks, compliance_reports) — enterprise, multi-account
- `culture.*` (events, films, artworks, artists, workshops, virtual_tours, *_enrollments/registrations) — culture
- `sports.*` (activities, events, programs, teams, team_members, trainers, user_programs, workout_sessions) — sports
- `tourism.*` (destinations, hotels, transport, travel_guides, bookings) — tourism
- `housing.*` (properties, favorites, inquiries, adaptation_services) — housing
- `parenting.*` (resources, community_groups, community_posts, meetups, parent_profiles, coaching_conversations) — parenting, bolalar
- `social_support.*` (volunteers, assistance_requests/interactions, fundraising_campaigns, community_posts, donations, legal_consultations, volunteer_matches) — social, crisis, international, oral-history
- `usl_translator.*` (signs, learning_progress, sign_attempts, translation_sessions) — usl-translator
- `ar_navigation.*` (buildings, routes, waypoints, obstacle_reports, navigation_sessions) — ar-navigation
- `emotion_aware.*` (user_config, state_inferences, adaptations_log, user_feedback) — emotion-aware
- `twin.*` (profiles, scenarios, practice_sessions, advocacy_prep, family_interactions) — digital-twin
- `content.*` (help_articles, faq_items, press_releases, page_feedback) — pages, mental-health, parenting
- `support.*` (contact_submissions, partnership_inquiries, job_postings, job_applications) — pages, foundation

### C. Catalog seed data needed (table reachable/exists but EMPTY) `[seed]`
- `health.facilities`, `health.medications`, `health.telemedicine_consultations` — health, bolalar
- `mental_health.therapists`, `support_groups` — mental-health
- `predictive_health.*` (provider directory / sample vitals scaffolding) — predictive-health
- `marketplace.products/categories/sellers` — marketplace, services-marketplace, artisanal
- `culture.*` (events/films/artworks/artists/workshops/virtual_tours) — culture
- `sports.*` (activities/programs/teams/trainers/events) — sports
- `tourism.*` (destinations/hotels/transport/travel_guides) — tourism
- `housing.*` (properties/adaptation_services) — housing
- `parenting.*` (resources/community_groups/meetups) — parenting
- `usl_translator.signs` — usl-translator
- `ar_navigation.*` (buildings/routes/waypoints) — ar-navigation
- `documents.templates` — documents, certifications
- `public.campaigns` (foundation programs), `public.chapters` — foundation, chapters
- `public.artisan_products` — artisanal
- top-up `public.events`, `public.platform_statistics` (region rows) where thin — events, gov-statistics, landing
- `content.help_articles`, `content.faq_items`, `support.job_postings` — pages
- (data ALREADY present, no seed: education 88 courses + catalogs, employment 60 vacancies, social 13 campaigns/20 volunteers, public catalogs courses/institutions/vacancies/events/podcasts/research/stats)

### D. New / missing edge functions `[edge-fn]`
- `analyze-recovery` (missing) — recovery
- `ai-chat` (missing; education discovery/quiz) — education
- `ai-employment-discovery-chat` (missing legacy) — employment
- E-IMZO signing service — e-imzo, documents
- MyGov OAuth + profile sync — mygov-sso
- data-export assembler — data-portability
- symptom/risk triage model — predictive-health
- payment/subscription + donation provider — premium, foundation, services-marketplace, artisanal
- AI parenting coach — parenting
- sign-recognition model — usl-translator
- speaker / oral-history media processing — speakers-bureau, oral-history
- (existing & OK: `ai-analyze-vitek` [must add DB persistence], `ai-employment-chat`, `payment-webhook`, `voice-intent-classify`)
