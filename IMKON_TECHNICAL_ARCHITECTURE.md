# IMKON — Technical Architecture Document

**Project Name:** IMKON — Inclusive AI-Powered Ecosystem for Persons with Disabilities
**Version:** 1.0
**Author:** Naimov To'lqinjon Akramovich
**Target Region:** Republic of Uzbekistan
**Document Type:** System Architecture Specification
**Status:** Production-Ready Blueprint

---

## 1. Executive Summary

IMKON is a full-stack, AI-driven, accessibility-first SaaS platform that unifies **education**, **employment**, **healthcare**, **social support**, and **adaptive UX** for persons with disabilities (PWD) in Uzbekistan into a single integrated ecosystem. The platform leverages large language models (Grok API as primary, with Claude and GPT-4 as fallbacks), Supabase as the backend-as-a-service layer, and a React + TypeScript frontend optimized for WCAG 2.2 AAA compliance.

The architecture is **modular**, **multi-tenant**, **role-based**, **i18n-ready** (Uzbek/Russian/English), and **edge-deployed** for low latency across Central Asia.

---

## 2. Architectural Principles

| # | Principle | Description |
|---|-----------|-------------|
| 1 | **Accessibility-First** | Every component must pass WCAG 2.2 AAA before merge. No exceptions. |
| 2 | **AI-Native** | LLMs are first-class citizens, not afterthoughts. Every module embeds AI assistance. |
| 3 | **Privacy by Design** | Medical data (Module 3) encrypted at rest with AES-256-GCM, GDPR + Uzbekistan Personal Data Law compliant. |
| 4 | **Offline-First (PWA)** | Core read flows must work offline; writes sync when online. |
| 5 | **Multi-Modal Input** | Voice, text, sign-language video, and touch — all are equal input channels. |
| 6 | **Modular Monolith** | Single Supabase project, but logically separated by schemas per module. Microservices only for ML inference. |
| 7 | **Rule of Three Paths** | Every critical AI call has primary, fallback, and offline cached response. |
| 8 | **Audit Everything** | Every state mutation is logged in `audit_log` table for transparency and donor reporting. |

---

## 3. High-Level System Diagram

