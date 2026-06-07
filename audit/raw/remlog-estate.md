# Remediation Log — estate

Feature folder: `apps/web/src/features/estate`
Namespace: `estate` (registered in `packages/i18n/src/extraNamespaces.ts`, was empty `{}`)
Route: `/dashboard/estate` (App.tsx — unchanged; export name preserved)

## Summary

`EstatePlanningPage.tsx` was a static presentational mock: hardcoded sections,
fake index-based progress, ~12 dead buttons (hero CTAs, Continue, Start,
Configure, trust, paid legal "Select"), hardcoded prices, and `t` imported but
unused. It is now backed by real, user-scoped persistence with honest async
states, accessible progress, document CRUD + private file upload, and full i18n.

## Live DB used (verified columns + RLS via Supabase MCP)

| Table | Use | RLS verified |
|---|---|---|
| `estate_progress` | checklist (jsonb) + notes — will steps, directives, digital legacy, legal choice, section progress | ALL: `user_id = auth.uid()` (PK user_id) |
| `estate_documents` | document records (type/status/file_url) CRUD | ALL: `auth.uid() = user_id` |
| storage `cv-files` | private file upload at `${user.id}/estate/...` | INSERT/SELECT require `foldername[1] = auth.uid()` |

## Files

- **NEW** `estateApi.ts` — `Result<T>` envelope, zod, `fetchProgress` +
  `saveProgressPatch` (server-side merge so sections never clobber) + `saveNotes`,
  documents `fetch/create/update/delete`, `uploadDocumentFile` (size+MIME guard,
  sanitized path) + `signedUrl` (10-min TTL, private bucket).
- **NEW** `useEstateData.ts` — `useEstateProgress` (toggle/setValue/setNotes,
  optimistic + rollback) and `useEstateDocuments` (create w/ upload, update,
  delete, openFile via signed URL).
- **NEW** `estate.css` — visually-hidden, async-state blocks, accessible progress
  bar styling, skeleton, spinner, reduced-motion guards.
- **REWRITE** `EstatePlanningPage.tsx` — all controls wired; dead buttons gone.
- **i18n** `{uz,uz-cyrl,ru,en}/estate.json` — 152 keys each, full parity.

## Findings addressed

- P1 mock-data (sections, digital legacy state): now derived from real
  `estate_progress.checklist`; per-section + per-step progress computed from data.
- P2 mock-data (will steps index-faked completion): each of 11 steps is a real
  persisted checklist toggle (`will.step.N`).
- P1 fake-control (~12 buttons):
  - Hero "Vasiyatnoma"/"Tibbiy ko'rsatmalar" → real in-page anchors
    (`#estate-will`, `#estate-directives`) with `scroll-margin`.
  - Will "Continue" / advance-directive "Start" / digital "Configure" replaced by
    real persisting checklist rows.
  - Legal-review "Select" (3 tiers) → `radiogroup` persisting choice into
    `estate_progress.checklist.legal_review.choice` + **honest** amber banner
    that the partner-lawyer network is not live and no payment is taken
    (hardcoded prices removed).
  - Documents "Add" → RHF+zod Dialog → `createDocument` (+ optional private file
    upload); per-row Open (signed URL) and Delete (confirm Dialog).
- P2 state-feedback: skeletons, `role="alert"` errors, empty/sign-in states,
  confirm Dialog for delete, sonner toasts.
- P2/P3 a11y: section/step progress as `role="progressbar"` with
  valuenow/min/max + label; checklist rows `aria-pressed` + sr-only status;
  decorative emoji `aria-hidden`; legal tiers `role="radio"`/`aria-checked`.
- P3 a11y: crisis line `1199` is now a real `tel:` link (44px target, aria-label,
  not color-only urgency).
- P3 i18n: 100% of strings via `t('estate')`; four real locales.
- Added a free-text **personal notes** section persisted to `estate_progress.notes`.

## Honesty notes (HARD RULE 2)

- No fabricated documents, progress, prices, or contacts remain. Unauthenticated
  users see sign-in prompts; authenticated users with no data see empty states.
- Legal review explicitly states the lawyer network is pending; the choice is
  saved but no booking/payment is implied or performed.
- File upload reports honest size/MIME errors and stores in the private bucket;
  files are opened via short-lived signed URLs (never public).

## Shared / DB requests

- None required. `estate_progress`, `estate_documents`, and the `cv-files`
  bucket + RLS already existed and were verified.

## Verification

- `tsc --noEmit` (apps/web): own files clean (no `features/estate` errors).
- `eslint src/features/estate`: clean (0 errors).
- i18n: 4 locales parse; 152 keys in full parity across uz/uz-cyrl/ru/en.
- No git operations performed.
