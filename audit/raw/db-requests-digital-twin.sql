-- ============================================================
-- Digital Twin: public PostgREST bridge views + grants + scenario seed (DRAFT)
--
-- STATUS: DRAFT — NOT EXECUTED. Hand to a DB owner to apply.
--
-- WHY: PostgREST (supabase-js) only exposes the `public` schema. The digital
-- twin tables live in the `twin.*` schema (see
-- supabase/migrations/202604220000500_emotion_twin_schema.sql), so the web
-- client cannot reach them today. These security_invoker bridge views expose
-- them under `public.twin_*` while preserving the existing RLS (every view
-- runs as the caller). Mirrors the usl_* / mh_* bridge pattern in this repo.
--
-- Until applied, apps/web/src/features/digital-twin feature-detects the
-- missing relation (PGRST205 / 42P01) and shows an honest "twin backend not
-- yet provisioned" state. Family-access grants reuse the EXISTING
-- public.account_delegations table (scope 'documents' | 'full') — no twin
-- bridge is needed for that surface.
--
-- Additive only. No data mutated. Safe to run multiple times.
-- ============================================================

-- ── Schema usage + underlying-table grants (RLS still applies) ──
GRANT USAGE ON SCHEMA twin TO anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON twin.profiles            TO authenticated;
GRANT SELECT                          ON twin.scenarios          TO anon, authenticated;
GRANT SELECT, INSERT,         DELETE  ON twin.practice_sessions  TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE  ON twin.advocacy_prep      TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE  ON twin.family_interactions TO authenticated;

