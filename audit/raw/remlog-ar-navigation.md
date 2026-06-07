# Remediation Log — ar-navigation

Route: `/dashboard/ar-navigation` · Namespace: `ar-navigation` (extended) ·
Live schema: `ar_navigation.{buildings,waypoints,routes,obstacle_reports,navigation_sessions}`
(4 buildings, 8 waypoints, 3 routes seeded).

Gate: type-check OWN-FILES-CLEAN (no `features/ar-navigation` errors; remaining
`tsc` errors are in `business-portal`/`marketplace`, owned by other agents) ·
eslint OWN-FILES-CLEAN (0 problems) · all 4 i18n locale files parse.

## New files (additive)

- `apps/web/src/features/ar-navigation/arNavigationApi.ts` — service layer.
  Reaches `ar_navigation.*` via public bridge relations (`arn_*`) through
  `supabaseAny`; zod schemas (`obstacleReportSchema`, `navigationSessionSchema`);
  geolocation capture with denial/unsupported fallback (`captureLocation`);
  JSONB localization (`localized`); route→steps extraction (`extractRouteSteps`);
  PGRST205/202 feature-detection (`isBackendMissing`). NEVER fabricates data.
- `apps/web/src/features/ar-navigation/useSpeech.ts` — real `speechSynthesis`
  wrapper (honest `supported` flag, rate map, lang map, interrupt-on-speak,
  unmount cancel) + `vibrate()`/`isVibrationSupported()` helpers.

## Findings → fixes

| Finding (file:line, sev) | Fix |
|---|---|
| ObstacleReporter:53 P1 submit has no handler/mutation | Real `handleSubmit` → `submitObstacleReport(user.id, …)` insert into `arn_obstacle_reports` (zod-validated, RLS `reporter_id=auth.uid()`); loading/`submitting`/`uploadingPhoto` states; sonner success/error toasts; form reset + feed refresh on success. |
| ObstacleReporter:49 P1 photo button dead | Hidden `<input type=file accept=image/*>` wired; upload via `useSupabaseStorage('campaign-documents')` to `${user.id}/obstacles/…`; photo chip with remove; 5 MB guard; honest upload-error toast (aborts submit). Dedicated bucket requested in shared-requests. |
| ObstacleReporter:50 P1 location button dead | `captureLocation()` (`navigator.geolocation.getCurrentPosition`) with permission handling; success readout (lat/lng); **denial/unsupported fallback** → manual location text field appended to description. |
| ObstacleReporter:16 P1 RECENT_REPORTS mock | Replaced with real `getRecentObstacleReports(10)` query; loading/empty/unavailable/error states with retry. |
| ARCameraView:40 P1 fake AR (no getUserMedia/WebXR) | Real `navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}})` live `<video>` feed; permission/unsupported/error states; honest **"AR overlay (WebXR) pending"** note overlaid (no fake AR arrow/grid). |
| ARCameraView:82 P2 hardcoded HUD (GPS/battery/distance) | Removed entirely; HUD replaced with honest destination label only (no fabricated sensor data). |
| ARCameraView:76 P2 "Ovozli" dead control | Wired to `speech.speak(destination)`; shown only when `speech.supported`. |
| ARCameraView:10 P1 DESTINATIONS mock | Replaced with real `getBuildings()`; loading/empty/unavailable/error states. |
| BuildingDirectory:5 P1 BUILDINGS mock + "50+" | Real `getBuildings()`; localized names; real `a11y_score`/`accessibility_features`; loading/empty/unavailable/error states. Landing badge now shows real count. |
| BuildingDirectory:53 P2 indoor button drops id | `onGoIndoor(buildingId)` passes the selected id → page sets `indoorBuildingId` → `IndoorNavigation` preselects + loads that building's real waypoints. |
| IndoorNavigation:6 P1 FLOORS/BUILDINGS mock + reused plan | Real `getBuildings()` + per-building `getWaypoints()`; floors derived from real `floor_number`s; waypoints rendered per floor. |
| IndoorNavigation:63 P1 false "Jonli/Live" badge | Removed. |
| IndoorNavigation:95 P2 "start AR" dead | Wired to `onGoAudio` (real audio-navigation screen). |
| IndoorNavigation:69 P2 fake-interactive room cells | Replaced grid of inert `cursor:pointer` divs with a real waypoint list (`role=list`/`listitem`, `cursor:default`, no false affordance). |
| AccessibleRoutes:14 P1 SAMPLE_ROUTES mock | Real `getRoutes()`; loading/empty/unavailable/error. Route-type cards kept as **categorical guidance** (static, non-interactive `cursor:default`). |
| AccessibleRoutes:48 P2 focusable-inert rows | Real routes are `<button>` rows that open audio navigation; the static type cards are no longer `tabIndex=0`/chevron. |
| AudioNavigation:6 P1 DEMO_STEPS mock | Steps generated from the selected real route's `path_data.steps[].instruction` (localized) via `extractRouteSteps`; honest "no steps" empty state. |
| AudioNavigation:46 P1 Play/Pause speaks nothing | Real `speechSynthesis`: Play speaks current step, step-change speaks next, Repeat re-speaks; rate selector bound to utterance rate; **vibration** toggle (where supported) fires on announce; honest TTS-unsupported banner + text fallback. |
| AudioNavigation:84 P2 decorative settings | Settings reduced to a REAL `Tebranish`/vibration checkbox bound to state (disabled+labeled when unsupported); removed inert decorative cards. |
| AudioNavigation:51 P2 no aria-live / no progressbar | Current-step wrapped in `aria-live=polite aria-atomic`; progress bar has `role=progressbar` + `aria-valuemin/max/now/text`. |
| AudioNavigation:71 P2 clickable divs not keyboard-operable | Step rows are real `<button>` (`role=listitem`, `aria-current=step`, `aria-label`). |
| ARNavigationPage:16 P2 voice intents never call setScreen | Commands now carry `action: () => setScreen(...)`; consumed by `VoiceCommandBus` via `useVoiceCommands` → voice "kamera/bino ichida/ovozli" actually switch screens. |
| ARNavigationLanding:39 P3 "50+ bino" / "Crowdsource" claims | Building badge derived from real `getBuildings().length`; relabeled `Community`; `WebXR`→`Camera`; honest experimental note (camera+voice now, AR pending). |
| ARNavigationLanding:11 P3 nested role=banner | Removed `role="banner"` from the in-page hero. |
| ARNavigationLanding:1 (+ all files) P3 zero i18n | Full `useTranslation('ar-navigation')` across all 8 components; all literals moved to the 4 locale files (uz, uz-cyrl, ru, en — real translations, uz-cyrl = Cyrillic of uz); JSONB DB names localized at render via `localized()`. |
| ARCameraView:45 P3 unguarded simulation animation | Added `@media (prefers-reduced-motion: reduce)` block disabling viewport/arrow/pulse/skeleton/spinner/progress animations; emoji direction arrow removed (replaced by real camera feed + textual labels). |
| ObstacleReporter:53 P2 no loading/success/error/empty states | Loading skeletons, sonner toasts, empty/unavailable/error states added across the feature. |

