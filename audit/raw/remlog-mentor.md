# Remediation Log — `mentor` (/dashboard/mentor)

Namespace: `mentor` · Owner folder: `apps/web/src/features/mentor` ·
Locales: `packages/i18n/src/locales/{en,uz,uz-cyrl,ru}/mentor.json`

The feature was a fully mocked prototype (hardcoded arrays, fake "saved"
confirmations, hand-written "AI" advice, no auth, no persistence, single-language
Uzbek, weak a11y). It is now wired end-to-end to the real live DB with honest
states, full i18n across all four locales, WCAG-grade a11y, and reduced-motion
support. **Additive only** — no existing files outside the feature folder + its
namespace were modified; no DB migrations executed.

## Data layer used (live DB, all RLS-scoped to `auth.uid()`)
- `mh_mood_entries` (bridge view) — daily check-ins (insert + read)
- `mh_journal_entries` (bridge view) — reflections (insert + read)
- `public.goals` — full own CRUD (create / edit / progress / complete / delete)
- `public.mentor_conversations` — persisted AI-mentor chat turns
- edge fn `ai-chat` — real conversational coaching (`functions.invoke('ai-chat', {messages, context:'general'})`)

The data layer (`mentorApi.ts`), hooks (`useMentorData.ts`) and
`useReducedMotion.ts` were already present and correct; this pass consumed them
from the UI and added the chat screen + i18n + a11y + CSS.

---

## Findings → fixes

| # | File / line (orig) | Severity | Status | Fix |
|---|--------------------|----------|--------|-----|
| 1 | MentorPage.tsx:77 — whole feature has no data layer | P1 | FIXED | Every screen now uses `useAuth` + `useMentorData` hooks; nothing is hardcoded. |
| 2 | MentorHub.tsx:50 — fake streak/goal/growth counters | P1 | FIXED | Streak from `computeStreak(checkIns)`, goals from `computeGoalStats`, 7-day avg mood computed from real entries; each has an honest empty/loading state. |
| 3 | MentorHub.tsx:97 — fake feature-card counts | P1 | FIXED | Footer counts derived from the same query-backed `useGoals`/`useJournal`/`useCheckIns` data; empty states ("No goals yet", "Check in to unlock"). |
| 4 | MentorHub.tsx:29 — `Math.random()` greeting on every render + false "AI" quote | P2 | FIXED | Motivation + tip selected once via `useMemo` (stable per mount); quote relabeled "Tip of the day / Curated tip" — no AI attribution. |
| 5 | DailyCheckIn.tsx:59 — fake "saved" flow | P1 | FIXED | `handleSubmit` calls `useCheckIns().submit` → real `mh_mood_entries` insert; success screen only renders after a confirmed write; error → `toast.error`; submit button shows loading. |
| 6 | DailyCheckIn.tsx:37 — hardcoded PAST_ENTRIES chart | P2 | FIXED | 7-day chart built from the user's real check-ins (most recent per calendar day) with loading skeleton / empty / error states; a fresh check-in appears after refetch. |
| 7 | GoalTracker.tsx:39 — DEMO_GOALS in useState, edits lost on refresh | P1 | FIXED | Goals come from `public.goals` via `useGoals`; create/edit/progress/complete/delete all route through the DB and refetch. |
| 8 | GoalTracker.tsx:149/153 — hardcoded streak + `NaN%` average | P2 | FIXED | Removed the fake "7 kunlik streak" literal; average uses `computeGoalStats` (guarded → "No progress yet" when 0 goals, never NaN). |
| 9 | MentorJournal.tsx:21 — DEMO_ENTRIES + fake "Mentor AI" advice | P1 | FIXED | Entries persist to `mh_journal_entries` via `useJournal`; the fabricated `aiResponse` blocks are gone — real coaching lives in the new Mentor AI chat. |
| 10 | MentorInsights.tsx:29 — static trends/insights/achievements | P1 | FIXED | Trends computed from real check-ins (`computeWellnessTrends`), goal progress from real goals; the tips section is explicitly labelled "Curated growth tips … not personalized AI". |
| 11 | MentorInsights.tsx:62 — no loading/empty/error states | P2 | FIXED | Trends + goal sections each render skeleton / empty / error; "not enough data yet" message when history is too short. |
| 12 | DailyCheckIn.tsx:116 — color-only wellness rating, no radio semantics | P2 | FIXED | Each area is a `role="radiogroup"` with `role="radio"` + `aria-checked`; selected dot has a non-color cue (inner dot + ring); mood selector is also a radiogroup. |
| 13 | GoalTracker.tsx:177 / MentorJournal.tsx:84 — `<div onClick>` expanders | P2 | FIXED | Expanders are real `<button>`s with `aria-expanded` + `aria-controls`; keyboard-operable by default. |
| 14 | GoalTracker.tsx:222 / MentorJournal.tsx:125 — incomplete modal a11y | P2 | FIXED | Replaced bespoke modals with the shared `<Dialog>` (aria-modal, aria-labelledby, focus trap, focus return, Escape, backdrop dismiss). |
| 15 | DailyCheckIn.tsx:159 — no aria-live for async/step feedback | P2 | FIXED | `aria-live="polite"` region announces each step and the saved confirmation; chat log is an `aria-live` `role="log"`. |
| 16 | MentorJournal.tsx:100 — unconditional ellipsis | P3 | FIXED | `preview()` only appends "…" when `content.length > PREVIEW_LEN`. |
| 17 | All files — hardcoded Uzbek, no i18n | P3 | FIXED | All user-facing copy via `useTranslation('mentor')`; dates via `toLocaleDateString(i18n.language, …)`; all four locales (en/uz/uz-cyrl/ru) filled. |
| 18 | mentor.css:1 — no prefers-reduced-motion | P3 | FIXED | Added `@media (prefers-reduced-motion: reduce)` and `html[data-reduce-motion="true"]` blocks neutralizing transitions/animations; chat auto-scroll respects `useReducedMotion`. |

