# Remediation Log — dashboard feature

Routes: `/dashboard` (DashboardOverview), `/dashboard/profile` (ProfilePage),
`/dashboard/settings` (SettingsPage). Namespace: `dashboard` (extended, 4 locales).

Files owned & touched:
- `apps/web/src/features/dashboard/DashboardOverview.tsx` (rewritten)
- `apps/web/src/features/dashboard/profile/ProfilePage.tsx` (rewritten)
- `apps/web/src/features/dashboard/settings/SettingsPage.tsx` (rewritten)
- `apps/web/src/features/dashboard/dashboardApi.ts` (NEW — service layer)
- `apps/web/src/features/dashboard/widgets.tsx` (NEW — widget components)
- `apps/web/src/features/dashboard/WidgetState.tsx` (NEW — loading/error/empty primitives)
- `apps/web/src/features/dashboard/locale.ts` (NEW — BCP-47 + date/relative-time helpers)
- `packages/i18n/src/locales/{uz,uz-cyrl,ru,en}/dashboard.json` (extended additively)

Live facts verified via Supabase MCP (project dlvcdapagepotuzwhzzr):
RPCs `get_my_enrollments` (jsonb[]), `get_my_applications` (jsonb[]),
`get_dashboard_stats` (jsonb obj), `get_my_accessibility_prefs`/`save_my_accessibility_prefs`
deployed. Tables/views: `notifications` (BASE), `user_profiles` (BASE),
`deletion_requests` (BASE), `events` (BASE, status='upcoming' confirmed),
`platform_statistics` (BASE), `mh_mood_entries`/`sp_user_programs`/`sp_workout_sessions`/
`emp_saved_items`/`soc_campaigns` (VIEWS), `federated_identities` (BASE).
`ai_memory_conversations` does NOT exist.

---

## DashboardOverview

### Finding (line 49, P1, mock-data) — CoursesWidget hardcoded [65,23,89]%
- BEFORE: rendered i18n course names with hardcoded progress %, no query.
- AFTER: `CoursesWidget` calls `fetchEnrollments()` → `get_my_enrollments` RPC;
  shows real `title_uz` + clamped `progress_percentage`, with skeleton, error+retry,
  and empty state ("not enrolled yet" + Browse courses link). `aria-label` on each %.

### Finding (line 64, P1, mock-data) — JobsWidget static 12/3/1
- BEFORE: hardcoded New Jobs 12 / Applications 3 / Interviews 1.
- AFTER: `fetchJobsSummary()` combines `get_my_applications` (count + interview-status
  count) with `get_dashboard_stats.vacancies_open`. `<dl>` semantics; skeleton + error.

### Finding (line 75, P1, mock-data) — HealthWidget fake appointment
- BEFORE: hardcoded "Dr. Karimov, Cardiologist 10:00".
- AFTER: no per-user appointments source is exposed to the dashboard, so HealthWidget
  shows an HONEST empty state ("No upcoming appointments") + link to /dashboard/health.
  Documented in shared-requests #2.

### Finding (line 86, P2, mock-data) — MoodWidget hardcoded 7 emojis
- BEFORE: static `['😊','😐','😔',...]`.
- AFTER: `fetchRecentMoods(7)` queries `mh_mood_entries` (user-scoped view) for the
  last 7 days; renders real `mood_emoji` with `aria-label` from `mood_score`; skeleton,
  error+retry, and empty state ("Track your mood" link).

### Finding (line 187, P2, mock-data) — MentorWidget hardcoded quote
- BEFORE: hardcoded Uzbek quote + "Lao Tzu", not via t().
- AFTER: rendered via t('mentorWidget.quote'/'author') in all 4 locales; wrapped in
  `<figure>/<blockquote>`; labelled "Daily thought" (honest static daily quote).

### Finding (line 197, P2, mock-data) — SportsWidget hardcoded 5/7, 71%
- BEFORE: static "5/7 kun" + 71% bar.
- AFTER: `fetchSportsSummary()` counts `sp_workout_sessions` since Monday; computes real
  ratio vs weekly goal; `role="progressbar"` with aria values; skeleton + error.

