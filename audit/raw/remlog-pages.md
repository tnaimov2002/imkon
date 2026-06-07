# Remediation log — feature: pages

Scope: `apps/web/src/features/pages/**` + namespace `pages`
(`packages/i18n/src/locales/{uz,uz-cyrl,ru,en}/pages.json`).

All changes are ADDITIVE / in-place edits to owned files. No git operations.
Honesty-first: real edge-fn submits with honest errors (no fake success), real
content reads with honest empty/error states, softened accessibility claims.

## Files changed
- `apps/web/src/features/pages/pagesApi.ts` (NEW) — content reads
  (`content_help_articles`, `content_faq_items`, `content_press_releases`),
  localized jsonb helper, anon edge-fn invokers (JSON + multipart), zod schemas
  + submit wrappers for contact / partnership / page-feedback / spontaneous
  job application.
- `apps/web/src/features/pages/_shared/FeedbackWidget.tsx` — wired to deployed
  `page-feedback-submit`; real submitting/submitted/error states (no silent fail,
  no fake success).
- `apps/web/src/features/pages/support/ContactPage.tsx` — RHF+zod controlled
  fields → `contact-submit`; honest error toast + no success flip on failure.
- `apps/web/src/features/pages/organization/PartnershipPage.tsx` — RHF+zod →
  `partnership-inquiry-submit`; honest errors.
- `apps/web/src/features/pages/support/HelpCenterPage.tsx` — real
  `content_help_articles` reads; search + category filter; honest loading/error/
  empty states; in-page article detail via `?article=<slug>` (route is outside
  ownership — see shared-requests).
- `apps/web/src/features/pages/support/FAQPage.tsx` — real `content_faq_items`
  reads; search + ARIA tablist/tabpanel; honest loading/error/empty states.
- `apps/web/src/features/pages/organization/CareersPage.tsx` — honest "no open
  positions" (job_postings empty), spontaneous-application Dialog → submit;
  removed the 6 fabricated job postings and the anchor-in-button apply link.
- `apps/web/src/features/pages/organization/PressPage.tsx` — real
  `content_press_releases` reads; honest empty/error; press-kit "being prepared"
  (no dead Download buttons); removed fabricated `href="#"` media coverage; real
  press email/Telegram contacts.
- `apps/web/src/features/pages/legal/AccessibilityStatementPage.tsx` — softened
  overstatements to factual claims (see below).
- `apps/web/src/features/pages/pages.css` — added `.page-feedback__error`.
- `packages/i18n/src/locales/{uz,uz-cyrl,ru,en}/pages.json` — feedback aria/error,
  help/faq/press/careers keys (+ category sub-namespaces), common retry/cancel/
  close; softened accessibility_statement subtitle.

## What was fixed (mission items)
1. **FeedbackWidget → real edge fn** — replaced the old silent-fail fetch with
   `submitPageFeedback` (real result). "Thank you" only on success; on failure a
   `role="alert"` error appears and buttons re-enable. Buttons disabled in-flight.
2. **Contact + Partnership forms** — were `setTimeout` fake successes. Now
   controlled RHF+zod fields posting to the deployed `contact-submit` /
   `partnership-inquiry-submit` functions. On error: toast + the success screen
   does NOT render (handler throws to keep `isSubmitSuccessful` false). Removed
   the fabricated "IMKON-<rand>" reference number from the contact success state.
3. **HelpCenter / FAQ → real content** — both now query the anon bridge views and
   render real localized content. Empty views show honest "no articles / no
   questions yet" states linking to Contact; read errors show a retryable error.
   The old 19 hardcoded help articles and 7-category hardcoded FAQ set are gone.
4. **`/help/:slug` detail** — rendered inside HelpCenterPage via `?article=`
   query param (route addition is outside ownership; requested in
   shared-requests-pages.md). Back button + per-article feedback included.
5. **Careers honest + spontaneous application** — job_postings is empty, so the
   page no longer lists fabricated roles. Shows "no open positions" + a Dialog
   form for spontaneous applications. The deployed `job-application-submit` fn has
   a broken column mapping and requires a job_posting_id (none exist), so the
   spontaneous flow routes through the proven `contact-submit` (topic="careers").
   The fn issues are logged in shared-requests-pages.md.
6. **Press honest** — real press releases (empty-state honest); press-kit cards
   say "being prepared" with no dead Download buttons; fabricated media-coverage
   links (href="#") removed.
7. **a11y tabs / anchor-in-button** — FAQ tablist now has roles
   tab/tablist/tabpanel + roving `tabIndex` + `aria-controls`. Careers no longer
   nests an anchor inside a button; the apply control is a real Button opening a
   Dialog (built-in focus trap + Esc + focus restore).
8. **Soften accessibility-statement** — changed "fully compliant / WCAG AA fully
   satisfied" to "partially compliant, designed around WCAG 2.2 (AA/AAA)
   principles, not yet independently audited". The AT compatibility table of
   eight "✅ To'liq" rows was replaced with an honest "compatibility intended, not
   fully tested per version" list. Testing-methods section no longer claims
   per-deployment axe-core / weekly manual / quarterly user testing / CI-CD audit;
   reframed as design practice + planned audits. Removed fabricated last/next
   audit dates and the "officially approved/signed" claim. Subtitle softened in
   all 4 locales.
9. **developer photo** — left as the current asset; storage migration is a
   shared-request note (no change made here).
10. **Use existing `pages` namespace** — all rewritten pages now read from the
    `pages` i18n namespace (the folder previously hardcoded uz strings); existing
    keys reused and extended in 4 locales.

## Verification (own files)
- `tsc --noEmit` filtered to `features/pages/**`: 0 errors.
- `eslint` on all rewritten pages files: 0 errors (removed now-unused
  `CheckCircle` / `Loader2` imports introduced during edits).
- All 4 `pages.json` locale files parse as valid JSON.

## Deliverables
- Seed draft: `audit/raw/db-requests-pages.sql` (~6 help articles, ~8 FAQs,
  ~3 press releases; 4-locale jsonb; NOT executed).
- Shared/cross-ownership requests: `audit/raw/shared-requests-pages.md`
  (/help/:slug route; job-application-submit column mapping; faq_items unique key).
- Findings: `audit/raw/pages.json`.
