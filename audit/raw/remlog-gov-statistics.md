# Remediation log — gov-statistics

Feature: `gov-statistics`
Route: `/dashboard/gov-statistics`
Owner folder: `apps/web/src/features/gov-statistics` + i18n namespace `gov-statistics`
Date: 2026-06-07
Live DB project: `dlvcdapagepotuzwhzzr` (imkon)

---

## Mission recap
Replace the 5 fabricated mock datasets on the Government Statistics page with
real `public.platform_statistics` queries; make Download a genuine client-side
CSV; persist consent honestly; ship full i18n + WCAG 2.2 AAA a11y; no fabricated
data or success.

## Starting state (from audit/raw/gov-statistics.json)
`GovStatisticsPage.tsx` was a fully static mock: hardcoded `OVERVIEW_METRICS`,
`DISABILITY_TYPES`, `REGIONAL_DATA` (14 invented viloyats), `REPORTS`, and
policy-impact arrays presented as authoritative government statistics, with zero
Supabase queries. A no-op Download button, a consent selector that only mutated
local `useState`, single-language hardcoded Uzbek (with `useTranslation`
imported but unused), and multiple a11y gaps (non-semantic radiogroup,
color/icon-only signaling, table missing caption/scope, unlabeled bars, no
reduced-motion, dead `text-${color}` classes).

