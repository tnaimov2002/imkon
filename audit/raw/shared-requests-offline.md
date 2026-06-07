# Shared Requests — offline feature

Cross-cutting needs the offline agent identified that live OUTSIDE the
`apps/web/src/features/offline` folder and the `offline` i18n namespace. The
offline page ships honest capability detection + real browser APIs in the
meantime (no fake storage inventory, no fake download progress, no dead toggles).

---

## 1. Service worker file at the web root + registration (offline runtime)

**Need:** True offline capability (precaching pages/assets, an offline fallback,
a real cache populated for `caches.keys()` to enumerate) requires a service
worker registered for the app. There is currently NO service worker (confirmed:
no `sw.js`, no VitePWA). A service worker MUST be served from a file at the web
root scope (e.g. `apps/web/public/sw.js`) and registered from the app entry —
both OUTSIDE this feature folder's ownership.

**Meanwhile (shipped):** The offline page is now fully honest and real:
- `useOfflineCapabilities` reports the true browser surface (serviceWorker,
  Cache API, StorageManager, IndexedDB) and `offlineReady = controller && caches`.
  Because no SW controls the page, `offlineReady` is `false` and the page shows a
  prominent honest primary state: "Offline mode is not enabled yet" with an
  expandable real capability checklist.
- `useStorageEstimate` shows a REAL usage gauge via `navigator.storage.estimate()`
  (role=progressbar, aria-valuenow), with an honest "unsupported" state.
- `useCacheInventory` enumerates REAL `caches.keys()` with per-cache entry counts
  and best-effort byte sizes; currently shows a true empty state (nothing cached).
- Pre-download buttons persist the user's INTENT to localStorage with explicit
  copy ("Offline downloading is not active yet, so this only saves your choice").
  No fake progress bars, no setTimeout spinners.

**Requested (platform/build agent):** Provide and register a minimal real service
worker, ideally via VitePWA, exposing at least:
1. A registration call in the app entry (e.g. `main.tsx` / a bootstrap module).
2. `apps/web/public/sw.js` (or VitePWA-generated) with an install/activate +
   fetch handler and a named cache (so `caches.keys()` reflects real content).
3. A precache manifest covering the offline-content packages this page queues
   (`education`, `health`, `maps`, `docs` — see `useOfflineIntents`).

Once a SW controls the page, `offlineReady` flips to `true` automatically: the
"not enabled yet" card disappears, the cache inventory fills with real entries,
and the queued download intents become the input for the precache routine — all
with NO change to this feature folder.

---

## 2. (Future) Offline write outbox source — NOT built (honest empty kept)

**Need:** A real "sync queue" of pending offline mutations requires an
IndexedDB-backed outbox written by the app's mutation layer. None exists.

**Meanwhile (shipped):** The previous fake static "0 pending / all synced" queue
card was REMOVED rather than left as a misleading permanent placeholder. When an
offline outbox lands, a queue card backed by its real length (+ retry + aria-live)
can be reintroduced.

**Requested (architecture, later):** An IndexedDB outbox API the offline page can
read to render real pending-mutation count and items.

---
