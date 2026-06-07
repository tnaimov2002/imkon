# Shared Requests — themes feature

Cross-cutting needs the themes agent identified that live OUTSIDE the
`apps/web/src/features/themes` folder, `apps/web/src/hooks/useTheme.ts`, and the
`theme-settings` i18n namespace. The themes UI ships an honest graceful state for
each in the meantime (no fabricated success, no fake "synced" claims).

---

## 1. `theme` jsonb column on `acc_user_preferences` (cross-device persistence)

**Need:** A logged-in user's ThemeConfig (active theme, auto-mode, day/night
schedule) currently persists ONLY to `localStorage` + a same-browser
BroadcastChannel. It does not follow the user across devices, sessions, or
reinstalls. This is drift from the platform's stated Supabase-backed preference
model.

**Constraint (verified):** supabase-js can only reach the `public` schema and the
`schema` option is silently ignored, so the theme value must live on a
public-schema-reachable relation. `acc_user_preferences` is the established
preference table (same pattern as the applied `voice` preferences column).

**Meanwhile (shipped):**
`apps/web/src/features/themes/useThemePersistence.ts` feature-detects the column
at runtime via `supabaseAny.from('acc_user_preferences').select('theme')`:
- If the column is **absent** (current reality) → status `local-only`, the UI
  shows an honest chip "Saved on this device" + hint. No remote write attempted.
- If the column is **present** → the hook hydrates ThemeConfig from it on auth
  and debounce-persists changes back. This is **forward-compatible**: the moment
  the column ships, cross-device sync turns on with NO further code change.

**Requested (backend / another agent):** Add a nullable `theme jsonb` column to
`acc_user_preferences` (one row per user, RLS scoped to `auth.uid()` for
select/update). A draft is in `audit/raw/db-requests-themes.sql` (NOT executed).
Shape stored:
```json
{ "activeTheme": "dark", "autoMode": "time", "dayTheme": "light",
  "nightTheme": "dark", "nightStartHour": 20, "nightEndHour": 7 }
```

Once present, `useThemePersistence` returns `synced` automatically; no client
change required.

---