### Finding (line 211, P2, mock-data) — NotificationsWidget 2 fake items
- BEFORE: hardcoded items + fake "2 soat oldin" timestamps.
- AFTER: `fetchRecentNotifications(3)` queries real `notifications` (RLS user-scoped);
  relative timestamps via localized `formatRelativeTime`; skeleton, error+retry, empty.

### Finding (line 227, P2, mock-data) — WeatherWidget fake 28°C Toshkent
- BEFORE: fully fabricated forecast.
- AFTER: no weather provider exists → honest "Weather unavailable / no live provider"
  state with CloudOff icon. No fake numbers. (Judgment: kept widget as honest empty
  rather than removing, since the registry/preset 'minimal' references it.)

### Finding (line 239, P2, mock-data) — BuddyWidget fake "Aziza R. ● Onlayn"
- BEFORE: fabricated person + presence.
- AFTER: no buddy-match source for dashboard → honest empty state + "Find a buddy"
  link to /dashboard/social. Documented in shared-requests #3.

### Finding (line 99, P2, state-feedback) — EventsWidget fake fallback events
- BEFORE: seeded with fake events, only replaced on rows, no error/loading branch.
- AFTER: `fetchUpcomingEvents(3)` (events status='upcoming'); skeleton, error+retry,
  explicit empty state. No fabricated fallback. Date localized via active locale.

### Finding (line 135, P2, state-feedback) — StatsWidget ignores error, '—' forever
- BEFORE: queried platform_statistics, swallowed error, '—' indefinitely.
- AFTER: `fetchPlatformStats()` via `get_dashboard_stats`; real numbers with
  `toLocaleString()`; skeleton grid + error+retry. Distinguishes loading/error/zero.

### Finding (line 518, P2, fake-control) — non-functional GripVertical drag handle
- BEFORE: cursor-grab grip implied drag-reorder that didn't exist.
- AFTER: grip handle REMOVED. Reordering is via real, keyboard-accessible Up/Down
  buttons (now disabled at list ends), avoiding a false affordance.

### Finding (line 497, P2, a11y) — Minimize2/Maximize2 icons for move up/down
- BEFORE: shrink/expand glyphs conflicting with "Move up/down" semantics.
- AFTER: replaced with `ChevronUp`/`ChevronDown` matching the action + aria-labels.

### Finding (line 492, P2, a11y) — hardcoded English, non-scoped control labels
- BEFORE: 'Move up'/'Move down'/'Remove widget' hardcoded, generic.
- AFTER: localized + widget-scoped: `t('widgets.moveUp', { name })` etc. across 4 locales.
  Buttons are 44px min targets with focus rings.

### Finding (line 394, P2, a11y) — preset dropdown no focus/escape/outside-click
- BEFORE: plain div of buttons, no aria-expanded/role=menu, no Esc/outside-click.
- AFTER: extracted accessible `PresetMenu`: trigger has `aria-haspopup="menu"` +
  `aria-expanded`; menu has `role="menu"`/`menuitem`; Escape closes & returns focus;
  outside-click closes; focus moves to first item on open. 44px items, focus rings.

### Finding (line 363, P3, i18n) — hardcoded 'uz-UZ' date locale
- BEFORE: dates always Uzbek-formatted.
- AFTER: `locale.ts` maps i18n.language → BCP-47; hero + event dates + relative time
  all respect the active language.

### Finding (line 173, P3, i18n) — widgets/registry/presets hardcoded Uzbek
- BEFORE: QuickActions/Mentor/Sports/Notifications/Weather/Buddy/Stats labels,
  ALL_WIDGETS names/categories, PRESET_LAYOUTS names, "Barcha widgetlar..." all
  hardcoded Uzbek and bypassing t().
