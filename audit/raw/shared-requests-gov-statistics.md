# Shared / cross-cutting requests — gov-statistics

Feature: `gov-statistics` (route `/dashboard/gov-statistics`)
Owner agent folder: `apps/web/src/features/gov-statistics` + i18n namespace `gov-statistics`
Status: additive requests for **other owners** (DB/platform). The feature ships
honestly without any of these; each request unlocks a currently-"integration
pending" panel or moves the consent selector from device-local to server-backed.

All findings verified against the live DB (project `dlvcdapagepotuzwhzzr`) on
2026-06-07. Nothing below was executed by this agent — these are documented
requests for the DB/platform owners. Seed-draft SQL accompanying request (3) is
in `audit/raw/db-requests-gov-statistics.sql` (do NOT execute blindly).

---

## 1. Statistical-participation consent column (P1 — consent persistence)

### What the UI does today
The "Statistical participation" radiogroup on the page persists the chosen level
to `localStorage` only (`apps/web/src/features/gov-statistics/consent.ts`,
key `imkon.gov-statistics.consent.v1`). The UI states this explicitly via
`consent.scopeNote` and toasts `consent.savedLocal` ("saved on this device, not
yet effective server-side"). This is deliberate honesty — we do NOT claim a
backend effect that does not exist.

### Why there is no DB home today
`identity.disability_profiles` has only:
- `consent_data_processing boolean`
- `consent_data_processing_at timestamptz`

These are a single yes/no for general data processing — they cannot represent
the **four-level statistical-participation scale** the UI offers
(`none` / `basic_demographics` / `full_anonymized` / `identified_research`).
No other bridged table carries a per-user statistical-consent level.

### Requested (additive, non-breaking)
Add a nullable column to the user/profile owner's table (proposed
`identity.disability_profiles`, since it already holds consent fields), plus a
public, RLS-scoped write path the SPA client can reach:

```sql
-- proposed (owner: identity / profile team)
alter table identity.disability_profiles
  add column if not exists statistical_consent_level text
    check (statistical_consent_level in
      ('none','basic_demographics','full_anonymized','identified_research'));
alter table identity.disability_profiles
  add column if not exists statistical_consent_at timestamptz;
```

Because `identity.*` is not reachable by the public supabase-js client, expose a
`SECURITY DEFINER` RPC in `public` that upserts the caller's own value
(`auth.uid()`-scoped, no cross-user writes), e.g.
`public.set_statistical_consent(p_level text)`. Once that RPC exists, the
feature owner will switch `consent.ts`/`useStatsConsent` from localStorage to the
RPC, load the stored level on mount, and drop the device-local scope note.

**Until then:** the localStorage behavior + explicit scope note remain (honest,
no fabricated success).

---

## 2. Public bridge for disability-category breakdown (P1 — unlocks a pending panel)

### What the UI does today
The "Disability categories" panel renders an honest `StatsPendingState`
("integration pending") instead of fabricating a category distribution.

### Why
The real source `identity.disability_profiles.disability_categories text[]`
(and `disability_group text`) lives in the non-public `identity` schema, which
the public supabase-js client cannot read. There is no pre-aggregated
disability-category breakdown in `public.platform_statistics` either (only
`total_users` is broken out, by region).

### Requested (additive — choose ONE)
**(a) Pre-aggregate into `public.platform_statistics`** (preferred, zero new
client surface): seed rows like
`metric_name='users_by_disability_category', dimension='disability',
region=null, metric_value=<count>` keyed by category. The page already groups by
a metric name and renders any rows present, so a new `groupBy`-style metric would
light up the panel with no client change beyond a selector tweak.

**(b) A public, aggregate-only view / RPC** that returns
`{ category text, user_count bigint }` with a **minimum-cell-size guard**
(suppress groups below k, e.g. < 5) to preserve anonymity — matching the page's
stated "aggregate only / minimum group" ethic. RLS: public read of the
aggregate only; never row-level identity exposure.

Aggregation must respect statistical consent once request (1) lands (only count
users who opted into at least `basic_demographics`).

---

## 3. Periodic-reports source (P2 — unlocks the Reports panel)

### What the UI does today
The "Reports" panel renders an honest pending state; there is no fabricated
report list and the previously dead "Download" button was removed (the real CSV
export on the Overview card is the only download, built client-side from the
real query).

### Requested (additive)
A real source for official periodic analytical reports — either:
- a `public.gov_statistics_reports` table (id, title jsonb {uz,ru,en},
  period, status, file_path, published_at), with public read of `published`
  rows and Storage signed-URL download; or
- pre-rendered report files in a Storage bucket with a public index row.

Draft DDL + seed for option (a) is in
`audit/raw/db-requests-gov-statistics.sql` (NOT executed).

---

## 4. Policy-impact target/outcome series (P2 — unlocks the Policy panel)

### What the UI does today
The "Policy impact" panel renders an honest pending state (no invented
target-vs-outcome comparisons).

### Requested (additive)
Verified target/outcome rows. Simplest path is to extend
`public.platform_statistics` with a paired metric convention
(`metric_name='<program>_target'` / `'<program>_outcome'`,
`dimension='policy'`), so the existing reader can render real progress bars with
no schema change. Draft seed rows are in the db-requests file (NOT executed) and
are explicitly placeholders to be replaced by authoritative figures.

---

## Notes for reviewers
- Severity is capped at P1 for this surface (non-safety-critical informational
  dashboard). All four requests are additive and optional; the feature is
  production-honest without them.
- No request expands what the public client can read about an individual; every
  data request is aggregate-only with anonymity guards.
