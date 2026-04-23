-- Voice-First Mode Schema Migration
-- Phase A.3 — IMKON Platform

-- ═══════════════════════════════════════════
-- Voice Sessions Table
-- ═══════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.voice_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  started_at timestamptz NOT NULL DEFAULT now(),
  ended_at timestamptz,
  commands_count integer NOT NULL DEFAULT 0,
  successful_intents integer NOT NULL DEFAULT 0,
  failed_intents integer NOT NULL DEFAULT 0,
  avg_confidence numeric(4,3) DEFAULT 0,
  language text NOT NULL DEFAULT 'uz-UZ',
  tts_tier text NOT NULL DEFAULT 'browser',
  voice_personality text NOT NULL DEFAULT 'malika',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ═══════════════════════════════════════════
-- Voice Command Logs Table
-- ═══════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.voice_commands (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid REFERENCES public.voice_sessions(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  transcript text NOT NULL,
  detected_intent text,
  confidence numeric(4,3) DEFAULT 0,
  target_url text,
  parameters jsonb DEFAULT '{}',
  execution_success boolean NOT NULL DEFAULT false,
  execution_error text,
  latency_ms integer,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ═══════════════════════════════════════════
-- Add voice columns to accessibility_preferences
-- ═══════════════════════════════════════════
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'accessibility_preferences') THEN
    ALTER TABLE public.accessibility_preferences
      ADD COLUMN IF NOT EXISTS voice_first_enabled boolean DEFAULT false,
      ADD COLUMN IF NOT EXISTS wake_word_enabled boolean DEFAULT false,
      ADD COLUMN IF NOT EXISTS voice_personality text DEFAULT 'malika',
      ADD COLUMN IF NOT EXISTS voice_speech_rate numeric(3,2) DEFAULT 1.0,
      ADD COLUMN IF NOT EXISTS tts_tier text DEFAULT 'browser',
      ADD COLUMN IF NOT EXISTS voice_confirm_actions boolean DEFAULT true,
      ADD COLUMN IF NOT EXISTS voice_training_completed boolean DEFAULT false;
  END IF;
END $$;

-- ═══════════════════════════════════════════
-- Indexes
-- ═══════════════════════════════════════════
CREATE INDEX IF NOT EXISTS idx_voice_sessions_user_id ON public.voice_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_voice_sessions_started_at ON public.voice_sessions(started_at);
CREATE INDEX IF NOT EXISTS idx_voice_commands_session_id ON public.voice_commands(session_id);
CREATE INDEX IF NOT EXISTS idx_voice_commands_created_at ON public.voice_commands(created_at);
CREATE INDEX IF NOT EXISTS idx_voice_commands_intent ON public.voice_commands(detected_intent);

-- ═══════════════════════════════════════════
-- Row Level Security
-- ═══════════════════════════════════════════
ALTER TABLE public.voice_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.voice_commands ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Users can view own voice sessions" ON public.voice_sessions
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own voice sessions" ON public.voice_sessions
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own voice sessions" ON public.voice_sessions
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own voice commands" ON public.voice_commands
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own voice commands" ON public.voice_commands
  FOR INSERT WITH CHECK (auth.uid() = user_id);