```
┌────────────────────────────────────────────────────────────────────────┐
│                          CLIENT LAYER (PWA)                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌────────────┐ │
│  │ Web (React)  │  │ Mobile (RN)  │  │ Voice Agent  │  │ USSD/SMS   │ │
│  │   PWA        │  │   iOS/Android│  │  (Telegram)  │  │  (Eskiz)   │ │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘  └─────┬──────┘ │
└─────────┼─────────────────┼─────────────────┼────────────────┼────────┘
          │                 │                 │                │
          └─────────────────┴────────┬────────┴────────────────┘
                                     │
                         ┌───────────▼───────────┐
                         │   API GATEWAY (CDN)   │
                         │  Cloudflare + Vercel  │
                         │  Rate-limit, WAF, DDoS│
                         └───────────┬───────────┘
                                     │
        ┌────────────────────────────┼────────────────────────────┐
        │                            │                            │
┌───────▼────────┐         ┌─────────▼────────┐         ┌─────────▼────────┐
│  SUPABASE CORE │         │   AI ORCHESTRATOR │         │  EXTERNAL APIS   │
│                │         │   (Edge Function) │         │                  │
│ - PostgreSQL   │◄────────┤                   ├────────►│ - Grok API       │
│ - Auth (RLS)   │         │  Routing logic:   │         │ - Claude API     │
│ - Storage      │         │  Primary → Grok   │         │ - OpenAI (vision)│
│ - Realtime     │         │  Fallback → Claude│         │ - Google Vision  │
│ - Edge Funcs   │         │  Cache → Redis    │         │ - Eskiz SMS      │
│ - pgvector     │         │                   │         │ - KATM (credit)  │
└───────┬────────┘         └─────────┬─────────┘         │ - Click/Payme    │
        │                            │                   │ - Telegram Bot   │
        │                            │                   └──────────────────┘
        │                  ┌─────────▼─────────┐
        │                  │   ML INFERENCE    │
        │                  │   (Cloud Run)     │
        │                  │                   │
        │                  │ - MediaPipe (sign)│
        │                  │ - Whisper (STT)   │
        │                  │ - Coqui (TTS-uz)  │
        │                  │ - VITEK OCR       │
        │                  └───────────────────┘
        │
┌───────▼────────────────────────────────────────────────────────────────┐
│                       SCHEMA SEPARATION                                │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐ │
│  │ identity │ │ education│ │employment│ │  health  │ │social_support│ │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────────┘ │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐ │
│  │ai_memory │ │  audit   │ │analytics │ │ notifs   │ │ accessibility│ │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────────┘ │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Technology Stack

### 4.1 Frontend
| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Framework | **React 18 + TypeScript 5** | Type safety, ecosystem maturity |
| Build Tool | **Vite 5** | Sub-second HMR, optimized bundle |
| Styling | **Tailwind CSS 3.4** | Utility-first, accessibility plugins |
| Component Library | **shadcn/ui + Radix UI** | Headless, ARIA-compliant primitives |
| State (Server) | **TanStack Query v5** | Caching, optimistic updates |
| State (Client) | **Zustand** | Minimal, no boilerplate |
| Forms | **React Hook Form + Zod** | Type-safe validation |
| Animation | **Framer Motion 11** | Respects `prefers-reduced-motion` |
| i18n | **i18next + react-i18next** | UZ (Latin + Cyrillic), RU, EN |
| Routing | **React Router v6** | Standard, accessible focus management |
| PWA | **Vite PWA plugin (Workbox)** | Offline-first, installable |
| Accessibility Testing | **axe-core + jest-axe** | Automated a11y in CI |
| Charts | **Recharts** | Accessible by default |

### 4.2 Mobile
| Layer | Technology |
|-------|-----------|
| Framework | **React Native 0.74 (Expo SDK 51)** |
| Navigation | **Expo Router** |
| Native Modules | TalkBack/VoiceOver bridges, custom haptics |

### 4.3 Backend
| Layer | Technology |
|-------|-----------|
| BaaS | **Supabase (PostgreSQL 15)** |
| Auth | **Supabase Auth** (email, phone OTP via Eskiz, Telegram OAuth) |
| File Storage | **Supabase Storage** (S3-compatible) |
| Realtime | **Supabase Realtime** (chat, notifications) |
| Server Functions | **Supabase Edge Functions** (Deno runtime) |
| Vector Search | **pgvector** (embeddings for AI memory) |
| Cron | **pg_cron** + Edge Function triggers |
| Caching | **Upstash Redis** (serverless) |

### 4.4 AI Layer
| Service | Provider | Purpose |
|---------|----------|---------|
| Primary LLM | **Grok API (xAI)** | Conversational AI, content generation |
| Fallback LLM | **Anthropic Claude Sonnet 4.6** | When Grok fails or for complex reasoning |
| Vision LLM | **OpenAI GPT-4o** | VITEK document OCR + analysis |
| Embeddings | **OpenAI text-embedding-3-small** | Vector search, recommendations |
| Speech-to-Text | **OpenAI Whisper** (Uzbek-tuned) | Voice commands |
| Text-to-Speech | **ElevenLabs** + **Coqui TTS (Uzbek)** | Screen reader narration |
| Sign Language | **MediaPipe Holistic + custom Uzbek-USL model** | Sign-to-text translation |
| OCR | **Google Cloud Vision + Tesseract (Uzbek)** | Medical document parsing |

### 4.5 DevOps & Infrastructure
| Concern | Tool |
|---------|------|
| Hosting (Web) | **Vercel** (Edge Functions, ISR) |
| Hosting (Mobile) | **Expo EAS** + App Store / Play Store |
| ML Inference | **Google Cloud Run** (autoscaling containers) |
| CI/CD | **GitHub Actions** |
| Monitoring | **Sentry** (errors) + **PostHog** (product analytics) |
| Logs | **Supabase Logs** + **Better Stack** |
| Secrets | **Supabase Vault** + **Doppler** |
| CDN | **Cloudflare** (in front of Vercel for WAF) |

---

## 5. Database Schema (PostgreSQL via Supabase)

### 5.1 Schema Organization

Schemas are logically separated to enforce module boundaries. RLS (Row Level Security) is enabled on **every** table.

```sql
-- Schemas
CREATE SCHEMA identity;       -- Users, roles, profiles
CREATE SCHEMA education;      -- Module 1
CREATE SCHEMA employment;     -- Module 2
CREATE SCHEMA health;         -- Module 3 (encrypted)
CREATE SCHEMA social_support; -- Module 4
CREATE SCHEMA accessibility;  -- Module 5 (user preferences)
CREATE SCHEMA ai_memory;      -- Conversation history, embeddings
CREATE SCHEMA audit;          -- Append-only audit log
CREATE SCHEMA analytics;      -- Aggregated metrics
CREATE SCHEMA notifications;  -- Multi-channel notification queue
```

### 5.2 Core Tables — `identity` schema

```sql
-- Users with disability-aware profile
CREATE TABLE identity.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  date_of_birth DATE,
  gender TEXT CHECK (gender IN ('male', 'female', 'prefer_not_to_say')),
  phone TEXT UNIQUE,
  email TEXT UNIQUE,
  preferred_language TEXT DEFAULT 'uz' CHECK (preferred_language IN ('uz', 'uz-cyrl', 'ru', 'en')),
  region TEXT,                      -- viloyat
  district TEXT,                    -- tuman
  address TEXT,
  avatar_url TEXT,
  guardian_user_id UUID REFERENCES identity.users(id), -- for users with cognitive disabilities
  account_type TEXT NOT NULL CHECK (account_type IN ('pwd', 'employer', 'instructor', 'doctor', 'volunteer', 'sponsor', 'admin', 'guardian')),
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Disability profile (separate for privacy)
CREATE TABLE identity.disability_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE REFERENCES identity.users(id) ON DELETE CASCADE,
  disability_categories TEXT[] NOT NULL,  -- ['visual', 'hearing', 'motor', 'cognitive', 'speech', 'chronic_illness']
  disability_group TEXT CHECK (disability_group IN ('I', 'II', 'III', 'child')),  -- Uzbekistan classification
  vitek_certificate_number TEXT,
  vitek_issue_date DATE,
  vitek_expiry_date DATE,
  vitek_document_url TEXT,           -- encrypted storage path
  primary_diagnosis_code TEXT,       -- ICD-11
  secondary_diagnoses TEXT[],
  mobility_aids TEXT[],              -- ['wheelchair', 'cane', 'hearing_aid', 'prosthetic_leg', ...]
  communication_preferences TEXT[],  -- ['sign_language', 'lip_reading', 'text_only', 'voice_only', 'simple_language']
  assistance_needs JSONB,            -- structured: {transport: true, interpreter: 'usl', ...}
  consent_data_processing BOOLEAN NOT NULL DEFAULT FALSE,
  consent_data_processing_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RBAC
