# Shared / infra requests — documents feature

These items live outside my file ownership (no migrations, no shared hooks/lib, no
App.tsx). The documents feature code ships with defensive fallbacks so it works
today, but the following platform changes are required before production.

## 1. CRITICAL — RLS is DISABLED on every doc_* table

Verified live (project `dlvcdapagepotuzwhzzr`):

| Table | rowsecurity | policies |
|-------|-------------|----------|
| doc_templates | **false** | none |
| doc_user_forms | **false** | none |
| doc_certificates | **false** | none |
| doc_form_analytics | **false** | none |
| doc_user_profile_data | **false** | none |

The audit brief asserted these were "user-scoped RLS auth.uid()=user_id"; in the
live DB they are **not**. With RLS off and the anon/authenticated key, any signed-in
user can read or write ANY other user's identity/medical PII (passport, PINFL,
disability group, VTEK number, diagnosis, bank account). This is a P0 data-exposure
risk on a P0 surface.

Mitigation already in my code (defense-in-depth, not a substitute):
- Every read filters `.eq('user_id', user.id)`.
- Every insert/upsert sets `user_id` to the authenticated uid explicitly.
- All writes are guarded by `useAuth()` (no anonymous writes).

Required migration (owner: DB/infra batch — I must not touch supabase/migrations):
```sql
alter table public.doc_user_forms        enable row level security;
alter table public.doc_certificates       enable row level security;
alter table public.doc_form_analytics     enable row level security;
alter table public.doc_user_profile_data  enable row level security;
alter table public.doc_templates          enable row level security;

-- user-scoped tables (ALL): auth.uid() = user_id
create policy doc_user_forms_own        on public.doc_user_forms       for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy doc_certificates_own      on public.doc_certificates      for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy doc_form_analytics_own    on public.doc_form_analytics    for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy doc_user_profile_data_own on public.doc_user_profile_data for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- templates: public read of published rows only
create policy doc_templates_read on public.doc_templates for select
  using (published = true);
```
Note: doc_certificates writes are intended server-side; the SELECT-own policy above
is fine for the client, but INSERT/UPDATE should remain service-role only.

## 2. Dedicated storage bucket for uploaded forms

`FormUploadAnalyze` uploads to `cv-files/${user.id}/documents/` because that is the
only private bucket the client may write to today (policy `cv_upload_own`). A
dedicated bucket would be cleaner and avoid polluting the CV namespace.

Request: create a private `form-uploads` bucket with own-folder RLS:
- SELECT: `bucket_id='form-uploads' AND (storage.foldername(name))[1] = auth.uid()::text`
- INSERT: same own-folder check (currently `cv_upload_own` has `with_check = null`,
  i.e. unrestricted INSERT into cv-files — should also be tightened to own-folder).

Until then the code targets `cv-files`; switching is a one-line constant change
(`DOC_BUCKET` in `documentsApi.ts`).

## 3. doc_form_analytics is currently writable/readable cross-user

Because RLS is off, the analytics insert in `recordFormAnalytics` is best-effort and
non-blocking, but it is currently unprotected. Covered by item 1.

## 4. (No new edge function required)

AI document analysis reuses the existing, deployed `ai-chat` edge function
(`supabase/functions/ai-chat`) via `functions.invoke('ai-chat', { context:'general' })`.
When `ai-chat` returns `provider:'fallback'` or empty content, the UI shows an honest
"AI service currently unavailable" state — it never fabricates an analysis. No new
function was authored for this feature.
