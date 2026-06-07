# Remediation Log — `podcasts` feature

Route: `/dashboard/podcasts` · Namespace: `podcasts` · Project: imkon (`dlvcdapagepotuzwhzzr`)

Scope: `apps/web/src/features/podcasts/**` + `packages/i18n/src/locales/{uz,uz-cyrl,ru,en}/podcasts.json`.
Additive-only. No git operations. No DB DDL executed (drafted only in `db-requests-podcasts.sql`).

---

## Live DB verification (before coding)

- `public.podcast_episodes` is public-read (RLS SELECT to `public` where `is_published = true`).
  Columns used: `id, title, description, audio_url, transcript, duration_seconds,
  speaker_name, category, tags[], listen_count, is_published, published_at, created_at`.
  5 real seeded episodes.
- **`audio_url` values are `example.com` placeholders → NOT playable.** The player loads the
  real URL and, on the `<audio>` `error` event, shows an honest "audio is being uploaded"
  state. No fabricated progress/duration/playback.
- No `podcast_subscriptions` table and no `podcast_favorites` table in the schema.
- No client UPDATE policy on `podcast_episodes` → `listen_count` cannot be incremented from
  the browser. Increment is attempted via an optional RPC and silently no-ops if absent.
- `public.notifications` INSERT is gated by `with_check user_id = auth.uid()` — this is the
  only podcast-adjacent row an end user can create, so subscribe / contributor-interest are
  recorded as real, persisted personal notifications.

---

## Findings remediated

| # | Area | Severity | Fix |
|---|---|---|---|
| 1 | Episode list | P1 | Real `podcast_episodes` read (published only), search + category filter over real fields, skeleton/error/empty/empty-filtered states. |
| 2 | Audio playback | P0 | Real HTML5 `<audio>` player: play/pause/seek (native range)/skip ±15s/speed cycle + keyboard (Space/K, ←/J, →/L, Home, End). Honest error state when placeholder URLs fail to load — never fakes playback. |
| 3 | Unlabelled icon buttons | P1 | Every control is a labelled `<button>` with `aria-label`; play/pause/favorite expose `aria-pressed`; 44×44px min targets. |
| 4 | Slider semantics | P1 | Seek bar is a native `<input type="range">` with `aria-label` + `aria-valuetext` (human-readable "m:ss of m:ss"); disabled until metadata/duration known. |
| 5 | Favorites | P1 | Per-device `localStorage` (`imkon.podcasts.favorites.v1`) with honest "Saved on this device." scope note (toast). Server-backed table requested in shared-requests. |
| 6 | listen_count increment | P2 | Best-effort `increment_podcast_listen` RPC, feature-detected, silent on absence/failure (no fabricated count). RPC drafted in db-requests. |
| 7 | Share | P1 | Real `navigator.share` → `navigator.clipboard` fallback → honest unsupported toast; `AbortError` (user-cancelled sheet) stays silent. |
| 8 | Transcript | P1 | Honest "transcript not available" badge in list + note under the active player; "available" badge only when `transcript` is non-null. |
| 9 | Subscribe | P1 | Auth-gated; persists a real `notifications` row (`type: podcast_subscribe`); honest "you'll be notified" copy (no fake feed subscription). |
| 10 | Become a contributor | P1 | Auth-gated Dialog with optional message (zod-bounded ≤800); persists `notifications` row (`type: podcast_contributor_interest`); honest "the team will contact you". |
| 11 | i18n | P1 | 66 keys × 4 locales (uz, uz-cyrl=Cyrillic of uz, ru, en) — real translations, `{{count}}`/`{{title}}`/`{{seconds}}`/`{{speed}}` interpolation. |

## Writes (per hard rules)

All writes use zod validation + `useAuth` user id + RLS-respecting `notifications` insert +
loading state + success/error toasts. Contributor action is a Dialog (non-destructive; no
destructive flows in this feature).

## a11y (WCAG 2.2 AAA intent)

Keyboard-operable player region, `aria-live="polite"` status text, `aria-pressed` toggles,
`aria-valuetext` slider, AAA-strength `#ff6b00` focus rings, `prefers-reduced-motion`
handling in `podcasts.css`, semantic `<section>`/`<h2>`/`<ul>` structure.

## Verification

- `tsc --noEmit` (apps/web): **own files clean** (podcasts/* — 0 errors). Remaining repo
  errors are in other agents' folders (foreign, pre-existing).
- `eslint` on `src/features/podcasts/**`: **clean** (fixed `React`-global usage by importing
  `type KeyboardEvent`; removed unused `CardHeader` import).
- All 8 locale JSONs parse; key parity across 4 locales = OK (66 keys each); every
  code-referenced key present in JSON.

## Out-of-scope (requested, not executed)

See `shared-requests-podcasts.md` (server-backed favorites + subscriptions) and
`db-requests-podcasts.sql` (additive `increment_podcast_listen` RPC draft). Feature degrades
gracefully without them.
