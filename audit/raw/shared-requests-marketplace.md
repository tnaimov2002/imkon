# Shared-code requests — marketplace feature

No shared-code edits were required to complete the marketplace remediation.
Everything was implemented within the owned feature folder
(`apps/web/src/features/marketplace/`) and the owned i18n namespace
(`packages/i18n/src/locales/{uz,uz-cyrl,ru,en}/marketplace.json`, already
registered in `packages/i18n/src/index.ts`).

The items below are **observations / non-blocking suggestions** for the owners of
the shared data layer. The marketplace feature already works around each one
locally, so no action is required for this feature to function.

## 1. `useSupabaseMutation` cannot serve composite-key tables (informational)

`apps/web/src/hooks/useSupabase.ts` — `useSupabaseMutation.update/remove` hard-code
`.eq('id', id)`. The marketplace cart and wishlist views
(`mk_cart_items`, `mk_wishlist_items`) have **composite primary keys
(user_id, product_id) with no surrogate `id` column**, so the generic hook cannot
update/delete those rows.

- Workaround used here: `features/marketplace/marketplaceApi.ts` issues the
  composite-key `.eq('user_id', …).eq('product_id', …)` writes directly via
  `supabaseAny`. No shared change needed.
- Optional future enhancement (not requested): allow `useSupabaseMutation` to
  accept a key object, e.g. `update(keys: Record<string,unknown>, updates)`, so
  composite-key tables can use the shared hook. Purely additive; safe to skip.

## 2. `useSupabaseQuery` realtime channel is hardcoded to `schema: 'public'`
(informational)

Not a problem for marketplace — the `mk_*` objects are public-schema views — but
noted in case other features rely on realtime against non-public schemas. No
action needed for marketplace.

## Deploy requests

None. No new edge functions were created; the storage bucket
`campaign-documents` already exists. No migrations were applied (all `mk_*` views
and `marketplace.*` base tables with RLS were already present and verified).
