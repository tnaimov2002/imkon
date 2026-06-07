# Remediation log — accessibility

Feature: `apps/web/src/features/accessibility` (route `/dashboard/accessibility`)
plus the granted data-layer hook `apps/web/src/hooks/useAccessibility.ts`.
This batch IS the accessibility surface — held to the highest a11y bar.

## Files created / changed (within ownership)

- `apps/web/src/hooks/useAccessibility.ts` — wired real RPC error handling,
  non-blocking hydrate-failure toast, reset snapshot + `restorePrefs` undo.
- `apps/web/src/features/accessibility/AccessibilityPage.tsx` — REWRITTEN internals
  (export `AccessibilityPage` + route preserved): reset confirmation Dialog + undo
  toast, aria-live status announcements, duplicate `voice-nav` id fixed, Select
  option sets aligned to typed unions/DEFAULTS, full i18n.
- `packages/i18n/src/locales/{uz,uz-cyrl,ru,en}/accessibility.json` — filled
  (were `{}` with BOM). 101 keys each, full parity, real ru/en, uz-cyrl = Cyrillic
  transliteration of uz. BOM stripped.

No shared-folder or foreign-file edits → no shared-requests file needed. No new
edge functions.

## Live DB verification (Supabase MCP, project dlvcdapagepotuzwhzzr)

The audit's "undefined RPC" claim (F-P1/F-P2) was STALE. Both RPCs are deployed in
`public`, `SECURITY DEFINER`:
- `get_my_accessibility_prefs()` → `jsonb` (STABLE) — `SELECT to_jsonb(p) FROM
  accessibility.user_preferences p WHERE p.user_id = <mapped auth.uid()>`; returns
  `NULL` when no row.
- `save_my_accessibility_prefs(prefs jsonb)` → `void` — upsert ON CONFLICT(user_id)
  into `accessibility.user_preferences`, keyed by the SAME field names as the hook's
  `AccessibilityPreferences`.
CHECK constraints on `accessibility.user_preferences` exactly match the TS unions
(high_contrast_mode, color_blind_mode, cursor_size, preferred_input_method incl.
`sign_language`, reading_level). `tts_voice` and `focus_indicator_style` are free
text (no constraint). The hook's existing RPC calls and key mapping were already
correct; no rewiring of the call shape was required.

Verification: `npx tsc --noEmit -p apps/web/tsconfig.json` → 0 errors in
`features/accessibility` and `hooks/useAccessibility` (remaining workspace errors
are in folders owned by other concurrent agents). `npx eslint` on both owned files
→ exit 0, 0 errors. All 4 locale JSONs parse, key-parity verified.

---

## Findings → resolution

### F1 (P1, missing-backend) save RPC "not defined" / Save always fails
- Audit claim was stale. `save_my_accessibility_prefs(prefs jsonb)` IS deployed
  (verified live). The hook already calls it correctly. Kept the call; added an
  aria-live announcement of the settled save outcome (see F4) and a clearer
  not-authenticated path (`saveStatus='error'`). Real cross-device persistence
  confirmed against `accessibility.user_preferences`.

### F2 (P2, missing-backend) hydrate RPC error swallowed (console.warn only)
- Before: `useAccessibility.ts` fetch effect treated `error` as "no data" and only
  `console.warn`'d on a thrown exception — a real DB failure silently degraded to
  localStorage-only with no user signal.
- After: a genuine RPC `error` now `throw`s into the catch; `data === null`
  (no saved row yet) is correctly treated as non-error (no toast). On real failure
  a NON-BLOCKING `toast.warning` fires (`toast.hydrateFailed.*`) telling the user
  their current settings keep working on this device. Guarded by `hydrateWarnedRef`
  so it fires at most once per mount. localStorage + DOM application keep working
  throughout (client prefs unaffected).

### F3 (P2, state-feedback) destructive Reset had no confirmation / no undo
- Before: `<Button onClick={resetToDefaults}>` wiped ALL prefs instantly — a single
  mis-click could destroy the entire config of a user who depends on these settings.
- After: Reset opens a focus-trapped confirmation `Dialog` (`@/components/ui/Dialog`,
  Escape closes, restores prior focus) with a `destructive` confirm button. On
  confirm: `resetToDefaults()` now returns a SNAPSHOT of the pre-reset prefs; a
  success toast offers an Undo action that calls `restorePrefs(snapshot)` to fully
  restore the previous configuration (and re-announces "restored"). Reset + restore
  also broadcast across tabs via the existing BroadcastChannel.

