# Remediation Log — emotion-aware

Feature folder: `apps/web/src/features/emotion-aware`
Namespace: `emotion-aware` (uz, uz-cyrl, ru, en)
Date: 2026-06-07

## Summary

The emotion-aware surface was entirely fabricated UI: hardcoded "current state",
mock probability bars, fake timelines, fake adaptation history, and toggles that
were inert `<div>` switches with no persistence. All privacy controls (master
toggle, per-source toggles, export, delete) did nothing. This is a
privacy-critical surface, so honesty was the priority.

Every screen now reads/writes real data through new `public.emo_*`
security_invoker bridge views (drafted, not executed — see below), with honest
empty / backend-missing states and no fabricated inferences.

## What changed

### New files
- `emotionApi.ts` — service layer. Real config load (`emo_user_config`,
  honest default everything-OFF), upsert save, real DELETEs for delete-my-data
  (children→parents FK order), JSON export builder, inference/adaptation reads.
  zod-validated config at the boundary; feature-detects missing bridge
  (42P01/PGRST205) → `backendMissing`.
- `EmotionStates.tsx` — accessible `EmoSwitch` (`role="switch"`, `aria-checked`,
  keyboard) + `EmoNotice` honest empty/error/backend cards.

### Rewritten
- `EmotionSettings.tsx` — master + per-source toggles persist to
  `emo_user_config`; honest default OFF; data-retention number input; **export**
  → real JSON Blob download of the user's own rows; **delete-my-data** → typed
  confirmation Dialog (must type `OCHIRISH`) → real cascade DELETE; `aria-live`
  status region; loading skeletons; backend-missing state.
- `EmotionDashboard.tsx` — shows ONLY real `emo_state_inferences` /
  `emo_adaptations_log`. Honest "no inferences yet — detection not running"
  empty state (no model runs, so this is expected). Probability bars derived
  from real jsonb. Removed all hardcoded states/timeline/adaptations.
- `AdaptationHistory.tsx` — real adaptations grouped by day; summary counts
  computed from real rows; honest empty state. Removed fabricated history.
- `EmotionSetup.tsx` — 3-step wizard (intro → source toggles → review) that
  **completes only after a real persisted save**. Removed fake calibration
  progress bar and the "Tayyor!" success that lied about setup completing.
- `EmotionAwareLanding.tsx` — i18n; replaced misused `role="banner"` with a
  labelled `<section>`; lucide icons; honest copy.

### i18n
- `emotion-aware.json` expanded from 4 keys to 117 keys in all four locales
  (uz, uz-cyrl=Cyrillic of uz, ru, en) — real translations, full parity.

### CSS
- `emotion-aware.css` — added `.emo-sr-only`, `:focus-visible` outlines on all
  interactive elements (WCAG 2.4.7), `.emo-switch`, and `prefers-reduced-motion`
  guards.

## DB requests (NOT executed)
- `audit/raw/db-requests-emotion-aware.sql` — `public.emo_user_config`,
  `emo_state_inferences`, `emo_adaptations_log`, `emo_user_feedback`
  security_invoker bridge views + grants (RLS on base tables preserved). Mirrors
  the existing `usl_*` public-bridge pattern. Until applied, the UI shows the
  honest "detection backend not yet provisioned" state.

## Honesty notes
- No fabricated states, metrics, timelines, or adaptations remain.
- Default for every detection source is OFF (privacy-preserving).
- Delete is a real, irreversible cascade delete; export is real user data.
- The dashboard explicitly states detection is not running rather than inventing
  a "current state".

## Verification
- `tsc --noEmit`: no errors in emotion-aware files (own-files-clean).
- `eslint src/features/emotion-aware`: clean, no new errors.
- All 4 locale files parse; key parity verified (117 × 4).
