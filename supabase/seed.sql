-- ============================================================
-- IMKON Seed Data — Populate core tables with realistic data
-- Run after migrations are applied
-- ============================================================

-- ── Education: Courses ────────────────────────────────────

INSERT INTO public.courses (title, title_uz, slug, description, category, difficulty, duration_hours, is_accessible, accessibility_features, is_free, enrollment_count, rating, status)
VALUES
  ('Frontend Dasturlash', 'Frontend dasturlash asoslari', 'frontend-basics', 'HTML, CSS va JavaScript asoslarini o''rganish. Nogironlar uchun maxsus moslashtrilgan kurs.', 'programming', 'beginner', 40, true, ARRAY['screen_reader', 'captions', 'keyboard_nav'], true, 234, 4.7, 'published'),
  ('Python Dasturlash', 'Python bilan dasturlash', 'python-programming', 'Python tilida dasturlashni noldan o''rganish. Video darslar va amaliy mashqlar.', 'programming', 'beginner', 60, true, ARRAY['captions', 'slow_pace'], true, 189, 4.5, 'published'),
  ('Grafik Dizayn', 'Figma bilan grafik dizayn', 'figma-design', 'Figma dasturi yordamida professional dizayn yaratish ko''nikmalarini o''rganish.', 'design', 'beginner', 35, true, ARRAY['screen_reader', 'high_contrast'], true, 156, 4.8, 'published'),
  ('SMM Marketing', 'Ijtimoiy tarmoqlar marketingi', 'smm-marketing', 'Instagram, Telegram va Facebook orqali biznesni rivojlantirish strategiyalari.', 'marketing', 'beginner', 25, true, ARRAY['captions'], true, 312, 4.3, 'published'),
  ('Ingliz Tili', 'Ingliz tili - boshlang''ich', 'english-beginner', 'Ingliz tilini noldan o''rganish. Nogironlar uchun maxsus o''quv dasturi.', 'languages', 'beginner', 80, true, ARRAY['sign_language', 'captions', 'slow_pace'], true, 445, 4.6, 'published'),
  ('Excel va Google Sheets', 'Ofis dasturlarini o''rganish', 'excel-sheets', 'Ma''lumotlar bilan ishlash va hisobotlar tayyorlash ko''nikmalari.', 'office', 'beginner', 20, true, ARRAY['screen_reader', 'keyboard_nav'], true, 278, 4.4, 'published'),
  ('React Dasturlash', 'React bilan veb ilovalar', 'react-development', 'Zamonaviy veb ilovalar yaratish. Frontend dasturlash tajribasi talab qilinadi.', 'programming', 'intermediate', 50, true, ARRAY['captions'], false, 98, 4.9, 'published'),
  ('Adobe Photoshop', 'Rasmlarni tahrirlash san''ati', 'photoshop-basics', 'Rasm tahrirlash va grafik dizayn asoslari. Kreativ ish uchun zarur ko''nikmalar.', 'design', 'beginner', 30, true, ARRAY['high_contrast', 'zoom'], true, 167, 4.2, 'published'),
  ('Buxgalteriya', 'Buxgalteriya hisobi asoslari', 'accounting-basics', 'Soliq hisobi, oylik hisoblash va moliyaviy hisobotlar tayyorlash.', 'finance', 'beginner', 45, true, ARRAY['screen_reader'], true, 203, 4.1, 'published'),
  ('Hunarmandchilik', 'Qo''l hunarlari va uy biznesi', 'handicraft-business', 'An''anaviy hunarmandchilik va kichik biznes yuritish asoslari.', 'crafts', 'beginner', 30, true, ARRAY['sign_language', 'visual_aids'], true, 89, 4.7, 'published')
ON CONFLICT DO NOTHING;

-- ── Education: Institutions ───────────────────────────────

INSERT INTO public.institutions (name, type, city, region, website, is_accessible, accessibility_features, rating)
VALUES
  ('INHA University Tashkent', 'university', 'Toshkent', 'Toshkent', 'https://inha.uz', true, ARRAY['ramp', 'elevator', 'braille', 'sign_language'], 4.6),
  ('IT Park Tashkent', 'center', 'Toshkent', 'Toshkent', 'https://itpark.uz', true, ARRAY['ramp', 'elevator', 'wifi'], 4.8),
  ('Najot Ta''lim', 'center', 'Toshkent', 'Toshkent', 'https://najottalim.uz', true, ARRAY['ramp', 'elevator'], 4.4),
  ('PDP Academy', 'center', 'Toshkent', 'Toshkent', 'https://pdp.uz', true, ARRAY['ramp', 'wifi'], 4.5),
  ('Toshkent Davlat Iqtisodiyot Universiteti', 'university', 'Toshkent', 'Toshkent', 'https://tsue.uz', true, ARRAY['ramp', 'elevator', 'parking'], 4.2),
  ('Samarqand Davlat Universiteti', 'university', 'Samarqand', 'Samarqand', 'https://samdu.uz', false, '{}', 4.0),
  ('Buxoro Davlat Universiteti', 'university', 'Buxoro', 'Buxoro', 'https://buxdu.uz', false, '{}', 3.9),
  ('MDIST Online Academy', 'online', 'Toshkent', 'Toshkent', 'https://mdist.uz', true, ARRAY['screen_reader', 'captions'], 4.3),
  ('Fergana IT Hub', 'center', 'Farg''ona', 'Farg''ona', NULL, true, ARRAY['ramp'], 4.1),
  ('Xorazm Innovatsiya Markazi', 'center', 'Urganch', 'Xorazm', NULL, true, ARRAY['ramp', 'parking'], 3.8)