- AFTER: registry now uses `nameKey`/`categoryKey`; all literals routed through t()
  with existing + new keys in all 4 locales. Reduced-motion respected on module cards.

---

## ProfilePage

### Finding (line 86, P1, missing-backend) — write-only to user_metadata, never hydrated
- BEFORE: all profile fields saved to `auth.user_metadata`, never loaded back.
- AFTER: hydrates from `public.user_profiles` on mount (loading spinner + error+retry);
  saves via `upsertMyProfile()` (zod-validated) to `user_profiles`; keeps auth
  `full_name` metadata in sync for greetings. Real saving/saved/error states + toasts.
  NOTE: `user_profiles.disability_category` is a single text column, so the disability
  UI is now an honest single-select radiogroup (was multi-select writing to metadata).
  CV headline/summary/skills had no real column → Career tab now points to the
  Employment module (honest) instead of persisting to metadata.

### Finding (line 134, P1, fake-control) — avatar upload button does nothing
- BEFORE: button with no onClick/file input.
- AFTER: hidden file input + `uploadAvatar()` to `avatars` bucket (`${user.id}/...`),
  type/size validation (JPG/PNG/WebP, 5MB), persists `avatar_url` to user_profiles,
  shows uploaded image, loading state + toasts.

### Finding (line 199/213, P1, fake-control) — dead PDF/AI/Kurslar buttons
- BEFORE: "PDF yuklab olish", "AI bilan yaxshilash", "Kurslarni ko'rish" no handlers.
- AFTER: CV export/AI live in the Employment module — Career tab links there honestly.
  Achievements "View courses" is now a real Link to /dashboard/education.

### Finding (line 224, P1, fake-control) — password form does nothing
- BEFORE: uncontrolled inputs, no validation, no updateUser call.
- AFTER: controlled inputs, zod-style validation (min 8, match), real
  `supabase.auth.updateUser({ password })` via `updatePassword()`; current-session
  note; inline error + toasts; autoComplete hints.

### Finding (line 245/247, P1, fake-control) — dead export + delete-account, no confirm
- BEFORE: export & delete buttons had no handlers; delete destructive w/o confirmation.
- AFTER: Export → Link to /dashboard/data-portability (real export surface).
  Delete → typed-confirmation Dialog inserting `public.deletion_requests`
  (scope='account', status='pending', confirm_by = now + 7 days). Honest 7-day
  cooling-off copy; NEVER hard-deletes client-side. Confirm button disabled until the
  localized confirm word is typed.

### Finding (line 259, P2, mock-data) — hardcoded Telegram/Google connections
- BEFORE: fabricated `[{Telegram,false},{Google,true}]` + dead Connect buttons.
- AFTER: `fetchConnections()` reads real `public.federated_identities`; renders each
  provider + real status (Connected/Pending). Loading/error/empty states. (Connect/
  link OAuth flow is owned by the mygov-sso/auth surface; dashboard reads, not links.)

### Finding (line 183, P2, fake-control) — uncontrolled VITEK cert inputs
- BEFORE: VITEK number/issued/expiry inputs uncontrolled, never saved.
- AFTER: removed (no `user_profiles` columns back them; would have been write-to-nowhere).
  Disability tab now only persists the supported `disability_category`. VITEK belongs to
  the health/vitek surface.

### Finding (line 154, P2, fake-control) — uncontrolled interface-language Select
- BEFORE: duplicate language control that mutated nothing.
- AFTER: removed from ProfilePage (the real language control lives in SettingsPage,
  now wired to i18n.changeLanguage). No duplicate dead control.

### Finding (line 61, P3, i18n) — almost entirely hardcoded Uzbek
- AFTER: every user-facing string routed through the `dashboard` namespace
  (`profile.*`, `regions.*`) across uz/uz-cyrl/ru/en.

### Finding (line 106, P3, security) — console.error leaks raw error
- AFTER: removed; replaced with user-facing sonner toasts. No raw error logging.

---

## SettingsPage