### F4 (P2, a11y) Save status had no aria-live (WCAG 4.1.3 Status Messages)
- Before: saving/saved/error were conveyed only by the Save button's internal
  icon+label swap — not reliably announced once the control is focused.
- After: two visually-hidden live regions decoupled from the button —
  `role="status" aria-live="polite"` for saving/saved/reset/restored, and
  `role="alert" aria-live="assertive"` for the error. A `useEffect` watches
  `saveStatus` transitions and announces the settled outcome (`status.*` keys).
  Button still uses shared `Button isLoading` (sets `aria-busy`).

### F5 (P3, other) Duplicate DOM id `voice-nav`
- Before: the Motor "Voice navigation" toggle and the Voice-First nested
  "Voice navigation" toggle both used `id="voice-nav"` → broke label/htmlFor
  association and aria targeting; clicking one label could hit the wrong input.
- After: the Voice-First nested control is `id="voice-nav-vf"`; the Motor one keeps
  `voice-nav`. Both still bind the single `enable_voice_navigation` pref (intended),
  but now via distinct, valid ids.

### F6 (P3, other) Select option sets drifted from typed unions / DEFAULTS
- Before: `preferred_input_method` Select omitted `sign_language` (present in the
  union AND the DB CHECK); `tts_voice` offered `malika`/`botir`/… which never match
  the stored DEFAULT scheme (`uz-female-1`, …) — a saved profile stored a voice id
  the dropdown never offered.
- After: added `sign_language` to the input-method Select; retyped the tts_voice
  option VALUES to the canonical `uz-female-1`/`uz-male-1`/`uz-female-2`/`uz-male-2`/
  `neutral` scheme (DEFAULTS-consistent), with friendly localized labels. font_size
  `0.8` (Small 80%) retained — the column is free numeric (no constraint) and the
  load path floors invalid values, so 0.8 is valid. All option labels routed
  through i18n.

### F7 (P3, a11y) Voice-mode activation CTA was a raw gradient `<button>`
- Before: a custom `<button>` with no standardized `focus-visible` ring — focus
  depended on browser default outline.
- After: replaced with the shared `Button` component (keeps the distinctive
  gradient via className) so it inherits the standard `focus-visible:ring-[#ff6b00]`
  treatment and 44px min target, consistent with the rest of the app.

### F8 (P3, i18n) Pervasive hardcoded Uzbek; namespace empty
- Before: nearly every string literal Uzbek; only `t('modules.accessibility')`,
  `t('save')`, etc. routed through i18n; `accessibility.json` was `{}` in all four
  locales.
- After: all copy via `useTranslation('accessibility')`. Created full key tree
  (title/subtitle/livePreview/actions/status/resetDialog/toast/categories/fields/
  voiceFirst) in uz, uz-cyrl, ru, en — real ru/en, uz-cyrl = Cyrillic of uz.
  Enum option labels moved into i18n. Hook toast strings also localized (with safe
  `defaultValue` fallbacks so they work before keys load).

---

## a11y bar (this is the accessibility page itself)

- Keyboard: Dialog focus-trap + Escape + focus restore (shared Dialog); all controls
  are native inputs/Selects/Buttons.
- aria-live: polite + assertive status regions (F4); switch toggles expose
  `role="switch"` + `aria-checked` + `aria-describedby`.
- Reduced motion: existing `reduce_motion` pref already drives
  `--a11y-transition/animation-duration: 0s` on `<html>` via the hook.
- Targets: 44px min on toggles, Selects, and all Buttons (kit defaults).
- No color-only signaling: every status/toggle has text; icons are
  `aria-hidden="true"`.
- `PreferenceToggle` restructured so each `<label htmlFor>` carries accessible text
  directly (satisfies `jsx-a11y/label-has-associated-control` which the original
  structure violated) — both the switch and its visible text label are associated
  to the same control.

## Open items

- None blocking. The whole flow (load/save/reset/undo) runs against the live,
  deployed RPCs and `accessibility.user_preferences` (row auto-created on signup).
- `tts_voice` ids are a client scheme on a free-text column; no migration needed.
  If a future TTS engine integration needs a constrained vocabulary, a CHECK +
  catalog table can be added (out of scope, no fabrication).
