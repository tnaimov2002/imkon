# Remediation Log — Global Search (`search`)

Surface: `SuperSearch` — global command-palette overlay mounted in
`DashboardLayout` (Ctrl+K / header search button), available across all
`/dashboard/*` routes. Feature folder: `apps/web/src/features/search`.
Namespace: `common` → `search.*` (the flat `search` string was promoted to an
object; new keys added in all four locales).
Data: parallel federated `supabaseAny` selects across ten public content tables +
a synchronous static page-route index. No new tables; no migrations.

> Ownership note: the mission states "do not touch the layout" — `DashboardLayout`
> was NOT modified. Only `features/search/*` and the `search.*` keys in the
> `common` namespace (explicitly in scope) were changed.

## Summary

`SuperSearch` ran entirely on a hardcoded 24-record `CONTENT_INDEX` plus a static
`trending` list — no Supabase layer at all, so real courses/jobs/events/products
were never searchable and there were no loading/error states. The voice button
was a dead control; Enter did a full `window.location.href` page reload; the
listbox lacked combobox ARIA (no `aria-activedescendant`, `role=option`, aria-live
count); and the `search.*` t() keys were missing (hardcoded Uzbek fallbacks always
rendered).

This pass replaced the mock with **real federated search**, wired **real voice
search**, switched to **SPA navigation**, added **debounce + stale-guard**, and
implemented a full **ARIA combobox/listbox** with focus trap and aria-live, plus
the complete `search.*` i18n in four locales.

**Additive only.** Outside the feature folder, only the four `common.json` locale
files were edited (the `search.*` keys, in scope). No git operations.

**Honesty:** every result maps to a real DB row or a real app route. Failed
sources are skipped silently (dev warn only) — never faked. Voice is genuinely
feature-detected; unsupported browsers get a disabled button with an honest label,
never a fake "listening" state. Trending = labelled suggested searches, not
fabricated analytics.

## Files

### New
- **searchApi.ts** — `federatedSearch(term, lang, pageResults)` fires ten
  per-source queries IN PARALLEL (`Promise.all`), each `ilike`-filtered on its
  title/name column with `limit 5`, mapped to in-app routes:
  `courses` (status=published), `emp_vacancies` (status=active), `events`,
  `mk_products` (jsonb name OR across lang/uz/en), `hlth_facilities`,
  `doc_templates` (published, jsonb name), `soc_campaigns` (status=active),
  `podcast_episodes` (is_published), `tour_destinations` (jsonb name),
  `institutions`. Each fetcher catches its own errors and returns `[]` so one
  broken source never rejects the whole search (honest per-source tolerance with
  a DEV-only `console.warn`). `escapeIlike()` neutralises `% _ \` in user input.
  `searchPageRoutes(term, labelFor)` is the synchronous static page-route group
  (dashboard destinations, keyword + localized-label matched) so navigation is
  always searchable offline.
- **useSearchHooks.ts** — `useDebounce` (250ms) and `useVoiceSearch` (real
  `SpeechRecognition`/`webkitSpeechRecognition` with `isSupported`, `isListening`,
  `error`, `start`/`stop`; locale mapped uz→uz-UZ, ru→ru-RU, en→en-US; aborts on
  unmount).

### Rewritten
- **SuperSearch.tsx** — real data, debounced query with a `requestSeq` stale-
  response guard, source filter chips with counts, source-grouped results, ARIA
  combobox (input `role=combobox` + `aria-expanded`/`aria-controls`/
  `aria-activedescendant`/`aria-autocomplete`) and `role=listbox`/`role=option`
  with `aria-selected`; Arrow/Home/End/Enter/Esc; focus trap + auto-focus;
  polite aria-live result count; `useNavigate` for SPA nav; real voice button
  (honest unsupported/listening/error states); loading/empty/no-results states;
  localStorage history; translated everything.
- **search.css** — combobox/listbox/option styles, 44px icon-button targets with
  AAA focus rings, voice status rows, `prefers-reduced-motion` disables entrance
  + pulse animations and transitions.

### i18n
- `packages/i18n/src/locales/{uz,uz-cyrl,ru,en}/common.json` — the flat
  `"search": "..."` verb (unused via `t()`, grep-verified) was promoted to a
  `search` object with `title/placeholder/label/clear/voice*/all/searching/
  startTyping/noResults*/resultCount/resultsLabel/filterLabel/recent/trending/
  trendingTerms/hint*/sources.*`. uz-cyrl = Cyrillic of uz. This also repairs
  `PodcastsPage`'s pre-existing `t('search.placeholder')` / `t('search.label')`
  calls, which previously resolved to nothing.

## Reads (all anon/authenticated-safe)

- `courses`, `podcast_episodes`, `doc_templates` filtered to their published
  flags; `emp_vacancies`/`soc_campaigns` to active status; `events`,
  `mk_products`, `hlth_facilities`, `tour_destinations`, `institutions` are
  RLS-off / public-read. All via the established `supabaseAny` escape hatch.

## Accessibility (WCAG 2.2 AAA targeting)

- Full combobox/listbox pattern with `aria-activedescendant` roving selection.
- Focus trapped in the modal; input auto-focused; Escape + backdrop close.
- Polite `aria-live` result-count announcement.
- 44×44 icon buttons; AAA `:focus-visible` rings; `prefers-reduced-motion` honored.
- Decorative icons `aria-hidden`; voice button `aria-pressed` + honest labels.

## Verification

- **Type-check** (`tsc --noEmit`, full app): **0 errors in search files**, and
  **0 errors total** across the whole app (the `common.json` change introduced no
  cross-file TS errors — there is no typed-i18n augmentation).
- **Lint** (`eslint src/features/search`): **0 errors, 0 warnings** (removed a
  now-unused `eslint-disable no-console` in searchApi.ts).
- **i18n JSON**: all four `common.json` files parse; `search` is an object in each.

## Follow-ups (optional, central)

See `shared-requests-search.md` — an optional server-side search RPC would add
ranking, typo-tolerance and cross-schema reach beyond the current client-side
parallel `ilike` approach.
