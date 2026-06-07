# Remediation Log — offline

Feature folder: `apps/web/src/features/offline`
Namespace: `offline` (already registered in `packages/i18n/src/extraNamespaces.ts`, was empty `{}` in all 4 locales)
Route: `/dashboard/offline` (App.tsx unchanged; `OfflinePage` export name preserved)

## Summary

`OfflinePage` was almost entirely a cosmetic shell: a fabricated storage
inventory, a fake "30.1 MB / 100 MB" gauge, pre-download buttons that faked a 2s
spinner and downloaded nothing, uncontrolled `defaultChecked` settings toggles
that persisted nothing, a static "0 pending / all synced" queue, and 100%
hardcoded Uzbek strings (`useTranslation` imported but never called). There is no
service worker, Cache Storage, or IndexedDB runtime anywhere in the app.

It is now fully honest and backed by **real browser APIs**, with an honest
primary state for the not-yet-shipped offline runtime. No fake progress bars, no
fabricated data, no dead controls.

## Real behavior shipped

| Area | Before (fake) | After (real / honest) |
|------|---------------|------------------------|
| Storage gauge | hardcoded 30.1/100 MB, static 30% bar | `navigator.storage.estimate()` → real usage/quota, `role=progressbar` (aria-valuenow), honest unsupported/quota-unknown/error states + refresh |
| Cache inventory | fabricated content list + fake synced badges | `caches.keys()` enumeration, real entry counts + best-effort byte sizes, true empty state ("Nothing cached yet") |
| Capability state | implied "offline ready" | `useOfflineCapabilities` → honest "offline mode not enabled yet" primary card + expandable real support checklist (SW / Cache API / StorageManager / IndexedDB) |
| Pre-download | fake 2s setTimeout spinner, global disable, fake success | toggles a real INTENT persisted to localStorage (`useOfflineIntents`), aria-pressed + "Queued" badge + toast, explicit "not downloaded yet" banner — no fake progress |
| Settings toggles | uncontrolled `defaultChecked`, no persistence | controlled `role=switch` persisted to localStorage, fieldset+legend, aria-checked/labelledby/describedby, focus-visible |
| Connectivity banner | not announced, hardcoded green/orange | `role=status aria-live=polite`, theme-token styled (`data-online`) |
| Sync queue | static "0 pending / all synced" | removed (no fake placeholder); real outbox requested for later |
| i18n | 100% hardcoded Uzbek, unused import | full `offline` namespace, 4 locales, rendered via `t()` |

## Files

- **NEW** `useOfflineCapabilities.ts` — real feature-detection (serviceWorker support/active, Cache API, StorageManager, IndexedDB); `offlineReady = controller && caches`.
- **NEW** `useStorageEstimate.ts` — `navigator.storage.estimate()` wrapper: supported/loading/usage/quota/ratio/error + refresh.
- **NEW** `useCacheInventory.ts` — `caches.keys()` enumeration with per-cache entry counts + best-effort byte sizes (Content-Length, blob fallback); supported/loading/empty/error.
- **NEW** `useOfflineIntents.ts` — localStorage-backed download package intents + offline setting toggles (honest "intent", not a download).
- **NEW** `formatBytes.ts` — locale-aware, null-safe byte formatting.
- **NEW** `offline.css` — themed status banner (data-online), notices, real progressbar gauge, accessible `role=switch` toggle, focus-visible outlines, reduced-motion guards (spinner + transitions).
- **REWRITE** `OfflinePage.tsx` — orchestrates the above; honest primary "not enabled yet" card; real gauge + inventory; intent-based downloads; controlled settings; aria-live connectivity banner; full i18n.

## i18n keys added (offline ns)

title, subtitle, status.{online,onlineDesc,offline,offlineDesc,dismiss},
notReady.{title,body,showDetails,hideDetails},
caps.{serviceWorker,cacheStorage,storageEstimate,indexedDb},
storage.{title,subtitle,refresh,unsupported,loading,error,used,gaugeLabel,quotaUnknown,scopeNote},
cache.{title,subtitle,refresh,unsupported,loading,error,emptyTitle,emptyBody,entries_*,total_*},
download.{title,subtitle,queueNote,queuedBadge,queue,remove},
packages.{education,health,maps,docs}.{name,desc},
settings.{title,autoCacheRefresh,lowDataMode,offlineNotices}.{label,desc},
toast.{queued,unqueued}. (Plural forms provided for entries/total; ru includes few/many.)

## Out of ownership → shared-request

The real offline runtime (a service worker FILE at the web root + its
registration in the app entry) is OUTSIDE this feature folder. Documented in
`audit/raw/shared-requests-offline.md`. The code is forward-compatible:
`offlineReady` flips to `true` automatically once a SW controls the page — the
"not enabled yet" card disappears, the cache inventory fills with real entries,
and the queued download intents become the precache input. No DB tables needed
(dataLayer: real browser APIs + localStorage), so no db-request was authored.

## HARD RULES compliance

- Additive only; export name + route preserved.
- No fabricated success/data: storage + cache are real browser reads; downloads honestly queue intent with explicit "not downloaded yet" copy; sync queue removed rather than faked.
- Client prefs persisted to localStorage with loading/empty/error/unsupported states + toasts; no destructive actions (no confirm Dialog needed).
- WCAG: role=status/aria-live banner, role=progressbar gauge, fieldset+legend, role=switch with aria-checked/labelledby/describedby, focus-visible, reduced-motion guards.
- Skeleton/loading + error + empty + unsupported states throughout.
- i18n: 4 locales.
- No git.

## Verification

- Type-check (`tsc --noEmit`, whole web app): **0 errors in owned files.** The only project-wide error is `src/features/search/searchApi.ts:183` — a foreign file (search feature, not owned here).
- ESLint on all owned files: **clean** (fixed one jsx-a11y/label-has-associated-control by switching the settings row from `<label>` wrapper to a `<div>` with `aria-labelledby`/`aria-describedby` on the switch).
- All 4 `offline.json` locale files validated as parseable JSON.
