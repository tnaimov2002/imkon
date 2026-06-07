# Remediation Log — IMKON Certifications (`certifications`)

Route: `/dashboard/certifications` · Feature folder: `apps/web/src/features/certifications`
Namespace: `certifications` (skeleton `{}` → ~130 keys × 4 locales, all real translations).
Data: `public.doc_certificates` (verification + registry; anon SELECT, RLS disabled —
public verification path) and `public.notifications` (durable application record,
RLS own-rows) via `supabaseAny`.

## Summary (P0 within a P3 surface)

The feature was a fully static prototype. The headline defect was a **trust-critical
verification sham**: any code starting with `IMKON` was reported "valid" and the panel
displayed a hardcoded holder ("Xurshidov Aziz") + fixed program/date — actively
fabricating credential identity. The registry listed 8 invented people/organizations,
the apply wizard faked success without persisting anything (uncontrolled inputs,
non-functional uploads), the landing showed invented metrics (500+ certificates), and
program lists were duplicated across two screens. No i18n anywhere; a `tasdiqlaing`
typo in the hero.

**Additive only.** Outside the feature folder, only this feature's four
`certifications.json` locale files were edited (all were empty `{}`); the namespace was
already registered in `extraNamespaces.ts`. No DB migrations were run — additive schema
ideas are drafted (not executed) in `db-requests-certifications.sql` and cross-resource
notes in `shared-requests-certifications.md`. No git operations.

**Honesty:** no fabricated certificates, people, holders, fees presented as issuance, or
metrics. Verification status comes from the real `verified` flag + `metadata.expires_at`;
absent backends surface honest not-found/empty/pending states.

## Files changed (all within `apps/web/src/features/certifications/`)

- **certificationsApi.ts** (NEW) — service layer. `verifyCertificate()` real lookup
  (metadata->>'code' ilike, UUID id fallback) → `deriveStatus()` (valid | expired |
  unverified | not_found). `listRegistry()` real `doc_certificates` read with
  search/cert_type filters. `submitApplication()` persists to `public.notifications`
  (type='info' per the table's CHECK constraint; detail folded into `body` since the
  table has no `metadata` column).
- **programCatalog.ts** (NEW) — single source of truth: 16 programs, 3 categories,
  honest fees (`feeUzs`, 0 = free) keyed to i18n. Helpers: programsByCategory,
  getProgram, categoryCount, formatFee.
- **CertificationVerify.tsx** — real verify form; per-status icon+text result in an
  `aria-live` region; renders only real row fields. QR button toggles an honest
  "camera scan not available yet — enter code manually" note (no QR-decode dep exists
  and none may be added).
- **CertificationRegistry.tsx** — real list; skeleton/error/empty states; verified badge
  from the real flag (icon+text, not color-only); labelled search.
- **CertificationPrograms.tsx** — renders the catalogue; honest free/fee labels; "Apply"
  carries the program id forward.
- **CertificationApply.tsx** — RHF + zod wizard (validated, labelled, controlled inputs),
  auth-gated, real persistence, honest "queued for review" outcome (NOT auto-approval).
  Documents step records intended file names honestly (no fake upload pipeline). Program
  preselected from the catalogue.
- **CertificationsPage.tsx** — threads selected `programId` into the apply wizard.
- **CertificationsLanding.tsx** — fixed `tasdiqlaing`→`tasdiqlang` (via i18n);
  `role="banner"` → `<header>`; removed fabricated 500+/15+/100% tiles (only real
  catalogue-derived counts remain); real categories.
- **certifications.css** — surfaces migrated to `--theme-*` tokens (high-contrast aware);
  visible focus ring on `.cert-card`.
- **{uz,uz-cyrl,ru,en}/certifications.json** — full namespace; uz-cyrl is Cyrillic of uz.

## Verification

- Type-check (own files): clean (`tsc --noEmit` filtered to `features/certifications/`).
- ESLint (own files): clean (`eslint src/features/certifications`).
- All 4 locale JSON files parse.

## Honest limitations / follow-ups

- `doc_certificates` is currently empty (0 rows) → registry/verify show honest empty /
  not-found states until real certificates are issued (example seed drafted).
- Applications live in `notifications` because `biz_applications` is a job-application
  table (wrong columns). A dedicated `certification_applications` table + docs bucket are
  drafted in `db-requests-certifications.sql`.