CREATE TABLE identity.roles (
  id SERIAL PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  description TEXT,
  permissions JSONB NOT NULL DEFAULT '{}'
);

CREATE TABLE identity.user_roles (
  user_id UUID REFERENCES identity.users(id) ON DELETE CASCADE,
  role_id INT REFERENCES identity.roles(id) ON DELETE CASCADE,
  granted_at TIMESTAMPTZ DEFAULT NOW(),
  granted_by UUID REFERENCES identity.users(id),
  PRIMARY KEY (user_id, role_id)
);
```

### 5.3 Module 1 — `education` schema

```sql
CREATE TABLE education.interest_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES identity.users(id) ON DELETE CASCADE,
  assessment_data JSONB NOT NULL,    -- Q&A pairs from AI conversation
  detected_interests TEXT[],         -- AI-extracted: ['programming', 'design', 'languages']
  recommended_paths JSONB,           -- AI output: career paths with reasoning
  embedding VECTOR(1536),            -- for similarity search
  status TEXT DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'reassessment_needed')),
  ai_model_used TEXT,
  ai_tokens_consumed INT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

CREATE TABLE education.courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_uz TEXT NOT NULL,
  title_ru TEXT,
  title_en TEXT,
  description_uz TEXT,
  slug TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL,            -- 'it', 'design', 'languages', 'crafts', 'business'
  level TEXT CHECK (level IN ('beginner', 'intermediate', 'advanced')),
  duration_hours INT,
  thumbnail_url TEXT,
  preview_video_url TEXT,
  sign_language_track_url TEXT,      -- USL interpretation video
  audio_description_url TEXT,        -- for blind users
  transcript_url TEXT,               -- for deaf users
  accessibility_features TEXT[],     -- ['captions', 'sign_language', 'audio_description', 'simple_language']
  suitable_for_disabilities TEXT[],  -- which disability categories this course works for
  instructor_id UUID REFERENCES identity.users(id),
  price_uzs BIGINT DEFAULT 0,
  is_free_for_pwd BOOLEAN DEFAULT TRUE,
  certification_authority TEXT,
  embedding VECTOR(1536),
  is_published BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE education.lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID REFERENCES education.courses(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content_md TEXT,
  video_url TEXT,
  sign_language_url TEXT,
  duration_minutes INT,
  order_index INT NOT NULL,
  resources JSONB                    -- additional materials
);

CREATE TABLE education.enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES identity.users(id),
  course_id UUID REFERENCES education.courses(id),
  enrolled_at TIMESTAMPTZ DEFAULT NOW(),
  progress_percentage NUMERIC(5,2) DEFAULT 0,
  last_accessed_lesson_id UUID,
  completed_at TIMESTAMPTZ,
  certificate_url TEXT,
  UNIQUE(user_id, course_id)
);

CREATE TABLE education.lesson_progress (
  user_id UUID REFERENCES identity.users(id),
  lesson_id UUID REFERENCES education.lessons(id),
  completed_at TIMESTAMPTZ,
  watch_time_seconds INT,
  PRIMARY KEY (user_id, lesson_id)
);

