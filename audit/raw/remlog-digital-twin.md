# Remediation Log — digital-twin

Feature folder: `apps/web/src/features/digital-twin`
Namespace: `digital-twin` (uz, uz-cyrl, ru, en)
Date: 2026-06-07

## Summary

The digital-twin surface was fabricated end to end: the creation wizard's consent
toggles, calibration, and avatar picker were inert `<div>`s; the dashboard
displayed an invented persona narrative and fake "behavior patterns"; practice
scenarios were a hardcoded list with a scripted fake AI conversation; advocacy
showed fake upcoming meetings; and family access showed fake people plus a
fabricated sample chat that invented medication/health details — a serious
honesty + privacy problem.

Every screen now uses real data via new `public.twin_*` security_invoker bridge
views (drafted, not executed), with honest empty/backend states and AI dialogue
through the existing `ai-chat` edge function. Fabricated health/behavior
simulation claims were removed and replaced with honest capability copy.

## What changed

### New files
- `twinApi.ts` — service layer. Profile load/upsert (`twin_profiles`, consent
  flags stored in jsonb), scenarios read (`twin_scenarios`), practice session
  insert (`twin_practice_sessions`), AI dialogue via `supabase.functions.invoke
  ('ai-chat')` (honest `unavailable` when the function errors or returns its
  static fallback), advocacy CRUD (`twin_advocacy_prep`), and family-access
  grants over the EXISTING `public.account_delegations` (scope
  documents/full). Localized-jsonb helper; zod validation; feature-detect.
- `TwinStates.tsx` — accessible `TwinSwitch` (`role="switch"`) + `TwinNotice`.

### Rewritten
- `TwinCreation.tsx` — 5-step wizard with REAL controlled inputs: consent
  toggles, communication-style radiogroup, avatar radiogroup. **Completes only
  after a real `twin_profiles` upsert.** Removed all inert div toggles and the
  fake "Dublyoringiz tayyor!" success.
- `TwinDashboard.tsx` — loads the real profile; shows ONLY stored consent /
  sources / style / avatar; honest "no twin yet" empty state with a create CTA.
  Removed the fabricated persona paragraph and fake "behavior patterns" with an
  honest capability note.
- `ScenarioPractice.tsx` — scenarios from `twin_scenarios` grouped by category;
  honest empty state (table is seeded empty → see seed draft); real practice
  session: AI turns from `ai-chat`, honest "AI unavailable" state, real
  `twin_practice_sessions` insert on end. Removed the scripted fake dialogue.
- `AdvocacyPreparation.tsx` — real CRUD against `twin_advocacy_prep`
  (situation + goals + talking-points chip editor); delete confirm Dialog;
  honest empty state. Removed fake upcoming meetings & static template.
- `FamilyTwin.tsx` — real grants via `account_delegations` (invite by email,
  scope documents/full, revoke with confirm Dialog, honest statuses). Removed
  the fake family members and the fabricated medical sample chat; replaced with
  an honest explanation of the delegation mechanism.
- `TwinLanding.tsx` — i18n; replaced misused `role="banner"`; lucide icons;
  kept the honest "what this is NOT" boundaries section (now translated).
- `DigitalTwinPage.tsx` — passes `onGoCreate` to the dashboard empty state.

### i18n
- `digital-twin.json` expanded from 5 keys to 155 keys in all four locales
  (uz, uz-cyrl, ru, en) — real translations, full parity.

### CSS
- `digital-twin.css` — added `.twin-sr-only`, `:focus-visible` outlines,
  `.twin-switch`, and `prefers-reduced-motion` guards.

## DB requests (NOT executed)
- `audit/raw/db-requests-digital-twin.sql` — `public.twin_*` security_invoker
  bridge views + grants, PLUS a `twin.scenarios` seed (the table is empty) of 7
  real scenarios across medical/work/legal/social with localized {uz,ru,en}
  jsonb. Until applied, Practice shows the honest empty state.

## Honesty notes
- Removed ALL fabricated health/behavior simulation (persona narrative, behavior
  patterns, medication sample chat, fake family members, fake meetings).
- Wizard consent flags are really stored; the wizard cannot "complete" without a
  successful DB write.
- AI practice dialogue is real (ai-chat); when AI is down the UI says so.
- Family access honestly reuses the existing account-delegation system (invite →
  accept → scoped access); no automatic medical/behavioral sharing.

## Verification
- `tsc --noEmit`: no errors in digital-twin files (own-files-clean).
- `eslint src/features/digital-twin`: clean, no new errors.
- All 4 locale files parse; key parity verified (155 × 4).
