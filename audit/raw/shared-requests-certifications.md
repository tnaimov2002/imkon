# Shared-file requests — certifications

Feature folder: `apps/web/src/features/certifications`
Namespace: `certifications`

## Shared files touched (within allowed i18n namespace)
- `packages/i18n/src/locales/{uz,uz-cyrl,ru,en}/certifications.json` — populated
  the 4 previously-empty (`{}`) skeleton files with real translations. The
  `certifications` namespace was **already registered** in
  `packages/i18n/src/extraNamespaces.ts` (imports + EXTRA_NS + per-locale maps),
  so **no edit to extraNamespaces.ts was required**.

## Shared files NOT touched (no change needed)
- `apps/web/src/App.tsx` — `<Route path="certifications" ...>` already mounts
  `CertificationsPage`. No routing change needed.
- `packages/i18n/src/extraNamespaces.ts` — already wires `certifications`.

## Requests for owners of shared/DB resources (non-blocking)
1. **No dedicated certification-application table exists.** `biz_applications`
   is a JOB-application table (vacancy_id / applicant_id / cover_letter /
   resume_url) and is the wrong home for certification applications. The shipped
   code records an application as the user's own `public.notifications` row
   (type='info', RLS user_id=auth.uid()), which is durable and honest. A proper
   `certification_applications` table is drafted in
   `db-requests-certifications.sql` (section 1). Until then the apply wizard is
   honest that the application is "queued for review", not approved.
2. **`public.doc_certificates` is empty (0 rows) and has RLS DISABLED** with
   anon SELECT. Verification + registry therefore work on the public/anon path
   (acceptable per mission: "public verification needs anon path — authed-only
   is acceptable; note in shared-requests"). Here it is BETTER than authed-only:
   anon can verify. Owners may wish to ENABLE RLS with an explicit public-SELECT
   policy for least-privilege, but that is a security-team decision, not made
   here. Verification reads only non-sensitive columns.
3. Optional: a `verification_code` column + index on doc_certificates would make
   codes first-class (drafted in db-requests, section 3).
