# Remediation Log — mental-health (P0 SAFETY-CRITICAL)

Route: /dashboard/mental-health · i18n namespace: `mental-health` (4 locales).
Verification: `pnpm -F @imkon/web type-check` → 0 errors in any mental-health file
(only pre-existing/concurrent `health/*` errors remain, not owned by this agent).
`pnpm -F @imkon/web lint` → 0 issues in any mental-health file (the 515-problem
repo baseline is pre-existing in other features; this agent added none).

## New files (feature folder)
- `localized.ts` — resolve `{uz,ru,en}` jsonb for active language; uz-cyrl→uz fallback.
- `mentalHealthApi.ts` — typed data layer over `mh_*` bridge views + `notifications`
  (crisis events, assessments, mood, safety plan load/create/update, group-join request).
- `SafetyPlanEditor.tsx` — real safety-plan editor (Dialog + react-hook-form + zod).

## Findings addressed

### F1/F2 PHQ-9 suicidal-ideation no-op + results never saved (P0) — MentalHealthAssessment.tsx
- before: `MentalHealthAssessment.tsx:71` `if (i===8 && o.score>=1) { /* Flag */ }` empty no-op;
  `:77` results computed client-side only, never persisted; `:88` self-harm panel only after submit, no aria-live.
- after: the moment item 9 is answered > 0, a `useEffect` (guarded by `crisisLoggedRef`) inserts a
  `mh_crisis_events` row (event_type `suicidal_ideation`, severity `high`) via `insertCrisisEvent`,
  toasts an honest "crisis support record created", and the crisis panel renders immediately
  (`role="alert"` `aria-live="assertive"`, focus moved to it) — not gated behind "view results", not skippable.
  On submit, the full PHQ-9 (answers JSON, total_score, severity key, suicidal_flag, crisis_referred) is
  written to `mh_assessments` via `insertAssessment`; an `aria-live="polite"` status shows saving/saved/error/
  unsaved — never claims success before the awaited insert resolves. Signed-out users get an honest
  "result shown but not saved" state (RLS makes the write impossible without auth).

### F2b/a11y results not announced (P2) — MentalHealthAssessment.tsx
- before: `:88-97` results + self-harm warning revealed with no live region; no focus move.
- after: results block wrapped in `role="status"`; results heading is focusable (`tabIndex=-1`) and focus
  moves to it on submit; self-harm panel `role="alert"`/`aria-live="assertive"` with focus. PHQ-9 options
  converted to `role="radiogroup"`/`role="radio"` with `aria-checked`; questions wrapped in `<fieldset>/<legend>`.

### F3 "Create safety plan" had no handler (P0) — CrisisResources.tsx + SafetyPlanEditor.tsx
- before: `CrisisResources.tsx:60` button had no onClick; 6 steps were static text; `mh_safety_plans` unused.
- after: `loadSafetyPlan` fetches the user's active plan on mount (loading state). When a plan exists it is
  rendered as a read-only summary (per-field lists + last-reviewed date); button label switches to "Edit".
  The button opens `SafetyPlanEditor` (Dialog, focus-trapped) with zod-validated textareas for all 6 fields;
  submit calls `createSafetyPlan`/`updateSafetyPlan` (RLS-scoped to auth.uid()), with loading + success/error
  toasts and login guard. Plan state updates on save without a full reload.

### F4 Fabricated "verified" therapists + F5 dead button / broken tel:+998 (P0) — TherapistFinder.tsx
- before: `TherapistFinder.tsx:6` hardcoded 8 fake clinicians with fake verified badges/ratings;
  `:62` Online button no handler; `:63` `href="tel:+998"` (un-dialable, identical for all).
- after: replaced inline array with `useSupabaseQuery('mh_therapists', { is_active:true })` (5 real rows).
  Verified badge renders only when `verified===true`. Real `tel:${contact_info.phone}` and
  `https://t.me/${telegram}` links built per-therapist; honest "no contact details" when absent. Localized
  `bio` via `localize()`. Loading skeletons, error+retry, empty state, `aria-pressed` filter buttons.

### F6/F7 Support-group fabricated list + dead "Join" (P1) — SupportGroupsHub.tsx
- before: `SupportGroupsHub.tsx:5` 9 hardcoded groups; `:43` Join button no handler.
- after: `useSupabaseQuery('mh_support_groups', { is_active:true })` (4 real rows), localized name/description
  via `localize()`, localized schedule day/format. No membership table exists, so "Request to join" honestly
  inserts a `notifications` row via `requestGroupJoin` (confirms request recorded), shows a visible note that
  membership is not fully launched, disables button after request — never fakes joined-state. Loading/error/
  empty states. Missing membership table logged in shared-requests.

### F8 Mood selector fake "saved" + F8b a11y (P1/P2) — SelfHelpTools.tsx
- before: `SelfHelpTools.tsx:38` "Kayfiyatingiz saqlandi!" shown from local state only; never persisted;
  `:35` numeric-only aria-label, color-only selection, no aria-pressed.
