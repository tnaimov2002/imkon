-- ============================================================
-- IMKON Core Modules Schema
-- Modules: Education, Employment, Health, Social Support,
--          Recovery, Oila (Family), Bolalar (Children), Mentor,
--          Academy, Certifications
-- ============================================================

-- ── Education ──────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.courses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  title_uz TEXT,
  title_ru TEXT,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  category TEXT NOT NULL DEFAULT 'general',
  difficulty TEXT CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')) DEFAULT 'beginner',
  institution_id UUID,
  instructor_name TEXT,
  duration_hours INT,
  is_accessible BOOLEAN DEFAULT true,
  accessibility_features TEXT[] DEFAULT '{}',
  thumbnail_url TEXT,
  is_free BOOLEAN DEFAULT true,
  price_uzs BIGINT DEFAULT 0,
  enrollment_count INT DEFAULT 0,
  rating NUMERIC(3,2) DEFAULT 0,
  status TEXT CHECK (status IN ('draft', 'published', 'archived')) DEFAULT 'published',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.enrollments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  progress INT DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  completed_at TIMESTAMPTZ,
  certificate_issued BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, course_id)
);

CREATE TABLE IF NOT EXISTS public.institutions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT CHECK (type IN ('university', 'college', 'center', 'online', 'vocational')),
  city TEXT,
  region TEXT,
  address TEXT,
  website TEXT,
  phone TEXT,
  is_accessible BOOLEAN DEFAULT false,
  accessibility_features TEXT[] DEFAULT '{}',
  rating NUMERIC(3,2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.institutions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Courses are viewable by everyone" ON public.courses FOR SELECT USING (status = 'published');
CREATE POLICY "Users can manage own enrollments" ON public.enrollments FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Institutions viewable by everyone" ON public.institutions FOR SELECT USING (true);

CREATE INDEX IF NOT EXISTS idx_courses_category ON public.courses(category);
CREATE INDEX IF NOT EXISTS idx_courses_slug ON public.courses(slug);
CREATE INDEX IF NOT EXISTS idx_enrollments_user ON public.enrollments(user_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_course ON public.enrollments(course_id);

-- ── Employment ─────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.vacancies (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  company_name TEXT NOT NULL,
  company_logo_url TEXT,
  description TEXT,
  requirements TEXT,
  salary_min BIGINT,
  salary_max BIGINT,
  salary_currency TEXT DEFAULT 'UZS',
  employment_type TEXT CHECK (employment_type IN ('full_time', 'part_time', 'contract', 'freelance', 'remote')) DEFAULT 'full_time',
  city TEXT,
  region TEXT,
  is_remote BOOLEAN DEFAULT false,
  is_accessible BOOLEAN DEFAULT false,
  accessibility_features TEXT[] DEFAULT '{}',
  disability_friendly BOOLEAN DEFAULT true,
  category TEXT,
  experience_level TEXT CHECK (experience_level IN ('no_experience', 'junior', 'middle', 'senior')) DEFAULT 'no_experience',
  contact_email TEXT,
  contact_phone TEXT,
  application_url TEXT,
  views_count INT DEFAULT 0,
  applications_count INT DEFAULT 0,
  status TEXT CHECK (status IN ('active', 'closed', 'draft')) DEFAULT 'active',
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.job_applications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  vacancy_id UUID NOT NULL REFERENCES public.vacancies(id) ON DELETE CASCADE,
  cover_letter TEXT,
  resume_url TEXT,
  status TEXT CHECK (status IN ('pending', 'reviewed', 'interview', 'accepted', 'rejected')) DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, vacancy_id)
);

CREATE TABLE IF NOT EXISTS public.resumes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT DEFAULT 'Asosiy rezume',
  full_name TEXT,
  summary TEXT,
  experience JSONB DEFAULT '[]',
  education JSONB DEFAULT '[]',
  skills TEXT[] DEFAULT '{}',
  languages TEXT[] DEFAULT '{}',
  disability_info TEXT,
  accommodations_needed TEXT,
  is_public BOOLEAN DEFAULT false,
  file_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.vacancies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resumes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Vacancies viewable by everyone" ON public.vacancies FOR SELECT USING (status = 'active');
CREATE POLICY "Users manage own applications" ON public.job_applications FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users manage own resumes" ON public.resumes FOR ALL USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_vacancies_category ON public.vacancies(category);
CREATE INDEX IF NOT EXISTS idx_vacancies_city ON public.vacancies(city);
CREATE INDEX IF NOT EXISTS idx_vacancies_status ON public.vacancies(status);
CREATE INDEX IF NOT EXISTS idx_applications_user ON public.job_applications(user_id);
CREATE INDEX IF NOT EXISTS idx_resumes_user ON public.resumes(user_id);

-- ── Health ─────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.health_records (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  record_type TEXT CHECK (record_type IN ('vitek_analysis', 'medication', 'appointment', 'symptom', 'measurement')),
  title TEXT,
  data JSONB DEFAULT '{}',
  notes TEXT,
  document_url TEXT,
  provider_name TEXT,
  recorded_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.medications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  dosage TEXT,
  frequency TEXT,
  start_date DATE,
  end_date DATE,
  is_active BOOLEAN DEFAULT true,
  side_effects TEXT,
  prescribed_by TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.health_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own health records" ON public.health_records FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users manage own medications" ON public.medications FOR ALL USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_health_records_user ON public.health_records(user_id);
CREATE INDEX IF NOT EXISTS idx_health_records_type ON public.health_records(record_type);
CREATE INDEX IF NOT EXISTS idx_medications_user ON public.medications(user_id);

-- ── Social Support ─────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.support_requests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category TEXT CHECK (category IN ('financial', 'legal', 'housing', 'medical', 'education', 'employment', 'other')),
  title TEXT NOT NULL,
  description TEXT,
  urgency TEXT CHECK (urgency IN ('low', 'medium', 'high', 'critical')) DEFAULT 'medium',
  status TEXT CHECK (status IN ('open', 'in_progress', 'resolved', 'closed')) DEFAULT 'open',
  assigned_to UUID,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.forum_posts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category TEXT DEFAULT 'general',
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  tags TEXT[] DEFAULT '{}',
  likes_count INT DEFAULT 0,
  replies_count INT DEFAULT 0,
  is_pinned BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.forum_replies (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id UUID NOT NULL REFERENCES public.forum_posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  likes_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.support_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.forum_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.forum_replies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own requests" ON public.support_requests FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Forum posts viewable by all" ON public.forum_posts FOR SELECT USING (true);
CREATE POLICY "Users manage own posts" ON public.forum_posts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users manage own posts update" ON public.forum_posts FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Replies viewable by all" ON public.forum_replies FOR SELECT USING (true);
CREATE POLICY "Users manage own replies" ON public.forum_replies FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_support_requests_user ON public.support_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_support_requests_status ON public.support_requests(status);
CREATE INDEX IF NOT EXISTS idx_forum_posts_category ON public.forum_posts(category);
CREATE INDEX IF NOT EXISTS idx_forum_replies_post ON public.forum_replies(post_id);

-- ── Recovery Pathway ───────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.recovery_plans (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  disability_category TEXT,
  goals JSONB DEFAULT '[]',
  milestones JSONB DEFAULT '[]',
  current_phase TEXT DEFAULT 'assessment',
  progress INT DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  ai_recommendations JSONB DEFAULT '{}',
  vitek_data JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.recovery_plans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own recovery plans" ON public.recovery_plans FOR ALL USING (auth.uid() = user_id);
CREATE INDEX IF NOT EXISTS idx_recovery_plans_user ON public.recovery_plans(user_id);

-- ── Oila (Family) ──────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.family_members (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  relationship TEXT,
  birth_date DATE,
  disability_info TEXT,
  needs TEXT,
  is_primary_contact BOOLEAN DEFAULT false,
  phone TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.family_goals (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  target_date DATE,
  progress INT DEFAULT 0,
  category TEXT,
  status TEXT CHECK (status IN ('active', 'completed', 'paused')) DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.family_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.family_goals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own family" ON public.family_members FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users manage own family goals" ON public.family_goals FOR ALL USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_family_members_user ON public.family_members(user_id);
CREATE INDEX IF NOT EXISTS idx_family_goals_user ON public.family_goals(user_id);

-- ── Bolalar (Children) ─────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.children_profiles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  parent_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  birth_date DATE,
  disability_type TEXT,
  school_name TEXT,
  therapist_name TEXT,
  development_milestones JSONB DEFAULT '[]',
  accommodations TEXT[] DEFAULT '{}',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.children_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Parents manage own children profiles" ON public.children_profiles FOR ALL USING (auth.uid() = parent_id);
CREATE INDEX IF NOT EXISTS idx_children_profiles_parent ON public.children_profiles(parent_id);

-- ── Mentor (AI Coach) ──────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.mentor_conversations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  module TEXT DEFAULT 'general',
  messages JSONB DEFAULT '[]',
  model_used TEXT,
  tokens_used INT DEFAULT 0,
  feedback_rating INT CHECK (feedback_rating >= 1 AND feedback_rating <= 5),
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.mentor_conversations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own mentor conversations" ON public.mentor_conversations FOR ALL USING (auth.uid() = user_id);
CREATE INDEX IF NOT EXISTS idx_mentor_conversations_user ON public.mentor_conversations(user_id);

-- ── User Profiles (extended) ───────────────────────────────

CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  avatar_url TEXT,
  bio TEXT,
  disability_category TEXT,
  region TEXT,
  city TEXT,
  date_of_birth DATE,
  phone TEXT,
  preferred_language TEXT DEFAULT 'uz',
  accessibility_settings JSONB DEFAULT '{}',
  is_premium BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own profile" ON public.user_profiles FOR ALL USING (auth.uid() = id);
CREATE POLICY "Profiles viewable by authenticated" ON public.user_profiles FOR SELECT USING (auth.role() = 'authenticated');
