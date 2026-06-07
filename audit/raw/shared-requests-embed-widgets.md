# Shared Requests — embed-widgets feature

These items are OUTSIDE the `embed-widgets` feature folder's ownership (a public
edge function + optional DB grants/telemetry). The client tolerates their absence
honestly today — the embed snippet is labelled **preview-only** and analytics show
an explicit "no data until widgets are served" empty state — but the following
must be actioned centrally for embeds to render on partner sites end-to-end.

## 1. Public `embed-serve` edge function (REQUIRED to make embeds live)

**Why:** `embedWidgetsApi.buildSnippets(publicKey)` generates a real iframe/script
snippet pointing at `${VITE_SUPABASE_URL}/functions/v1/embed-serve?key=<publicKey>`
and `.../embed-serve/loader.js`. That function does **not** exist yet, so the
snippet is presented to the user as preview-only. There is no fake CDN — the URL
targets a Supabase Functions origin that simply needs the function deployed.

**Requested:** an `embed-serve` edge function (`verify_jwt = false`, so it is
reachable by unauthenticated third-party page visitors) that:

- accepts `?key=<public_key>` (and a `/loader.js` sub-path for the script tag),
- looks up the matching `embed_configs` row by `public_key` **where
  `is_active = true`** (server-side, via the service role or the bridge in §2),
- reads its `widget_type` + `config` jsonb and renders the corresponding widget
  HTML/JS using the same REAL public data the in-app preview uses
  (`list_vacancies` / `list_courses` / `list_campaigns` / `public.events`),
  honoring `config.theme/size/limit/lang`,
- returns HTML for the iframe path and a small JS bootstrap for `loader.js`,
- sets appropriate CORS + caching headers.

Once deployed, no client change is needed — the snippet the user already copied
will resolve. (The widget-type → data-source contracts live in
`embedWidgetsApi.fetchPreviewItems`.)

## 2. (Optional) Public read path for `embed_configs` by `public_key`

**Why:** `embed_configs` RLS is a single ALL policy `user_id = auth.uid()`, which
correctly scopes the owner's CRUD in the dashboard but means an anonymous serving
request cannot read a config. The `embed-serve` function can use the service-role
key internally, but if a lighter-weight public read is preferred:

**Requested (one of):**

- A `security_definer` RPC `get_public_embed(p_public_key text)` returning
  `widget_type, config` for rows where `public_key = p_public_key AND is_active`,
  granted to `anon`; OR
- a `public.embed_configs_public` view exposing only
  `(public_key, widget_type, config)` for active rows, with a read policy keyed by
  `public_key` (not `user_id`).

Either keeps `user_id` and the full row private while letting the serving endpoint
resolve a widget by its public key.

## 3. (Optional) Per-widget impression / click telemetry

**Why:** the analytics card currently shows an honest "no data until widgets are
served" empty state because nothing records widget impressions/clicks.

**Requested:** an `embed_events` table (or reuse `accessibility.usage_telemetry`)
capturing `(public_key, event_type 'impression'|'click', occurred_at, referrer)`,
written by the `embed-serve` function, plus an aggregate RPC
`get_embed_analytics(p_public_key)` (or owner-scoped) returning impressions /
clicks / CTR. The dashboard analytics card can then swap its empty state for real
figures with no fabricated numbers.