---

## New work beyond the findings (mission scope)

- **MentorChat.tsx (new)** — real `ai-chat` invoke via `callMentor`; user turn
  shown optimistically and **rolled back on failure**; turns persisted to
  `public.mentor_conversations` (insert first time, update thereafter); honest
  **"AI temporarily unavailable"** banner (no fabricated replies) with retry;
  standing disclaimer that it is not medical/psychological care; `aria-live`
  message log; suggestion chips; loginRequired guard.
- **MentorPage.tsx** — added `chat` screen to the router + a voice command;
  updated child props (`onGoChat`).
- Curated-tips honesty: hub quote and insights tips are now explicitly labelled
  curated/general — the only "AI" surface is the real chat.

## Honesty guarantees
- No fabricated success: check-in/goal/journal success states fire only after a
  confirmed DB result; chat never invents advice.
- Insufficient data is shown honestly ("Not enough check-ins yet", "No goals
  yet", "Start a streak", "No check-ins yet").
- AI unavailable → explicit unavailable state, never a fake answer.

## Writes follow canon
zod-free here (no free schema needed — typed payloads validated/guarded in the
api layer); every write is `useAuth`-gated, RLS-scoped, has loading + toast
feedback; destructive goal delete + goal completion use a confirm `<Dialog>`.

## a11y (WCAG)
radiogroup mood + wellness ratings with `aria-checked` and non-color selection
cue; button-based expanders with `aria-expanded`/`aria-controls`; Dialog focus
trap/return/Escape; `aria-live` step + completion + chat log; visible focus
rings on all interactive elements; 44px send button; `aria-hidden` on
decorative icons/emoji.

## Files touched (all within feature folder + namespace)
- apps/web/src/features/mentor/MentorPage.tsx (router + chat)
- apps/web/src/features/mentor/MentorHub.tsx (rewrite)
- apps/web/src/features/mentor/DailyCheckIn.tsx (rewrite)
- apps/web/src/features/mentor/GoalTracker.tsx (rewrite)
- apps/web/src/features/mentor/MentorJournal.tsx (rewrite)
- apps/web/src/features/mentor/MentorInsights.tsx (rewrite)
- apps/web/src/features/mentor/MentorChat.tsx (new)
- apps/web/src/features/mentor/mentor.css (a11y + reduced-motion + chat/states)
- apps/web/src/features/mentor/mentorApi.ts (removed a now-dead eslint-disable only)
- packages/i18n/src/locales/ru/mentor.json (filled — was empty `{}`)
- packages/i18n/src/locales/uz-cyrl/mentor.json (filled — was empty `{}`)
- (en + uz mentor.json already complete; namespace already registered in extraNamespaces.ts)

Pre-existing/untouched: mentorApi.ts core, useMentorData.ts, useReducedMotion.ts
(already correct), en/uz mentor.json.

## DB
No migration executed. Optional polish drafted in
`audit/raw/db-requests-mentor.sql` (wellness jsonb column + two indexes) — the
feature is fully functional on the current schema without it (social/pain/
nutrition encoded into `factors[]` with graceful fallback).

## Verification
- `tsc --noEmit` — **own files clean** (no `features/mentor` errors; remaining
  errors in the repo are foreign/other-agent files).
- `eslint src/features/mentor/` — **exit 0, no errors, no warnings**.
- All four `mentor.json` locales parse and expose identical top-level sections
  (common, hub, checkin, goals, journal, chat, insights).