ON CONFLICT DO NOTHING;

-- ── Employment: Vacancies ─────────────────────────────────

INSERT INTO public.vacancies (title, company_name, description, requirements, salary_min, salary_max, employment_type, city, is_remote, is_accessible, disability_friendly, category, experience_level, status)
VALUES
  ('Frontend Dasturchi', 'IT Park Uzbekistan', 'React va TypeScript bilan veb ilovalar yaratish. Nogironlar uchun maxsus ish joyi.', 'HTML, CSS, JavaScript, React', 8000000, 15000000, 'full_time', 'Toshkent', true, true, true, 'programming', 'junior', 'active'),
  ('Grafik Dizayner', 'Artel Electronics', 'Brending va marketing materiallari yaratish.', 'Figma, Adobe Creative Suite', 5000000, 10000000, 'full_time', 'Toshkent', false, true, true, 'design', 'junior', 'active'),
  ('SMM Mutaxassis', 'MyTaxi', 'Ijtimoiy tarmoqlarda kontent yaratish va reklama kampaniyalari.', 'SMM tajriba, Canva, kopiraytning', 4000000, 8000000, 'remote', 'Toshkent', true, true, true, 'marketing', 'no_experience', 'active'),
  ('Ma''lumot kirituvchi', 'Uzum Market', 'Mahsulot ma''lumotlarini bazaga kiritish. Uydan ishlash mumkin.', 'Kompyuterda ishlash, diqqat', 3000000, 5000000, 'remote', 'Toshkent', true, true, true, 'office', 'no_experience', 'active'),
  ('Tarjimon (Ingliz-O''zbek)', 'UNDP Uzbekistan', 'Hujjatlar va uchrashuvlarni tarjima qilish.', 'Ingliz tili C1+, tarjima tajribasi', 10000000, 18000000, 'full_time', 'Toshkent', false, true, true, 'languages', 'middle', 'active'),
  ('Python Dasturchi', 'EPAM Systems', 'Backend dasturlash va API yaratish.', 'Python, Django/Flask, SQL', 12000000, 25000000, 'remote', 'Toshkent', true, true, true, 'programming', 'middle', 'active'),
  ('Call Center Operatori', 'Beeline Uzbekistan', 'Mijozlarga telefon orqali yordam berish.', 'Yaxshi muloqot qobiliyati', 3500000, 6000000, 'full_time', 'Toshkent', false, true, true, 'support', 'no_experience', 'active'),
  ('Onlayn O''qituvchi', 'Najot Ta''lim', 'Ingliz tili bo''yicha onlayn darslar o''tish.', 'Ingliz tili, o''qitish tajribasi', 5000000, 12000000, 'remote', 'Toshkent', true, true, true, 'education', 'junior', 'active')
ON CONFLICT DO NOTHING;

-- ── Podcast Episodes ──────────────────────────────────────

INSERT INTO public.podcast_episodes (title, description, audio_url, duration_seconds, speaker_name, category, tags, listen_count)
VALUES
  ('IMKON Hikoyalari: Mening yo''lim', 'Nogironlik bilan yashash tajribasi va muvaffaqiyat hikoyasi', 'https://example.com/podcast/ep1.mp3', 1800, 'Dilshod Rahimov', 'stories', ARRAY['motivation', 'life', 'success'], 1245),
  ('Raqamli dunyo: Texnologiyalar hamma uchun', 'Nogironlar uchun yordamchi texnologiyalar haqida', 'https://example.com/podcast/ep2.mp3', 2400, 'Nodira Karimova', 'technology', ARRAY['tech', 'accessibility', 'tools'], 892),
  ('Huquqlaringizni biling', 'O''zbekistonda nogironlar huquqlari va qonunchilik', 'https://example.com/podcast/ep3.mp3', 2100, 'Jasur Toshmatov', 'legal', ARRAY['rights', 'law', 'advocacy'], 678),
  ('Ish topish sir-asrorari', 'Nogironlar uchun ish qidirish strategiyalari', 'https://example.com/podcast/ep4.mp3', 1500, 'Malika Umarova', 'employment', ARRAY['jobs', 'career', 'tips'], 1567),
  ('Ruhiy salomatlik muhim', 'Ruhiy sog''liqni saqlash usullari va maslahatlar', 'https://example.com/podcast/ep5.mp3', 1920, 'Dr. Alisher Nazarov', 'health', ARRAY['mental_health', 'wellness', 'self_care'], 934)
