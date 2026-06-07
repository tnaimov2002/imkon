# Remediation Log — Embed Widgets (`embed-widgets`)

Route: `/dashboard/embed-widgets` · Feature folder:
`apps/web/src/features/embed-widgets`
Namespace: `embed-widgets` (skeleton `{}` → full namespace × 4 locales, real
translations).
Data: real CRUD over `public.embed_configs` (RLS `user_id = auth.uid()`); live
preview from real public content (`list_vacancies` / `list_courses` /
`list_campaigns` RPCs + `public.events`); partner CTA via the deployed
`partnership-inquiry-submit` edge function.

## Summary

`EmbedWidgetsPage` was a single-file static configurator with **no data layer**.
Its core value proposition was broken: the generated snippet pointed at a
non-existent CDN (`cdn.imkon.uz/widget/v1/loader.js`), nothing was persisted, the
"become a partner" button was a dead control, the analytics panel showed
hardcoded `—`, and previews embedded fake counters via `dangerouslySetInnerHTML`
(with focusable dead buttons). Clipboard copy had no error handling or aria-live,
and `useTranslation` was imported but never called.

This pass made the feature **real end-to-end**: a discovered, already-existing
`public.embed_configs` table backs full CRUD (create / configure / toggle active /
delete), the DB mints a real `public_key`, the snippet contains that real key
(honestly labelled preview-only because no serving endpoint is deployed), the live
preview renders **real public data**, analytics shows an **honest empty** state,
and the partner CTA hits a **deployed** edge function.

**Additive only.** Outside the feature folder, only the four `embed-widgets.json`
locale files were edited (they were empty `{}`). No migrations were run —
`embed_configs` already existed with the exact required shape. No git operations.

**Honesty:** no fabricated analytics, no fake CDN, no fake success. The missing
public serving endpoint is disclosed in the UI and recorded as a shared-request.

## Files

### New
- **embedWidgetsApi.ts** — CRUD over `public.embed_configs`
  (`listMyConfigs`/`createConfig`/`updateConfig`/`deleteConfig`); the insert does
  NOT set `public_key` (DB default `encode(gen_random_bytes(16),'hex')` mints a
  real one) or `is_active` (defaults true). `WidgetConfig` zod schema (theme/size/
  limit/lang/title). `fetchPreviewItems()` pulls REAL public content per widget
  type (vacancies→`list_vacancies`, events→`public.events`, courses→`list_courses`,
  campaigns→`list_campaigns`, accessibility-checker→none). `buildSnippets()`
  returns iframe + script referencing the real `public_key` against an
  `embed-serve` endpoint that does not yet exist (UI labels it preview-only).
  `submitPartnerInquiry()` posts to the deployed `partnership-inquiry-submit`
  function and never fakes success.
- **WidgetLivePreview.tsx** — real in-page preview from live data; skeleton /
  error / empty states; light/dark themed; accessibility-checker shows an honest
  static representation of the interactive tool (disabled CTA, `aria-disabled`),
  not a data list.
- **EmbedSnippetPanel.tsx** — iframe/script tabs, real-key snippet, honest
  preview-only notice, clipboard copy with try/catch (idle/copied/error) + a
  manual-select textarea fallback + polite aria-live announcement.
- **PartnerInquiryDialog.tsx** — RHF + zod partnership form → deployed edge
  function; sonner success/error; honest, never auto-success.
- **embed-widgets.css** — config list/rows, 44px icon buttons with AAA focus
  rings, preview frame, snippet panel, `prefers-reduced-motion`.

### Rewritten
- **EmbedWidgetsPage.tsx** — auth gate (honest signed-out state), create form
  (widget type → real insert), config list (active Badge, enable/disable, delete
  with a destructive confirm Dialog), selected-config live preview + snippet
  panel + config editor (title/theme/size/limit/lang persisted on change),
  honest analytics empty card, partner CTA opening the dialog. Skeletons +
  error + empty states throughout; all text via `t()`.

### i18n
- `packages/i18n/src/locales/{uz,uz-cyrl,ru,en}/embed-widgets.json` — populated
  the empty skeleton namespace with real translations (uz-cyrl = Cyrillic of uz).

## Writes (zod + useAuth + RLS + loading + toasts)

- `embed_configs` insert/update/delete — all behind `useAuth` (user-scoped via the
  `user_id = auth.uid()` RLS ALL policy), with loading state and sonner toasts;
  delete goes through a destructive confirm `Dialog`.
- `partnership-inquiry-submit` (deployed, `verify_jwt=false`) — RHF+zod validated;
  honest success/error.

## Honest / pending states (no fabrication)

- **Serving endpoint:** there is no public `embed-serve` edge function yet, so the
  snippet is explicitly labelled **preview-only** and will not render live content
  until enabled. See `shared-requests-embed-widgets.md` §1.
- **Analytics:** "no data until widgets are served" empty state — no invented
  impression/click/CTR numbers (no per-widget telemetry exists yet; see §2).

## Accessibility (WCAG 2.2 AAA targeting)

- No `dangerouslySetInnerHTML`; preview is plain React with no focusable dead
  controls (accessibility-checker CTA is `disabled`/`aria-disabled`).
- Clipboard copy announces via polite `aria-live`; snippet tabs are `role=tab`.
- 44×44 icon buttons; AAA `:focus-visible` rings; lucide icons `aria-hidden`.
- Delete uses a focus-trapped confirm Dialog; lists keyed by stable id.
- `prefers-reduced-motion` honored.

## Verification

- **Type-check** (`tsc --noEmit`, full app): **0 errors in embed-widgets files**,
  **0 errors total** across the whole app.
- **Lint** (`eslint src/features/embed-widgets`): **0 errors, 0 warnings**.
- **i18n JSON**: all four `embed-widgets.json` files parse.
- **DB**: `public.embed_configs` confirmed present (columns + ALL RLS policy
  `user_id = auth.uid()`) and `partnership-inquiry-submit` confirmed deployed.

## Follow-ups (central, see shared-requests-embed-widgets.md)

1. **REQUIRED:** a public `embed-serve` edge function that renders a widget by
   `public_key` (so the generated snippet becomes live).
2. **OPTIONAL:** an anon read policy on `embed_configs` (or a public bridge view)
   keyed by `public_key` for the serving endpoint, and per-widget impression/click
   telemetry to power the analytics card.
