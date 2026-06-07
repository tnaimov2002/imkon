# Remediation log — bolalar

Route: `/dashboard/bolalar` · Namespace: `bolalar` · 5 screens (+1 new: Child Profiles)

Live tables used: `public.children_profiles` (parent-scoped RLS), `public.child_milestones`
(own-CRUD RLS, UNIQUE(child_id, milestone_key)), `public.hlth_facilities` (6 real),
`public.institutions` (10 real), `public.forum_posts`/`forum_replies` (public read + authed
write), `public.mh_support_groups` (4 real, localized JSONB), `public.mh_group_memberships`
(join-request insert), `public.par_resources` (6 real).

## Summary

The feature was a fully mocked, single-language (Uzbek-Latin) UI with **no data layer** —
none of its 6 files touched Supabase, auth, i18n or toast. Every screen rendered hardcoded
demo arrays (a specific child's milestones, named therapists with fake phones, named schools,
a fake forum/groups), none of which persisted; milestone toggles, favorites, likes, replies
and group-join were local-only or dead controls. A **P1 security misrepresentation** asserted
medical-grade encryption + consent-gated access + GDPR/Uzbekistan-law compliance for data that
was never stored. Education links pointed at `example.com`; "Batafsil", forum like/reply and
group-join had no handlers; navigation lived in component state (broken back/forward + focus).

Every primary flow is now real, honest, persisted, multilingual (uz / uz-cyrl / ru / en), and
WCAG 2.2 AAA-oriented. **Additive only — no existing DB object altered, no data mutated.**

## Data layer (NEW)

- **`bolalarApi.ts`** — typed service layer, zod-validated writes, `{ data, error }` envelope,
  `supabaseAny` per canon. Children CRUD (`fetchChildren`/`createChild`/`updateChild`/
  `deleteChild`), milestones (`fetchMilestones`/`setMilestoneAchieved` upsert on
  `child_id,milestone_key`), `fetchFacilities`, `fetchInstitutions`, `fetchParentResources`,
  forum (`fetchForumPosts`/`createForumPost`/`fetchReplies`/`createForumReply`, scoped to
  `category='bolalar'`), groups (`fetchSupportGroups`/`fetchMyMemberships`/`requestJoinGroup`).
  Includes `pickLocalized()` for JSONB localized fields (mh_support_groups, par_resources).
- **`useBolalarData.ts`** — read/write hooks with loading/error/empty + refetch: `useChildren`,
  `useMilestones` (optimistic apply + snapshot rollback), `useFacilities`, `useInstitutions`,
  `useParentResources`, `useForumPosts`, `useSupportGroups` (+ memberships), and
  `useFacilityFavorites` (localStorage, **per-user keyed**, honest device-only scope).
- **`milestoneCatalog.ts`** — 10 stable milestone definitions (key + area + age band). Labels
  resolved via i18n at render (`milestoneDefs.<key>.title/.desc`); areas match the
  `child_milestones.area` CHECK domain exactly (general/motor/speech/social/cognitive/self_care).

## Findings addressed (from bolalar.json)