## Accessibility (WCAG 2.2, held to highest bar)

- All previously inert/fake-interactive rows are real `<button>`s or
  `role=list`/`listitem` static content — no focusable-but-inert or
  clickable-non-button affordances remain.
- 44px min touch targets (existing `.ar-btn`/`.ar-back` + new control buttons
  sized ≥44/48px; type chips `minHeight:44`).
- aria-live polite + `role=progressbar` (aria-valuenow/min/max/text) on the
  audio step progress; `aria-current=step` on the active step; `aria-pressed`
  on toggle-like selectors; `aria-busy` on skeletons; `role=alert`/`status` on
  error/empty states; `aria-hidden` on decorative emoji/icons.
- Reduced-motion guard added (CSS). Vibration only where supported; TTS only
  where supported with a text fallback (no color-only signaling — status uses
  text + badge).
- Camera/geolocation/TTS all request real permissions and degrade honestly on
  denial/unsupported.

## Persistence & honesty

- Real INSERTs: obstacle reports (`arn_obstacle_reports`), navigation session
  telemetry (`arn_navigation_sessions`, started on camera/audio start, completed
  on finish/last step — best-effort, never blocks UX).
- No fabricated success/data/metrics anywhere. Where the live camera shows no
  AR overlay yet, an explicit "AR overlay (WebXR) pending" label is shown.

## Cross-team (see shared-requests-ar-navigation.md)

1. Public `arn_*` bridge views over `ar_navigation.*` (security_invoker,
   RLS-preserving) — REQUIRED for any data to flow; feature feature-detects and
   shows honest unavailable until deployed.
2. Dedicated `ar-obstacle-photos` storage bucket (one-line `PHOTO_BUCKET` swap).

## Files changed (all within ownership)

- apps/web/src/features/ar-navigation/ARNavigationPage.tsx
- apps/web/src/features/ar-navigation/ARNavigationLanding.tsx
- apps/web/src/features/ar-navigation/ARCameraView.tsx
- apps/web/src/features/ar-navigation/IndoorNavigation.tsx
- apps/web/src/features/ar-navigation/AccessibleRoutes.tsx
- apps/web/src/features/ar-navigation/BuildingDirectory.tsx
- apps/web/src/features/ar-navigation/ObstacleReporter.tsx
- apps/web/src/features/ar-navigation/AudioNavigation.tsx
- apps/web/src/features/ar-navigation/arNavigationApi.ts (new)
- apps/web/src/features/ar-navigation/useSpeech.ts (new)
- apps/web/src/features/ar-navigation/ar-navigation.css (additive)
- packages/i18n/src/locales/{uz,uz-cyrl,ru,en}/ar-navigation.json (namespace files)
