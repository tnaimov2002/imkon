# Remediation log — usl-translator

Route: `/dashboard/usl-translator` · Namespace: `usl-translator` · Schema: `usl_translator`
(20 seeded signs across 4 categories: greetings 6, family 6, needs 5, emergency 3;
`video_url` intentionally NULL).

## Summary

The feature was a fully mocked UI shell — zero Supabase/useAuth/i18n usage, fake live
translation (random words), hardcoded dictionary/lessons, emoji-for-every-word text→sign,
seeded fake chat, dead lesson rows, and fabricated trust metrics (95% accuracy, 500+ signs,
static 3/15 progress). Every primary flow is now real, honest, persisted, multilingual, and
WCAG 2.2 AAA-oriented. **Additive only — no existing object altered, no data mutated.**

## Data layer (NEW)

- **`supabase/migrations/202604220001250_usl_translator_public_bridge.sql`** (applied live +
  committed) — `public.usl_*` `security_invoker` bridge views over `usl_translator.*` + grants
  + `public.usl_dictionary_stats()` RPC. RLS on underlying tables unchanged. See
  `shared-requests-usl-translator.md`. Round-trip verified under `authenticated` + RLS.
- **`uslApi.ts`** — typed service layer (zod-validated writes): `fetchSigns`,
  `fetchDictionaryStats`, `insertSession`, `fetchProgress`, `startLesson`, `completeLesson`,
  `insertAttempt`, `insertContribution`. `{ data, error }` envelope; `supabaseAny` per canon.
- **`useUslData.ts`** — `useSigns` / `useDictionaryStats` / `useProgress` with loading/error/
  empty + `refetch`. `useProgress` is user-scoped via `useAuth`.
- **`uslHooks.ts`** — real browser-capability hooks with honest support/permission state:
  - `useCamera` — `navigator.mediaDevices.getUserMedia` + permission flow (idle/requesting/
    active/denied/unsupported/error), track cleanup on stop/unmount.
  - `useSpeechSynthesis` — real `speechSynthesis`; voice pick uz → ru → default; honest
    `unsupported` state.
  - `useSpeechRecognition` — real `(webkit)SpeechRecognition`; interim results; denied/
    unsupported states; abort on unmount.
- **`localized.ts`** — locale resolution for sign `description` JSONB (uz→ru→en fallback).

## Findings addressed (from usl-translator.json)

| Finding (file:line) | Sev | Fix |
|---|---|---|
| LiveTranslator:10/31 fake live translation, no camera/MediaPipe | P1 | Real `getUserMedia` `<video>` preview + explicit permission flow + persistent honest "Demo rejimi — AI sign-recognition model pending" overlay. NEVER claims recognition. Results entered via manual dictionary-chip picker. |
| LiveTranslator:44 TTS button no handler | P1 | Wired to real `speechSynthesis` over the session result; disabled + honest state when unsupported. |
| LiveTranslator:66 / Landing:59 fabricated 95% accuracy | P2 | Removed. No accuracy figure claimed anywhere. |
| LiveTranslator:49 async output not aria-live | P2 | Result box `role="status" aria-live="polite"`. |
| SignDictionary:6 hardcoded inline categories, "500+" | P1 | Real `usl_signs` query; 4 real category filters with live per-category counts; search over word + localized description; loading/error(retry)/empty states. |
| SignDictionary:55 sign card no detail/media | P1 | Card opens accessible `Dialog`; renders `video_url` when present, else honest "video pending recording" placeholder; shows hand_shape/movement/location/difficulty + TTS. |
| TextToSign:10 emoji-for-every-word | P1 | Real token-by-token match against dictionary; matched vs honest "not in dictionary yet" miss state per word. Persists a real `text-to-sign` session (matched/unmatched). |
| TextToSign:28 voice input no handler | P1 | Real `SpeechRecognition` populates the input; listening/denied/unsupported states. |
| TextToSign:49 animation button (no assets) | P1 | Removed the fake "view animation" CTA; added real per-input TTS instead. |
| TextToSign miss → contribution | P1 (mission) | Miss chips open a `usl_contributions` suggestion form (word/category/description), real insert. |
| TextToSign:59 typo "Kechirasz" | P3 | Fixed → example key `examples.sorry` = "Kechirasiz tushunmadim" (+ all 4 locales). |
| TextToSign:26 no async/aria-live | P2 | Output region `role="status" aria-live="polite"`; loading via signs hook. |
| TwoWayChat:9 seeded fake messages, local-only | P1 | Seeds removed; conversation persists to `usl_translation_sessions` (`two-way`) via Save; `role="log" aria-live="polite"`. |
| TwoWayChat:53 camera button no handler | P1 | Removed the dead camera control; deaf-mode turns matched against the dictionary with honest matched/not-found tag. |
| TwoWayChat:59 speak button no handler | P2 | Hearing-mode speak wired to `speechSynthesis`. |
| LearningMode:6/41 hardcoded levels + static 3/15/20% | P1 | Lessons derived from real signs grouped by the 4 categories; progress ring/bar/summary computed from per-user `usl_learning_progress`; loading/empty states. No fabricated numbers. |
| LearningMode:58 dead, div-as-button lesson rows | P1/P2 | Real `<button>` rows → lesson view; `startLesson` persists started, `completeLesson` persists completed + signs_learned; keyboard-native, visible focus ring, aria-busy. |
| Landing:56 fabricated stats (500+/95%/<1s/20+) | P2 | Replaced with real `usl_dictionary_stats()` counts (signs, categories); fabricated accuracy/speed/lesson figures removed. |
| Landing:11 duplicate `role="banner"` | P2 | Replaced with `<section aria-labelledby="usl-hero-heading">`. |
| USLTranslatorPage:22 local-state nav, no URL/focus/announce | P2 | Screens routed via `?view=` search param (back-button + deep-link work); focus moved to screen anchor + polite live-region announcement on transition. |
| USLAbout:13 unsourced demographic "facts" | P3 | Rewritten as general descriptive copy with an honest "general description" note; specific unsourced figures removed. |
| Whole feature: 0 i18n calls | P3 | Full `useTranslation('usl-translator')`; all 4 locales (uz, uz-cyrl=Cyrillic of uz, ru, en) expanded with real translations. |
| Whole feature: pervasive inline styles | P3 | Migrated to `usl-translator.css` classes/tokens. |