-- ── Bridge views (security_invoker => caller's RLS applies) ──

CREATE OR REPLACE VIEW public.twin_profiles
  WITH (security_invoker = true) AS
  SELECT id, user_id, data_sources_enabled, personality_calibration,
         communication_style, values_profile, voice_sample_url, avatar_config,
         is_active, family_access_grants, created_at, last_updated_at
  FROM twin.profiles;

CREATE OR REPLACE VIEW public.twin_scenarios
  WITH (security_invoker = true) AS
  SELECT id, slug, category, name, description, context_setup,
         difficulty_levels, learning_goals, typical_duration_minutes,
         published, created_at
  FROM twin.scenarios;

CREATE OR REPLACE VIEW public.twin_practice_sessions
  WITH (security_invoker = true) AS
  SELECT id, user_id, scenario_id, difficulty_level, session_duration_minutes,
         transcript, user_performance, ai_feedback, key_insights, created_at
  FROM twin.practice_sessions;

CREATE OR REPLACE VIEW public.twin_advocacy_prep
  WITH (security_invoker = true) AS
  SELECT id, user_id, situation_description, goals, talking_points,
         anticipated_objections, rehearsal_sessions, outcome_notes, created_at
  FROM twin.advocacy_prep;

CREATE OR REPLACE VIEW public.twin_family_interactions
  WITH (security_invoker = true) AS
  SELECT id, primary_user_id, family_user_id, interaction_type, transcript,
         helpful_rating, created_at
  FROM twin.family_interactions;

-- ── View grants ──
GRANT SELECT, INSERT, UPDATE, DELETE ON public.twin_profiles            TO authenticated;
GRANT SELECT                          ON public.twin_scenarios          TO anon, authenticated;
GRANT SELECT, INSERT,         DELETE  ON public.twin_practice_sessions  TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE  ON public.twin_advocacy_prep      TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE  ON public.twin_family_interactions TO authenticated;

-- NOTE on UPSERT: the client persists the profile with
-- .upsert(..., { onConflict: 'user_id' }). twin.profiles has a UNIQUE(user_id)
-- constraint, so the ON CONFLICT target resolves through the view.

-- ============================================================
-- Scenario seed (twin.scenarios is currently EMPTY).
--
-- The Practice surface honestly shows an empty state until scenarios exist.
-- This seed publishes a small, real catalogue across the four categories the
-- UI groups by (medical / work / legal / social). Localized jsonb uses the
-- {uz, ru, en} shape with uz as the canonical fallback. difficulty_levels is
-- a jsonb array of level slugs; learning_goals is a localized jsonb array.
--
-- Idempotent via ON CONFLICT (slug) DO NOTHING.
-- ============================================================

INSERT INTO twin.scenarios
  (slug, category, name, description, context_setup, difficulty_levels,
   learning_goals, typical_duration_minutes, published)
VALUES
  ('doctor-explain-symptoms', 'medical',
   '{"uz":"Shifokorga simptomlarni tushuntirish","ru":"Объяснение симптомов врачу","en":"Explaining symptoms to a doctor"}',
   '{"uz":"Tashxis uchun simptomlaringizni aniq va xotirjam tushuntirishni mashq qiling.","ru":"Потренируйтесь спокойно и чётко описывать симптомы для диагноза.","en":"Practice describing your symptoms clearly and calmly for an accurate diagnosis."}',
   '{"uz":"AI shifokor rolini o''ynaydi va savollar beradi.","ru":"ИИ играет роль врача и задаёт вопросы.","en":"The AI plays the doctor and asks clarifying questions."}',
   '["easy","medium","hard"]',
   '{"uz":["Aniq tushuntirish","Savollarga javob berish"],"ru":["Чёткое объяснение","Ответы на вопросы"],"en":["Clear explanation","Answering questions"]}',
   10, true),

  ('request-treatment-plan', 'medical',
   '{"uz":"Davolanish rejasi haqida so''rash","ru":"Запрос плана лечения","en":"Asking about a treatment plan"}',
   '{"uz":"Davolanish variantlari va keyingi qadamlar haqida ishonchli savollar berishni mashq qiling.","ru":"Потренируйтесь уверенно спрашивать о вариантах лечения и дальнейших шагах.","en":"Practice confidently asking about treatment options and next steps."}',
   '{"uz":"AI shifokor turli davolanish variantlarini taklif qiladi.","ru":"ИИ-врач предлагает разные варианты лечения.","en":"The AI doctor proposes several treatment options."}',
   '["medium","hard"]',
   '{"uz":["Variantlarni aniqlash","Ishonchli savol berish"],"ru":["Уточнение вариантов","Уверенные вопросы"],"en":["Clarifying options","Confident questioning"]}',
   15, true),

  ('job-interview', 'work',
   '{"uz":"Ish intervyusi mashqi","ru":"Тренировка собеседования","en":"Job interview practice"}',
   '{"uz":"Tipik intervyu savollariga javob berish va kuchli tomonlaringizni ko''rsatishni mashq qiling.","ru":"Потренируйтесь отвечать на типичные вопросы и показывать сильные стороны.","en":"Practice answering common interview questions and presenting your strengths."}',
   '{"uz":"AI ishga oluvchi rolida intervyu o''tkazadi.","ru":"ИИ выступает в роли рекрутёра.","en":"The AI acts as the hiring manager."}',
   '["easy","medium","hard"]',
   '{"uz":["O''zini taqdim etish","Savollarga tayyorgarlik"],"ru":["Самопрезентация","Подготовка к вопросам"],"en":["Self-presentation","Question readiness"]}',
   20, true),

  ('request-accommodations', 'work',
   '{"uz":"Ish joyida moslashtirishlarni so''rash","ru":"Запрос адаптаций на работе","en":"Requesting workplace accommodations"}',
   '{"uz":"Ehtiyojlaringizni hurmat bilan va aniq bayon qilishni mashq qiling.","ru":"Потренируйтесь чётко и с достоинством озвучивать свои потребности.","en":"Practice stating your needs clearly and with confidence."}',
   '{"uz":"AI rahbar rolida suhbatlashadi.","ru":"ИИ играет роль руководителя.","en":"The AI plays your manager."}',
   '["easy","medium"]',
   '{"uz":["Ehtiyojni ifodalash","Hamkorlik tili"],"ru":["Выражение потребностей","Язык сотрудничества"],"en":["Expressing needs","Collaborative tone"]}',
   10, true),

  ('know-your-rights', 'legal',
   '{"uz":"Huquqlaringizni himoya qilish","ru":"Защита своих прав","en":"Standing up for your rights"}',
   '{"uz":"Huquqlaringizni xotirjam va aniq himoya qilishni mashq qiling.","ru":"Потренируйтесь спокойно и уверенно отстаивать свои права.","en":"Practice calmly and clearly asserting your rights."}',
   '{"uz":"AI rasmiy shaxs rolida savollar beradi.","ru":"ИИ играет роль должностного лица.","en":"The AI plays an official."}',
   '["medium","hard"]',
   '{"uz":["Xotirjamlik","Aniq dalillar"],"ru":["Спокойствие","Чёткие аргументы"],"en":["Composure","Clear arguments"]}',
   12, true),

  ('disclose-disability-social', 'social',
   '{"uz":"Tanishuvda nogironlik haqida gapirish","ru":"Разговор об инвалидности при знакомстве","en":"Talking about disability when meeting people"}',
   '{"uz":"O''zingizni qulay his qiladigan tarzda ulashishni mashq qiling.","ru":"Потренируйтесь делиться так, как комфортно именно вам.","en":"Practice sharing in a way that feels comfortable to you."}',
   '{"uz":"AI yangi tanish rolida muloqot qiladi.","ru":"ИИ играет роль нового знакомого.","en":"The AI plays a new acquaintance."}',
   '["easy","medium"]',
   '{"uz":["Qulay chegaralar","Ochiq muloqot"],"ru":["Комфортные границы","Открытое общение"],"en":["Comfortable boundaries","Open communication"]}',
   10, true),

  ('explain-needs-to-family', 'social',
   '{"uz":"Oilaga ehtiyojlaringizni tushuntirish","ru":"Объяснение потребностей семье","en":"Explaining your needs to family"}',
   '{"uz":"Yaqinlaringizga ehtiyojlaringizni mehr bilan tushuntirishni mashq qiling.","ru":"Потренируйтесь с теплом объяснять близким свои потребности.","en":"Practice warmly explaining your needs to loved ones."}',
   '{"uz":"AI oila a''zosi rolida suhbatlashadi.","ru":"ИИ играет роль члена семьи.","en":"The AI plays a family member."}',
   '["easy"]',
   '{"uz":["Mehrli til","Aniq ehtiyoj"],"ru":["Тёплый тон","Чёткая потребность"],"en":["Warm tone","Clear need"]}',
   8, true)
ON CONFLICT (slug) DO NOTHING;
