# Remediation Log — voice-first

Scope: `apps/web/src/features/voice-first` + `packages/voice-first/src` (both
granted) + the shared `voice` i18n namespace (extended in all 4 locales).
All changes additive. No git. Foreign type-check errors (business-portal,
marketplace) are pre-existing and out of scope.

Live DB confirmed via Supabase MCP (project `dlvcdapagepotuzwhzzr`):
- `public.voice_sessions` / `public.voice_commands` exist, user-scoped RLS
  (`auth.uid() = user_id`), referencing `auth.users(id)`.
- `get_my_accessibility_prefs()` → `to_jsonb(row)`; `save_my_accessibility_prefs(prefs jsonb)`
  maps a fixed accessibility column set and **drops** unknown keys.
- `accessibility.user_preferences` has **no** voice columns and **no** generic
  `prefs` jsonb column → voice prefs cannot persist server-side yet (see
  shared-requests-voice-first.md item 1).

---

## P1 — Load voice prefs from real prefs (was always DEFAULTS)

- New `voicePrefsApi.ts` `loadVoicePrefs()`: reads `get_my_accessibility_prefs`,
  extracts voice keys via `extractVoicePrefsFromRow` (feature-detect: accepts
  flat `voice_*` columns OR a nested `voice` object), falls back to a
  `localStorage` mirror (`imkon_voice_prefs`), then `DEFAULT_VOICE_PREFS`.
- `VoiceFirstProvider` now **self-loads** prefs on mount keyed on `user?.id`
  (no DashboardLayout edit needed — DashboardLayout is not in scope). The loaded
  prefs drive TTS persona/rate/tier and `trainingCompleted` gating.

## P1 — Persist activation calibration + trainingCompleted

- `VoiceActivationFlow.onComplete` now returns `{ personality, speechRate }`.
- `handleActivationComplete` writes `{ personality, speechRate, voiceFirstEnabled:true,
  trainingCompleted:true }` via `saveVoicePrefs()` → `save_my_accessibility_prefs`
  (forward-compatible) **and** the localStorage mirror (real persistence today),
  then pushes them into the TTS engine. The wizard no longer re-appears every
  session once completed (gating reads the persisted `trainingCompleted`).

## P1 — Real calibration test (was hardcoded success)

- Added `SpeechToTextEngine.recognizeOnce(timeoutMs)` to the package: a dedicated
  one-shot recognizer resolving `{ transcript, confidence }` or rejecting with an
  `STTError`.
- `VoiceActivationFlow.testCalibration` now runs a real recognition pass and marks
  a phrase successful only when token-overlap ≥ 0.5 **and** confidence ≥ 0.4.
  Honest live feedback states: listening / heard-correct / mismatch (shows what
  was heard) / mic-error. Unsupported browsers disable the test and show the
  honest unsupported message. "Done" is disabled until ≥1 phrase verifies.

## P1 — Real voice form submit (was fake "Forma yuborilmoqda")

- Added `VoiceFormFiller.submit()` to the package: resolves the owning `<form>`
  (`el.form` → `closest('form')`), calls `form.requestSubmit(submitter)` (native
  validation + submit event), falling back to clicking the submit button, then a
  page-level submit button. Returns `{ submitted, reason }`.
- Provider's `form_submit` path now calls `submit()` and only speaks
  `forms.submitted` when it actually fired; otherwise surfaces `forms.submit_failed`
  via TTS + the error banner (role="alert"). Honors `confirmActions` first.

## P2 — Real telemetry to voice_sessions / voice_commands

- `voicePrefsApi`: `startVoiceSession` (insert on toggle-on), `endVoiceSession`
  (update counters + `ended_at` on toggle-off/unmount), `logVoiceCommand` (insert
  per processed transcript with intent, confidence, target, params, success,
  error, latency). All use `supabaseAny` (tables not in generated types) and are
  silent-fail tolerant; inserts are skipped when unauthenticated (RLS needs a user).
