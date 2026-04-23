/**
 * Supplementary database types for tables added in recent migrations.
 * These will be merged into the main database.ts when running `supabase gen types`.
 * 
 * Covers:
 * - 20260423090000_core_modules_schema.sql (education, health, recovery, social tables)
 * - 20260423090100_community_cultural_schema.sql (community module tables)
 */

// ═══ Core Module Tables ═══

export interface Institution {
  id: string;
  name: string;
  type: string;
  city: string;
  region: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  rating: number;
  is_accessible: boolean;
  accessibility_features: string[] | null;
  description: string | null;
  logo_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Course {
  id: string;
  institution_id: string | null;
  title: string;
  description: string | null;
  category: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  duration_hours: number | null;
  price: number | null;
  is_free: boolean;
  is_accessible: boolean;
  format: 'online' | 'offline' | 'hybrid';
  language: string;
  instructor_name: string | null;
  rating: number;
  enrollment_count: number;
  certificate_type: string | null;
  created_at: string;
  updated_at: string;
}

export interface Vacancy {
  id: string;
  title: string;
  company: string;
  description: string | null;
  requirements: string | null;
  location: string;
  employment_type: 'full_time' | 'part_time' | 'contract' | 'internship';
  salary_min: number | null;
  salary_max: number | null;
  is_remote: boolean;
  is_accessible: boolean;
  disability_types: string[] | null;
  skills_required: string[] | null;
  benefits: string[] | null;
  contact_email: string | null;
  contact_phone: string | null;
  status: 'active' | 'closed' | 'draft';
  organization_id: string | null;
  created_at: string;
  updated_at: string;
  expires_at: string | null;
}

export interface HealthRecord {
  id: string;
  user_id: string;
  record_type: string;
  title: string;
  description: string | null;
  provider_name: string | null;
  record_date: string;
  file_url: string | null;
  is_verified: boolean;
  created_at: string;
}

export interface RecoveryPlan {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  status: 'active' | 'completed' | 'paused';
  start_date: string;
  target_date: string | null;
  progress_percent: number;
  ai_generated: boolean;
  specialist_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface SupportRequest {
  id: string;
  user_id: string;
  category: string;
  title: string;
  description: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assigned_to: string | null;
  created_at: string;
  updated_at: string;
}

// ═══ Community/Cultural Module Tables ═══

export interface Event {
  id: string;
  title: string;
  description: string | null;
  category: string;
  start_time: string;
  end_time: string | null;
  location: string | null;
  is_online: boolean;
  meeting_url: string | null;
  max_attendees: number | null;
  current_attendees: number;
  is_accessible: boolean;
  organizer_id: string | null;
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  created_at: string;
}

export interface PlatformStatistic {
  id: string;
  metric_name: string;
  metric_value: number;
  region: string | null;
  period: string | null;
  created_at: string;
  updated_at: string;
}

export interface Podcast {
  id: string;
  title: string;
  description: string | null;
  audio_url: string;
  duration_minutes: number | null;
  host_name: string | null;
  category: string;
  episode_number: number | null;
  season_number: number | null;
  is_published: boolean;
  published_at: string | null;
  created_at: string;
}

export interface ResearchProject {
  id: string;
  title: string;
  abstract: string | null;
  lead_researcher: string;
  institution: string | null;
  status: 'planning' | 'active' | 'completed' | 'published';
  start_date: string | null;
  end_date: string | null;
  funding_source: string | null;
  tags: string[] | null;
  created_at: string;
}

// ═══ Edge Function Types ═══

export interface EmploymentChatRequest {
  message: string;
  history?: Array<{ role: string; content: string }>;
  filters?: {
    disability_type?: string;
    city?: string;
  };
}

export interface EmploymentChatResponse {
  reply: string;
  provider: 'grok' | 'anthropic' | 'fallback' | 'safety' | 'error';
  vacancies?: Array<{
    id: string;
    title: string;
    company: string;
    salary_range: string;
  }>;
  is_crisis?: boolean;
}

export interface VitekAnalysisRequest {
  document_ids: string[];
}

export interface VitekAnalysisResponse {
  analysis_id: string;
  analysis: string;
  classification: 'A' | 'B' | 'C';
  sections: {
    key_findings: string;
    recommendations: string;
    next_steps: string;
  };
  provider: string;
  confidence_level: number;
  disclaimer: string;
}
