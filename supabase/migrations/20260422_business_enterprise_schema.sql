-- Business Portal schema
CREATE SCHEMA IF NOT EXISTS business;

CREATE TABLE IF NOT EXISTS business.companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL,
  name TEXT NOT NULL,
  inn TEXT,
  sector TEXT,
  employee_count INT,
  pwd_employee_count INT DEFAULT 0,
  address TEXT,
  website TEXT,
  logo_url TEXT,
  subscription_plan TEXT DEFAULT 'free',
  audit_score INT,
  certification_level TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS business.vacancies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES business.companies(id),
  title TEXT NOT NULL,
  description TEXT,
  salary_min NUMERIC,
  salary_max NUMERIC,
  currency TEXT DEFAULT 'UZS',
  accommodations TEXT[],
  remote_work BOOLEAN DEFAULT FALSE,
  flexible_hours BOOLEAN DEFAULT FALSE,
  ai_inclusivity_score INT,
  ai_suggestions JSONB,
  status TEXT DEFAULT 'draft',
  applications_count INT DEFAULT 0,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS business.applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vacancy_id UUID REFERENCES business.vacancies(id),
  applicant_id UUID NOT NULL,
  cover_letter TEXT,
  resume_url TEXT,
  status TEXT DEFAULT 'submitted',
  reviewer_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS business.audit_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES business.companies(id),
  category TEXT,
  score INT,
  findings JSONB,
  recommendations JSONB,
  audited_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS business.training_courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  duration_hours NUMERIC,
  content JSONB,
  published BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS business.training_enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES business.companies(id),
  course_id UUID REFERENCES business.training_courses(id),
  employee_id UUID NOT NULL,
  progress_percent INT DEFAULT 0,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS business.tax_calculations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES business.companies(id),
  calculation_date DATE DEFAULT CURRENT_DATE,
  pwd_employees JSONB,
  total_annual_savings NUMERIC,
  breakdown JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE business.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE business.vacancies ENABLE ROW LEVEL SECURITY;
ALTER TABLE business.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE business.audit_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE business.training_courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE business.training_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE business.tax_calculations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Company owners" ON business.companies FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Company vacancies" ON business.vacancies FOR ALL USING (EXISTS (SELECT 1 FROM business.companies WHERE id = company_id AND owner_id = auth.uid()));
CREATE POLICY "Applicants own apps" ON business.applications FOR ALL USING (auth.uid() = applicant_id) WITH CHECK (auth.uid() = applicant_id);
CREATE POLICY "Company audits" ON business.audit_results FOR ALL USING (EXISTS (SELECT 1 FROM business.companies WHERE id = company_id AND owner_id = auth.uid()));
CREATE POLICY "Public courses" ON business.training_courses FOR SELECT USING (published = true);
CREATE POLICY "Company enrollments" ON business.training_enrollments FOR ALL USING (EXISTS (SELECT 1 FROM business.companies WHERE id = company_id AND owner_id = auth.uid()));
CREATE POLICY "Company tax" ON business.tax_calculations FOR ALL USING (EXISTS (SELECT 1 FROM business.companies WHERE id = company_id AND owner_id = auth.uid()));

CREATE INDEX IF NOT EXISTS idx_biz_companies_owner ON business.companies(owner_id);
CREATE INDEX IF NOT EXISTS idx_biz_vacancies_company ON business.vacancies(company_id);
CREATE INDEX IF NOT EXISTS idx_biz_apps_vacancy ON business.applications(vacancy_id);
CREATE INDEX IF NOT EXISTS idx_biz_audit_company ON business.audit_results(company_id);

-- Enterprise (White-label) schema
CREATE SCHEMA IF NOT EXISTS enterprise;

CREATE TABLE IF NOT EXISTS enterprise.tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE,
  owner_id UUID NOT NULL,
  domain TEXT,
  branding JSONB,
  color_scheme JSONB,
  logo_url TEXT,
  enabled_modules TEXT[],
  subscription_plan TEXT DEFAULT 'standard',
  max_users INT DEFAULT 1000,
  current_users INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS enterprise.tenant_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES enterprise.tenants(id),
  user_id UUID NOT NULL,
  role TEXT DEFAULT 'user',
  joined_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS enterprise.api_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES enterprise.tenants(id),
  name TEXT NOT NULL,
  key_hash TEXT NOT NULL,
  key_prefix TEXT NOT NULL,
  environment TEXT DEFAULT 'production',
  is_active BOOLEAN DEFAULT TRUE,
  rate_limit INT DEFAULT 10000,
  last_used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS enterprise.webhooks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES enterprise.tenants(id),
  url TEXT NOT NULL,
  events TEXT[],
  is_active BOOLEAN DEFAULT TRUE,
  secret_hash TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS enterprise.compliance_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES enterprise.tenants(id),
  report_date DATE DEFAULT CURRENT_DATE,
  overall_score INT,
  categories JSONB,
  recommendations JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE enterprise.tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE enterprise.tenant_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE enterprise.api_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE enterprise.webhooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE enterprise.compliance_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tenant owners" ON enterprise.tenants FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Tenant users access" ON enterprise.tenant_users FOR ALL USING (EXISTS (SELECT 1 FROM enterprise.tenants WHERE id = tenant_id AND owner_id = auth.uid()));
CREATE POLICY "Tenant API keys" ON enterprise.api_keys FOR ALL USING (EXISTS (SELECT 1 FROM enterprise.tenants WHERE id = tenant_id AND owner_id = auth.uid()));
CREATE POLICY "Tenant webhooks" ON enterprise.webhooks FOR ALL USING (EXISTS (SELECT 1 FROM enterprise.tenants WHERE id = tenant_id AND owner_id = auth.uid()));
CREATE POLICY "Tenant compliance" ON enterprise.compliance_reports FOR ALL USING (EXISTS (SELECT 1 FROM enterprise.tenants WHERE id = tenant_id AND owner_id = auth.uid()));

CREATE INDEX IF NOT EXISTS idx_ent_tenants_owner ON enterprise.tenants(owner_id);
CREATE INDEX IF NOT EXISTS idx_ent_users_tenant ON enterprise.tenant_users(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ent_keys_tenant ON enterprise.api_keys(tenant_id);
