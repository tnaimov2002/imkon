# Remediation log — feature: landing

Scope: `apps/web/src/features/landing/**` + namespace `landing`
(`packages/i18n/src/locales/{uz,uz-cyrl,ru,en}/landing.json`).

All changes are ADDITIVE / in-place edits to owned files. No git operations.
Honesty-first: no fabricated metrics, no dead controls, no fake social links.

## Files changed
- `apps/web/src/features/landing/landingApi.ts` (NEW) — anon read of
  `public.platform_statistics` for the impact band + `formatStat` helper.
- `apps/web/src/features/landing/LandingPage.tsx` — header nav, impact stats,
  module links, partners, final CTA, footer.
- `apps/web/src/features/landing/landing.css` — added
  `.landing-stats__value--placeholder` and `.landing-partners__note`.
- `packages/i18n/src/locales/{uz,uz-cyrl,ru,en}/landing.json` — new keys
  (nav aria/menu, stats metric labels + section_aria + loading, partners
  sub/note, footer social_telegram/opens_new_window). `made_in` already existed.

## What was fixed (mission items)
1. **Dead "Watch demo" CTA** (FinalCTA) — there is no demo video, so the button
   was replaced with an honest in-page anchor (`#modules`, ArrowDown icon) that
   scrolls to the feature overview. `Play` icon import removed.
2. **`#help` nav anchor → real route** — nav now uses `<Link to="/help">` for the
   Help item; in-page items (`#modules`, `#partners`) remain anchors. Added a
   `renderNavLink` helper that picks `<Link>` vs `<a>` by item shape.
3. **`href="#"` social links** — replaced the three placeholder social links with
   a single verified link (developer's real Telegram, `t.me/Tolqinjon_naimov`,
   opens in new window with SR note). Unverified Instagram/YouTube removed rather
   than pointed at "#".
4. **Impact stats from real data** — `ImpactStats` now reads
   `platform_statistics` (anon) and shows real `total_users`, `jobs_placed`,
   `courses_completed`, `support_requests_resolved` (compact-formatted). Loading
   placeholders while fetching; on read failure or empty data it falls back to
   honest intrinsic product facts (5 modules / 24-7 AI / 4 languages) — never a
   fabricated user number. The old hardcoded "2.5M+" claim is gone from the band.
5. **Partner logos honesty** — section relabeled "institutions we aim to
   collaborate with" with a sub + explicit note that the list is aspirational and
   will be updated with real logos once partnerships are confirmed. No fabricated
   sponsor claim remains.
6. **`<Link>` not raw `<a>` for internal nav** — logo, desktop+mobile nav Help,
   module cards, and footer module links converted to `<Link>`. Remaining `<a>`
   are genuine in-page hash anchors only.
7. **Mobile-nav focus management** — hamburger has `aria-expanded` +
   `aria-controls`; opening the menu moves focus into it, Tab is trapped, Esc
   closes and returns focus to the toggle (`closeMobile`). aria-labels are i18n.
8. **Missing i18n keys** — `footer.made_in` is now rendered from i18n (was a
   hardcoded "Made with ❤️ in Bukhara"); added nav/menu aria, stats labels,
   partners sub/note, social labels — all in 4 locales.

## Verification (own files)
- `tsc --noEmit` filtered to `features/landing/**`: 0 errors.
- `eslint` on `LandingPage.tsx` + `landingApi.ts`: 0 errors (also cleaned a
  pre-existing unused `Globe` import, redundant `role="list"`, and
  `React.CSSProperties` → imported `CSSProperties`).
- All 4 `landing.json` locale files parse as valid JSON.

## Notes / follow-ups
- `landingApi` reads the latest-period overall row per metric; if more recent
  periods are added the newest wins.
- See `shared-requests-landing.md` for cross-cutting notes (none block landing).
