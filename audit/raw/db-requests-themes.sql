-- ============================================================
-- Themes: forward-compatible `theme` jsonb column (DRAFT)
--
-- STATUS: DRAFT — NOT EXECUTED. Hand to a DB owner to apply.
--
-- WHY: ThemeConfig (active theme, auto-mode, day/night schedule) currently
-- persists ONLY to the browser's localStorage + a same-browser
-- BroadcastChannel, so a signed-in user's theme does not follow them across
-- devices/sessions/reinstalls. This drifts from the platform's
-- Supabase-backed preference model.
--
-- supabase-js can only reach the `public` schema (the `schema` option is
-- silently ignored), so the value must live on a public-schema-reachable
-- relation. `acc_user_preferences` is the established per-user preference
-- table — the SAME pattern already applied for the `voice` preferences
-- column. We mirror that here with an additive, nullable `theme jsonb`.
--
-- The web feature already feature-detects this column at runtime
-- (apps/web/src/features/themes/useThemePersistence.ts). Until this is
-- applied the page shows an honest "Saved on this device" state and attempts
-- NO remote write. The moment this column exists, cross-device sync turns on
-- automatically with no client change.
--
-- Additive only. No data mutated. Safe to run multiple times (IF NOT EXISTS).
-- ============================================================

-- NOTE TO DB OWNER: confirm the actual schema/table name for
-- acc_user_preferences before running. This draft assumes:
--   * table:        acc_user_preferences
--   * owner column: user_id  (uuid, = auth.uid())
--   * existing RLS:  per-user select/update policies already present (as for
--                    the `voice` column). If not, add them (see bottom).
-- Adjust the schema-qualified name below if the table lives elsewhere.

-- ── 1. Additive column ──
ALTER TABLE acc_user_preferences
  ADD COLUMN IF NOT EXISTS theme jsonb;

COMMENT ON COLUMN acc_user_preferences.theme IS
  'Cross-device ThemeConfig for the web theme settings page. Shape: '
  '{activeTheme, autoMode, dayTheme, nightTheme, nightStartHour, nightEndHour}. '
  'Written by apps/web/src/features/themes/useThemePersistence.ts. Nullable.';

-- ── 2. (Only if the table is NOT already PostgREST-reachable) ──
-- If acc_user_preferences lives in a non-public schema, expose it the same
-- way the voice column is reached (bridge view or grants). Skip if the table
-- is already in `public` and used by the app elsewhere.
--
-- Example bridge (uncomment + adjust schema if needed):
-- GRANT USAGE ON SCHEMA accessibility TO authenticated;
-- GRANT SELECT, UPDATE (theme) ON accessibility.user_preferences TO authenticated;
-- CREATE OR REPLACE VIEW public.acc_user_preferences
--   WITH (security_invoker = true) AS
--   SELECT user_id, theme /*, ...existing exposed columns... */
--   FROM accessibility.user_preferences;

-- ── 3. RLS reminder (no-op if policies already exist for this table) ──
-- The theme column inherits the table's row policies. Ensure the caller can
-- read/update only their own row:
--   USING (user_id = auth.uid())  WITH CHECK (user_id = auth.uid())
-- Do NOT add a broader policy just for `theme`.