ON CONFLICT DO NOTHING;

-- ── Research Projects ─────────────────────────────────────

INSERT INTO public.research_projects (title, description, lead_researcher, institution, status, ethics_approved, participation_criteria)
VALUES
  ('Nogironlar ta''limida sun''iy intellekt', 'AI texnologiyalarni inklyuziv ta''limda qo''llash tadqiqoti', 'Dr. Kamol Raximov', 'Toshkent Axborot Texnologiyalari Universiteti', 'active', true, 'Jismoniy nogironlikka ega 18-45 yosh oraliq'),
  ('Raqamli imkoniyatlar va nogironlik', 'O''zbekistonda raqamli imkoniyatlarga teng kirishni ta''minlash', 'Dr. Nigora Abdullayeva', 'O''zbekiston Fanlar Akademiyasi', 'recruiting', true, '16 yoshdan katta, internet foydalanuvchisi'),
  ('Inklyuziv shahar infratuzilmasi', 'Toshkent shahri inklyuziv infratuzilmasini baholash', 'Dr. Bobur Sharipov', 'Toshkent Arxitektura va Qurilish Instituti', 'active', true, 'Harakatlanish qiyinchiligi bor fuqarolar')
ON CONFLICT DO NOTHING;

-- ── Events ────────────────────────────────────────────────

INSERT INTO public.events (title, description, category, city, is_online, start_time, end_time, is_accessible, accessibility_features, status)
VALUES
  ('IMKON Tech Meetup', 'Texnologiya va nogironlik: yangi imkoniyatlar', 'technology', 'Toshkent', false, NOW() + INTERVAL '7 days', NOW() + INTERVAL '7 days' + INTERVAL '3 hours', true, ARRAY['wheelchair', 'sign_language', 'braille'], 'upcoming'),
  ('Onlayn Huquqiy Seminar', 'Nogironlar huquqlari: yangi qonunchilik', 'legal', 'Online', true, NOW() + INTERVAL '14 days', NOW() + INTERVAL '14 days' + INTERVAL '2 hours', true, ARRAY['captions', 'sign_language'], 'upcoming'),
  ('Hunarmandchilik Festivali', 'Nogironlar tomonidan yaratilgan san''at va hunarmandchilik asarlari ko''rgazmasi', 'cultural', 'Samarqand', false, NOW() + INTERVAL '21 days', NOW() + INTERVAL '22 days', true, ARRAY['wheelchair', 'audio_guide'], 'upcoming'),
  ('Ish Yarmarkasi — Inklyuziv Ish Beruvchilar', 'Nogironlarga ish beruvchi kompaniyalar bilan tanishuv', 'employment', 'Toshkent', false, NOW() + INTERVAL '10 days', NOW() + INTERVAL '10 days' + INTERVAL '6 hours', true, ARRAY['wheelchair', 'sign_language', 'parking'], 'upcoming')
ON CONFLICT DO NOTHING;

-- ── Platform Statistics ───────────────────────────────────

INSERT INTO public.platform_statistics (metric_name, metric_value, dimension, region, period)
VALUES
  ('total_users', 12543, 'overall', NULL, '2026-04'),
  ('active_users_monthly', 8921, 'overall', NULL, '2026-04'),
  ('courses_completed', 3456, 'education', NULL, '2026-04'),
  ('jobs_placed', 287, 'employment', NULL, '2026-04'),
  ('support_requests_resolved', 1892, 'social', NULL, '2026-04'),
  ('total_users', 4521, 'overall', 'Toshkent', '2026-04'),
  ('total_users', 2134, 'overall', 'Samarqand', '2026-04'),
  ('total_users', 1876, 'overall', 'Farg''ona', '2026-04'),
  ('total_users', 1543, 'overall', 'Buxoro', '2026-04'),
  ('total_users', 1234, 'overall', 'Xorazm', '2026-04'),
  ('total_users', 1235, 'overall', 'Boshqa', '2026-04'),
  ('time_bank_hours_exchanged', 4567, 'time_bank', NULL, '2026-04'),
  ('events_held', 23, 'events', NULL, '2026-04'),
  ('buddy_matches', 156, 'buddy', NULL, '2026-04'),
  ('donations_total_uzs', 45000000, 'foundation', NULL, '2026-04')
ON CONFLICT DO NOTHING;
