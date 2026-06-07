# Remediation Log — `research` feature

Route: `/dashboard/research` · Namespace: `research` · Project: imkon (`dlvcdapagepotuzwhzzr`)

Scope: `apps/web/src/features/research/**` + `packages/i18n/src/locales/{uz,uz-cyrl,ru,en}/research.json`.
Additive-only. No git operations. No DB DDL executed (drafted only in `shared-requests-research.md`).

---

## Live DB verification (before coding)

- `public.research_projects` is public-read (RLS SELECT to `public`, qual `true`). 3 real
  seeded rows. Columns used: `id, title, description, lead_researcher, institution, status,
  ethics_approved, participation_criteria, findings_summary, publication_url, start_date,
  end_date, created_at`.
- No participants/applications, publications, or opportunities tables exist.
- `public.notifications` INSERT is gated by `with_check user_id = auth.uid()` — the only
  research-adjacent row an end user can create. "Take part" persists a real notification.

---

## Findings remediated

| # | Area | Severity | Fix |
|---|---|---|---|
| 1 | Project list | P1 | Real `research_projects` read (newest first); status filter with `aria-pressed` toggle buttons; skeleton/error/empty/empty-filtered states. |
| 2 | Stats | P1 | Counts derived ONLY from real data (projects, recruiting, publications-with-content); shows "—" while loading (no fabricated numbers). |
| 3 | Join / apply | P1 | Auth-gated confirm Dialog; persists `notifications` row (`type: research_application`, `action_url=/research?project=<id>`); honest "a researcher will contact you" copy — no fake enrolment/participant count. |
| 4 | Publications | P1 | Honest: lists only projects with a real `publication_url`/`findings_summary`; otherwise empty state. External links use `target=_blank` + `rel=noopener noreferrer`. |
| 5 | Opportunities | P1 | Honest empty state (no backing table); directs users to recruiting projects above. |
| 6 | Hero buttons | P1 | Real in-page anchors (`#rl-publications`, `#rl-projects`) — no dead buttons. |
| 7 | Progressbar semantics | P1 | `.rl-progress`/`__bar` styled with reduced-motion handling in `research.css`; status badges use `<Badge>` with localized labels. |
| 8 | i18n | P1 | 52 keys × 4 locales (uz, uz-cyrl=Cyrillic of uz, ru, en) — real translations incl. dynamic `projects.filter.*` and `projects.status.*`, `{{project}}` interpolation. |

## Writes (per hard rules)

The single write (apply) uses zod validation + `useAuth` user id + RLS-respecting
`notifications` insert + loading state + success/error toasts, behind a confirm Dialog.

## a11y (WCAG 2.2 AAA intent)

`aria-pressed` filter buttons with `role="group"` + label; semantic `<section>`/`<h2>`/`<ul>`
/`<dl>` structure; ethics + criteria surfaced as real text; AAA-strength `#ff6b00` focus
rings; `prefers-reduced-motion` handling.

## Verification

- `tsc --noEmit` (apps/web): **own files clean** (research/* — 0 errors). Remaining repo
  errors are in other agents' folders (foreign, pre-existing).
- `eslint` on `src/features/research/**`: **clean**.
- All 4 research locale JSONs parse; key parity across 4 locales = OK (52 keys each); every
  code-referenced key (incl. dynamic filter/status keys) present in JSON.

## Out-of-scope (requested, not executed)

See `shared-requests-research.md`: `research_applications` table (real application queue +
status), optional `research_publications` and `research_opportunities` tables. Feature
degrades gracefully without them.
