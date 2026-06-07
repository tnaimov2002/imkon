-- ============================================================================
-- DB REQUESTS — business-portal feature  (DRAFT — DO NOT EXECUTE without review)
-- Project: imkon (dlvcdapagepotuzwhzzr)
--
-- Verified live state (information_schema + pg_class on 2026-06-07):
--   * Tables biz_companies, biz_vacancies, biz_applications, biz_audit_results,
--     biz_tax_calculations, biz_training_enrollments, biz_training_courses exist
--     in the PUBLIC schema and mirror migration 202604220000200 column-for-column.
--   * RLS is DISABLED on ALL of them and there are ZERO policies.
--   * `id` and `created_at` have NO column defaults (gen_random_uuid()/now() were
--     NOT carried over to the public mirror). The web client currently generates
--     id via crypto.randomUUID() and stamps created_at — these defaults make the
--     schema self-healing for any other writer.
--   * biz_training_courses currently has 0 rows (honest empty UI shipped).
--
-- The web feature already scopes every read/write by owner_id / company_id as
-- defense-in-depth, but server-side RLS MUST be enabled before production so the
-- anon/auth key cannot read or write across tenants.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1) Column defaults (id + created_at) so any writer is safe
-- ----------------------------------------------------------------------------
ALTER TABLE public.biz_companies            ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.biz_vacancies            ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.biz_applications         ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.biz_audit_results        ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.biz_tax_calculations     ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.biz_training_enrollments ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.biz_training_courses     ALTER COLUMN id SET DEFAULT gen_random_uuid();

ALTER TABLE public.biz_companies            ALTER COLUMN created_at SET DEFAULT now();
ALTER TABLE public.biz_vacancies            ALTER COLUMN created_at SET DEFAULT now();
ALTER TABLE public.biz_applications         ALTER COLUMN created_at SET DEFAULT now();
ALTER TABLE public.biz_audit_results        ALTER COLUMN audited_at  SET DEFAULT now();
ALTER TABLE public.biz_tax_calculations     ALTER COLUMN created_at SET DEFAULT now();
ALTER TABLE public.biz_training_enrollments ALTER COLUMN created_at SET DEFAULT now();
ALTER TABLE public.biz_training_courses     ALTER COLUMN created_at SET DEFAULT now();

-- ----------------------------------------------------------------------------
-- 2) Enable RLS + owner/company-scoped policies (mirrors business.* migration)
-- ----------------------------------------------------------------------------
ALTER TABLE public.biz_companies            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.biz_vacancies            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.biz_applications         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.biz_audit_results        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.biz_tax_calculations     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.biz_training_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.biz_training_courses     ENABLE ROW LEVEL SECURITY;

-- Companies: owner full access
DROP POLICY IF EXISTS "biz companies owner" ON public.biz_companies;
CREATE POLICY "biz companies owner" ON public.biz_companies
  FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

-- Vacancies: only the owning company's owner
DROP POLICY IF EXISTS "biz vacancies company" ON public.biz_vacancies;
CREATE POLICY "biz vacancies company" ON public.biz_vacancies
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.biz_companies c
            WHERE c.id = company_id AND c.owner_id = auth.uid())
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM public.biz_companies c
            WHERE c.id = company_id AND c.owner_id = auth.uid())
  );

-- Applications: applicant owns their own application…
DROP POLICY IF EXISTS "biz apps applicant" ON public.biz_applications;
CREATE POLICY "biz apps applicant" ON public.biz_applications
  FOR ALL USING (auth.uid() = applicant_id) WITH CHECK (auth.uid() = applicant_id);

-- …and the company owner may READ applications to their own vacancies (dashboard).
DROP POLICY IF EXISTS "biz apps company read" ON public.biz_applications;
CREATE POLICY "biz apps company read" ON public.biz_applications
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.biz_vacancies v
      JOIN public.biz_companies c ON c.id = v.company_id
      WHERE v.id = vacancy_id AND c.owner_id = auth.uid()
    )
  );

-- Audit results: owning company only
DROP POLICY IF EXISTS "biz audit company" ON public.biz_audit_results;
CREATE POLICY "biz audit company" ON public.biz_audit_results
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.biz_companies c
            WHERE c.id = company_id AND c.owner_id = auth.uid())
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM public.biz_companies c
            WHERE c.id = company_id AND c.owner_id = auth.uid())
  );

-- Tax calculations: owning company only
DROP POLICY IF EXISTS "biz tax company" ON public.biz_tax_calculations;
CREATE POLICY "biz tax company" ON public.biz_tax_calculations
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.biz_companies c
            WHERE c.id = company_id AND c.owner_id = auth.uid())
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM public.biz_companies c
            WHERE c.id = company_id AND c.owner_id = auth.uid())
  );

-- Training enrollments: owning company only
DROP POLICY IF EXISTS "biz enrollments company" ON public.biz_training_enrollments;
CREATE POLICY "biz enrollments company" ON public.biz_training_enrollments
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.biz_companies c
            WHERE c.id = company_id AND c.owner_id = auth.uid())
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM public.biz_companies c
            WHERE c.id = company_id AND c.owner_id = auth.uid())
  );

-- Training courses: public read of published courses (catalog)
DROP POLICY IF EXISTS "biz courses public read" ON public.biz_training_courses;
CREATE POLICY "biz courses public read" ON public.biz_training_courses
  FOR SELECT USING (published = true);

-- ----------------------------------------------------------------------------
-- 3) Seed training catalog (currently 0 rows → honest empty state shipped)
--    Names mirror the disability-awareness curriculum the UI previously faked.
--    Review wording/duration before executing.
-- ----------------------------------------------------------------------------
INSERT INTO public.biz_training_courses (id, slug, name, description, duration_hours, published, created_at)
VALUES
  (gen_random_uuid(), 'disability-awareness-101', 'Nogironlik xabardorligi 101', 'Nogironlik turlari, atamashunoslik va asosiy hurmat tamoyillari.', 2, true, now()),
  (gen_random_uuid(), 'inclusive-language',       'Inklyuziv til',                'Ish joyida inklyuziv va kamsitmaydigan tildan foydalanish.',       1, true, now()),
  (gen_random_uuid(), 'reasonable-accommodation', 'Moslashtirishlar',            'Oqilona moslashtirishlarni aniqlash va joriy etish.',             2, true, now()),
  (gen_random_uuid(), 'bias-free-hiring',         'Tarafkashliksiz yollash',     'Yollash jarayonida tarafkashlikni kamaytirish.',                  2, true, now()),
  (gen_random_uuid(), 'pwd-customer-service',     'PWD mijozlarga xizmat',       'Nogironligi bo''lgan mijozlarga sifatli xizmat ko''rsatish.',     1, true, now()),
  (gen_random_uuid(), 'emergency-preparedness',   'Favqulodda vaziyatlar',       'Nogironligi bo''lgan xodimlar uchun favqulodda rejalashtirish.',  1, true, now())
ON CONFLICT (slug) DO NOTHING;
