# Remediation Log — themes

Feature folder: `apps/web/src/features/themes`
Data layer (granted): `apps/web/src/hooks/useTheme.ts`
Namespace: `theme-settings` (already registered in `packages/i18n/src/extraNamespaces.ts`, was empty `{}` in all 4 locales)
Route: `/dashboard/theme-settings` (App.tsx unchanged; `ThemeSettingsPage` export name preserved)

## Summary

`ThemeSettingsPage` was already a genuine, functional preference UI (no fake
controls). The gaps were: (1) persistence was localStorage-only with no path to
cross-device sync, (2) secondary a11y omissions, and (3) i18n shipped a flood of
hardcoded Uzbek `t()` fallbacks. All seven audit findings are remediated
additively, and persistence is now forward-compatible with the platform's
Supabase preference model.

## Persistence — honest, forward-compatible (the headline change)

**NEW** `useThemePersistence.ts`:
- localStorage (via `useTheme`) remains the working store — instant first paint,
  offline, no auth required. This is the source of truth that works **today**.
- For authenticated users it feature-detects `acc_user_preferences.theme` at
  runtime: `supabaseAny.from('acc_user_preferences').select('theme')`. The
  public-schema-only constraint (supabase-js ignores the `schema` option) is
  respected — it targets the public-reachable table directly, NOT the
  accessibility schema.
- Column **absent** (current reality) → status `local-only`, no remote write
  attempted, UI shows an honest "Saved on this device" chip + hint. **No
  fabricated "synced".**
- Column **present** → hydrates ThemeConfig on auth (one-time) and
  debounce-persists changes (800 ms) back via `.update({ theme })`. Cross-device
  sync turns on automatically the moment the column ships — no client change.
- A `SyncStatusChip` honestly surfaces checking / syncing / synced / local-only /
  signed-out / error.

The additive column is drafted in `audit/raw/db-requests-themes.sql` (NOT
executed) and requested in `audit/raw/shared-requests-themes.md`.

## Findings → resolutions

| # | Sev | Finding | Resolution |
|---|-----|---------|------------|
| 1 | P2 | Persistence localStorage-only, never Supabase | `useThemePersistence` (above): localStorage + forward-compatible feature-detected Supabase sync, honest status |
| 2 | P2 | Auto-mode toggles lacked aria-pressed (color-only state) | `aria-pressed` on each, wrapped in `role="group"` + aria-label, CSS focus-visible |
| 3 | P2 | No success/aria-live feedback on apply | sonner toast + visually-hidden `role=status aria-live=polite` on setTheme/setAutoMode (clear-then-set re-announces) |
| 4 | P3 | aria-label suffixed literal English "theme" | `t('previewAria', { name })`, per-locale template |
| 5 | P3 | Pervasive hardcoded Uzbek `t()` fallbacks | moved to real `theme-settings` namespace (4 locales); fallbacks dropped |
| 6 | P3 | Reset had no confirmation (loses day/night schedule) | confirm Dialog (destructive confirm) + toast + aria-live |
| 7 | P3 | Hover translateY with no reduced-motion guard | `@media (prefers-reduced-motion: no-preference)` lift; base transition disabled under `reduce`; spinner stops under `reduce` |

## Files

- **NEW** `useThemePersistence.ts` — forward-compatible Supabase sync hook (honest status).
- **NEW** `useReducedMotion.ts` — OS + `data-reduce-motion` reduced-motion hook (parity with sibling features; available for JS-driven motion).
- **REWRITE** `ThemeSettingsPage.tsx` — `theme-settings` namespace throughout; aria-pressed auto-mode group; toast + aria-live announce; confirm Dialog reset; SyncStatusChip + local-only hint; preview names/mode labels from i18n.
- **EDIT** `theme-settings.css` — reduced-motion guards (hover lift, base transition, sync spinner); focus-visible outlines for preview cards and mode buttons; `.theme-sync-chip` styles.
- **EDIT** `hooks/useTheme.ts` — unchanged behavior; consumed by the new persistence hook (no breaking change).
- **i18n** `packages/i18n/src/locales/{uz,uz-cyrl,ru,en}/theme-settings.json` — populated (was `{}`). Real translations; uz-cyrl = Cyrillic of uz.

## i18n keys added (theme-settings ns)

title, subtitle, livePreview, autoSwitching(+Desc), generalThemes(+Desc),
a11yThemes(+Desc), dayTheme, nightTheme, nightStart, nightEnd, lightFallback,
darkFallback, reset, previewAria, names.{8 themes}, mode.{off,system,time}.{label,desc},
toast.{applied,modeChanged,reset}, aria.{applied,modeChanged,reset},
resetConfirm.{title,body,cancel,confirm}, sync.{checking,syncing,synced,localOnly,localOnlyHint,error}.

## HARD RULES compliance

- Additive only; export name + route preserved.
- No fabricated success: persistence reports honest local-only/synced; never claims a save it didn't make.
- Writes gated by `useAuth` + RLS (the column inherits per-user policies); debounced; localStorage fallback always works.
- Destructive Reset → confirm Dialog.
- WCAG: aria-pressed group, aria-live announcements, focus-visible, reduced-motion guards.
- i18n: 4 locales, no hardcoded fallbacks.
- Shared (acc_user_preferences.theme column) → shared-requests-themes.md + feature-detect; seed draft → db-requests-themes.sql (NOT executed).
- No git.

## Verification

- Type-check (`tsc --noEmit`, whole web app): **0 errors in owned files.** The only project-wide error is `src/features/search/searchApi.ts:183` — a foreign file (search feature, not owned here).
- ESLint on all owned files: **clean** (0 errors, 0 warnings).
- All 4 `theme-settings.json` locale files validated as parseable JSON.
