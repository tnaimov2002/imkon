# Shared-file requests — gaming

Feature folder: `apps/web/src/features/gaming`
Namespace: `gaming`

## Shared files touched (within allowed i18n namespace)
- `packages/i18n/src/locales/{uz,uz-cyrl,ru,en}/gaming.json` — populated the 4
  previously-empty (`{}`) skeleton files with real translations. The `gaming`
  namespace was **already registered** in
  `packages/i18n/src/extraNamespaces.ts`, so **no edit there was required**.

## Shared resources used (read-only, no change)
- `apps/web/src/hooks/useAccessibility.ts` — the input-method preference
  (`preferred_input_method`) is persisted through this existing shared hook via
  the `save_my_accessibility_prefs` RPC. No change to the hook was needed; the
  field and RPC already exist.
- `apps/web/src/App.tsx` — `<Route path="gaming" ...>` already mounts
  `GamingPage`. No routing change needed.

## Requests for owners of shared/DB resources (non-blocking)
1. **No tournaments table exists.** The page shows an honest
   "no tournaments scheduled" empty state. A `game_tournaments` (+ optional
   `tournament_registrations`) table is drafted in `db-requests-gaming.sql`
   (section 1). The previously-mocked tournaments (Bahor Kubogi, prize pools,
   participant counts) were removed as fabricated data.
2. **All 4 seeded `public.games` rows have `url = NULL`**, so every catalogue
   card renders "launching soon" honestly. When real game URLs are ready, an
   `update public.games set url = ...` per slug (drafted in db-requests,
   section 2) flips each card to a working Play button — no code change needed.
