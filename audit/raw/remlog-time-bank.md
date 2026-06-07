# Remediation Log — time-bank

Feature folder: `apps/web/src/features/time-bank`
Namespace: `time-bank` (registered in `packages/i18n/src/extraNamespaces.ts`, was empty `{}`)
Route: `/dashboard/time-bank` (App.tsx — unchanged; export name preserved)

## Summary

`TimeBankPage.tsx` was a single-file, fully-mocked page (hardcoded `MY_ACCOUNT`,
`OFFERS`, `REQUESTS`, `EXCHANGES`, `TIME_CIRCLES`, dead CTAs, `t` imported but
unused). It is now backed end-to-end by the live, RLS-enforced
`public.time_bank_*` tables with honest async states, real CRUD, a confirmation
dialog for commitments, and full i18n across all four locales.

## Live DB used (verified columns + RLS via Supabase MCP)

| Table | Use | RLS verified |
|---|---|---|
| `time_bank_accounts` | balance card (`balance_hours`, `total_earned`, `total_spent`) | ALL: `auth.uid() = user_id` |
| `time_bank_transactions` | recent exchanges (user-scoped history) | SELECT from/to me; INSERT `from_user_id = me` |
| `time_bank_offers` | offers + requests board (kind, category, hours, status, matched_with) | SELECT open/own/matched-to-me; INSERT own; UPDATE own |
| `time_bank_circles` | circles list | SELECT `is_active`; INSERT `created_by = me` |
| `time_bank_circle_members` | join/leave | ALL: `user_id = me` |
| `notifications` | self-record of own actions | INSERT/SELECT `user_id = me` |
| `user_profiles` | offer author display names | public read |

## Files

- **NEW** `timeBankApi.ts` — service layer. `Result<T>` envelope, zod schemas,
  account/transactions reads, offers fetch/create/match/updateStatus, circles
  read + join/leave, profiles lookup, `notifySelf`, `toNum` helper.
- **NEW** `useTimeBankData.ts` — `useMyAccount`, `useMyTransactions`,
  `useOffers` (author-resolved), `useCircles` (with membership set),
  `useCreateOffer`, `useMatchOffer`, `useCircleMembership`.
- **NEW** `time-bank.css` — visually-hidden, async-state blocks, skeleton
  shimmer, spinner, reduced-motion guards.
- **REWRITE** `TimeBankPage.tsx` — real data + all controls wired.
- **i18n** `{uz,uz-cyrl,ru,en}/time-bank.json` — 98 keys each, full parity.

## Findings addressed

- P1 mock-data (account, offers, requests, exchanges): replaced with real reads.
- P1 fake-control: hero "Vaqt taklif qilish"/"Yordam so'rash" → open RHF+zod
  create dialogs (insert into `time_bank_offers`). Offer card "So'rov" + request
  "Yordam berish" → confirmation Dialog → `matchOffer` (status='matched',
  matched_with). Circle "Qo'shilish" → real `joinCircle`/`leaveCircle`.
- P1 missing-backend: full data layer added (useAuth-scoped).
- P2 state-feedback: skeletons, `role="alert"` errors, empty states (incl. empty
  category filter), confirmation Dialog + sonner toasts for commitments.
- P2 a11y: category filter `aria-pressed`; decorative emoji `aria-hidden`;
  status conveyed by text Badge not color alone.
- P3 i18n: 100% of strings via `t('time-bank')`; four real locales.

## Honesty notes (HARD RULE 2)

- **Notifications limitation surfaced honestly.** `notifications` RLS only allows
  inserting `user_id = auth.uid()`, so the client can notify only the actor, not
  the counterparty. `notifySelf` records the actor's own action; the UI/match
  copy states the counterparty side is handled by the listing owner's
  confirmation (no false "both sides notified" claim).
- **Match is not a silent balance mutation.** `matchOffer` only flips an *open*
  row to `matched` and (per RLS) succeeds only for the owner; a non-owner request
  affects zero rows and the UI shows an honest "pending owner confirmation"
  message rather than implying success. Balances are never mutated client-side.
- Category counts are derived from the real offers board, not fabricated.
- No fabricated people/balances/ratings remain; the old emoji "users" are gone.

## Shared / DB requests

- None required. All target tables + RLS already existed and were verified.
- Future enhancement (out of scope, server-side): an edge function or
  SECURITY DEFINER RPC to (a) notify the counterparty and (b) settle a
  completed match into `time_bank_transactions` + account balances atomically.
  Noted here rather than faked client-side.

## Verification

- `tsc --noEmit` (apps/web): own files clean (no `features/time-bank` errors).
- `eslint src/features/time-bank`: clean (0 errors).
- i18n: 4 locales parse; 98 keys in full parity across uz/uz-cyrl/ru/en.
- No git operations performed.
