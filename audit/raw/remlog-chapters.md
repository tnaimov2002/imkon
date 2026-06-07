# Remediation Log — chapters (/dashboard/chapters)

Feature folder: `apps/web/src/features/chapters`
Namespace: `chapters` (registered in `packages/i18n/src/extraNamespaces.ts`)
Status: COMPLETE — own files type-check clean, lint clean.

## Summary

The chapters feature was a fully static brochure: hardcoded directory of 12
fake chapters, every card routed to the same fabricated "Toshkent shahri"
detail, fabricated leadership/events/resources, and a Join form whose submit
merely flipped local state to a fake "you joined" screen (persisting nothing),
with uncontrolled unused inputs. It is now wired to real live data, threads the
selected chapter through every screen, performs a real membership insert behind
a confirm dialog, and renders honest empty states while `public.chapters` is
empty.

## Live DB verified before any write

| Object | State | Use |
|---|---|---|
| `public.chapters` | EMPTY; SELECT `is_active=true` | Real directory (honest empty) |
| `public.chapter_memberships` | EMPTY; ALL policy `auth.uid() = user_id` | Real join insert |
| `public.events` | 4 real rows (city: Toshkent, Samarqand, Online) | Chapter detail events |

Key findings:
- `chapter_memberships` only has columns id/chapter_id/user_id/role/joined_at —
  there is NO column for interests or leadership-interest. The fabricated
  interest checkboxes / leadership radios were therefore unpersistable; rather
  than fake-collect them, the Join flow is an honest confirmed membership.
- No `events.chapter_id` FK exists, so chapter events are matched by
  `events.city = chapters.city`. Noted in db-requests for a tighter link.
- INSERT policy is `auth.uid() = user_id`, so user_id is the caller's auth uid.

## Files created
- `chaptersApi.ts` — fetchChapters / fetchChapter / fetchChapterEvents (by city)
  / fetchMyMembership / joinChapter (real insert). Honest empties, throws on
  error.
- `useChaptersData.ts` — useChapters + useChapterDetail (loads chapter + its
  upcoming events) hooks.
- `ChapterStates.tsx` — loading/error/empty components.

## Files rewritten
- `ChaptersPage.tsx` — state machine now threads the SELECTED `Chapter` object
  through detail and join (the core P1: cards no longer all open Tashkent).
- `ChaptersLanding.tsx` — real chapters list; stats derived from real rows
  (chapters count, total member_count, region count) shown only when data
  exists; `role="banner"` → semantic section; clickable div cards → real
  `<button>` (keyboard operable, accessible name); removed fabricated 12-chapter
  array, fake stat counters, and hardcoded leadership role list; full i18n.
- `ChapterDetail.tsx` — operates on the passed chapter, re-fetches live by id,
  shows real fields (name, region, member_count, meeting_schedule, contact),
  real upcoming events from public.events by city with loading/error/empty;
  fabricated leadership/stats/resources removed → honest "leadership info not
  available yet" notice; real join CTA naming the actual chapter.
- `ChapterJoin.tsx` — real `chapter_memberships` insert behind a confirm Dialog;
  auth-gated; checks existing membership first; pending/disabled state; aria-live
  region; honest success / already-member / error paths (no fake success);
  removed the uncontrolled/unused select + interest checkboxes + leadership
  radios that mapped to no columns.
- `chapters.css` — new class system, AAA-friendly fonts (≥0.8125rem supporting),
  `:focus-visible` outlines, `prefers-reduced-motion` guards on hover/spinner.

## Audit findings addressed
- P1 fabricated stat counters → real derived counts (shown only when real). ✅
- P1 hardcoded 12-chapter directory → live public.chapters + honest empty. ✅
- P1 every card opens same Tashkent detail → selected chapter threaded. ✅
- P1 hardcoded detail (stats/leaders/events/resources) → real chapter + real
  events; fabricated leaders/resources removed (honest notices). ✅
- P1 Join fake-success, persists nothing → real membership insert + confirm. ✅
- P2 keyboard-inoperable div cards → real buttons. ✅
- P2 color-only status badge → removed (no fabricated status); membership/region
  conveyed as text. ✅
- P2 unassociated select label → fabricated select removed entirely. ✅
- P2 join no loading/error/aria-live → all added. ✅
- P2 stale hardcoded 2026 event dates → real public.events `start_time >= now()`. ✅
- P2 ChaptersPage carried no chapter identity → now threads the Chapter. ✅
- P3 zero i18n → full 4-locale i18n. ✅
- P3 misused role=banner → semantic section. ✅
- P3 no reduced-motion guard / focus-visible → added in CSS. ✅

## Honesty notes
- `public.chapters` is empty, so the directory shows an honest empty state with
  a "launching soon" hint until seeded.
- Leadership rosters and local-resource counts are not fabricated.
- Join success is shown ONLY after the membership insert resolves.

## Drafts (not executed)
- `audit/raw/db-requests-chapters.sql` — seed of 6 real regional chapters
  (cities aligned to existing events.city where possible), plus optional
  member_count trigger and optional events.chapter_id FK.

## Verification
- `tsc --noEmit` (apps/web): no errors in chapters files.
- `eslint` chapters/**: clean.
- i18n JSON (uz, uz-cyrl, ru, en) all parse.