## What I implemented this turn (task #96 scope)
The code files (statsApi.ts, consent.ts, useStatsData.ts, statsLabels.ts,
StatsStates.tsx, gov-statistics.css, GovStatisticsPage.tsx) were authored in
prior turns (#92–#95). This turn completed the remaining deliverables and the
verification gate:

1. **i18n — filled 3 empty locale files** (`en`, `ru`, `uz-cyrl` were `{}`):
   - Translated the full key set from the canonical `uz` file.
   - `en` = real English; `ru` = real Russian; `uz-cyrl` = Cyrillic of the
     Uzbek (Latin) source (region names rendered in Uzbek-Cyrillic: Тошкент,
     Самарқанд, Бухоро, Фарғона, Хоразм, Бошқа).
   - **Parity verified by script: all 4 locales = 79 identical keys.**
   - **Page-key cross-check: all 44 static `t()` keys + all `metrics.*` (9) +
     all `regions.*` (6) present in every locale. Zero missing.**

2. **shared-requests** — `audit/raw/shared-requests-gov-statistics.md`:
   - (1) statistical-participation consent column + public self-scoped RPC
     (verified `identity.disability_profiles` only has a boolean
     `consent_data_processing`, not a 4-level statistical scale → no DB home
     today, which is why consent stays device-local with an explicit note).
   - (2) public bridge / pre-aggregation for the disability-category breakdown
     (`identity.disability_profiles` is non-public → unreachable by the client;
     `platform_statistics` has no category rows).
   - (3) periodic-reports source; (4) policy-impact target/outcome series.

3. **db-requests (seed/DDL drafts, NOT executed)** —
   `audit/raw/db-requests-gov-statistics.sql`: additive column DDL, a
   `SECURITY DEFINER public.set_statistical_consent` RPC, a guarded
   category-aggregation example (min-cell-size k=5, consent-gated), and a
   `public.gov_statistics_reports` table draft with published-only RLS. Policy
   placeholder seeds left commented (do not seed unverified figures).

4. **findings JSON updated** — `dataLayer` flipped `mock` → `real`, added
   `remediated`, `remediationSummary`, `filesImplemented`, and request paths
   (original findings retained as historical record).

## Verification fixes made this turn
Running `tsc` + `eslint` against the owned folder surfaced 4 issues in my files,
all fixed:

- **lint `no-undef` (GovStatisticsPage.tsx:67)** — `React.ReactNode` used without
  `React` in scope (new JSX transform). Fixed: `import { useMemo, type ReactNode }`
  and changed the prop type to `ReactNode`.
- **lint `no-irregular-whitespace` (statsApi.ts:194)** — a literal U+FEFF (BOM)
  char in the CSV-download source. Fixed: build the BOM at runtime via
  `const UTF8_BOM = String.fromCharCode(0xfeff)` and prefix the Blob with it —
  functionally identical (Excel still gets the BOM byte) with no literal BOM in
  source. Stripped all stray U+FEFF from the file.
- **tsc TS2677 (GovStatisticsPage.tsx:96)** — type-guard `m is {name:string;…}`
  not assignable because `name` was the `as const` literal union from
  `OVERVIEW_METRIC_NAMES`. Fixed: widen `name: name as string` at the map step so
  the guard narrows cleanly.
- **tsc TS2345 (GovStatisticsPage.tsx:122)** — cascaded from the above
  (`m.value` stayed `number | null`); resolved by the same fix.

## Honesty / canon compliance
- **No fabricated data.** Overview cards render only metrics actually present in
  the live query (9 region=null rows verified). Regional table is built from the
  6 real `total_users`-by-region rows. Disability / policy / reports panels show
  honest `StatsPendingState` ("integration pending") — no invented numbers.
- **Real CSV.** `downloadCsv` builds a true client-side `Blob` (RFC-4180-ish
  escaping + UTF-8 BOM) from the same real rows; success/empty/error toasts.
- **Honest consent.** Device-local `localStorage` with an explicit scope note
  (`consent.scopeNote`) and a toast that states it is not yet effective
  server-side. No fabricated backend effect.

## a11y (WCAG 2.2 AAA) present in the shipped code
- Consent = `role="radiogroup"` with `role="radio"` + `aria-checked` + roving
  tabindex + Arrow/Home-style key nav (not color/icon-only).
- Regional table has `<caption>`, `scope="col"` headers, `<th scope="row">`
  region cells, and `role="progressbar"` bars with `aria-valuenow/min/max` and a
  text label including region + value + percent.
- `prefers-reduced-motion: reduce` kills bar transitions + skeleton shimmer.
- High-contrast `:focus-visible` ring (3px), `aria-busy`/`aria-live` skeletons,
  `role="alert"` error state with retry. No dead `text-${color}` classes.

## Verification results (gate = own-files-clean)
- `tsc --noEmit` (apps/web): **0 errors in `src/features/gov-statistics/**`.**
  (Foreign in-progress errors in other agents' folders — e.g. `tourism` — are
  not mine and are out of scope per the concurrency rule.)
- `eslint src/features/gov-statistics/`: **0 errors, 0 warnings.**
- All 5 touched JSON files (findings + 4 locales) parse as valid JSON.
- i18n key parity: **79/79 across uz, uz-cyrl, ru, en.**

## Files changed this turn
- `packages/i18n/src/locales/en/gov-statistics.json` (was `{}` → 79 keys)
- `packages/i18n/src/locales/ru/gov-statistics.json` (was `{}` → 79 keys)
- `packages/i18n/src/locales/uz-cyrl/gov-statistics.json` (was `{}` → 79 keys)
- `apps/web/src/features/gov-statistics/GovStatisticsPage.tsx` (ReactNode import; type-guard widen)
- `apps/web/src/features/gov-statistics/statsApi.ts` (runtime BOM, no literal BOM)
- `audit/raw/gov-statistics.json` (remediation metadata)
- `audit/raw/shared-requests-gov-statistics.md` (new)
- `audit/raw/db-requests-gov-statistics.sql` (new, NOT executed)
- `audit/raw/remlog-gov-statistics.md` (this file)

## Follow-ups (blocked on other owners — see shared-requests)
- Statistical-consent column + public RPC → move consent off localStorage.
- Public bridge / pre-aggregation for disability categories → lights up the
  pending panel.
- Reports source + policy target/outcome series → light up remaining panels.
None block shipping; the feature is production-honest as-is.