| Finding (file:line) | Sev | Fix |
|---|---|---|
| BolalarPage:76 whole feature no data layer | P1 | All 6 screens now back onto real Supabase tables via `bolalarApi`/`useBolalarData`, scoped by `useAuth`. |
| BolalarHub:13 fabricated HERO_STATS (1,280+/8,500+/340+) | P2 | Replaced with real derived counts: parent's own children, real support-group count, real par_resources count (with loading dashes — never stale fabricated totals). |
| BolalarHub:145 **false GDPR/encryption trust banner** | P1 (security) | **Removed.** Replaced with an honest privacy note: "only you add and see your child's data; profiles/tracking are tied to your account and can be edited or deleted anytime." No unverifiable encryption/GDPR/consent claims. |
| DevelopmentTracker:35 DEMO_MILESTONES (a child's data) | P1 | Real per-child milestones from `child_milestones`, loaded for the authenticated parent's selected child. |
| DevelopmentTracker:53 toggleComplete local-only | P1 | `setMilestoneAchieved` upsert (real persist) with **optimistic update + snapshot rollback** on failure and success/error sonner toast. Auto-stamps `achieved_at`. |
| DevelopmentTracker:8 unused Plus / "recommendations" promise | P2 | Added a real **Child Profiles** CRUD screen + child registration; tracker prompts to add a child when none exist. Copy no longer over-promises. |
| DevelopmentTracker:158 div onClick expand (no kbd/ARIA) | P2 | Expand region is a real `<button class="bolalar-milestone__content">` with `aria-expanded` + `aria-controls`; details region toggled via `hidden`. |
| DevelopmentTracker:78 no loading/error/empty/feedback | P2 | Skeleton rows, error+retry, no-child empty state, per-toggle toast + check button `aria-pressed`. |
| DevelopmentTracker:119 color-only category + no aria-pressed | P3 | Filter bars + check buttons carry `aria-pressed`; every area shows emoji + text label (not color-only). |
| TherapyFinder:36 fabricated named therapists + fake phones | P1 | **Removed.** Now lists real `hlth_facilities` (verified, state-owned) with real type/region/address/phone/website/specializations/accessibility score/rating. `tel:` only on real facility phones. |
| TherapyFinder:114 favorites local useState only | P2 | Persisted via `useFacilityFavorites` (localStorage, per-user key) with an explicit "saved on this device only" note; `aria-pressed` on the heart. |
| TherapyFinder:132 no empty/loading/error states | P2 | Skeletons, error+retry, distinct empty-all vs empty-filtered (with reset), result count in `role=status aria-live=polite`. |
| InclusiveEducation:54 example.com dead links | P1 | **Removed.** Real `institutions.website` validated (`isValidHttpUrl`) before rendering the external anchor. |
| InclusiveEducation:32 fabricated schools | P1 | Real `public.institutions` (10) with type/city/region/accessibility features/rating; loading/error/empty states. |
| InclusiveEducation:135 dead "Batafsil" button | P1 | For institutions without a website, "Batafsil" opens a real in-app detail `Dialog` (type/location/phone/accessibility). No dead controls. |
| ParentCommunity:31 DEMO_POSTS/DEMO_GROUPS | P1 | Forum from real `forum_posts`/`forum_replies` (category `bolalar`); groups from real `mh_support_groups` (localized name/desc, real member counts, real schedule). |
| ParentCommunity:131 dead like/reply + no composer | P1 | Real **new-post composer** (insert) + per-post **reply composer** (insert, real reply list). Likes = read-only count (no per-user like table — honest absent-likes per mission). |
| ParentCommunity:164 dead "Qo'shilish" join | P1 | Real **honest join-request**: inserts `mh_group_memberships` row `status='requested'` for the authed user; UI shows "request sent / pending", only "Member" when DB reads approved/active. Never fabricates approval. |
| ParentCommunity:112 no loading/error/empty | P2 | Skeletons, error+retry, forum-empty + groups-empty states across both tabs. |
| ParentCommunity:94 plain buttons, no tablist semantics | P2 | Full WAI-ARIA tabs: `role=tablist/tab/tabpanel`, `aria-selected`, `aria-controls`/`aria-labelledby`, roving `tabIndex`, ArrowLeft/Right navigation with managed focus. |
| BolalarPage:87 useState nav, no URL/back/focus | P2 | Screens routed via `?view=` search param (back/forward + deep links work); focus moved to screen anchor + polite live-region announcement on transition (mirrors usl-translator pattern). |
| Whole feature: 0 i18n calls (Uzbek-Latin only) | P3 | Full `useTranslation('bolalar')`; all 4 locales populated with real translations (uz-cyrl = Cyrillic of uz). 206 keys, all locales in parity. |

## New behavior delivered (mission)

- **Child profiles CRUD** → `children_profiles` add/edit + **confirm Dialog on remove** (zod +
  useAuth + RLS + loading + toasts).
- **DevelopmentTracker** → real `child_milestones` toggles, persisted, optimistic + rollback,
  **per-child** (child selector).
- **TherapyFinder** → real `hlth_facilities`; fabricated therapists/phones removed.
- **Education** → real `public.institutions` list.
- **ParentCommunity** → real forum posts/replies + real composers; honest absent-likes; groups
  from `mh_support_groups` with honest `mh_group_memberships` `status='requested'` join.
- **Favorites** → persisted (localStorage, per-user, honest device-only scope — documented).
- **Removed** the false GDPR/encryption trust banner; replaced `example.com` with validated real
  URLs or honest in-app detail; wired "Batafsil" to a real detail view.

## A11y (WCAG 2.2 AAA bar)

- Keyboard-native controls everywhere (no div-onClick); milestone expand is a real button with
  `aria-expanded`/`aria-controls`; filter + check + favorite buttons carry `aria-pressed`.
- WAI-ARIA tabs with arrow-key nav + focus management on the community.
- `aria-live` on result counts, status changes, screen-transition announcements.
- `bolalar-sr-only` for visually-hidden labels; visible 3px focus outline; 44px touch targets;
  `prefers-reduced-motion` disables shimmer/hover transforms.
- No color-only signaling (emoji + text + icon on areas, badges, statuses).
- Honesty: device-only favorites note, "request sent / pending" group state, read-only like
  count, "contact not available yet" detail fallback. No fabricated success or data.

## Files

NEW: `bolalarApi.ts`, `useBolalarData.ts`, `milestoneCatalog.ts`, `ChildProfiles.tsx`
REWRITTEN: `BolalarPage.tsx`, `BolalarHub.tsx`, `DevelopmentTracker.tsx`, `TherapyFinder.tsx`,
`InclusiveEducation.tsx`, `ParentCommunity.tsx`, `bolalar.css` (additive a11y/state/form/child/
community classes)
i18n: `packages/i18n/src/locales/{uz,uz-cyrl,ru,en}/bolalar.json` (populated from `{}`)
AUDIT: `shared-requests-bolalar.md`, `db-requests-bolalar.sql` (draft, NOT executed)

## Verification

- `tsc --noEmit` (apps/web): **own files clean** (no bolalar/bolalarApi/useBolalarData/
  milestoneCatalog errors).
- `eslint src/features/bolalar/`: **clean, exit 0** (fixed `no-undef` by importing React event/
  Dispatch types as named imports instead of the `React.*` namespace).
- All 4 locale JSON files parse; **206 keys, full parity** across uz / uz-cyrl / ru / en.
- Live schema verified: `child_milestones` UNIQUE is `(child_id, milestone_key)` → `upsert`
  `onConflict: 'child_id,milestone_key'` matches; `area` CHECK domain matches `MILESTONE_AREAS`.
- RLS confirmed: children_profiles (parent_id=auth.uid), child_milestones (user_id=auth.uid),
  forum_posts/replies (public read, authed write own). Catalog reads (hlth_facilities,
  institutions, mh_support_groups, par_resources) return rows.

## Honest pending (no fabrication)

- **Forum likes**: no per-user like table exists → likes shown as a read-only count, no toggle.
  Optional `forum_post_likes` table drafted in `db-requests-bolalar.sql`.
- **Group join**: inserted as `status='requested'`; approval is a facilitator/server-side step
  (UI shows pending until approved). `mh_group_memberships` currently has RLS **disabled** — the
  app always writes the caller's own `auth.uid()`, and a hardening policy is requested in
  `shared-requests-bolalar.md` + drafted in `db-requests-bolalar.sql` (owner: mh agent).
- **Favorites** are device-local (no server favorites table for facilities) — labelled as such.
- **forum_posts.replies_count** is not trigger-maintained; UI counts actual fetched replies.