- after: selecting a mood inserts to `mh_mood_entries` (mood_score 1..7 to satisfy CHECK) via `insertMoodEntry`;
  `aria-live="polite"` status only shows "saved" after the awaited insert succeeds; errors surfaced; login
  guard. Mood buttons are `role="radiogroup"`/`role="radio"` with descriptive `aria-label` + `aria-pressed`.

### F9 Self-help tool cards dead controls (P1) — SelfHelpTools.tsx
- before: `:42` 9 non-interactive `<div className="mh-card" tabIndex={0} role="article">` advertising
  drill-down sub-items that do nothing.
- after: cards are honest non-interactive `role="group"` informational cards (no tabIndex, no cursor-pointer
  via `mh-card-static`), with an `aria-disabled` "coming from content library" badge. Content-library request
  logged in shared-requests.

### F10 Journey fake/simulated mood + fake trend (P1) — MentalHealthJourney.tsx
- before: `MentalHealthJourney.tsx:17` `MOOD_DATA` simulated; `:43` hardcoded "↑ Improving" badge.
- after: weekly chart loads real `mh_mood_entries` (newest 7) via `useUserData`; trend computed from real data
  (improving/declining/stable/insufficient with text + icon, never color-only); genuine empty state when no
  entries. Bars carry `role="img"` + descriptive `aria-label`.

### F11 Journey dead "Private" cards (P1) — MentalHealthJourney.tsx
- before: `:59` 8 non-interactive cards with no backing data; misleading "Maxfiy" guarantees.
- after: replaced facade with two real, RLS-backed panels: weekly mood (from `mh_mood_entries`) and screening
  history (from `mh_assessments` via `useUserData`), each with loading + empty states. Privacy text retained
  only because data is genuinely user-scoped under RLS now.

### F12 Family resource dead links (P2) — FamilyMentalHealth.tsx
- before: `FamilyMentalHealth.tsx:32` 13 rows with chevron affordance + no onClick/destination.
- after: rows are honest `role="group"` informational rows (`mh-topic-row-static`, no tabIndex/cursor/chevron)
  with `aria-disabled` "coming from content library" badge. i18n for all copy.

### F13 False interactive affordance (cursor:pointer + tabIndex on non-actionable) (P2) — mental-health.css
- before: `.mh-card`/`.mh-topic-row` set `cursor:pointer` on cards rendered as inert `role="article" tabIndex={0}`.
- after: added `.mh-card-static`/`.mh-topic-row-static` (cursor default, no hover transform/elevation); all inert
  cards now use them and dropped tabIndex/role="article". Interactive cards (landing) remain real `<button>`s.

### F16/CSS reduced motion + focus (P2) — mental-health.css
- before: `transition: all` everywhere; bar height animation; no `prefers-reduced-motion`; some controls lacked focus ring.
- after: narrowed `transition` props to compositor-friendly ones; added `@media (prefers-reduced-motion: reduce)`
  disabling transitions/transforms/animations; added `:focus-visible` rings for mh-btn/mh-back/mh-crisis-btn/
  mh-likert-btn/mh-mood-btn; added `.mh-emergency-link` hover/focus states.

### F17 i18n absent on crisis/safety copy (P3) — all components + 4 locale files
- before: hardcoded Uzbek-Latin strings; no `useTranslation` anywhere.
- after: every component now uses `useTranslation('mental-health')`. Added full keys to all 4 locales
  (uz default, proper ru/en translations, uz-cyrl transliteration): assessment/PHQ-9/severity, therapists,
  groups (incl. day/format), mood, journey, safetyPlan (incl. field hints), library, selfHelp, psychoed,
  family, crisisPage. Crisis/safety-critical copy (crisis bar, self-harm panel, safety plan, emergency
  numbers) is translatable in all four locales. (Hero/feeling-card decorative strings on the landing page
  remain in uz — non-safety copy; can be migrated later.)

### F18 role="alert" misuse on persistent crisis bar (P3) — MentalHealthLanding.tsx + MentalHealthAssessment.tsx
- before: `MentalHealthLanding.tsx:13` and `MentalHealthAssessment.tsx:45` used `role="alert"` on always-present UI.
- after: persistent crisis bars are `<section aria-label=...>` (implicit region landmark, no redundant role).
  `role="alert"`/`aria-live="assertive"` is now reserved for the genuinely dynamic self-harm panel only.

## Open / deferred (see shared-requests-mental-health.md)
1. `mental_health.group_memberships` table + bridge view does not exist — "Join" is an honest notification-backed
   request, never a faked joined-state. Needs DB change (managed centrally) to record real membership.
2. Content library / `help_articles` does not exist — psychoeducation/self-help/family content cards are honest
   "coming from content library" disabled states. Needs a content table/route to wire real articles or
   interactive players (meditation timer, breathing animation, CBT thought-record → `mh_journal_entries`).
3. Non-safety decorative landing strings (hero headline/sub, feeling-card labels, disclaimer) left in uz only;
   safety/crisis copy fully localized. Can be moved to i18n in a follow-up without behavior change.
4. Project-wide: `type-check` currently fails ONLY due to concurrent `health/*` edits (not in this agent's
   ownership). All mental-health files type-check clean.
