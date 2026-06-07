# Remediation Log — IMKON Gaming (`gaming`)

Route: `/dashboard/gaming` · Feature folder: `apps/web/src/features/gaming`
Namespace: `gaming` (skeleton `{}` → ~70 keys × 4 locales, all real translations).
Data: `public.games` (catalogue; RLS public-read where `is_active`) and
`public.game_sessions` (own CRUD; RLS `user_id = auth.uid()`) via `supabaseAny`.
Input-method preference persists through the shared `useAccessibility` hook
(`save_my_accessibility_prefs` RPC, `preferred_input_method`).

## Summary

`GamingPage.tsx` was a single static mockup: a 10-game hardcoded catalogue, 3 fake
tournaments (invented prize pools/participants), a fabricated gamer profile shown
identically to every user (156 games / 89h / 67% win rate), and every core control dead
(Play, tournament Join, hero CTAs, input tiles). No async states, title-only a11y badges,
color-only filters, and `useTranslation` imported but never called.

Live tables `public.games` (4 seeded accessible games) and `public.game_sessions` now
exist, so the page was rewritten end-to-end against real data with a proper service layer.

**Additive only.** Outside the feature folder, only this feature's four `gaming.json`
locale files were edited (all were empty `{}`); the namespace was already registered in
`extraNamespaces.ts`. No DB migrations were run — a `game_tournaments` table and game-url
updates are drafted (not executed) in `db-requests-gaming.sql`; cross-resource notes in
`shared-requests-gaming.md`. No git operations.

**Honesty:** no fabricated games, sessions, scores, profiles, or tournaments. All 4 seeded
games have `url = NULL` → honest "launching soon" cards. Stats are real or honest zeros.
Tournaments show an honest "none scheduled" state (no backing table).

## Files changed (all within `apps/web/src/features/gaming/`)

- **gamingApi.ts** (NEW) — `listGames()` (real catalogue, optional category filter),
  `recordSession()` (real `game_sessions` insert on launch, auth-gated),
  `listMySessions()` + `computeStats()` (honest per-user stats). Result-envelope pattern
  with dev-only logging.
- **localized.ts** (NEW) — jsonb {uz,ru,en} resolver; uz-cyrl falls back to uz.
- **labels.ts** (NEW) — category/feature slug → i18n key helpers + distinctCategories.
- **GamingPage.tsx** — rewritten: real catalogue with skeleton/error/empty (incl.
  zero-filter) states; Play records a session then opens the external `url` (or shows
  "launching soon" when NULL); real per-user stat cards (honest zeros / signed-out note);
  input-method buttons with `aria-pressed` persisting via `save_my_accessibility_prefs`;
  genre filters as `role=group` buttons with `aria-pressed` (not color-only); VISIBLE
  text accessibility badges in a labelled list (not title-only emoji); `--theme-*` tokens
  (high-contrast aware); decorative icons `aria-hidden`; honest tournaments empty state.
  Removed unused lucide imports + the unused `t` binding.
- **{uz,uz-cyrl,ru,en}/gaming.json** — full namespace; uz-cyrl is Cyrillic of uz.

## Verification

- Type-check (own files): clean (`tsc --noEmit` filtered to `features/gaming/`).
- ESLint (own files): clean (`eslint src/features/gaming`).
- All 4 locale JSON files parse.

## Honest limitations / follow-ups

- All seeded `games.url` are NULL → every card is "launching soon" until real URLs are set
  (drafted as `update public.games set url = ...` per slug).
- No tournaments table → honest empty state; `game_tournaments` (+ registrations) drafted
  in `db-requests-gaming.sql`.
- `game_sessions` records the launch (score/duration null) since the catalogue games are
  external links the platform cannot observe in-game — honest "user launched" proof only.
