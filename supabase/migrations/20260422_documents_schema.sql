CREATE SCHEMA IF NOT EXISTS documents;

CREATE TABLE IF NOT EXISTS documents.templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE,
  name JSONB NOT NULL,
  category TEXT,
  subcategory TEXT,
  source_agency TEXT,
  purpose JSONB,
  form_structure JSONB NOT NULL,
  required_documents JSONB,
  submission_methods JSONB,
  processing_time_days INT,
  success_tips JSONB,
  tags TEXT[],
  template_file_url TEXT,
  preview_image_url TEXT,
  is_verified_official BOOLEAN DEFAULT FALSE,
  usage_count INT DEFAULT 0,
  published BOOLEAN DEFAULT TRUE,
  language TEXT DEFAULT 'uz',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS documents.user_forms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  template_id UUID REFERENCES documents.templates(id),
  filled_data JSONB,
  attachments JSONB,
  status TEXT DEFAULT 'draft',
  submission_method TEXT,
  submission_reference TEXT,
  submitted_at TIMESTAMPTZ,
  expected_response_by DATE,
  actual_response_at TIMESTAMPTZ,
  outcome TEXT,
  outcome_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS documents.user_profile_data (
  user_id UUID PRIMARY KEY,
  personal_info JSONB,
  family_info JSONB,
  disability_info JSONB,
  medical_summary JSONB,
  employment_history JSONB,
  education_history JSONB,
  financial_info JSONB,
  housing_info JSONB,
  preferences JSONB,
  last_updated TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS documents.certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  issuer TEXT,
  cert_type TEXT,
  issued_at DATE,
  verified BOOLEAN DEFAULT FALSE,
  file_url TEXT,
  qr_code_url TEXT,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS documents.form_analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id UUID REFERENCES documents.templates(id),
  user_id UUID NOT NULL,
  time_to_complete_seconds INT,
  ai_prefill_accuracy NUMERIC(3,2),
  fields_edited_count INT,
  abandoned BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE documents.templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents.user_forms ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents.user_profile_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents.form_analytics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read templates" ON documents.templates FOR SELECT USING (published = true);
CREATE POLICY "Users own forms" ON documents.user_forms FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users own profile data" ON documents.user_profile_data FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users own certificates" ON documents.certificates FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users own analytics" ON documents.form_analytics FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_docs_templates_cat ON documents.templates(category);
CREATE INDEX IF NOT EXISTS idx_docs_forms_user ON documents.user_forms(user_id);
CREATE INDEX IF NOT EXISTS idx_docs_forms_status ON documents.user_forms(status);
CREATE INDEX IF NOT EXISTS idx_docs_certs_user ON documents.certificates(user_id);
CREATE INDEX IF NOT EXISTS idx_docs_analytics_template ON documents.form_analytics(template_id);
