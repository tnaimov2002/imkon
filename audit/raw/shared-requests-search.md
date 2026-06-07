# Shared Requests — search feature

The global search remediation is fully functional today using client-side parallel
`ilike` queries across ten public tables (see `remlog-search.md`). The items below
are OPTIONAL central improvements outside the `search` feature folder's ownership.
None are required for correctness — they would improve relevance, reach, and cost.

## 1. (Optional) Server-side federated search RPC

**Why:** the client currently issues ten parallel `ilike '%term%'` queries and
merges the results. This works and is honest, but:

- `ilike '%term%'` cannot use a btree index (leading wildcard) — fine at current
  data volumes, but a server-side approach would scale better;
- ranking is by source order, not relevance/recency;
- there is no typo tolerance or prefix/full-text matching;
- some content lives in non-`public` schemas that `supabase-js` cannot reach
  (the `schema` option is ignored per IMKON canon), so only public tables /
  bridges are searchable from the client.

**Requested (optional):** a `public.global_search(p_query text, p_lang text,
p_limit int)` SECURITY DEFINER RPC that runs a `UNION ALL` across the same content
relations with `pg_trgm` / `websearch_to_tsquery` ranking and returns a uniform
`{ source, id, title, subtitle, path }` shape. The client's `federatedSearch`
contract already returns exactly that shape, so swapping to a single RPC call would
be a localized change with no UI rework.

## 2. (Optional) Trending terms from real usage data

**Why:** the "Trending" section currently renders `search.trendingTerms` from the
i18n files — these are honestly presented as *suggested* searches, not live
analytics.

**Requested (optional):** if genuine trending is desired, aggregate top search
terms (e.g. from `accessibility.usage_telemetry` or a new `search_queries` log)
via a public RPC `get_trending_searches(p_limit int)`. Until then the i18n-backed
suggestions remain honest and require no backend.

## 3. Note: `common` namespace `search.*` keys

The search UI strings live in the `common` namespace under `search.*` (added in
all four locales as part of this feature, per the mission's i18n ownership). The
previously-flat `common.search` string was unused via `t()` in app code
(grep-verified) and was promoted to an object. This also repaired
`PodcastsPage`'s pre-existing `t('search.placeholder')` / `t('search.label')`
calls, which previously resolved to nothing. No central action required — recorded
here only because `common.json` is a shared namespace.
