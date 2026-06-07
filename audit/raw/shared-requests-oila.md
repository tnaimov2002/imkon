# Shared requests — oila (Family Hub)

These are cross-cutting needs that fall outside the oila feature folder + `oila`
i18n namespace. None of them are required for the current remediation to work —
the feature ships fully functional against existing live tables and the existing
`campaign-documents` bucket. These are forward-looking improvements.

## 1. Dedicated `family-documents` storage bucket (OPTIONAL, additive)

**Current behaviour (works today):** FamilyResources stores uploads in the
existing private bucket `campaign-documents`, namespaced under
`${user.id}/family/<category>/<file>`. Listing, signed-URL download/open, and
delete all work against that bucket today.

**Why a dedicated bucket would help:**
- Cleaner separation of family files from campaign files.
- Bucket-scoped RLS policies that can be reasoned about independently.
- Per-bucket size/MIME policy tuning.

**Feature-detect contract:** if/when a bucket named `family-documents` exists,
`oilaApi.ts` should prefer it. Detection can be done at call time via
`supabaseAny.storage.getBucket('family-documents')`; on success, swap
`FAMILY_BUCKET`. Until then the current `campaign-documents` path is the source
of truth. No code change is required to keep working.

**Requested of the storage/infra owner:**
- Create private bucket `family-documents`.
- RLS: objects readable/writable only where the first path segment equals
  `auth.uid()` (mirrors the established `campaign-documents` policy).
- Max object size 25 MB (matches the client-side `MAX_UPLOAD_BYTES`).

## 2. `family_resources` metadata table (OPTIONAL, additive)

**Current behaviour:** file metadata (title/description/category) is encoded in
the object path only. The category is the path segment; the display name is the
decoded filename. This is honest and works, but cannot store a human-friendly
title or a description separate from the filename.

**Requested (see `db-requests-oila.sql` for the draft DDL):** a
`public.family_resources` table keyed by `user_id` with `storage_path`,
`title`, `description`, `category`, mapped 1:1 to storage objects. If added,
`fetchResources` would join object listing with this table for richer cards.

## 3. Real invite delivery / acceptance (OUT OF SCOPE for the web feature)

The invite flow already creates a real `account_delegations` row
(`relationship = 'family'`, `status = 'pending'`, 7-day `expires_at`). The UI is
honest: it shows the pending state and never fabricates acceptance.

What is NOT in this feature's scope:
- Sending the actual invitation email to `grantee_email`.
- The grantee-side acceptance flow that flips `status` → `accepted` and binds
  `grantee_id`.

These belong to the delegations/account-invites owner (likely an edge function +
the multi-account feature). No fake token is generated here.