CREATE TABLE education.ai_recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES identity.users(id),
  recommended_course_ids UUID[],
  reasoning TEXT,                    -- AI explanation in user's language
  generated_at TIMESTAMPTZ DEFAULT NOW(),
  user_feedback TEXT CHECK (user_feedback IN ('helpful', 'not_helpful', null))
);
```

### 5.4 Module 2 — `employment` schema

```sql
CREATE TABLE employment.organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  legal_form TEXT,                   -- 'MChJ', 'AJ', 'YaTT'
  inn TEXT UNIQUE,                   -- tax ID
  industry TEXT,
  size_category TEXT CHECK (size_category IN ('micro', 'small', 'medium', 'large')),
  region TEXT,
  district TEXT,
  address TEXT,
  website TEXT,
  logo_url TEXT,
  description TEXT,
  pwd_friendly_score NUMERIC(3,2),   -- 0-5, AI-computed
  accessibility_audit JSONB,         -- {wheelchair_access: true, sign_language_capable: false, ...}
  total_pwd_employees INT DEFAULT 0,
  pwd_quota_required INT,            -- per Uzbekistan law (3% for 20+ employees)
  pwd_quota_filled INT DEFAULT 0,
  tax_benefits_calculated_uzs BIGINT,
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE employment.vacancies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES employment.organizations(id),
  title TEXT NOT NULL,
  description_md TEXT,
  responsibilities TEXT[],
  requirements TEXT[],
  benefits TEXT[],
  employment_type TEXT CHECK (employment_type IN ('full_time', 'part_time', 'contract', 'freelance', 'internship')),
  work_arrangement TEXT CHECK (work_arrangement IN ('remote', 'hybrid', 'onsite')),
  salary_min_uzs BIGINT,
  salary_max_uzs BIGINT,
  suitable_for_disabilities TEXT[],
  workplace_adaptations TEXT[],      -- ['flexible_hours', 'screen_reader_provided', 'sign_interpreter', 'wheelchair_accessible']
  required_skills TEXT[],
  experience_years_min INT,
  embedding VECTOR(1536),
  status TEXT DEFAULT 'open' CHECK (status IN ('draft', 'open', 'closed', 'filled')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ
);

CREATE TABLE employment.applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vacancy_id UUID REFERENCES employment.vacancies(id),
  applicant_id UUID REFERENCES identity.users(id),
  cv_url TEXT,
  cover_letter_md TEXT,
  ai_match_score NUMERIC(5,2),       -- 0-100
  ai_match_reasoning TEXT,
  status TEXT DEFAULT 'submitted' CHECK (status IN ('submitted', 'reviewed', 'interview_scheduled', 'offered', 'hired', 'rejected', 'withdrawn')),
  applied_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(vacancy_id, applicant_id)
);

CREATE TABLE employment.cv_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE REFERENCES identity.users(id),
  headline TEXT,
  summary_md TEXT,
  skills TEXT[],
  experience JSONB,                  -- [{company, role, start, end, description}]
  education JSONB,
  languages JSONB,                   -- [{language, level}]
  certifications JSONB,
  preferred_work_arrangement TEXT[],
  preferred_industries TEXT[],
  expected_salary_min_uzs BIGINT,
  cv_pdf_url TEXT,
  embedding VECTOR(1536),
  ai_polished_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 5.5 Module 3 — `health` schema (ENCRYPTED)

