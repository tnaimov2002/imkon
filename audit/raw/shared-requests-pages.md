# Shared-file / cross-ownership requests — feature: pages

These items touch files or backend artifacts OUTSIDE the `pages` feature folder
and namespace, so they are requested here rather than changed directly. The pages
remediation works around each one honestly in the meantime.

---

## 1. Add a real `/help/:slug` route (router owner)

**File (not owned):** `apps/web/src/App.tsx`

**Current:** Only `/help` is routed. The Help Center previously linked to
`/help/<slug>` (dead — no matching route).

**Workaround shipped:** `HelpCenterPage` now renders the article detail IN-PAGE
using a `?article=<slug>` query param (shareable, back-nav works). No new route
was added (router is outside ownership).

**Request:** Add a dedicated detail route so deep links and SEO work cleanly:

```tsx
<Route path="/help/:slug" element={<HelpCenterPage />} />
```

`HelpCenterPage` can then read `useParams().slug` in addition to the
`?article=` param. (Both can coexist; the param path is already implemented.)

---

## 2. Fix column mapping in the `job-application-submit` edge function

**Artifact (not owned):** edge function `job-application-submit`
(deployed, `verify_jwt = false`).

**Problem:** The function inserts into `support.job_applications` using column
names that do not exist on the table:

| Function inserts | Actual column          |
|------------------|------------------------|
| `full_name`      | `applicant_name`       |
| `email`          | `applicant_email`      |
| `phone`          | `applicant_phone`      |
| `cover_letter`   | `cover_letter_md`      |
| `cv_url`         | `cv_url` (ok)          |

A real submission would fail at the DB insert. The function also requires a
`job_posting_id` in the request, but `support.job_postings` is currently EMPTY,
so there is no posting to reference for spontaneous applications.

**Workaround shipped:** `CareersPage` shows an honest "no open positions" state
and routes spontaneous applications through the proven `contact-submit` function
(`topic = "careers"`, correct column mapping). No fake success is ever shown.

**Request:**
1. Correct the column mapping in `job-application-submit` to the actual
   `support.job_applications` columns above.
2. Allow a NULL/absent `job_posting_id` (the column is already nullable) so the
   function can accept spontaneous applications, OR add a dedicated
   `spontaneous-application-submit` function. Once fixed, the Careers spontaneous
   form can switch from `contact-submit` to the role-aware function (helper
   `submitJobApplication(form)` is already present in `pagesApi.ts`).

---

## 3. (Optional) Unique key for `content.faq_items` to make seeding idempotent

**Artifact (not owned):** `content.faq_items` (content schema).

`faq_items` has no natural unique business key, so the seed draft
(`db-requests-pages.sql`) cannot use `ON CONFLICT` for the FAQ block and must be
run exactly once. Consider adding an optional `external_key text` + partial
unique index (sketch included in the SQL draft) so content seeding is repeatable.
