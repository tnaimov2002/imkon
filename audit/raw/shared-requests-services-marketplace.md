# Shared requests — services-marketplace

These changes touch shared/cross-feature infrastructure (the `marketplace` schema
and its public `mk_*` bridge views) that lives outside the services-marketplace
feature folder. The feature ships today with graceful feature-detect /
honest-pending fallbacks; these requests would upgrade the experience to full
real persistence once an owner applies them.

## 1. (BLOCKER for provider onboarding write) Add INSERT policy on `marketplace.sellers`

**Problem.** `marketplace.sellers` has RLS enabled with ONLY a public SELECT
policy ("Anyone can view sellers"). There is no INSERT or UPDATE policy and no
SECURITY DEFINER self-onboarding RPC. As a result, an authenticated user calling
`mk_sellers` INSERT (the provider onboarding write) is RLS-denied.

**Current honest behavior (shipped).** `submitProviderOnboarding()` attempts the
real insert. When it is RLS-denied it returns `{ kind: 'pending_backend' }`, and
`BecomeProvider` shows an honest "Under review / provider activation is being
configured" notice instead of faking success. No data loss, no fabricated state.

**Requested migration (additive).**

```sql
-- Allow a signed-in user to create exactly one seller row they own.
create policy "Users create own seller"
  on marketplace.sellers
  for insert
  to authenticated
  with check (auth.uid() = user_id);

-- Allow a seller to edit only their own row.
create policy "Users update own seller"
  on marketplace.sellers
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
```

Optionally add a unique constraint so a user cannot create multiple seller rows:

```sql
create unique index if not exists sellers_one_per_user
  on marketplace.sellers (user_id)
  where user_id is not null;
```

Once applied, `submitProviderOnboarding` will return `{ kind: 'created' }`
automatically — no frontend change required. `fetchMyProvider` already reads the
row back via the existing public SELECT policy.

## 2. (Enhancement) Service-specific category / business_type taxonomy

The feature currently models "services" as seller offerings on the shared
`mk_products` / `mk_sellers` tables (documented in remlog). The live categories
(`mk_categories`) are equipment-oriented (mobility, hearing, vision, ...). A
dedicated service taxonomy (e.g. a `service` boolean on categories, or a
`services`-rooted category tree) would let Browse/Landing distinguish bookable
services from physical products. Not required for correctness — listings render
honestly today regardless of taxonomy.

## 3. (Enhancement) Tokenized payout onboarding (Click/Payme)

The provider payout step intentionally collects NO raw bank-card / tax PII
(security fix). It shows a "payouts via Click/Payme tokenized onboarding —
pending configuration" notice. When a payout provider is integrated server-side,
expose a safe onboarding endpoint (edge function returning a tokenized redirect
URL) and wire the payout step's CTA to it. No card data should ever transit the
browser or be stored in plaintext.