```sql
-- All PII columns encrypted with pgcrypto + envelope encryption via Supabase Vault
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE health.medical_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES identity.users(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL CHECK (document_type IN ('vitek', 'diagnosis', 'prescription', 'lab_result', 'imaging', 'discharge_summary', 'other')),
  file_url TEXT NOT NULL,            -- encrypted Supabase Storage path
  file_hash TEXT NOT NULL,           -- SHA-256 for integrity
  ocr_text_encrypted BYTEA,          -- encrypted extracted text
  ocr_confidence NUMERIC(3,2),
  uploaded_at TIMESTAMPTZ DEFAULT NOW(),
  document_date DATE,
  issuing_institution TEXT,
  is_verified_by_doctor BOOLEAN DEFAULT FALSE,
  verified_by_doctor_id UUID REFERENCES identity.users(id),
  verified_at TIMESTAMPTZ
);

CREATE TABLE health.vitek_analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES identity.users(id) ON DELETE CASCADE,
  document_id UUID REFERENCES health.medical_documents(id),
  extracted_data JSONB NOT NULL,     -- {disability_group, diagnosis_codes, restrictions, recommendations, expiry}
  identified_conditions JSONB,       -- AI structured: [{condition, icd_code, severity, treatable}]
  treatment_plan JSONB,              -- AI-generated multi-stage plan
  recommended_specialists TEXT[],
  recommended_facilities UUID[],     -- references health.facilities
  recommended_medications JSONB,
  rehabilitation_path JSONB,         -- step-by-step roadmap to potential recovery/improvement
  ai_disclaimer TEXT NOT NULL,       -- mandatory legal disclaimer
  ai_model_used TEXT,
  reviewed_by_doctor_id UUID,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE health.facilities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  type TEXT CHECK (type IN ('hospital', 'clinic', 'rehab_center', 'pharmacy', 'specialist_office', 'sanatorium')),
  region TEXT,
  district TEXT,
  address TEXT,
  latitude NUMERIC(10, 7),
  longitude NUMERIC(10, 7),
  phone TEXT,
  website TEXT,
  specializations TEXT[],
  accepts_government_insurance BOOLEAN,
  pwd_accessibility_score NUMERIC(3,2),
  rating NUMERIC(3,2),
  is_state_owned BOOLEAN
);

CREATE TABLE health.medications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  inn_name TEXT NOT NULL,            -- international non-proprietary name
  brand_names TEXT[],
  form TEXT,                         -- tablet, injection, etc
  strength TEXT,
  is_state_subsidized BOOLEAN,
  subsidy_eligibility_criteria JSONB
);

CREATE TABLE health.telemedicine_consultations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID REFERENCES identity.users(id),
  doctor_id UUID REFERENCES identity.users(id),
  scheduled_at TIMESTAMPTZ NOT NULL,
  duration_minutes INT DEFAULT 30,
  meeting_url TEXT,
  ai_pre_consultation_summary TEXT,  -- AI summary of patient history for doctor
  consultation_notes_encrypted BYTEA,
  prescription_issued JSONB,
  status TEXT DEFAULT 'scheduled',
  fee_uzs BIGINT,
  is_state_funded BOOLEAN DEFAULT FALSE
);
```

### 5.6 Module 4 — `social_support` schema

