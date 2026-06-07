# Shared Requests — employment feature

These items touch resources outside the `employment` feature folder + its i18n
namespace and require orchestrator / DB-owner action. The client code degrades
honestly (error toasts / honest empty states) until they land.

---

## 1. Edge function redeploy — `ai-employment-chat` (BLOCKING for live AI chat)

**File edited (granted):** `supabase/functions/ai-employment-chat/index.ts`

**What changed:** the function queried `public.vacancies` columns `company` and
`location` which DO NOT EXIST. Verified live schema: `public.vacancies` has
`company_name` and `city` (8 rows, `status='active'`). All queries, context
builders, the fallback list, and `mentionedVacancies` were corrected to the real
column names.

**Action required:** redeploy the function so the corrected queries take effect:

```
supabase functions deploy ai-employment-chat
```

Until redeployed, the deployed function's vacancy query silently returns no rows
(the AI still answers from the LLM but without vacancy context). The web client
already handles a no-reply/unavailable response with an honest "AI unavailable"
banner + a real "Browse vacancies" fallback action (no fabrication).

---

## 2. CV profile write path — missing user-id mapping (NEEDS DB MIGRATION)

**Symptom:** brand-new users cannot CREATE an `emp_cv_profiles` row from the
client.

**Root cause (verified live):**
- `public.emp_cv_profiles` is a plain `security_invoker` updatable view over
  `employment.cv_profiles` with **no INSTEAD OF INSERT/UPDATE trigger**.
- `employment.cv_profiles` RLS `cv_own` (ALL) requires
  `user_id IN (SELECT id FROM identity.users WHERE auth_user_id = auth.uid())`.
  Here `user_id` is the **`identity.users.id`**, which is NOT equal to
  `auth.uid()` (verified: 0/15 rows have `id = auth_user_id`).
- The client only has `auth.uid()` and cannot read `identity.users`, so it cannot
  set the correct `user_id` on a NEW insert.

Note the schema is inconsistent across the emp_* family:
- `employment.saved_items` + `employment.skills_assessments` RLS use
  `auth.uid() = user_id` (so the client supplies `user_id = auth.uid()`, and the
  pass-through INSTEAD OF triggers work). **These two work now.**
- `employment.cv_profiles` uses the `identity.users.id` mapping (different
  convention) and has **no** write trigger.

**Requested fix (additive — pick one):**

Option A (preferred, mirrors the other emp_* views): add an INSTEAD OF
INSERT/UPDATE trigger on `public.emp_cv_profiles` that resolves
`identity.users.id` from `auth.uid()` and forwards the columns, e.g.:

```sql
CREATE OR REPLACE FUNCTION public.emp_cv_profiles_insert_fn()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER
SET search_path TO 'public','extensions','pg_temp' AS $$
DECLARE v_uid uuid;
BEGIN
  SELECT id INTO v_uid FROM identity.users WHERE auth_user_id = auth.uid();
  INSERT INTO employment.cv_profiles
    (user_id, full_name, headline, summary_md, skills, cv_pdf_url, is_active, updated_at)
  VALUES (v_uid, NEW.full_name, NEW.headline, NEW.summary_md, NEW.skills,
          NEW.cv_pdf_url, COALESCE(NEW.is_active, true), now())
  RETURNING * INTO NEW;
  RETURN NEW;
END $$;
-- + matching INSTEAD OF UPDATE trigger fn
```

Option B: a `public.save_cv_profile(...)` SECURITY DEFINER RPC returning `{id}`
(mirrors `apply_to_vacancy`). If you choose this, ping me and I will switch the
client `saveCvProfile()` from the view-write to the RPC.

**Client behaviour meanwhile (already shipped, honest):** `saveCvProfile()`
attempts the view write and returns the real RLS error; `CvProfileDialog` shows a
sonner error toast on failure. UPDATE of an EXISTING CV row already works (RLS
USING matches the stored row). Only NEW-row creation is blocked.

---

## 3. Obsolete contract tests (NOT in my ownership)

**File:** `apps/web/src/__tests__/employment-api.test.tsx` (outside the
employment feature folder — left untouched).

**Status after this work:** 4/6 tests pass. The 2 failing tests are obsolete
*by design*:
- `callSkillsDiscoveryChat returns fallback when Edge Function is unavailable`
- `discovery chat fallback progresses through questions`

They assert the **scripted client-side fabricated AI** (`generateFallbackResponse`
+ the canned `DISCOVERY_COMPLETE` blob) that the mission explicitly required
removing ("stop the scripted DISCOVERY_COMPLETE theater … honest unavailable
state"). `callSkillsDiscoveryChat` now returns
`{ content: string | null, available, isCrisis, error }` and returns
`available:false, content:null` when the function is unreachable — no fabrication.

**Requested fix:** update these two tests to assert the new honest contract, e.g.
`expect(result.available).toBe(false)` and `expect(result.content).toBeNull()`
when the Edge Function mock returns an error. (The mock at the top of the file
also needs a `supabaseAny` export if other future tests import the module under a
strict mock — currently the module derives `db` from `supabase as any`, so the
existing mock loads fine.)

---

## 4. (Informational) `emp_*` views confirmed live

Contrary to the stale audit JSON (`employment.json` `tablesReferenced` claims the
emp_* views "do NOT exist"), all 11 exist and are `security_invoker` + RLS-scoped:
`emp_vacancies`, `emp_vacancies_full`, `emp_organizations`, `emp_applications`
(INSTEAD OF INSERT), `emp_cv_profiles`, `emp_cover_letters`, `emp_saved_items`
(INSERT/DELETE triggers), `emp_skills_assessments` (INSERT/UPDATE triggers),
`emp_company_reviews`, `emp_leadership`, `emp_testimonials`. RPCs deployed:
`list_vacancies`, `get_vacancy`, `apply_to_vacancy`, `get_my_applications`.
No further action — recorded so the audit JSON can be corrected.
