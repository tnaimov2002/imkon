# Remediation log — oral-history feature

Feature: `oral-history`  ·  Route: `/dashboard/oral-history`  ·  Namespace: `oral-history`
Folder: `apps/web/src/features/oral-history`  ·  Date: 2026-06-07
Live project: imkon (dlvcdapagepotuzwhzzr)

---

## Goal

Turn the Oral History page from a single 100%-mock file (fabricated storytellers,
recordings, question categories and impact stats; every CTA inert; dead
`browseFilter` + unused imports; icon buttons unlabelled; single-language) into a
real, honest feature:
- REAL record flow: MediaRecorder capture (honest unsupported/permission states)
  -> upload to `cv-files ${user.id}/oral-history/` -> insert
  `public.oral_history_recordings` (status='submitted', consent_public from an
  EXPLICIT consent checkbox).
- My-recordings list with real signed-URL playback.
- Public gallery from published+consented rows (honest empty).
- Volunteer signup -> real `soc_volunteers` (social_support.volunteers) insert.
- Remove dead state/imports; aria-labels on icon buttons; full 4-locale i18n.

## DB verification (live, before coding)

- `public.oral_history_recordings` columns: `id, user_id, storyteller_name, title,
  description, language (default 'uz'), region, audio_path, duration_seconds,
  consent_public (bool default false), status (default 'draft'), created_at`.
  RLS: `oral_history_own` ALL where `user_id = auth.uid()`;
  `oral_history_public_read` SELECT where `status='published' AND consent_public=true`.
  => insert sets `user_id = auth.uid()`, `status='submitted'`, `consent_public`
     from the checkbox. New recordings are NOT auto-published (honest).
- `soc_volunteers` is a public view over `social_support.volunteers`
  (RLS off on the view; base table has `status` default 'pending_review',
  `is_active` default true). Volunteer signup inserts into the base table the same
  way the existing `social` feature does, via the `get_my_user_id` RPC, with
  `status='pending_review'`, `is_active=false` (honest pending).
- Buckets: `cv-files` (private) exists => audio under `${user.id}/oral-history/`;
  playback uses 30-min signed URLs minted lazily on first play.
- `oral_history_recordings` EMPTY (0 rows) => honest empty states for both
  my-recordings and the public gallery.

## Honest-state decisions

- MediaRecorder is feature-detected: `isSupported=false` shows a real
  "recording not supported" message (no fake recorder); permission denial and
  hardware errors surface real messages. No audio is fabricated.
- `consent_public` is driven ONLY by an explicit checkbox, never defaulted true.
- All fabricated content removed: named-elder storyteller profiles, fake
  recordings/play-counts, "185+ AI questions", "26+ hours / 12 regions" stats.
  Stats are now real counts (published + my recordings).

## Files changed this task

| File | Change |
|------|--------|
| `OralHistoryPage.tsx` | Full rewrite: real my-recordings + public gallery + real stats; record/volunteer dialogs; aria-labelled icon buttons; loading/error/empty states; removed dead `browseFilter` and all unused imports; honest ethics copy. |
| `oralHistoryApi.ts` | NEW service layer: fetchMyRecordings, fetchPublicRecordings, uploadAudio, getAudioSignedUrl, createRecording (submitted), deleteRecording, fetchStats, registerOralHistoryVolunteer, fetchMyVolunteer; zod + Result envelope. |
| `useMediaRecorder.ts` | NEW MediaRecorder hook: honest support detection, permission/mic errors, pause/resume, local preview Blob+URL, cleanup; `formatDuration`. |
| `useOralHistoryData.ts` | NEW hooks: useMyRecordings, usePublicRecordings, useOralHistoryStats. |
| `RecordingPlayer.tsx` | NEW lazy signed-URL `<audio>` player with loading/error/no-audio states + aria-label. |
| `RecordStoryDialog.tsx` | NEW capture→consent→metadata→upload→insert flow in the accessible `Dialog`; explicit consent checkbox; honest unsupported state; toasts. |
| `VolunteerSignupDialog.tsx` | NEW real volunteer signup (soc_volunteers) with honest returning/pending/active states; toasts. |
| `oralHistoryLabels.ts` | NEW language/status/role label helpers + status colors. |
| `packages/i18n/src/locales/{uz,uz-cyrl,ru,en}/oral-history.json` | Populated the namespace with real translations (all 4). |

## Verification

- Type-check (`tsc --noEmit`): own files CLEAN (filtered for `oral-history`).
- Lint (`eslint`): own files CLEAN (0 errors).
- All 8 locale JSON files parse as valid JSON; every component passes the
  `oral-history` namespace to `useTranslation`.

## Notes / follow-ups

- Public gallery is empty until recordings are reviewed and published
  (`status='published' AND consent_public=true`); the UI is honest about this.
- There is no self-service path to publish a submitted recording; this is an
  intentional curation step (admin/service-role flips `status` to 'published').
- Volunteer signup reuses the established `social_support.volunteers` base table
  + `get_my_user_id` pattern; no new shared code or schema was needed.