```sql
CREATE TABLE social_support.volunteers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE REFERENCES identity.users(id),
  skills TEXT[],                     -- ['transport', 'sign_interpretation', 'companionship', 'reading_aloud', 'tech_support']
  availability JSONB,                -- weekly schedule
  region TEXT,
  district TEXT,
  has_vehicle BOOLEAN DEFAULT FALSE,
  background_check_status TEXT CHECK (background_check_status IN ('pending', 'approved', 'rejected')),
  total_hours_volunteered NUMERIC,
  rating NUMERIC(3,2),
  is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE social_support.assistance_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id UUID REFERENCES identity.users(id),
  request_type TEXT NOT NULL,        -- 'transport', 'shopping', 'interpretation', 'companionship', 'tech_help', 'legal'
  description TEXT,
  scheduled_for TIMESTAMPTZ,
  duration_estimate_minutes INT,
  location_address TEXT,
  status TEXT DEFAULT 'open' CHECK (status IN ('open', 'matched', 'in_progress', 'completed', 'cancelled')),
  matched_volunteer_id UUID REFERENCES social_support.volunteers(id),
  ai_priority_score NUMERIC(3,2),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE social_support.fundraising_campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  beneficiary_user_id UUID REFERENCES identity.users(id),
  title TEXT NOT NULL,
  description_md TEXT,
  goal_amount_uzs BIGINT NOT NULL,
  raised_amount_uzs BIGINT DEFAULT 0,
  category TEXT,                     -- 'medical', 'education', 'equipment', 'housing'
  documents_url TEXT[],              -- proof documents
  is_verified BOOLEAN DEFAULT FALSE,
  expires_at DATE,
  status TEXT DEFAULT 'pending_review',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE social_support.donations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID REFERENCES social_support.fundraising_campaigns(id),
  donor_id UUID REFERENCES identity.users(id),  -- nullable for anonymous
  amount_uzs BIGINT NOT NULL,
  payment_provider TEXT,             -- 'click', 'payme', 'uzcard'
  payment_reference TEXT,
  is_anonymous BOOLEAN DEFAULT FALSE,
  donated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE social_support.legal_consultations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES identity.users(id),
  lawyer_id UUID REFERENCES identity.users(id),
  topic TEXT,
  question_md TEXT,
  ai_initial_response TEXT,          -- AI provides preliminary answer
  lawyer_response_md TEXT,
  status TEXT DEFAULT 'pending',
  is_free BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE social_support.community_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID REFERENCES identity.users(id),
  title TEXT,
  content_md TEXT,
  category TEXT,
  is_anonymous BOOLEAN DEFAULT FALSE,
  upvotes INT DEFAULT 0,
  is_moderated BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 5.7 Module 5 — `accessibility` schema

```sql
CREATE TABLE accessibility.user_preferences (
  user_id UUID PRIMARY KEY REFERENCES identity.users(id) ON DELETE CASCADE,
  -- Visual
  font_size_multiplier NUMERIC(2,1) DEFAULT 1.0,  -- 1.0 to 3.0
  high_contrast_mode TEXT DEFAULT 'off' CHECK (high_contrast_mode IN ('off', 'black_on_white', 'white_on_black', 'yellow_on_black')),
  reduce_motion BOOLEAN DEFAULT FALSE,
  color_blind_mode TEXT CHECK (color_blind_mode IN ('off', 'protanopia', 'deuteranopia', 'tritanopia')),
  cursor_size TEXT DEFAULT 'normal' CHECK (cursor_size IN ('normal', 'large', 'extra_large')),
  focus_indicator_style TEXT DEFAULT 'standard',
  -- Auditory
  enable_audio_descriptions BOOLEAN DEFAULT FALSE,
  tts_enabled BOOLEAN DEFAULT FALSE,
  tts_voice TEXT DEFAULT 'uz-female-1',
  tts_speed NUMERIC(2,1) DEFAULT 1.0,
  -- Motor
  enable_voice_navigation BOOLEAN DEFAULT FALSE,
  enable_dwell_clicking BOOLEAN DEFAULT FALSE,
  dwell_time_ms INT DEFAULT 1000,
  enable_switch_control BOOLEAN DEFAULT FALSE,
  large_click_targets BOOLEAN DEFAULT FALSE,
  -- Cognitive
  simple_language_mode BOOLEAN DEFAULT FALSE,
  reading_guide BOOLEAN DEFAULT FALSE,
  hide_distracting_elements BOOLEAN DEFAULT FALSE,
  reading_level TEXT DEFAULT 'standard' CHECK (reading_level IN ('simple', 'standard', 'advanced')),
  -- Sign Language
  enable_sign_language_overlay BOOLEAN DEFAULT FALSE,
  sign_language TEXT DEFAULT 'usl',  -- Uzbek Sign Language
  -- Communication
  preferred_input_method TEXT DEFAULT 'keyboard' CHECK (preferred_input_method IN ('keyboard', 'voice', 'sign_language', 'switch', 'eye_tracking')),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE accessibility.usage_telemetry (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES identity.users(id),
  session_id UUID,
  feature_used TEXT,                 -- 'screen_reader', 'voice_command', 'sign_overlay'
  context TEXT,                      -- which page/module
  success BOOLEAN,
  used_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 5.8 AI Memory — `ai_memory` schema

```sql
CREATE TABLE ai_memory.conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES identity.users(id),
  module TEXT NOT NULL,              -- 'education', 'employment', 'health', 'social', 'general'
  title TEXT,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  last_message_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE ai_memory.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID REFERENCES ai_memory.conversations(id) ON DELETE CASCADE,
  role TEXT CHECK (role IN ('user', 'assistant', 'system')),
  content TEXT NOT NULL,
  content_embedding VECTOR(1536),
  tokens_used INT,
  model_used TEXT,
  latency_ms INT,
  cost_usd NUMERIC(10,6),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE ai_memory.user_facts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES identity.users(id) ON DELETE CASCADE,
  fact_category TEXT,                -- 'interest', 'goal', 'constraint', 'preference', 'history'
  fact_text TEXT NOT NULL,
  confidence NUMERIC(3,2),
  source_conversation_id UUID,
  embedding VECTOR(1536),
  is_verified_by_user BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX ON ai_memory.user_facts USING ivfflat (embedding vector_cosine_ops);
CREATE INDEX ON ai_memory.messages USING ivfflat (content_embedding vector_cosine_ops);
```

### 5.9 Audit & Notifications

```sql
CREATE TABLE audit.log (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID,
  action TEXT NOT NULL,
  resource_type TEXT,
  resource_id UUID,
  changes JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
) PARTITION BY RANGE (created_at);

CREATE TABLE notifications.queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES identity.users(id),
  channel TEXT CHECK (channel IN ('in_app', 'email', 'sms', 'telegram', 'push')),
  template_key TEXT NOT NULL,
  payload JSONB,
  scheduled_for TIMESTAMPTZ DEFAULT NOW(),
  sent_at TIMESTAMPTZ,
  status TEXT DEFAULT 'pending',
  retry_count INT DEFAULT 0,
  error_message TEXT
);
```

### 5.10 Row Level Security (RLS) Examples

```sql
-- Users can read their own disability profile, doctors can read their patients'
ALTER TABLE identity.disability_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users_read_own_disability_profile"
  ON identity.disability_profiles FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "doctors_read_patient_disability_profile"
  ON identity.disability_profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM health.telemedicine_consultations
      WHERE doctor_id = auth.uid()
        AND patient_id = disability_profiles.user_id
    )
  );

-- Medical documents — strictly private
ALTER TABLE health.medical_documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users_full_access_own_medical_docs"
  ON health.medical_documents FOR ALL
  USING (user_id = auth.uid());

CREATE POLICY "verified_doctors_read_patient_docs"
  ON health.medical_documents FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM health.telemedicine_consultations c
      WHERE c.doctor_id = auth.uid()
        AND c.patient_id = medical_documents.user_id
        AND c.scheduled_at > NOW() - INTERVAL '30 days'
    )
  );
```

---

## 6. AI Orchestration Architecture

### 6.1 The "Rule of Three Paths"

Every AI call MUST follow this fallback pattern:

```
1. PRIMARY:    Grok API
   ↓ (timeout 10s OR error OR rate limit)
2. FALLBACK:   Anthropic Claude Sonnet 4.6
   ↓ (timeout 10s OR error)
3. CACHE:      Redis cached response OR pre-computed default
   ↓ (cache miss)
4. GRACEFUL:   Show user-friendly message + queue for retry
```

### 6.2 AI Service — Edge Function Structure

```
supabase/functions/
├── _shared/
│   ├── llm-router.ts          # Implements Rule of Three
│   ├── prompts/                # Prompt templates per module
│   │   ├── interest-assessment.ts
│   │   ├── job-matching.ts
│   │   ├── vitek-analysis.ts
│   │   └── recommendation.ts
│   ├── grok-client.ts
│   ├── claude-client.ts
│   └── encryption.ts
├── ai-interest-chat/           # Module 1 conversation
├── ai-recommend-courses/
├── ai-match-jobs/              # Module 2
├── ai-polish-cv/
├── ai-analyze-vitek/           # Module 3 — most critical
├── ai-suggest-treatment/
├── ai-priority-assistance/     # Module 4
├── ai-moderate-content/
└── ai-translate-sign/          # Module 5
```

### 6.3 VITEK Document Analysis Pipeline (Module 3 — Critical Flow)

```
User uploads VITEK PDF/image
    ↓
[Edge Function: ai-analyze-vitek]
    ↓
1. Virus scan (ClamAV)
    ↓
2. Encrypt and store in Supabase Storage (private bucket)
    ↓
3. OCR extraction:
   - PDF → pdf-parse (text layer if exists)
   - Image → Google Cloud Vision (Uzbek + Russian)
   - Fallback → Tesseract with uzb+rus traineddata
    ↓
4. Structured extraction via GPT-4o vision:
   "Extract: disability_group, diagnosis_codes (ICD-11),
    issue_date, expiry_date, restrictions, recommendations"
    ↓
5. Medical reasoning via Claude Sonnet 4.6:
   - Identify treatable conditions
   - Suggest specialist types
   - Recommend rehabilitation paths
   - List medication categories (NEVER specific dosages)
   - Generate disclaimer in user's language
    ↓
6. Store in health.vitek_analyses
    ↓
7. Notify user + (optional) auto-schedule doctor verification
    ↓
8. Display results with MANDATORY disclaimer:
   "Bu AI tahlil — yakuniy tashxis emas. Shifokorga murojaat qiling."
```

### 6.4 Mandatory Safety Rules for Medical AI

1. **Never prescribe specific dosages** — only categories
2. **Always include disclaimer** in every response
3. **Always suggest verification** by licensed doctor
4. **Log every medical AI call** to `audit.log` for liability
5. **Require user consent** before each VITEK analysis
6. **Display reasoning** — show why AI suggested what it suggested
7. **Provide doctor escalation** button on every screen

---

## 7. Accessibility Implementation Standards

### 7.1 WCAG 2.2 AAA Checklist (Mandatory)

- ✅ **1.4.6** Contrast ratio ≥ 7:1 for all text
- ✅ **1.4.8** Visual presentation: line height ≥ 1.5, paragraph spacing ≥ 2x font
- ✅ **2.1.1** All functionality available via keyboard
- ✅ **2.4.7** Focus visible at all times, custom focus rings
- ✅ **2.5.5** Touch targets ≥ 44×44 CSS pixels
- ✅ **3.1.5** Reading level: simple language mode available for all content
- ✅ **3.3.5** Context-sensitive help on every form

### 7.2 Component-Level Requirements

```typescript
// EVERY interactive component MUST:
interface AccessibleComponent {
  ariaLabel: string;              // Or aria-labelledby
  keyboardHandler: (e: KeyboardEvent) => void;  // Tab, Enter, Space, Esc, Arrows
  focusRing: 'always-visible';
  minTouchTarget: '44px';
  reducedMotionAlternative: ReactNode;
  signLanguageVideo?: string;     // For complex interactions
  audioDescription?: string;      // For visual content
  simpleLanguageVersion?: string; // For cognitive accessibility
}
```

### 7.3 Voice Navigation Architecture

```
User says: "Vakansiyalarni ko'rsat" (Show vacancies)
    ↓
Web Speech API captures audio
    ↓
Whisper API (Uzbek model) → text
    ↓
Intent classifier (Grok small):
  - intent: "navigate"
  - target: "/employment/vacancies"
    ↓
Router navigates + screen reader announces
```

### 7.4 Sign Language Pipeline

Phase 1 (MVP): Pre-recorded USL videos for key UI elements
Phase 2: Live USL → text via MediaPipe Holistic + custom transformer model
Phase 3: Text → USL avatar (long-term)

---

## 8. Multi-Channel Communication

| Channel | Purpose | Tech |
|---------|---------|------|
| Web PWA | Primary UI | React + Vite |
| Mobile Apps | Native experience | React Native + Expo |
| Telegram Bot | Quick interactions, low-bandwidth users | grammY framework |
| SMS | OTP, critical alerts | Eskiz API |
| USSD | Feature phone users (rural) | Mobile operator partnership |
| Voice IVR | Blind users without smartphones | Twilio |

---

## 9. Security & Compliance

### 9.1 Data Protection
- **At rest:** AES-256-GCM via Supabase Vault for medical data
- **In transit:** TLS 1.3 minimum
- **Backups:** Encrypted, geographically distributed (Tashkent + Frankfurt)
- **Retention:** Medical data 10 years (legal requirement), other 3 years post-deletion

### 9.2 Authentication
- Email + password (Argon2id hashing)
- Phone OTP (Eskiz)
- Telegram OAuth
- Biometric (Face ID, fingerprint) on mobile
- Hardware security key support (FIDO2) for admins

### 9.3 Authorization
- RBAC via `identity.user_roles`
- Row Level Security on every table
- Edge Function JWT validation
- Audit log of every privileged operation

### 9.4 Compliance Frameworks
- O'zbekiston Respublikasi "Shaxsga doir ma'lumotlar to'g'risida"gi qonun
- GDPR (for international donors)
- WCAG 2.2 AAA
- ISO 27001 (target Year 2)

---

## 10. Performance & Scalability

| Metric | Target |
|--------|--------|
| Initial page load | < 2.5s on 3G |
| Time to Interactive | < 3.5s |
| Lighthouse Performance | ≥ 90 |
| Lighthouse Accessibility | 100 |
| API p95 latency | < 300ms |
| AI response p95 | < 4s |
| Uptime SLA | 99.5% |
| Concurrent users (Year 1) | 10,000 |
| Database storage (Year 1) | 50 GB |

---

## 11. Cost Estimates (Monthly, USD)

| Service | Year 1 | Year 2 |
|---------|--------|--------|
| Supabase Pro | $25 | $599 (Team) |
| Vercel Pro | $20 | $150 |
| Cloudflare | $0 (free) | $20 |
| Grok API | $200 | $1,500 |
| Claude API (fallback) | $50 | $400 |
| GPT-4o (vision) | $100 | $800 |
| Whisper | $30 | $200 |
| ElevenLabs | $22 | $99 |
| Eskiz SMS | $50 | $300 |
| Sentry | $26 | $80 |
| Upstash Redis | $10 | $80 |
| Cloud Run (ML) | $30 | $200 |
| **TOTAL** | **~$563/mo** | **~$4,428/mo** |

---

## 12. Tech Risk Register

| Risk | Severity | Mitigation |
|------|----------|------------|
| Grok API instability | High | Fallback to Claude implemented |
| Medical AI liability | Critical | Mandatory disclaimers, doctor verification, no dosages |
| Low Uzbek NLP quality | Medium | Custom fine-tuning + human-in-the-loop |
| Sign language model accuracy | Medium | Phase 1 uses pre-recorded videos |
| Personal data breach | Critical | Encryption, RLS, audit log, pen-testing |
| Adoption by PWD community | High | Co-design with PWD organizations from day 1 |

---

## 13. Integration Map

```
IMKON Platform
    │
    ├─→ MoySklad (sponsor inventory donations)
    ├─→ Click / Payme / Uzcard (donations, payments)
    ├─→ Eskiz (SMS, Telegram bot relay)
    ├─→ KATM (employer credit checks)
    ├─→ E-imzo (digital signature for contracts)
    ├─→ Mehnat vazirligi API (employment statistics)
    ├─→ Sog'liqni saqlash vazirligi (medical records — future)
    ├─→ MyGov.uz (single sign-on — future)
    └─→ Telegram Bot API
```

---

**End of Architecture Document**