- Provider accumulates per-session counters and confidence sum; `recordTelemetry`
  is called on every command path (number-select, form-fill steps, submit, normal
  intents, low-confidence). `state.session` still `null` (UI doesn't read it).

## P2 — Inert module commands removed (honest catalog)

- Removed `edu-enroll`, `emp-apply`, `emp-filter-remote`, `health-appointment`
  from `moduleCommands.ts` — all were `form_fill`/`filter` with `defaultTarget:null`
  and no `action`, so they were advertised in the help panel but did nothing (and
  the no-op handler suppressed the real `executeIntent` form-fill fallback).
  Re-add once owning pages consume the intent (shared-requests item 2). Remaining
  navigate/search commands kept.

## P2 — useVoiceCommands re-registration

- Re-keyed the registration effect on a stable signature (`routeScope|ids`) instead
  of `[routeScope]` only, so pages building fresh command arrays get refreshed
  handlers; previous ids are always unregistered before re-registering (no
  duplicate-id clobbering).

## P2 — Scroll-stable number badges

- `NumberingOverlay` now computes positions from each element's **live**
  `getBoundingClientRect()` (already viewport-relative) with `position:fixed`,
  recomputing on `scroll`/`resize` via `requestAnimationFrame` (capture-phase
  scroll listener for nested scroll containers). Off-screen badges are hidden.
  Removed the buggy `window.scrollY/scrollX` offset that caused drift.

## P2 — Modal focus traps + Esc

- New `useFocusTrap(ref, active, onEscape)` hook: initial focus, Tab/Shift+Tab
  trap, Escape to dismiss, focus restore on close. Applied to `VoiceActivationFlow`,
  `VoiceHelpPanel` (also click-backdrop close retained). Overlays now use
  `role="dialog"` panels with `aria-modal`, `aria-labelledby`/`aria-label`.

## P2 — De-nested aria-live + role=alert

- `VoiceOverlay`: container is a plain wrapper (no longer `role=status aria-live`).
  A single polite live region carries transcript/last-command. The error banner is
  `role="alert"` (assertive) so mic-permission errors announce immediately.
  Removed the nested assertive transcript region.

## P3 — Reduced motion

- New `useReducedMotion` hook (OS `prefers-reduced-motion` + `data-reduce-motion`
  observer). `VoiceOverlay` suppresses the mic pulse + waveform animation when
  reduced. CSS gained an `@media (prefers-reduced-motion: reduce)` block plus
  `[data-reduce-motion]` rules for the TTS pulse, calibration dot, and spinner.

## P3 — Locale-driven STT/TTS + full i18n

- `localeToSpeechLang(i18n.language)`: `ru→ru-RU`, `en→en-US`, `uz`/`uz-cyrl→uz-UZ`
  (Cyrillic has no distinct voice). STT `setLanguage` + TTS `setDefaults({language})`
  re-run on `i18n.language` change. STT engine inits with the active locale (was
  hardcoded `uz-UZ`).
- All 7 components now use `useTranslation('voice')`; every user-facing + spoken
  string routed through `t()`. The `voice` namespace was extended and brought to
  full parity across **all 4 locales** (uz, uz-cyrl, ru, en) — 128 keys each,
  verified. Fixed pre-existing single-brace interpolation (`{x}` → `{{x}}`) so the
  count/label/target/etc. placeholders actually interpolate.

## P3 — confirmActions honored

- `prefs.confirmActions` now gates state-changing intents (`sign_out`, `form_submit`,
  `form_clear`): when true, a yes/no confirmation is required before execution
  regardless of confidence. Low-confidence (0.6–0.85) confirmation path retained.

---

## Files

Package (`packages/voice-first/src`):
- `speech-to-text.ts` — added `recognizeOnce()`.
- `voice-form-filler.ts` — added `submit()` + form/submit-button resolvers.

Feature (`apps/web/src/features/voice-first`):
- `voicePrefsApi.ts` (new) — prefs load/save (RPC + localStorage mirror) + telemetry.
- `useReducedMotion.ts` (new), `useFocusTrap.ts` (new).
- `VoiceFirstProvider.tsx`, `VoiceActivationFlow.tsx`, `VoiceOverlay.tsx`,
  `VoiceHelpPanel.tsx`, `NumberingOverlay.tsx`, `useVoiceCommands.ts`,
  `moduleCommands.ts`, `voice-first.css` — rewritten/updated per above.

i18n (`packages/i18n/src/locales/{uz,uz-cyrl,ru,en}/voice.json`) — extended to
full parity + double-brace interpolation.

Shared requests: `audit/raw/shared-requests-voice-first.md` (prefs migration +
page-side intent consumption + optional AI classify edge fn).

## Verification
- `packages/voice-first`: `tsc --noEmit` ✅ clean.
- `apps/web`: `tsc --noEmit` → only pre-existing foreign errors
  (business-portal/businessApi.ts, marketplace/*); **0** in voice-first files.
- `eslint src/features/voice-first/` ✅ 0 errors / 0 warnings.
- i18n: 4-locale deep key parity ✅ (128 keys each); all JSON valid.