## A11y (WCAG 2.2 AAA bar)

- Keyboard-native controls (all interactive elements are real `<button>`/inputs); visible
  3px focus rings on every control; 44px min targets.
- `aria-live` on every async output: page transitions (polite), live result box (status),
  text→sign output (status), chat log (log/polite), landing stats (polite).
- `role="progressbar"` with aria-valuenow/min/max on the learning progress bar.
- No color-only signaling: matched/missing tokens use glyph + icon + text; lesson state uses
  icon + text badges; demo state is explicit text.
- `prefers-reduced-motion` + `[data-reduce-motion]` honored (pulse/hover transitions disabled).
- Camera/mic/TTS each surface explicit denied/unsupported states — never silent.
- Honesty: persistent demo overlay on live mode; "video pending recording" placeholder;
  "not in dictionary yet" miss state; real counts only.

## Files

NEW: `uslApi.ts`, `uslHooks.ts`, `useUslData.ts`, `localized.ts`,
`supabase/migrations/202604220001250_usl_translator_public_bridge.sql`
REWRITTEN: `USLTranslatorPage.tsx`, `USLTranslatorLanding.tsx`, `LiveTranslator.tsx`,
`SignDictionary.tsx`, `TextToSign.tsx`, `LearningMode.tsx`, `TwoWayChat.tsx`, `USLAbout.tsx`,
`usl-translator.css`
i18n: `packages/i18n/src/locales/{uz,uz-cyrl,ru,en}/usl-translator.json` (expanded)

## Verification

- `tsc --noEmit` (apps/web): **own files clean** (no usl-translator/uslApi/uslHooks/useUslData/
  localized errors).
- `eslint src/features/usl-translator/`: **clean** (fixed one `no-undef` on `MediaStreamConstraints`
  by dropping the explicit DOM-type annotation).
- All 4 locale JSON files parse OK.
- Live DB round-trip (authenticated + RLS): signs read, session/progress/attempt/contribution
  insert + progress update all succeed via bridge views; test rows cleaned up.
- Security advisors: no new findings against `usl_*` objects.

## Honest pending (no fabrication)

- AI sign-recognition model is NOT implemented → live mode is labelled demo; results are
  user-entered, never auto-recognized.
- Sign media (`video_url`) is NULL in seed → "video pending recording" placeholder shown; no
  fake media.
- Uzbek TTS/STT voices are browser-dependent → uz→ru→default fallback with honest unsupported
  states.