### Finding (line 103, P1, missing-backend) — write-only to user_metadata, never hydrated
- BEFORE: notification/privacy/interface saved to `auth.user_metadata`, never loaded;
  toggles reset to hardcoded defaults every visit.
- AFTER: hydrates from `user_profiles.accessibility_settings.dashboard` on mount
  (loading spinner); saves via `saveSettingsPrefs()` (zod-validated, merge-preserving
  other keys). State initialized from the loaded row. Toasts + saved/error labels.
  RATIONALE: `save_my_accessibility_prefs` RPC maps ONLY typed accessibility.* columns
  and would clobber assistive-tech data, so dashboard prefs use the user-owned
  `user_profiles.accessibility_settings` jsonb instead (see shared-requests #4).

### Finding (line 269, P2, fake-control) — uncontrolled language/date selects, theme not live
- BEFORE: language + date-format selects uncontrolled & unsaved; theme not applied live.
- AFTER: language is controlled and applied LIVE via `i18n.changeLanguage` + persisted;
  date-format controlled & persisted; theme/fontSize/density controlled & persisted.
  (Live theme/font application to the document is owned by the global ThemeProvider /
  /dashboard/accessibility; settings stores the preference honestly.)

### Finding (line 305/308/311, P2, fake-control) — dead data buttons; destructive no-confirm
- BEFORE: Export / Clear-AI / Clear-cache had no handlers; Clear-AI destructive w/o guard.
- AFTER: Export → Link to /dashboard/data-portability. Clear-cache → real handler
  (clears Cache Storage + dashboard layout key, preserves auth) with toasts.
  Clear-AI-history → `isAiMemoryAvailable()` feature-detects the missing
  `ai_memory_conversations`; control renders honestly DISABLED with an explanatory
  helper line. No fake success. (shared-requests #1.)

### Finding (line 295, P2, a11y) — window.location.href full reload
- BEFORE: `window.location.href = '/dashboard/accessibility'`.
- AFTER: `useNavigate()` client-side navigation (preserves SPA state/focus).

### Finding (line 75, P3, i18n) — almost entirely hardcoded Uzbek
- AFTER: every string routed through `settings.*` across all 4 locales. Toggle switches
  now carry `aria-label`; theme picker is a labelled radiogroup; off-state contrast
  improved (gray-300).

---

## a11y summary (WCAG 2.2 AAA)
- All interactive controls ≥44px; visible focus rings (`#ff6b00`).
- Async regions use aria-live (polite for loading, assertive/role=alert for errors).
- Loading skeletons, error+retry, and empty states on EVERY fetch.
- No color-only signalling (icons + text); progressbars carry aria values.
- Preset menu: full keyboard support (Esc, outside-click, focus management, roles).
- Avatar `<img>` decorative alt=""; emoji moods carry text aria-labels.
- Reduced-motion: module card hover scale guarded with `motion-reduce:transform-none`.
- Dialog (account delete) reuses the focus-trapping UI Dialog primitive.

## Verification
- `tsc --noEmit`: ZERO errors in any dashboard file or the i18n package.
- `eslint src/features/dashboard/`: clean (0 problems).
- i18n key parity: 246 keys × 4 locales, exact parity (verified by script).
- `vitest run i18n.test.tsx`: 12/12 pass.

## Open items / not mine
- FOREIGN type errors (NOT dashboard): `src/features/education/InstitutionCatalog.tsx`
  has a JSX syntax error (unclosed `<div>` at line 92) that cascades type errors into
  `AssessmentResults.tsx`, `CourseCatalog.tsx`, `EducationWelcomeScreen.tsx`,
  `InstitutionDetailPage.tsx`, `InterestDiscoveryChat.tsx`. These are the education
  agent's files — left untouched per file-ownership rules.
- Backend bridges requested in `shared-requests-dashboard.md`:
  (1) AI memory store/RPC, (2) per-user next-appointment source, (3) buddy-match source.
  Each ships an honest graceful state meanwhile.
