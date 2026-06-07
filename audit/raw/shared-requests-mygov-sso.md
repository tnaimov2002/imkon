# Shared / infra requests — mygov-sso

These items are OUTSIDE the mygov-sso feature folder's ownership (shared infra,
secrets, DB migrations). The feature ships working today with honest fallbacks;
these requests unlock the fully-accredited government path.

## 1. Edge function `mygov-oauth` — DEPLOYED (no action needed unless re-deploying)

- Authored at `supabase/functions/mygov-oauth/index.ts`.
- Deployed live to project `dlvcdapagepotuzwhzzr` (slug `mygov-oauth`, version 1,
  `verify_jwt: true`, status ACTIVE). Verified: unauthenticated POST returns 401.
- With no `MYGOV_*` secrets configured it returns `{ configured: false }`, which
  the client surfaces as an HONEST "pending government accreditation" state.

## 2. Government IdP secrets (required for REAL linking/sync)

Set these Supabase Function secrets once IMKON has MyGov.uz / OneID accreditation.
Until then the function honestly reports `configured:false` and the UI shows a
pending (explicitly NOT linked) state.

- `MYGOV_CLIENT_ID`
- `MYGOV_CLIENT_SECRET`
- `MYGOV_AUTHORIZE_URL`   (OIDC authorization endpoint)
- `MYGOV_TOKEN_URL`       (OIDC token endpoint)
- `MYGOV_USERINFO_URL`    (OIDC userinfo endpoint)
- `MYGOV_REDIRECT_URI`    (must be registered with the IdP; should route to a
  client page that re-invokes the function with `action:"callback", code, state`)

`SUPABASE_SERVICE_ROLE_KEY` is already available to edge functions and is used to
persist the binding / profile data server-side.

## 3. OAuth callback route (App.tsx — NOT owned by this feature)

The real authorization-code flow redirects the browser to the government IdP and
back to `MYGOV_REDIRECT_URI`. A small callback route is needed (e.g.
`/dashboard/mygov-sso/callback`) that reads `?code&state` from the URL and calls
`supabase.functions.invoke('mygov-oauth', { body: { action:'callback', code, state }})`,
then navigates back to `/dashboard/mygov-sso`. This touches `App.tsx` (route
table), which is outside feature ownership.

Meanwhile, in-feature behavior is complete and honest: when configured, the Link
button redirects to the IdP; when unconfigured, it persists a pending binding.

## 4. (Optional, non-blocking) FK: doc_user_forms.template_id -> doc_templates.id

There is currently NO foreign key from `public.doc_user_forms.template_id` to
`public.doc_templates.id`. Because of this, a PostgREST embedded join is not
available, so `loadActiveApplications()` fetches forms and templates in two
queries and merges client-side (robust, FK-independent — no action required).

If a migration owner adds:
```sql
ALTER TABLE public.doc_user_forms
  ADD CONSTRAINT doc_user_forms_template_id_fkey
  FOREIGN KEY (template_id) REFERENCES public.doc_templates(id);
```
…the two-query merge could later be simplified to a single embedded select, but
this is purely a nicety. Migrations are outside this feature's ownership.
