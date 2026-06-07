# Shared Requests — ar-navigation feature

These changes live OUTSIDE the `ar-navigation` feature folder and its
`ar-navigation` i18n namespace, so they must be applied by the owning
team / via migration. The feature code has been written to TOLERATE their
absence gracefully: every read/write feature-detects a missing bridge
(PostgREST `PGRST205`/`PGRST202`) and surfaces an honest "unavailable" state
(`common.unavailable`) instead of fabricating success or data.

Live schema (verified, seeded): `ar_navigation.{buildings,waypoints,routes,
obstacle_reports,navigation_sessions}` — see
`supabase/migrations/202604220000100_ar_navigation_schema.sql` and the seed in
`audit/raw/seed-catalogs-draft.sql` (4 buildings, 8 waypoints, 3 routes).

---

## 1. Public bridge views/tables for the `ar_navigation.*` schema (REQUIRED)

PostgREST only exposes the `public` schema, so the browser client and the
`useSupabase` hooks cannot reach `ar_navigation.*` directly (confirmed pattern
across the codebase, e.g. `apps/web/src/features/auth/useProfile.ts` comment and
the `hlth_*` bridge views requested in `shared-requests-health.md`).

The feature reads/writes these **public** relation names via `supabaseAny.from(...)`:

| Public relation              | Backs `ar_navigation.*` | Ops used by client |
|------------------------------|-------------------------|--------------------|
| `public.arn_buildings`       | `buildings`             | SELECT (is_active) |
| `public.arn_waypoints`       | `waypoints`             | SELECT by building |
| `public.arn_routes`          | `routes`                | SELECT (is_active) |
| `public.arn_obstacle_reports`| `obstacle_reports`      | SELECT (active) + INSERT (owner) |
| `public.arn_navigation_sessions` | `navigation_sessions` | INSERT + UPDATE (owner) |

**Requested:** create them as `security_invoker = true`, RLS-scoped bridge views
(same pattern as the existing `mh_*`/`ph_*`/`hlth_*` bridge views), preserving
the underlying RLS policies already defined in the schema migration:

- `arn_buildings` — SELECT where `is_active = true`. Columns the client renders
  (defensive — any subset is fine): `id, name (jsonb), address, building_type,
  latitude, longitude, floor_count, a11y_score, accessibility_features (text[]),
  has_indoor_nav, floor_plans (jsonb)`.
- `arn_waypoints` — SELECT (public). Columns: `id, building_id, floor_number,
  name (jsonb), waypoint_type, x_position, y_position, accessibility_info (jsonb),
  is_accessible`.
- `arn_routes` — SELECT where `is_active = true`. Columns: `id, building_id,
  from_waypoint_id, to_waypoint_id, distance_meters, estimated_time_seconds,
  route_type, path_data (jsonb), accessibility_notes`.
  NOTE: the audio-navigation turn-by-turn steps are read from
  `path_data.steps[].instruction` (a localized jsonb object `{uz,ru,en,...}`),
  exactly as seeded. Routes without structured `path_data.steps` show an honest
  "no steps" empty state.
- `arn_obstacle_reports` — SELECT where `status = 'active'`; INSERT
  `WITH CHECK (auth.uid() = reporter_id)`. Columns: `id, reporter_id,
  obstacle_type, description, latitude, longitude, building_id, floor_number,
  photo_url, status, upvotes, created_at`.
- `arn_navigation_sessions` — INSERT/UPDATE/SELECT `auth.uid() = user_id`.
  Columns: `id, user_id, from_location (jsonb), to_location (jsonb),
  navigation_mode, route_type, started_at, completed_at, distance_meters`.

Until these exist, the whole feature renders honest loading→unavailable states
(no fabricated buildings/routes/reports) and the obstacle submit shows an honest
"service unavailable" toast.

---

## 2. Dedicated Storage bucket for obstacle photos (PREFERRED)

Obstacle-report photos currently upload to the existing public bucket
`campaign-documents` under `${user.id}/obstacles/<timestamp>.<ext>` via the
shared `useSupabaseStorage` hook — chosen because it is an already-provisioned
bucket in this codebase (same hook/bucket reuse as other feature batches).

**Requested:** a dedicated bucket `ar-obstacle-photos` (public read for the
community feed, authenticated insert scoped to `${user.id}/...`), so obstacle
imagery is not co-mingled with campaign documents.

When the bucket exists, change `PHOTO_BUCKET` in
`apps/web/src/features/ar-navigation/ObstacleReporter.tsx` from
`'campaign-documents'` to `'ar-obstacle-photos'` (one-line, additive). The
upload path already namespaces by user id, so RLS storage policies of the form
`bucket_id = 'ar-obstacle-photos' AND (storage.foldername(name))[1] = auth.uid()`
will work unchanged. Photo upload failures already surface an honest error toast
and abort the submit (no partial/fake report).

---

## 3. (Optional) Resolved-report visibility

The schema's `Public read obstacles` policy is `USING (status = 'active')`, so the
community feed only ever shows active reports. The client renders a
`status === 'resolved'` badge defensively in case a future policy/view also
exposes resolved rows (e.g. for the reporter's own history) — no action required
unless you want resolved reports visible.
