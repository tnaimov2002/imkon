# Remediation Log — parenting

Feature: parenting · Route: `/dashboard/parenting` · Namespace: `parenting`
Folder: `apps/web/src/features/parenting/`
Date: 2026-06-07

## Summary
Wired the entire parenting feature to its real, seeded live data and removed all
fabricated controls. The headline P1 — a fully simulated "AI coach" (keyword map
+ setTimeout) — is replaced with a real `ai-chat` edge-function invocation,
persisted to `par_coaching_conversations`, with an honest "AI unavailable" state.
Community Join and meetup Register dead controls now record an honest request via
notifications (no membership/registration table exists — same pattern as
mental-health groups). The preparation checklist now persists to
`par_parent_profiles`. All hub content comes from the 6 real `par_resources`
rows. Full i18n across uz / uz-cyrl / ru / en (168 keys each, exact parity) and
a broad WCAG-focused a11y pass.

## Live-DB facts verified (via Supabase MCP, project dlvcdapagepotuzwhzzr)
- Base tables in `parenting` schema key ownership on `auth.uid() = user_id`
  (NOT identity-scoped) → no `get_my_user_id()` needed; auth user id passed direct.
- Public bridge views exist and are `security_invoker = true`:
  par_resources, par_community_groups, par_meetups, par_coaching_conversations,
  par_parent_profiles, par_community_posts.
- Seeded: par_resources (6 localized rows), par_community_groups (3 active),
  par_meetups (3, relative `schedule.date_offset_days`).
- No parenting membership or meetup-registration table exists → honest
  notification pattern used for Join/Register.
- `ai-chat` edge function honors a leading `system` message and auto-detects
  reply language from the last user message.

## New files
- `parentingApi.ts` — data layer: `callParentingCoach` (real ai-chat invoke with
  parenting system context + AiUnavailableError on fallback/unreachable),
  `saveCoachingTurn` / `loadCoachingHistory`, `requestGroupJoin` /
  `requestMeetupRegistration` (notifications), `loadParentProfile` /
  `readChecklist` / `saveChecklist` (checklist persistence), `resolveMeetupDate`.
- `localized.ts` — { uz, ru, en } jsonb resolver (uz-cyrl → uz fallback).
- `ResourceList.tsx` — shared, real `par_resources` renderer with
  skeleton/error/empty states and media badges (no dead focusable rows).

## Per-finding remediation
- AIParentingCoach.tsx (P1 fake-control, P2 state-feedback, P2 a11y):
  removed AI_RESPONSES map + setTimeout; real ai-chat invoke with prior-turn
  history; turns persisted to par_coaching_conversations; honest unavailable
  state + retry; `role="log" aria-live="polite"` message list; suggestion
  buttons carry full-text aria-label; reduced-motion-guarded scrollIntoView;
  heading focus on mount; full i18n; restores prior history on load.
- ParentCommunity.tsx (P1 ×2 dead controls, P2 mock-data):
  groups/meetups from par_community_groups / par_meetups; Join → requestGroupJoin,
  Register → requestMeetupRegistration (honest notification + disabled-while-pending
  + toast); skeleton/error/empty per section; membership/registration honesty
  notes; real relative-date formatting; full i18n.
- PreparingForParenthood.tsx (P2 state-feedback, P2 mock-data):
  controlled checkboxes persisted to par_parent_profiles (support_network jsonb,
  namespaced key) with optimistic update + rollback on error; aria-live save
  status; progress counter; topics are static non-focusable info cards
  (pr-card-static); full i18n.
- DisabledParentsHub.tsx / ParentsOfPWDHub.tsx (P2 mock-data, P2 dead affordances):
  replaced all fabricated static arrays + counts with real par_resources via
  ResourceList; removed dead tabIndex/role/ChevronRight rows; heading focus.
- ParentalRightsHub.tsx (P2 fake-control, P3 i18n):
  removed dead ChevronRight/tabIndex/role affordances (now plain info articles);
  all legal text + laws + helpline via i18n (4 langs); heading focus.
- ParentingLanding.tsx (P2 mock-data vanity stats, P2 duplicate banner, P3 other):
  removed `role="banner"` (now `<section aria-labelledby>`); stats derive from
  real resource/group counts (no "2 000+ oila / 100+ maqola"); removed unused
  icon imports; full i18n; lucide icons replace decorative emoji where it carried
  meaning (aria-hidden on remaining decorative emoji).
- ParentingPage.tsx (P2 a11y focus management):
  added polite aria-live screen-change announcer; each screen moves focus to its
  h1 (tabIndex=-1 + ref). Voice commands untouched.
- parenting.css (P2 a11y ×3):
  :focus-visible (3px solid var(--pr-600)) on cards, audience cards, suggestion
  chips, checkboxes, buttons, back link, screen headings; chat input outline:none
  replaced with visible focus ring; `@media (prefers-reduced-motion: reduce)`
  block disabling transforms/transitions; new semantic classes
  (pr-card-static, pr-right-row, pr-meetup-row, pr-resource-*, pr-note,
  pr-error-box, pr-empty-box, pr-check-row, pr-checkbox, pr-suggestion,
  pr-visually-hidden).

## i18n
`packages/i18n/src/locales/{uz,uz-cyrl,ru,en}/parenting.json` — extended from 6
keys to 168 keys each, exact parity verified (0 missing / 0 extra in all four).
uz-cyrl is true Cyrillic of uz; ru and en are real translations.

## Honesty / safety
- No fabricated AI advice, member/post counts, or success states.
- AI failures surface an explicit unavailable state + retry (no canned fallback
  shown as real advice).
- Join/Register honestly state the request is "recorded" and a moderator/
  organizer will follow up (no fake membership).
- Vulnerable-audience disclaimers retained and localized (coach not a substitute
  for doctor/therapist; rights info not a substitute for a lawyer; helpline 1174).

## DB requests (drafted, NOT executed)
`audit/raw/db-requests-parenting.sql` — all OPTIONAL/additive (dedicated
preparation_checklist column; optional group_memberships & meetup_registrations
tables; optional UPDATE policy for coaching `was_helpful`). Feature works without
any of them.

## Verification (own files)
- `npx tsc --noEmit` — 0 errors in `features/parenting/*` (foreign errors, if any,
  not introduced here).
- `npx eslint src/features/parenting/` — 0 errors, 0 warnings.
- i18n JSON — all 4 locales parse; 168-key parity confirmed.

## File ownership
Only `apps/web/src/features/parenting/**` and the four `parenting.json` locale
files were modified/created. No foreign folders or namespaces edited. No git ops.
