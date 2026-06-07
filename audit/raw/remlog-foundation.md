# Remediation Log — foundation (/dashboard/foundation)

Feature folder: `apps/web/src/features/foundation`
Namespace: `foundation` (registered in `packages/i18n/src/extraNamespaces.ts`)
Status: COMPLETE — own files type-check clean, lint clean.

## Summary

The foundation feature was a static presentation-only mockup: every screen
rendered hardcoded inline arrays, all four primary actions were dead controls,
currency used the bitcoin glyph (₿) for UZS, and there was zero i18n. It is now
wired to real, verified live data with honest states, real mutations/Edge
Function calls, full a11y, and four-locale i18n.

## Live DB verified before any write

| Object | State | Use |
|---|---|---|
| `public.soc_campaigns` (view) | 13 real verified rows | Programs/campaigns display |
| `public.platform_statistics` | 15 rows incl. `donations_total_uzs`=45,000,000 | Headline metric |
| `public.donations` | EMPTY; INSERT policy `auth.uid() = donor_id` | Real donation pledge |
| `public.campaigns` | EMPTY; SELECT `status='active'` | Optional program seed (draft) |
| Edge fn `partnership-inquiry-submit` | ACTIVE (verify_jwt=false) | Partnership + grant inquiry |

Key RLS finding: unlike `social_support.donations` (which uses the internal
identity id), `public.donations` INSERT policy is `auth.uid() = donor_id`, so
`donor_id` is the caller's auth uid directly. Confirmed and used accordingly.

## Files created
- `foundationApi.ts` — real reads (soc_campaigns, platform_statistics), real
  donation pledge insert, partnership + grant Edge Function calls, UZS formatter
  (`mlrd/mln/ming` + "so'm" — bitcoin glyph removed everywhere).
- `useFoundationData.ts` — campaigns + stats hooks (loading/ready/error).
- `foundationMeta.ts` — category emoji/color (presentation only, keyed to real
  categories: medical/equipment/education/housing).
- `FoundationStates.tsx` — loading/error/empty components.
- `FoundationDonateDialog.tsx` — real pledge flow, auth-gated, validated,
  pending state, honest "payment provider pending" copy.
- `FoundationFormDialogs.tsx` — PartnershipInquiryDialog + GrantApplyDialog
  (RHF + zod, real Edge Function submit, honest success/error).

## Files rewritten
- `FoundationPage.tsx` — orchestrator hosting a shared donate dialog; threads a
  selected campaign; refresh key refetches after a pledge.
- `FoundationLanding.tsx` — real stats tiles + live featured campaigns;
  `role="banner"` replaced with semantic `<section aria-labelledby>`; clickable
  div cards replaced with real `<button>` (keyboard operable); progressbars with
  aria-valuenow/min/max; larger fonts; full i18n.
- `FoundationPrograms.tsx` — real campaigns list with category filter
  (radiogroup), donate + grant-apply actions, all states; removed the 7-program
  hardcoded array and the "Tez orada" placeholder programs.
- `FoundationImpact.tsx` — real metrics + real per-category allocation derived
  from live campaigns (accessible progressbars); removed fabricated success
  stories (named people) and the fake PDF download — now honest "report being
  prepared" notice.
- `FoundationPartners.tsx` — tier explainer kept (program description, not data);
  fabricated current-partners roster removed → honest "not yet published"
  notice; real partnership inquiry dialog wired.
- `foundation.css` — new class system, AAA-friendly min font sizes (supporting
  text ≥ 0.8125rem), `:focus-visible` outlines, `prefers-reduced-motion` guards.

## Files removed
- `FoundationDonate.tsx` — replaced by `FoundationDonateDialog.tsx`.

## Audit findings addressed
- P1 fake donate submit → real pledge insert with feedback. ✅
- P1 uncontrolled program select → controlled donate dialog flow. ✅
- P1 dead grant "Ariza berish" → real grant inquiry via Edge Function. ✅
- P1 dead partnership button → real partnership inquiry via Edge Function. ✅
- P1 dead annual-report PDF → honest "being prepared" (no fake artifact). ✅
- P1 fabricated headline stats + ₿ glyph → real platform_statistics + UZS. ✅
- P1 hardcoded programs → live soc_campaigns. ✅
- P2 fabricated impact/allocation/testimonials → real derived data, no names. ✅
- P2 fabricated partners list → removed. ✅
- P2 "Tez orada" placeholder programs → removed. ✅
- P2 keyboard-inoperable cards → real buttons. ✅
- P2 unlabeled donate input / select label → labeled, controlled. ✅
- P2 non-accessible progress bars → role=progressbar + aria values. ✅
- P2 donate has no loading/error/success/aria-live → all added. ✅
- P3 misused role=banner → semantic section. ✅
- P3 tiny fonts → raised. ✅
- P3 zero i18n → full 4-locale i18n. ✅
- P3 local-state nav (no URL): kept screen-state machine (App.tsx routing is not
  owned by this feature); noted as a future shared-routing enhancement.

## Honesty notes
- No payment provider exists; donations are recorded as pledges with
  `payment_status='pending'` and the UI says so explicitly. No fake payment.
- Grant applications are real recorded inquiries (partnership Edge Function with
  `partnership_type='grant'`), explicitly "submitted, not approved".
- Empty/unavailable data renders honest states; no fabrication anywhere.

## Drafts (not executed)
- `audit/raw/db-requests-foundation.sql` — optional public.campaigns program
  seed, optional grant_applications table + foundation_partners table.

## Verification
- `tsc --noEmit` (apps/web): no errors in foundation files.
- `eslint` foundation/**: clean.
- i18n JSON (uz, uz-cyrl, ru, en) all parse.
