-- ════════════════════════════════════════════════════════════════════════════
-- IMKON Disability Platform — Catalog Seed Data (Uzbekistan-localized, DRAFT)
-- ────────────────────────────────────────────────────────────────────────────
-- Target schemas: culture, sports, tourism, housing, parenting,
--                 usl_translator, ar_navigation
--
-- All jsonb multilingual fields use the {"uz","ru","en"} shape.
-- Prices are in UZS (so'm). Phone numbers are organization-style only.
-- No real personal data. No invented external URLs (NULL preferred for video).
--
-- FK strategy:
--   * Tables with UNIQUE natural key (slug) -> INSERT ... ON CONFLICT DO NOTHING.
--   * Tables WITHOUT a unique natural key (culture.artists,
--     ar_navigation.buildings, ar_navigation.waypoints) -> explicit literal
--     UUIDs so child rows (artworks->artists, waypoints->buildings,
--     routes->waypoints) resolve deterministically inside the same script.
--   * culture.artworks.artist_id resolves via correlated subselect on the
--     artist's deterministic UUID (declared up-front in this file).
--
-- This whole file runs as ONE transaction. Re-runnable for slug-keyed tables;
-- UUID-keyed tables are guarded with NOT EXISTS to keep re-runs idempotent.
-- ════════════════════════════════════════════════════════════════════════════

BEGIN;

-- ════════════════════════════════════════════════════════════════════════════
-- CULTURE SCHEMA
-- ════════════════════════════════════════════════════════════════════════════

-- ── culture.artists (5) ─────────────────────────────────────────────────────
-- No unique natural key on this table; use deterministic UUIDs so artworks FK
-- (artworks.artist_id -> artists.id) resolves. Guarded by NOT EXISTS for re-runs.
INSERT INTO culture.artists (id, full_name, photo_url, art_form, disability_type, bio, website_url, social_links, artwork_count, award_count, exhibition_count, is_verified, created_at)
SELECT * FROM (VALUES
  ('a1000000-0000-4000-8000-000000000001'::uuid,
   'Dilnoza Karimova', NULL, 'miniature_painting', 'hearing',
   '{"uz":"Samarqandlik miniatyura rassomi. Sharq qo''lyozma san''ati an''analarini zamonaviy uslubda davom ettiradi. Eshitish qobiliyati cheklangan, ammo ranglar tili orqali boy hikoyalar yaratadi.","ru":"Художница-миниатюрист из Самарканда. Продолжает традиции восточного рукописного искусства в современном стиле. С нарушением слуха, но создаёт богатые истории языком цвета.","en":"Miniature painter from Samarkand. Continues the traditions of Eastern manuscript art in a contemporary style. Has a hearing impairment but creates rich narratives through the language of colour."}'::jsonb,
   NULL,
   '{"telegram":"@dilnoza_miniatura"}'::jsonb,
   3, 2, 4, TRUE, NOW()),

  ('a1000000-0000-4000-8000-000000000002'::uuid,
   'Sardor Yusupov', NULL, 'ceramics', 'mobility',
   '{"uz":"Rishtonlik kulol. Ota-bobolaridan meros qolgan ko''k sopol an''anasini saqlaydi. Aravachada harakatlanadi, ustaxonasi to''liq moslashtirilgan.","ru":"Гончар из Риштана. Хранит унаследованную от предков традицию синей керамики. Передвигается на коляске, его мастерская полностью адаптирована.","en":"Potter from Rishtan. Preserves the blue-ceramic tradition inherited from his ancestors. Uses a wheelchair; his workshop is fully adapted."}'::jsonb,
   NULL,
   '{"instagram":"rishton_kulol"}'::jsonb,
   2, 3, 5, TRUE, NOW()),

  ('a1000000-0000-4000-8000-000000000003'::uuid,
   'Maftuna To''xtayeva', NULL, 'suzani_embroidery', 'visual',
   '{"uz":"Buxorolik suzani ustasi. Ko''rish qobiliyati past, naqshlarni teginish va xotira orqali tikadi. An''anaviy gul va anor naqshlarini tiriltiradi.","ru":"Мастерица сюзане из Бухары. Слабовидящая, вышивает узоры на ощупь и по памяти. Возрождает традиционные цветочные и гранатовые орнаменты.","en":"Suzani embroidery master from Bukhara. Visually impaired, she embroiders patterns by touch and memory. She revives traditional floral and pomegranate motifs."}'::jsonb,
   NULL,
   '{"telegram":"@buxoro_suzani"}'::jsonb,
   2, 1, 3, TRUE, NOW()),

  ('a1000000-0000-4000-8000-000000000004'::uuid,
   'Jasur Abdullayev', NULL, 'woodcarving', 'cognitive',
   '{"uz":"Toshkentlik yog''och o''ymakorligi ustasi. Naqshin eshik va lavhalar yaratadi. Autizm spektri bilan yashaydi, ishida g''oyat aniqlik va sabr namoyon etadi.","ru":"Мастер резьбы по дереву из Ташкента. Создаёт резные двери и панно. Живёт с расстройством аутистического спектра, проявляя в работе исключительную точность и терпение.","en":"Woodcarving master from Tashkent. Creates carved doors and panels. Lives with autism spectrum disorder, showing exceptional precision and patience in his work."}'::jsonb,
   NULL,
   '{}'::jsonb,
   2, 0, 2, FALSE, NOW()),

  ('a1000000-0000-4000-8000-000000000005'::uuid,
   'Gulnora Rasulova', NULL, 'painting', NULL,
   '{"uz":"Toshkentlik zamonaviy rassom va inklyuziv san''at o''qituvchisi. Imkoniyati cheklangan yoshlar uchun bepul darslar o''tkazadi.","ru":"Современная художница и преподаватель инклюзивного искусства из Ташкента. Проводит бесплатные занятия для молодёжи с инвалидностью.","en":"Contemporary painter and inclusive-art teacher from Tashkent. Runs free classes for youth with disabilities."}'::jsonb,
   NULL,
   '{"instagram":"gulnora_art_studio"}'::jsonb,
   1, 4, 6, TRUE, NOW())
) AS v(id, full_name, photo_url, art_form, disability_type, bio, website_url, social_links, artwork_count, award_count, exhibition_count, is_verified, created_at)
WHERE NOT EXISTS (SELECT 1 FROM culture.artists a WHERE a.id = v.id);

-- ── culture.artworks (8) ────────────────────────────────────────────────────
-- artist_id FK resolves via the deterministic artist UUIDs above.
INSERT INTO culture.artworks (title, artist_id, medium, category, description, year_created, dimensions, image_url, thumbnail_url, price_uzs, is_for_sale, exhibition_history, accessibility_features, created_at)
SELECT * FROM (VALUES
  ('{"uz":"Registon tonggi","ru":"Утро Регистана","en":"Registan at Dawn"}'::jsonb,
   'a1000000-0000-4000-8000-000000000001'::uuid, 'gouache_on_paper', 'miniature',
   '{"uz":"Samarqand Registonining tong yog''dusidagi miniatyura tasviri.","ru":"Миниатюрное изображение самаркандского Регистана в утреннем свете.","en":"A miniature depiction of Samarkand''s Registan in morning light."}'::jsonb,
   2023, '30x40 cm', NULL, NULL, 4500000, TRUE,
   '{"shows":[{"name":{"uz":"Sharq miniatyurasi ko''rgazmasi","ru":"Выставка восточной миниатюры","en":"Eastern Miniature Exhibition"},"year":2023,"city":"Samarqand"}]}'::jsonb,
   '{"has_tactile_version":false,"has_audio_description":true,"audio_languages":["uz","ru"]}'::jsonb, NOW()),

  ('{"uz":"Anor gullari","ru":"Цветы граната","en":"Pomegranate Blossoms"}'::jsonb,
   'a1000000-0000-4000-8000-000000000001'::uuid, 'natural_pigment', 'miniature',
   '{"uz":"An''anaviy anor naqshlari asosida yaratilgan miniatyura.","ru":"Миниатюра на основе традиционных гранатовых орнаментов.","en":"A miniature based on traditional pomegranate ornaments."}'::jsonb,
   2022, '25x35 cm', NULL, NULL, 3200000, TRUE,
   '{"shows":[]}'::jsonb,
   '{"has_tactile_version":false,"has_audio_description":true,"audio_languages":["uz"]}'::jsonb, NOW()),

  ('{"uz":"Ko''k kosa","ru":"Синяя пиала","en":"Blue Bowl"}'::jsonb,
   'a1000000-0000-4000-8000-000000000002'::uuid, 'glazed_ceramic', 'ceramics',
   '{"uz":"Rishton ko''k sopolining klassik namunasi, qo''lda bo''yalgan.","ru":"Классический образец риштанской синей керамики, расписан вручную.","en":"A classic example of Rishtan blue ceramics, hand-painted."}'::jsonb,
   2024, '12x22 cm', NULL, NULL, 850000, TRUE,
   '{"shows":[{"name":{"uz":"Hunarmandlar bozori","ru":"Базар ремесленников","en":"Artisans'' Bazaar"},"year":2024,"city":"Toshkent"}]}'::jsonb,
   '{"has_tactile_version":true,"has_audio_description":false}'::jsonb, NOW()),

  ('{"uz":"Lagan — bahor","ru":"Ляган — Весна","en":"Lagan — Spring"}'::jsonb,
   'a1000000-0000-4000-8000-000000000002'::uuid, 'glazed_ceramic', 'ceramics',
   '{"uz":"Bahor naqshlari bilan bezatilgan katta lagan.","ru":"Большой ляган, украшенный весенними узорами.","en":"A large lagan plate decorated with spring motifs."}'::jsonb,
   2023, '45 cm', NULL, NULL, 1400000, TRUE,
   '{"shows":[]}'::jsonb,
   '{"has_tactile_version":true,"has_audio_description":false}'::jsonb, NOW()),

  ('{"uz":"Bahor suzanisi","ru":"Весеннее сюзане","en":"Spring Suzani"}'::jsonb,
   'a1000000-0000-4000-8000-000000000003'::uuid, 'silk_on_cotton', 'textile',
   '{"uz":"Buxoro uslubidagi qo''lda tikilgan suzani, gul va anor naqshlari.","ru":"Сюзане ручной вышивки в бухарском стиле, узоры цветов и граната.","en":"Hand-embroidered suzani in Bukhara style, with floral and pomegranate motifs."}'::jsonb,
   2024, '180x220 cm', NULL, NULL, 6800000, TRUE,
   '{"shows":[{"name":{"uz":"Ipak yo''li san''ati","ru":"Искусство Шёлкового пути","en":"Silk Road Art"},"year":2024,"city":"Buxoro"}]}'::jsonb,
   '{"has_tactile_version":true,"has_audio_description":true,"audio_languages":["uz","ru"]}'::jsonb, NOW()),

  ('{"uz":"Anor bog''i","ru":"Гранатовый сад","en":"Pomegranate Garden"}'::jsonb,
   'a1000000-0000-4000-8000-000000000003'::uuid, 'silk_on_cotton', 'textile',
   '{"uz":"Anor daraxtlari tasvirlangan kichik devor suzanisi.","ru":"Небольшое настенное сюзане с изображением гранатовых деревьев.","en":"A small wall suzani depicting pomegranate trees."}'::jsonb,
   2023, '90x120 cm', NULL, NULL, 2900000, TRUE,
   '{"shows":[]}'::jsonb,
   '{"has_tactile_version":true,"has_audio_description":false}'::jsonb, NOW()),

  ('{"uz":"Naqshin eshik","ru":"Резная дверь","en":"Carved Door"}'::jsonb,
   'a1000000-0000-4000-8000-000000000004'::uuid, 'carved_walnut', 'woodwork',
   '{"uz":"An''anaviy islimiy naqshlar bilan bezatilgan yong''oq yog''ochidan eshik.","ru":"Дверь из орехового дерева с традиционным растительным орнаментом ислими.","en":"A walnut door decorated with traditional islimi vegetal patterns."}'::jsonb,
   2024, '210x90 cm', NULL, NULL, 12000000, FALSE,
   '{"shows":[{"name":{"uz":"Yog''och san''ati festivali","ru":"Фестиваль искусства резьбы","en":"Woodcraft Festival"},"year":2024,"city":"Toshkent"}]}'::jsonb,
   '{"has_tactile_version":true,"has_audio_description":false}'::jsonb, NOW()),

  ('{"uz":"Umid daraxti","ru":"Древо надежды","en":"Tree of Hope"}'::jsonb,
   'a1000000-0000-4000-8000-000000000005'::uuid, 'acrylic_on_canvas', 'painting',
   '{"uz":"Inklyuziv ustaxona o''quvchilari bilan birga yaratilgan kollektiv asar.","ru":"Коллективная работа, созданная вместе с учениками инклюзивной мастерской.","en":"A collective work created together with students of an inclusive workshop."}'::jsonb,
   2024, '100x150 cm', NULL, NULL, NULL, FALSE,
   '{"shows":[{"name":{"uz":"Imkoniyatlar san''ati","ru":"Искусство возможностей","en":"Art of Possibilities"},"year":2024,"city":"Toshkent"}]}'::jsonb,
   '{"has_tactile_version":false,"has_audio_description":true,"audio_languages":["uz","ru","en"]}'::jsonb, NOW())
) AS v(title, artist_id, medium, category, description, year_created, dimensions, image_url, thumbnail_url, price_uzs, is_for_sale, exhibition_history, accessibility_features, created_at)
WHERE NOT EXISTS (
  SELECT 1 FROM culture.artworks aw
  WHERE aw.title->>'en' = v.title->>'en' AND aw.artist_id = v.artist_id
);

-- ── culture.events (4 upcoming) ─────────────────────────────────────────────
INSERT INTO culture.events (slug, name, description, event_type, start_at, end_at, location, latitude, longitude, venue_name, is_free, ticket_price_uzs, ticket_url, accessibility_features, has_sign_language, has_audio_description, has_braille_program, has_wheelchair_access, has_quiet_room, has_loop_system, organizer, contact_info, images, max_capacity, registered_count, created_at)
VALUES
  ('inklyuziv-tasviriy-sanat-korgazmasi-2026',
   '{"uz":"Inklyuziv tasviriy san''at ko''rgazmasi","ru":"Выставка инклюзивного изобразительного искусства","en":"Inclusive Visual Art Exhibition"}'::jsonb,
   '{"uz":"Imkoniyati cheklangan rassomlar asarlari ko''rgazmasi. Surdo-tarjimon va audio-tavsif xizmatlari mavjud.","ru":"Выставка работ художников с инвалидностью. Доступны услуги сурдоперевода и аудиоописания.","en":"An exhibition of works by artists with disabilities. Sign-language interpretation and audio description are available."}'::jsonb,
   'exhibition', NOW() + INTERVAL '18 days', NOW() + INTERVAL '32 days',
   'Toshkent', 41.3111000, 69.2797000, 'O''zbekiston davlat san''at muzeyi',
   TRUE, NULL, NULL,
   ARRAY['wheelchair_access','sign_language','audio_description','tactile_exhibits','quiet_room'],
   TRUE, TRUE, TRUE, TRUE, TRUE, FALSE,
   'IMKON Madaniyat markazi',
   '{"phone":"+998712024455","email":"madaniyat@imkon.uz"}'::jsonb,
   NULL, 200, 0, NOW()),

  ('jjor-tili-teatr-kechasi-2026',
   '{"uz":"Imo-ishora tilida teatr kechasi","ru":"Театральный вечер на жестовом языке","en":"Sign-Language Theatre Night"}'::jsonb,
   '{"uz":"Eshitish qobiliyati cheklangan tomoshabinlar uchun imo-ishora tilidagi spektakl.","ru":"Спектакль на жестовом языке для зрителей с нарушением слуха.","en":"A theatrical performance in sign language for deaf and hard-of-hearing audiences."}'::jsonb,
   'theatre', NOW() + INTERVAL '25 days', NOW() + INTERVAL '25 days' + INTERVAL '2 hours',
   'Toshkent', 41.3110000, 69.2400000, 'Yosh tomoshabinlar teatri',
   FALSE, 35000, NULL,
   ARRAY['wheelchair_access','sign_language','loop_system','reserved_seating'],
   TRUE, FALSE, FALSE, TRUE, FALSE, TRUE,
   'IMKON Madaniyat markazi',
   '{"phone":"+998712024455","email":"teatr@imkon.uz"}'::jsonb,
   NULL, 120, 0, NOW()),

  ('buxoro-hunarmandlar-festivali-2026',
   '{"uz":"Buxoro hunarmandlar festivali","ru":"Фестиваль ремесленников Бухары","en":"Bukhara Artisans Festival"}'::jsonb,
   '{"uz":"An''anaviy hunarmandchilik festivali. Aravacha yo''laklari va dam olish maydonchalari bilan jihozlangan.","ru":"Фестиваль традиционных ремёсел. Оборудован пандусами и зонами отдыха.","en":"A traditional crafts festival, equipped with wheelchair ramps and rest areas."}'::jsonb,
   'festival', NOW() + INTERVAL '40 days', NOW() + INTERVAL '43 days',
   'Buxoro', 39.7747000, 64.4286000, 'Lyabi-Hauz maydoni',
   TRUE, NULL, NULL,
   ARRAY['wheelchair_access','rest_areas','accessible_toilets'],
   FALSE, FALSE, FALSE, TRUE, TRUE, FALSE,
   'Buxoro viloyat madaniyat boshqarmasi',
   '{"phone":"+998652234567","email":"info@buxoro-festival.uz"}'::jsonb,
   NULL, 1000, 0, NOW()),

  ('inklyuziv-musiqa-konserti-2026',
   '{"uz":"Inklyuziv musiqa konserti","ru":"Инклюзивный музыкальный концерт","en":"Inclusive Music Concert"}'::jsonb,
   '{"uz":"Maxsus ehtiyojli musiqachilar ishtirokidagi konsert. Sokin xona va induksion halqa tizimi mavjud.","ru":"Концерт с участием музыкантов с особыми потребностями. Имеются тихая комната и индукционная петля.","en":"A concert featuring musicians with special needs. A quiet room and an induction loop system are available."}'::jsonb,
   'concert', NOW() + INTERVAL '55 days', NOW() + INTERVAL '55 days' + INTERVAL '3 hours',
   'Toshkent', 41.3050000, 69.2680000, 'Turkiston saroyi',
   FALSE, 50000, NULL,
   ARRAY['wheelchair_access','quiet_room','loop_system','sign_language'],
   TRUE, FALSE, FALSE, TRUE, TRUE, TRUE,
   'IMKON Madaniyat markazi',
   '{"phone":"+998712024455","email":"konsert@imkon.uz"}'::jsonb,
   NULL, 500, 0, NOW())
ON CONFLICT (slug) DO NOTHING;

-- ── culture.films (4, with a11y flags) ──────────────────────────────────────
INSERT INTO culture.films (title, director, year, genre, duration_minutes, description, poster_url, stream_url, rating, has_subtitles, has_audio_description, has_sign_language, has_open_captions, subtitle_languages, content_warnings, created_at)
VALUES
  ('{"uz":"Tilla makon","ru":"Золотой край","en":"Golden Land"}'::jsonb,
   'Zulfiqor Musoqov', 2022, 'drama', 105,
   '{"uz":"O''zbek qishlog''i hayoti haqida hujjatli-badiiy film. To''liq subtitr va audio-tavsif bilan.","ru":"Художественно-документальный фильм о жизни узбекского села. С полными субтитрами и аудиоописанием.","en":"A docu-drama about life in an Uzbek village. With full subtitles and audio description."}'::jsonb,
   NULL, NULL, 4.50, TRUE, TRUE, FALSE, TRUE,
   ARRAY['uz','ru','en'], ARRAY['mild_distress'], NOW()),

  ('{"uz":"Sukunat ovozi","ru":"Голос тишины","en":"Voice of Silence"}'::jsonb,
   'Ayub Shahobiddinov', 2021, 'drama', 92,
   '{"uz":"Eshitmaydigan yosh musiqachi haqida film. Imo-ishora tilida ham namoyish etiladi.","ru":"Фильм о молодом глухом музыканте. Также демонстрируется с жестовым языком.","en":"A film about a young deaf musician. Also presented with sign-language interpretation."}'::jsonb,
   NULL, NULL, 4.70, TRUE, FALSE, TRUE, TRUE,
   ARRAY['uz','ru'], ARRAY[]::text[], NOW()),

  ('{"uz":"Yangi yo''l","ru":"Новая дорога","en":"A New Road"}'::jsonb,
   'Nodir Saidov', 2023, 'documentary', 78,
   '{"uz":"Imkoniyati cheklangan sportchilar haqida hujjatli film. Audio-tavsif mavjud.","ru":"Документальный фильм о спортсменах с инвалидностью. Имеется аудиоописание.","en":"A documentary about athletes with disabilities. Audio description is available."}'::jsonb,
   NULL, NULL, 4.30, TRUE, TRUE, FALSE, FALSE,
   ARRAY['uz','ru','en'], ARRAY[]::text[], NOW()),

  ('{"uz":"Onam qo''li","ru":"Руки матери","en":"Mother''s Hands"}'::jsonb,
   'Yolqin Tuychiyev', 2020, 'family', 88,
   '{"uz":"Maxsus bolasini tarbiyalayotgan ona haqida samimiy hikoya. Sodda til subtitrlari bilan.","ru":"Тёплая история о матери, воспитывающей ребёнка с особенностями. С субтитрами на простом языке.","en":"A warm story about a mother raising a child with special needs. With easy-language subtitles."}'::jsonb,
   NULL, NULL, 4.60, TRUE, TRUE, FALSE, TRUE,
   ARRAY['uz','ru'], ARRAY['emotional_themes'], NOW());

-- ── culture.virtual_tours (3) ───────────────────────────────────────────────
INSERT INTO culture.virtual_tours (museum_name, location, description, tour_url, thumbnail_url, duration_minutes, features, languages, has_3d_tour, has_audio_guide, has_braille_catalog, artifact_count, tour_count, rating, created_at)
VALUES
  ('{"uz":"Registon majmuasi — virtual sayohat","ru":"Комплекс Регистан — виртуальный тур","en":"Registan Ensemble — Virtual Tour"}'::jsonb,
   'Samarqand',
   '{"uz":"Samarqand Registonidagi uchta madrasaning 360 graduslik virtual sayohati. Audio-yo''riqnoma uch tilda.","ru":"360-градусный виртуальный тур по трём медресе самаркандского Регистана. Аудиогид на трёх языках.","en":"A 360-degree virtual tour of the three madrasahs of Samarkand''s Registan. Audio guide in three languages."}'::jsonb,
   NULL, NULL, 35, ARRAY['360_view','zoom','narrated'], ARRAY['uz','ru','en'],
   TRUE, TRUE, FALSE, 48, 3, 4.80, NOW()),

  ('{"uz":"Ichan-Qal''a — virtual sayohat","ru":"Ичан-Кала — виртуальный тур","en":"Itchan Kala — Virtual Tour"}'::jsonb,
   'Xiva',
   '{"uz":"Xiva ichki shahri Ichan-Qal''aning virtual sayohati. Ko''rish qobiliyati cheklanganlar uchun audio-yo''riqnoma.","ru":"Виртуальный тур по внутреннему городу Хивы Ичан-Кала. Аудиогид для слабовидящих.","en":"A virtual tour of Khiva''s inner city, Itchan Kala. Audio guide for visually impaired visitors."}'::jsonb,
   NULL, NULL, 42, ARRAY['360_view','narrated','map'], ARRAY['uz','ru','en'],
   TRUE, TRUE, TRUE, 36, 2, 4.70, NOW()),

  ('{"uz":"Toshkent muzeylari — virtual sayohat","ru":"Музеи Ташкента — виртуальный тур","en":"Tashkent Museums — Virtual Tour"}'::jsonb,
   'Toshkent',
   '{"uz":"O''zbekiston davlat san''at muzeyi va Amir Temur muzeyining birlashtirilgan virtual sayohati.","ru":"Объединённый виртуальный тур по Государственному музею искусств Узбекистана и музею Амира Темура.","en":"A combined virtual tour of the State Art Museum of Uzbekistan and the Amir Temur Museum."}'::jsonb,
   NULL, NULL, 28, ARRAY['360_view','zoom','narrated'], ARRAY['uz','ru','en'],
   TRUE, TRUE, FALSE, 120, 2, 4.50, NOW());

-- ── culture.workshops (4) ───────────────────────────────────────────────────
INSERT INTO culture.workshops (title, trainer_name, description, art_form, location, is_online, schedule, time_slot, duration_minutes, max_participants, current_enrolled, is_free, price_uzs, suitable_disabilities, adaptive_tools_provided, created_at)
VALUES
  ('{"uz":"Sopol yasash ustaxonasi","ru":"Мастерская гончарного дела","en":"Pottery Workshop"}'::jsonb,
   'Sardor Yusupov',
   '{"uz":"Aravacha foydalanuvchilar uchun moslashtirilgan kulolchilik darslari.","ru":"Адаптированные уроки гончарного дела для пользователей колясок.","en":"Pottery classes adapted for wheelchair users."}'::jsonb,
   'ceramics', 'Rishton', FALSE, 'Har shanba', '10:00-12:00', 120, 8, 0,
   FALSE, 150000, ARRAY['mobility','hearing'], TRUE, NOW()),

  ('{"uz":"Suzani tikish darslari","ru":"Уроки вышивки сюзане","en":"Suzani Embroidery Classes"}'::jsonb,
   'Maftuna To''xtayeva',
   '{"uz":"Ko''rish qobiliyati cheklanganlar uchun teginishga asoslangan suzani tikish darslari.","ru":"Уроки вышивки сюзане на основе осязания для слабовидящих.","en":"Touch-based suzani embroidery classes for visually impaired learners."}'::jsonb,
   'textile', 'Buxoro', FALSE, 'Seshanba, Payshanba', '14:00-16:00', 120, 6, 0,
   TRUE, NULL, ARRAY['visual'], TRUE, NOW()),

  ('{"uz":"Onlayn rangtasvir darsi","ru":"Онлайн-урок живописи","en":"Online Painting Class"}'::jsonb,
   'Gulnora Rasulova',
   '{"uz":"Uydan chiqa olmaydigan ishtirokchilar uchun onlayn inklyuziv rangtasvir darslari.","ru":"Онлайн-уроки инклюзивной живописи для участников, не выходящих из дома.","en":"Online inclusive painting classes for participants who cannot leave home."}'::jsonb,
   'painting', NULL, TRUE, 'Har juma', '17:00-18:30', 90, 15, 0,
   TRUE, NULL, ARRAY['mobility','chronic_illness','cognitive'], FALSE, NOW()),

  ('{"uz":"Yog''och o''ymakorligi asoslari","ru":"Основы резьбы по дереву","en":"Woodcarving Basics"}'::jsonb,
   'Jasur Abdullayev',
   '{"uz":"Sokin muhitda, sodda yo''riqnomalar bilan yog''och o''ymakorligi asoslari.","ru":"Основы резьбы по дереву в тихой обстановке с простыми инструкциями.","en":"Woodcarving basics in a calm environment with simple instructions."}'::jsonb,
   'woodwork', 'Toshkent', FALSE, 'Chorshanba', '11:00-13:00', 120, 5, 0,
   FALSE, 100000, ARRAY['cognitive','hearing'], TRUE, NOW());

-- ════════════════════════════════════════════════════════════════════════════
-- SPORTS SCHEMA
-- ════════════════════════════════════════════════════════════════════════════

-- ── sports.activities (6 adaptive sports) ───────────────────────────────────
INSERT INTO sports.activities (slug, name, category, description_md, benefits, adaptations, equipment_required, equipment_optional, skill_levels, is_paralympic, is_competitive, suitable_for_disabilities, popularity_score, created_at)
VALUES
  ('para-suzish',
   '{"uz":"Paralimpiya suzishi","ru":"Паралимпийское плавание","en":"Para Swimming"}'::jsonb,
   'aquatic',
   '{"uz":"Turli imkoniyati cheklanganlik turlari uchun moslashtirilgan suzish sporti.","ru":"Плавание, адаптированное для различных видов инвалидности.","en":"Swimming adapted for various types of disability."}'::jsonb,
   '{"uz":["Yurak-qon tomir tizimini mustahkamlaydi","Bo''g''imlarga yuk tushirmaydi"],"ru":["Укрепляет сердечно-сосудистую систему","Не нагружает суставы"],"en":["Strengthens the cardiovascular system","Low joint impact"]}'::jsonb,
   '{"uz":"Maxsus start platformalari va suzish moslamalari ishlatiladi.","ru":"Используются специальные стартовые платформы и плавательные приспособления.","en":"Special starting platforms and flotation aids are used."}'::jsonb,
   '{"uz":["Suzish kostyumi","Suzish ko''zoynagi"],"ru":["Купальный костюм","Очки для плавания"],"en":["Swimsuit","Swimming goggles"]}'::jsonb,
   '{"uz":["Suzish taxtasi"],"ru":["Доска для плавания"],"en":["Kickboard"]}'::jsonb,
   '{"levels":["beginner","intermediate","advanced","competitive"]}'::jsonb,
   TRUE, TRUE, ARRAY['mobility','visual','amputation','cerebral_palsy'], 85, NOW()),

  ('aravachada-basketbol',
   '{"uz":"Aravachada basketbol","ru":"Баскетбол на колясках","en":"Wheelchair Basketball"}'::jsonb,
   'team',
   '{"uz":"Sport aravachalarida o''ynaladigan jamoaviy basketbol.","ru":"Командный баскетбол на спортивных колясках.","en":"Team basketball played in sports wheelchairs."}'::jsonb,
   '{"uz":["Yuqori tana kuchini oshiradi","Jamoaviy ishlash ko''nikmasi"],"ru":["Развивает силу верхней части тела","Навыки командной работы"],"en":["Builds upper-body strength","Teamwork skills"]}'::jsonb,
   '{"uz":"Maxsus sport aravachalari, savat balandligi standart bo''yicha.","ru":"Специальные спортивные коляски, высота кольца по стандарту.","en":"Special sports wheelchairs; hoop at standard height."}'::jsonb,
   '{"uz":["Sport aravachasi","Basketbol to''pi"],"ru":["Спортивная коляска","Баскетбольный мяч"],"en":["Sports wheelchair","Basketball"]}'::jsonb,
   '{"uz":["Qo''lqop","Tana himoyasi"],"ru":["Перчатки","Защита корпуса"],"en":["Gloves","Body protection"]}'::jsonb,
   '{"levels":["beginner","intermediate","competitive"]}'::jsonb,
   TRUE, TRUE, ARRAY['mobility','amputation','spinal_cord_injury'], 78, NOW()),

  ('golbol',
   '{"uz":"Golbol","ru":"Голбол","en":"Goalball"}'::jsonb,
   'team',
   '{"uz":"Ko''rish qobiliyati cheklanganlar uchun maxsus jamoaviy sport turi. Ovozli to''p ishlatiladi.","ru":"Командный вид спорта для незрячих. Используется мяч со звуком.","en":"A team sport for blind and visually impaired players, using a ball with a bell inside."}'::jsonb,
   '{"uz":["Eshitish va makonni his qilishni rivojlantiradi"],"ru":["Развивает слух и пространственное восприятие"],"en":["Develops hearing and spatial awareness"]}'::jsonb,
   '{"uz":"Barcha o''yinchilar ko''z bog''ich taqadi, to''p ichida jiringlash mavjud.","ru":"Все игроки надевают повязки на глаза, в мяче — бубенцы.","en":"All players wear eyeshades; the ball contains bells."}'::jsonb,
   '{"uz":["Ovozli to''p","Ko''z bog''ich"],"ru":["Звуковой мяч","Повязка на глаза"],"en":["Bell ball","Eyeshades"]}'::jsonb,
   '{"uz":["Tizza himoyasi"],"ru":["Наколенники"],"en":["Knee pads"]}'::jsonb,
   '{"levels":["beginner","intermediate","competitive"]}'::jsonb,
   TRUE, TRUE, ARRAY['visual'], 62, NOW()),

  ('para-atletika',
   '{"uz":"Paralimpiya atletikasi","ru":"Паралимпийская лёгкая атлетика","en":"Para Athletics"}'::jsonb,
   'athletics',
   '{"uz":"Yugurish, sakrash va uloqtirish bo''yicha moslashtirilgan yengil atletika.","ru":"Адаптированная лёгкая атлетика: бег, прыжки и метания.","en":"Adapted track and field: running, jumping and throwing."}'::jsonb,
   '{"uz":["Chidamlilik va tezlikni oshiradi"],"ru":["Развивает выносливость и скорость"],"en":["Improves endurance and speed"]}'::jsonb,
   '{"uz":"Yugurish aravachalari, protezlar va yo''lboshchi yuguruvchilar ishlatiladi.","ru":"Используются беговые коляски, протезы и бегуны-лидеры.","en":"Racing wheelchairs, prosthetics and guide runners are used."}'::jsonb,
   '{"uz":["Sport kiyimi","Yugurish oyoq kiyimi"],"ru":["Спортивная одежда","Беговая обувь"],"en":["Sportswear","Running shoes"]}'::jsonb,
   '{"uz":["Yugurish aravachasi","Protez"],"ru":["Беговая коляска","Протез"],"en":["Racing wheelchair","Prosthetic"]}'::jsonb,
   '{"levels":["beginner","intermediate","advanced","competitive"]}'::jsonb,
   TRUE, TRUE, ARRAY['mobility','visual','amputation','cerebral_palsy'], 71, NOW()),

  ('otirib-voleybol',
   '{"uz":"O''tirib voleybol","ru":"Волейбол сидя","en":"Sitting Volleyball"}'::jsonb,
   'team',
   '{"uz":"Polda o''tirgan holda o''ynaladigan voleybol. Tor maydon va past to''r ishlatiladi.","ru":"Волейбол сидя на полу. Используются меньшая площадка и низкая сетка.","en":"Volleyball played while seated on the floor, using a smaller court and a lower net."}'::jsonb,
   '{"uz":["Tana muvozanati va reaksiyani yaxshilaydi"],"ru":["Улучшает баланс корпуса и реакцию"],"en":["Improves core balance and reaction"]}'::jsonb,
   '{"uz":"O''yinchilar to''p urganda dumba polga tegib turishi shart.","ru":"При ударе по мячу таз игрока должен касаться пола.","en":"A player''s pelvis must stay in contact with the floor when contacting the ball."}'::jsonb,
   '{"uz":["Voleybol to''pi","Past to''r"],"ru":["Волейбольный мяч","Низкая сетка"],"en":["Volleyball","Low net"]}'::jsonb,
   '{"uz":["Tirsak himoyasi"],"ru":["Налокотники"],"en":["Elbow pads"]}'::jsonb,
   '{"levels":["beginner","intermediate","competitive"]}'::jsonb,
   TRUE, TRUE, ARRAY['mobility','amputation','cerebral_palsy'], 58, NOW()),

  ('para-shaxmat',
   '{"uz":"Paralimpiya shaxmati","ru":"Паралимпийские шахматы","en":"Para Chess"}'::jsonb,
   'mind',
   '{"uz":"Imkoniyati cheklanganlar uchun moslashtirilgan shaxmat. Brayl va ovozli taxtalar mavjud.","ru":"Шахматы, адаптированные для людей с инвалидностью. Доступны доски Брайля и озвученные доски.","en":"Chess adapted for people with disabilities. Braille and talking boards are available."}'::jsonb,
   '{"uz":["Tafakkur va konsentratsiyani rivojlantiradi"],"ru":["Развивает мышление и концентрацию"],"en":["Develops thinking and concentration"]}'::jsonb,
   '{"uz":"Brayl shaxmat taxtasi, magnitli donalar va e''lon qiluvchi yordamchi ishlatiladi.","ru":"Используются шахматная доска Брайля, магнитные фигуры и помощник-диктор.","en":"A Braille chessboard, magnetic pieces and an announcing assistant are used."}'::jsonb,
   '{"uz":["Shaxmat taxtasi","Soat"],"ru":["Шахматная доска","Часы"],"en":["Chessboard","Clock"]}'::jsonb,
   '{"uz":["Brayl taxta"],"ru":["Доска Брайля"],"en":["Braille board"]}'::jsonb,
   '{"levels":["beginner","intermediate","advanced","competitive"]}'::jsonb,
   FALSE, TRUE, ARRAY['visual','mobility','cognitive'], 49, NOW())
ON CONFLICT (slug) DO NOTHING;

-- ── sports.trainers (4) ─────────────────────────────────────────────────────
-- activities_coached references sports.activities.id via subselect on slug.
INSERT INTO sports.trainers (full_name, photo_url, bio, specializations, certifications, paralympic_credentials, years_experience, disabilities_experience, activities_coached, languages, coaching_philosophy, notable_clients, pricing, availability_schedule, offers_online, offers_in_person, location, latitude, longitude, rating, review_count, sessions_completed, verified, created_at)
VALUES
  ('Bekzod Rahimov', NULL,
   '{"uz":"Paralimpiya suzishi bo''yicha milliy darajadagi murabbiy.","ru":"Тренер национального уровня по паралимпийскому плаванию.","en":"National-level para-swimming coach."}'::jsonb,
   '{"uz":["Para suzish","Suvda reabilitatsiya"],"ru":["Параплавание","Водная реабилитация"],"en":["Para swimming","Aquatic rehabilitation"]}'::jsonb,
   '{"items":[{"name":{"uz":"Milliy suzish murabbiyi sertifikati","ru":"Сертификат национального тренера по плаванию","en":"National Swimming Coach Certificate"},"year":2018}]}'::jsonb,
   '{"level":"national","since":2019}'::jsonb,
   9, ARRAY['mobility','visual','amputation'],
   ARRAY(SELECT id FROM sports.activities WHERE slug = 'para-suzish'),
   ARRAY['uz','ru'],
   'Har bir sportchining imkoniyatiga moslashish',
   '{"items":[]}'::jsonb,
   '{"per_session_uzs":120000,"per_month_uzs":900000}'::jsonb,
   '{"days":["mon","wed","fri"],"hours":"09:00-15:00"}'::jsonb,
   FALSE, TRUE, 'Toshkent', 41.3110000, 69.2790000, 4.80, 24, 320, TRUE, NOW()),

  ('Nilufar Sodiqova', NULL,
   '{"uz":"Aravachada basketbol va o''tirib voleybol murabbiyi.","ru":"Тренер по баскетболу на колясках и волейболу сидя.","en":"Coach for wheelchair basketball and sitting volleyball."}'::jsonb,
   '{"uz":["Aravachada basketbol","O''tirib voleybol"],"ru":["Баскетбол на колясках","Волейбол сидя"],"en":["Wheelchair basketball","Sitting volleyball"]}'::jsonb,
   '{"items":[{"name":{"uz":"Jamoaviy sport murabbiyi sertifikati","ru":"Сертификат тренера командных видов спорта","en":"Team Sports Coaching Certificate"},"year":2020}]}'::jsonb,
   '{"level":"regional","since":2020}'::jsonb,
   7, ARRAY['mobility','amputation','spinal_cord_injury'],
   ARRAY(SELECT id FROM sports.activities WHERE slug IN ('aravachada-basketbol','otirib-voleybol')),
   ARRAY['uz','ru','en'],
   'Jamoa ruhi va o''zaro qo''llab-quvvatlash',
   '{"items":[]}'::jsonb,
   '{"per_session_uzs":100000,"per_month_uzs":750000}'::jsonb,
   '{"days":["tue","thu","sat"],"hours":"14:00-19:00"}'::jsonb,
   FALSE, TRUE, 'Samarqand', 39.6542000, 66.9597000, 4.70, 18, 210, TRUE, NOW()),

  ('Akmal Tursunov', NULL,
   '{"uz":"Golbol va para-atletika bo''yicha murabbiy. O''zi ham ko''rish qobiliyati cheklangan.","ru":"Тренер по голболу и параатлетике. Сам с нарушением зрения.","en":"Coach for goalball and para athletics. He himself has a visual impairment."}'::jsonb,
   '{"uz":["Golbol","Para atletika"],"ru":["Голбол","Параатлетика"],"en":["Goalball","Para athletics"]}'::jsonb,
   '{"items":[{"name":{"uz":"Adaptiv sport instruktori","ru":"Инструктор адаптивного спорта","en":"Adaptive Sport Instructor"},"year":2017}]}'::jsonb,
   '{"level":"national","since":2018}'::jsonb,
   8, ARRAY['visual'],
   ARRAY(SELECT id FROM sports.activities WHERE slug IN ('golbol','para-atletika')),
   ARRAY['uz','ru'],
   'Har bir mashg''ulot — yangi imkoniyat',
   '{"items":[]}'::jsonb,
   '{"per_session_uzs":90000,"per_month_uzs":700000}'::jsonb,
   '{"days":["mon","tue","thu"],"hours":"10:00-16:00"}'::jsonb,
   TRUE, TRUE, 'Toshkent', 41.2995000, 69.2401000, 4.90, 31, 410, TRUE, NOW()),

  ('Sevara Yo''ldosheva', NULL,
   '{"uz":"Para-shaxmat va aqliy sport murabbiyi.","ru":"Тренер по парашахматам и интеллектуальному спорту.","en":"Coach for para chess and mind sports."}'::jsonb,
   '{"uz":["Para shaxmat","Aqliy mashqlar"],"ru":["Парашахматы","Когнитивные упражнения"],"en":["Para chess","Cognitive exercises"]}'::jsonb,
   '{"items":[{"name":{"uz":"Shaxmat bo''yicha murabbiy sertifikati","ru":"Сертификат тренера по шахматам","en":"Chess Coaching Certificate"},"year":2016}]}'::jsonb,
   '{"level":"regional","since":2019}'::jsonb,
   10, ARRAY['visual','mobility','cognitive'],
   ARRAY(SELECT id FROM sports.activities WHERE slug = 'para-shaxmat'),
   ARRAY['uz','ru','en'],
   'Sabr, strategiya va o''ziga ishonch',
   '{"items":[]}'::jsonb,
   '{"per_session_uzs":80000,"per_month_uzs":600000}'::jsonb,
   '{"days":["wed","fri","sun"],"hours":"11:00-18:00"}'::jsonb,
   TRUE, TRUE, 'Buxoro', 39.7680000, 64.4210000, 4.60, 14, 180, TRUE, NOW());

-- ── sports.programs (4) ─────────────────────────────────────────────────────
-- activities_covered references sports.activities.id via subselect on slug.
INSERT INTO sports.programs (slug, name, description, target_goal, duration_weeks, difficulty_level, activities_covered, requirements, medical_clearance_required, weekly_structure, videos, is_free, price_uzs, enrollment_count, completion_rate, rating, created_at)
VALUES
  ('para-suzish-boshlangich',
   '{"uz":"Para suzish — boshlang''ich kurs","ru":"Параплавание — начальный курс","en":"Para Swimming — Beginner Course"}'::jsonb,
   '{"uz":"Suzishni endi boshlayotganlar uchun 8 haftalik xavfsiz dastur.","ru":"8-недельная безопасная программа для начинающих пловцов.","en":"An 8-week safe program for beginner swimmers."}'::jsonb,
   'water_confidence', 8, 'beginner',
   ARRAY(SELECT id FROM sports.activities WHERE slug = 'para-suzish'),
   '{"uz":["Shifokor ruxsati"],"ru":["Разрешение врача"],"en":["Doctor''s clearance"]}'::jsonb,
   TRUE,
   '{"weeks":[{"week":1,"focus":{"uz":"Suvga moslashish","ru":"Адаптация к воде","en":"Water adaptation"}}]}'::jsonb,
   '{"items":[]}'::jsonb,
   TRUE, NULL, 0, NULL, NULL, NOW()),

  ('aravachada-basketbol-jamoa',
   '{"uz":"Aravachada basketbol — jamoaviy mahorat","ru":"Баскетбол на колясках — командное мастерство","en":"Wheelchair Basketball — Team Skills"}'::jsonb,
   '{"uz":"Jamoaviy o''yin va aravacha boshqaruvi bo''yicha 12 haftalik dastur.","ru":"12-недельная программа по командной игре и управлению коляской.","en":"A 12-week program on team play and wheelchair control."}'::jsonb,
   'team_play', 12, 'intermediate',
   ARRAY(SELECT id FROM sports.activities WHERE slug = 'aravachada-basketbol'),
   '{"uz":["Sport aravachasi","Asosiy jismoniy tayyorgarlik"],"ru":["Спортивная коляска","Базовая физподготовка"],"en":["Sports wheelchair","Basic fitness"]}'::jsonb,
   TRUE,
   '{"weeks":[{"week":1,"focus":{"uz":"Aravacha boshqaruvi","ru":"Управление коляской","en":"Wheelchair handling"}}]}'::jsonb,
   '{"items":[]}'::jsonb,
   FALSE, 450000, 0, NULL, NULL, NOW()),

  ('golbol-asoslari',
   '{"uz":"Golbol asoslari","ru":"Основы голбола","en":"Goalball Fundamentals"}'::jsonb,
   '{"uz":"Ko''rish qobiliyati cheklanganlar uchun golbol asoslari, 6 hafta.","ru":"Основы голбола для незрячих, 6 недель.","en":"Goalball fundamentals for blind players, 6 weeks."}'::jsonb,
   'orientation_skills', 6, 'beginner',
   ARRAY(SELECT id FROM sports.activities WHERE slug = 'golbol'),
   '{"uz":["Sport kiyimi"],"ru":["Спортивная одежда"],"en":["Sportswear"]}'::jsonb,
   FALSE,
   '{"weeks":[{"week":1,"focus":{"uz":"Ovoz orqali yo''nalish","ru":"Ориентация по звуку","en":"Orientation by sound"}}]}'::jsonb,
   '{"items":[]}'::jsonb,
   TRUE, NULL, 0, NULL, NULL, NOW()),

  ('para-atletika-chidamlilik',
   '{"uz":"Para atletika — chidamlilik dasturi","ru":"Параатлетика — программа выносливости","en":"Para Athletics — Endurance Program"}'::jsonb,
   '{"uz":"Yugurish va chidamlilikni oshirish uchun 10 haftalik dastur.","ru":"10-недельная программа для развития бега и выносливости.","en":"A 10-week program to build running and endurance."}'::jsonb,
   'endurance', 10, 'intermediate',
   ARRAY(SELECT id FROM sports.activities WHERE slug = 'para-atletika'),
   '{"uz":["Shifokor ruxsati","Yugurish aravachasi yoki protez"],"ru":["Разрешение врача","Беговая коляска или протез"],"en":["Doctor''s clearance","Racing wheelchair or prosthetic"]}'::jsonb,
   TRUE,
   '{"weeks":[{"week":1,"focus":{"uz":"Asosiy chidamlilik","ru":"Базовая выносливость","en":"Base endurance"}}]}'::jsonb,
   '{"items":[]}'::jsonb,
   FALSE, 350000, 0, NULL, NULL, NOW())
ON CONFLICT (slug) DO NOTHING;

-- ── sports.teams (3) ────────────────────────────────────────────────────────
-- sport_activity_id references sports.activities.id via subselect on slug.
INSERT INTO sports.teams (name, sport_activity_id, location, member_count, max_members, practice_schedule, achievements, is_accepting_members, contact_info, created_at)
VALUES
  ('Toshkent Sherlari',
   (SELECT id FROM sports.activities WHERE slug = 'aravachada-basketbol'),
   'Toshkent', 9, 12,
   '{"days":["tue","thu","sat"],"time":"16:00-18:00","venue":"Universal sport majmuasi"}'::jsonb,
   '{"items":[{"title":{"uz":"Respublika chempionati — 2-o''rin","ru":"Чемпионат республики — 2 место","en":"National Championship — 2nd place"},"year":2024}]}'::jsonb,
   TRUE,
   '{"phone":"+998712024466","email":"sherlar@imkon.uz"}'::jsonb, NOW()),

  ('Samarqand Yulduzlari',
   (SELECT id FROM sports.activities WHERE slug = 'otirib-voleybol'),
   'Samarqand', 8, 14,
   '{"days":["mon","wed","fri"],"time":"15:00-17:00","venue":"Sport saroyi"}'::jsonb,
   '{"items":[{"title":{"uz":"Viloyat kubogi g''olibi","ru":"Победитель кубка области","en":"Regional Cup winner"},"year":2023}]}'::jsonb,
   TRUE,
   '{"phone":"+998662234477","email":"yulduzlar@imkon.uz"}'::jsonb, NOW()),

  ('Buxoro Burgutlari',
   (SELECT id FROM sports.activities WHERE slug = 'golbol'),
   'Buxoro', 6, 9,
   '{"days":["tue","thu"],"time":"17:00-19:00","venue":"Buxoro sport markazi"}'::jsonb,
   '{"items":[]}'::jsonb,
   TRUE,
   '{"phone":"+998652234488","email":"burgutlar@imkon.uz"}'::jsonb, NOW());

-- ── sports.events (3 upcoming) ──────────────────────────────────────────────
-- sport_activity_id references sports.activities.id via subselect on slug.
INSERT INTO sports.events (name, event_type, sport_activity_id, start_at, end_at, location, latitude, longitude, description, registration_required, registration_url, entry_fee_uzs, accessibility_features, organizer, expected_attendees, created_at)
VALUES
  ('Respublika para-suzish chempionati 2026',
   'competition',
   (SELECT id FROM sports.activities WHERE slug = 'para-suzish'),
   NOW() + INTERVAL '30 days', NOW() + INTERVAL '32 days',
   'Toshkent', 41.3110000, 69.2790000,
   '{"uz":"Paralimpiya suzishi bo''yicha respublika chempionati.","ru":"Республиканский чемпионат по паралимпийскому плаванию.","en":"National para-swimming championship."}'::jsonb,
   TRUE, NULL, NULL,
   '{"wheelchair_access":true,"accessible_toilets":true,"sign_language":true,"audio_announcements":true}'::jsonb,
   'O''zbekiston Paralimpiya qo''mitasi', 400, NOW()),

  ('Aravachada basketbol kubogi 2026',
   'tournament',
   (SELECT id FROM sports.activities WHERE slug = 'aravachada-basketbol'),
   NOW() + INTERVAL '48 days', NOW() + INTERVAL '50 days',
   'Samarqand', 39.6542000, 66.9597000,
   '{"uz":"Aravachada basketbol bo''yicha milliy kubok.","ru":"Национальный кубок по баскетболу на колясках.","en":"National wheelchair basketball cup."}'::jsonb,
   TRUE, NULL, NULL,
   '{"wheelchair_access":true,"accessible_toilets":true,"reserved_seating":true}'::jsonb,
   'O''zbekiston Paralimpiya qo''mitasi', 600, NOW()),

  ('Inklyuziv sport festivali 2026',
   'festival',
   (SELECT id FROM sports.activities WHERE slug = 'para-atletika'),
   NOW() + INTERVAL '65 days', NOW() + INTERVAL '66 days',
   'Toshkent', 41.3050000, 69.2680000,
   '{"uz":"Barcha uchun ochiq inklyuziv sport festivali — sinab ko''rish maydonchalari bilan.","ru":"Открытый для всех инклюзивный спортивный фестиваль с площадками для пробы.","en":"An inclusive sports festival open to all, with try-out zones."}'::jsonb,
   FALSE, NULL, NULL,
   '{"wheelchair_access":true,"accessible_toilets":true,"quiet_room":true,"sign_language":true}'::jsonb,
   'IMKON Sport markazi', 1200, NOW());

-- ════════════════════════════════════════════════════════════════════════════
-- TOURISM SCHEMA
-- ════════════════════════════════════════════════════════════════════════════

-- ── tourism.destinations (6) ────────────────────────────────────────────────
INSERT INTO tourism.destinations (slug, name, description, category, location, latitude, longitude, accessibility_features, images, rating, review_count, created_at)
VALUES
  ('samarqand',
   '{"uz":"Samarqand","ru":"Самарканд","en":"Samarkand"}'::jsonb,
   '{"uz":"Registon, Go''ri Amir va Bibixonim bilan mashhur tarixiy shahar.","ru":"Исторический город, знаменитый Регистаном, Гур-Эмиром и Биби-Ханым.","en":"A historic city famous for the Registan, Gur-e-Amir and Bibi-Khanym."}'::jsonb,
   'historic_city', 'Samarqand viloyati', 39.6542000, 66.9597000,
   ARRAY['wheelchair_access','accessible_toilets','ramps','tactile_paths'],
   NULL, 4.80, 0, NOW()),

  ('buxoro',
   '{"uz":"Buxoro","ru":"Бухара","en":"Bukhara"}'::jsonb,
   '{"uz":"Lyabi-Hauz, Ark qal''asi va savdo gumbazlari bilan mashhur qadimiy shahar.","ru":"Древний город, известный Ляби-Хаузом, крепостью Арк и торговыми куполами.","en":"An ancient city known for Lyabi-Hauz, the Ark fortress and trading domes."}'::jsonb,
   'historic_city', 'Buxoro viloyati', 39.7747000, 64.4286000,
   ARRAY['wheelchair_access','accessible_toilets','ramps'],
   NULL, 4.70, 0, NOW()),

  ('xiva',
   '{"uz":"Xiva","ru":"Хива","en":"Khiva"}'::jsonb,
   '{"uz":"Ichan-Qal''a ochiq osmon ostidagi muzey-shahar.","ru":"Ичан-Кала — город-музей под открытым небом.","en":"Itchan Kala — an open-air museum city."}'::jsonb,
   'historic_city', 'Xorazm viloyati', 41.3783000, 60.3639000,
   ARRAY['accessible_toilets','partial_ramps','audio_guide'],
   NULL, 4.60, 0, NOW()),

  ('toshkent',
   '{"uz":"Toshkent","ru":"Ташкент","en":"Tashkent"}'::jsonb,
   '{"uz":"Zamonaviy infratuzilmaga ega poytaxt. Metro va muzeylar moslashtirilgan.","ru":"Столица с современной инфраструктурой. Метро и музеи адаптированы.","en":"The capital with modern infrastructure. The metro and museums are adapted."}'::jsonb,
   'capital_city', 'Toshkent shahri', 41.3111000, 69.2797000,
   ARRAY['wheelchair_access','accessible_toilets','ramps','accessible_metro','tactile_paths'],
   NULL, 4.50, 0, NOW()),

  ('chimyon',
   '{"uz":"Chimyon","ru":"Чимган","en":"Chimyon"}'::jsonb,
   '{"uz":"Tog''li dam olish maskani. Moslashtirilgan dam olish maydonchalari mavjud.","ru":"Горный курорт. Имеются адаптированные зоны отдыха.","en":"A mountain resort with adapted rest areas."}'::jsonb,
   'nature', 'Toshkent viloyati', 41.5667000, 70.0000000,
   ARRAY['accessible_parking','rest_areas','accessible_cafe'],
   NULL, 4.40, 0, NOW()),

  ('orol-boyi',
   '{"uz":"Orol bo''yi","ru":"Приаралье","en":"Aral Sea Region"}'::jsonb,
   '{"uz":"Mo''ynoq va Orol dengizi qoldiqlarini o''rganish uchun ekologik yo''nalish.","ru":"Экологическое направление для знакомства с Муйнаком и остатками Аральского моря.","en":"An eco-route to explore Mo''ynaq and the remnants of the Aral Sea."}'::jsonb,
   'nature', 'Qoraqalpog''iston Respublikasi', 43.7686000, 59.0214000,
   ARRAY['accessible_parking','rest_areas'],
   NULL, 4.20, 0, NOW())
ON CONFLICT (slug) DO NOTHING;

-- ── tourism.hotels (4 accessible) ───────────────────────────────────────────
INSERT INTO tourism.hotels (name, location, stars, price_per_night, accessible_rooms, accessibility_features, latitude, longitude, images, rating, review_count, contact_info, booking_url, created_at)
VALUES
  ('{"uz":"Samarqand Plaza mehmonxonasi","ru":"Отель Самарканд Плаза","en":"Samarkand Plaza Hotel"}'::jsonb,
   'Samarqand', 4, 750000, 4,
   ARRAY['wheelchair_access','accessible_bathroom','elevator','ramp','accessible_parking'],
   39.6520000, 66.9750000, NULL, 4.60, 0,
   '{"phone":"+998662201010","email":"info@samarkandplaza.uz"}'::jsonb, NULL, NOW()),

  ('{"uz":"Buxoro Saroy mehmonxonasi","ru":"Отель Бухара Сарай","en":"Bukhara Saroy Hotel"}'::jsonb,
   'Buxoro', 3, 480000, 2,
   ARRAY['wheelchair_access','accessible_bathroom','ramp'],
   39.7760000, 64.4250000, NULL, 4.40, 0,
   '{"phone":"+998652202020","email":"info@buxorosaroy.uz"}'::jsonb, NULL, NOW()),

  ('{"uz":"Toshkent City mehmonxonasi","ru":"Отель Ташкент Сити","en":"Tashkent City Hotel"}'::jsonb,
   'Toshkent', 5, 1200000, 6,
   ARRAY['wheelchair_access','accessible_bathroom','elevator','ramp','accessible_parking','braille_signage'],
   41.3120000, 69.2400000, NULL, 4.70, 0,
   '{"phone":"+998712203030","email":"info@tashkentcity.uz"}'::jsonb, NULL, NOW()),

  ('{"uz":"Xiva Atalik mehmonxonasi","ru":"Отель Хива Аталык","en":"Khiva Atalik Hotel"}'::jsonb,
   'Xiva', 3, 420000, 2,
   ARRAY['accessible_bathroom','ramp','ground_floor_rooms'],
   41.3790000, 60.3600000, NULL, 4.30, 0,
   '{"phone":"+998622204040","email":"info@khivaatalik.uz"}'::jsonb, NULL, NOW());

-- ── tourism.transport (3) ───────────────────────────────────────────────────
INSERT INTO tourism.transport (name, transport_type, description, route, accessibility_features, price_uzs, schedule, contact_info, available, created_at)
VALUES
  ('{"uz":"Moslashtirilgan taksi xizmati","ru":"Адаптированное такси","en":"Adapted Taxi Service"}'::jsonb,
   'taxi',
   '{"uz":"Aravacha foydalanuvchilari uchun pandusli taksilar.","ru":"Такси с пандусом для пользователей колясок.","en":"Taxis with ramps for wheelchair users."}'::jsonb,
   'Toshkent shahri bo''ylab',
   ARRAY['wheelchair_ramp','securing_straps','trained_driver'],
   25000,
   '{"hours":"06:00-23:00","booking":"advance_recommended"}'::jsonb,
   '{"phone":"+998712205050"}'::jsonb, TRUE, NOW()),

  ('{"uz":"Toshkent metrosi (moslashtirilgan bekatlar)","ru":"Ташкентское метро (адаптированные станции)","en":"Tashkent Metro (accessible stations)"}'::jsonb,
   'metro',
   '{"uz":"Lift va taktil yo''laklar bilan jihozlangan metro bekatlari.","ru":"Станции метро с лифтами и тактильными дорожками.","en":"Metro stations equipped with lifts and tactile paths."}'::jsonb,
   'Toshkent metro tarmog''i',
   ARRAY['elevator','tactile_paths','audio_announcements','priority_seating'],
   1700,
   '{"hours":"05:00-00:00"}'::jsonb,
   '{"phone":"+998712206060"}'::jsonb, TRUE, NOW()),

  ('{"uz":"Shaharlararo moslashtirilgan avtobus","ru":"Междугородний адаптированный автобус","en":"Intercity Accessible Bus"}'::jsonb,
   'bus',
   '{"uz":"Past pollli, pandusli shaharlararo avtobuslar.","ru":"Низкопольные междугородние автобусы с пандусом.","en":"Low-floor intercity buses with a ramp."}'::jsonb,
   'Toshkent — Samarqand — Buxoro',
   ARRAY['low_floor','wheelchair_ramp','securing_area','priority_seating'],
   120000,
   '{"departures":["08:00","14:00","20:00"]}'::jsonb,
   '{"phone":"+998712207070"}'::jsonb, TRUE, NOW());

-- ── tourism.travel_guides (3) ───────────────────────────────────────────────
INSERT INTO tourism.travel_guides (title, location, description, content, page_count, download_url, topics, images, created_at)
VALUES
  ('{"uz":"Samarqand: moslashtirilgan sayohat qo''llanmasi","ru":"Самарканд: путеводитель для доступного путешествия","en":"Samarkand: Accessible Travel Guide"}'::jsonb,
   'Samarqand',
   '{"uz":"Imkoniyati cheklangan sayohatchilar uchun Samarqand bo''yicha to''liq qo''llanma.","ru":"Полный путеводитель по Самарканду для путешественников с инвалидностью.","en":"A complete Samarkand guide for travellers with disabilities."}'::jsonb,
   '{"sections":[{"title":{"uz":"Diqqatga sazovor joylar","ru":"Достопримечательности","en":"Sights"}},{"title":{"uz":"Moslashtirilgan transport","ru":"Адаптированный транспорт","en":"Accessible transport"}}]}'::jsonb,
   24, NULL,
   ARRAY['accessibility','sightseeing','transport','dining'], NULL, NOW()),

  ('{"uz":"Buxoro bo''ylab qulay yurish","ru":"Удобные прогулки по Бухаре","en":"Easy Walks in Bukhara"}'::jsonb,
   'Buxoro',
   '{"uz":"Buxoroning eski shahridagi qulay marshrutlar.","ru":"Удобные маршруты по старому городу Бухары.","en":"Convenient routes through Bukhara''s old town."}'::jsonb,
   '{"sections":[{"title":{"uz":"Marshrutlar","ru":"Маршруты","en":"Routes"}},{"title":{"uz":"Dam olish joylari","ru":"Места отдыха","en":"Rest spots"}}]}'::jsonb,
   18, NULL,
   ARRAY['accessibility','walking_routes','rest_areas'], NULL, NOW()),

  ('{"uz":"Toshkent: shahar bo''ylab moslashtirilgan yo''nalishlar","ru":"Ташкент: доступные городские маршруты","en":"Tashkent: Accessible City Routes"}'::jsonb,
   'Toshkent',
   '{"uz":"Poytaxtdagi moslashtirilgan metro, muzey va bog''lar haqida qo''llanma.","ru":"Путеводитель по адаптированному метро, музеям и паркам столицы.","en":"A guide to the capital''s accessible metro, museums and parks."}'::jsonb,
   '{"sections":[{"title":{"uz":"Metro","ru":"Метро","en":"Metro"}},{"title":{"uz":"Muzeylar","ru":"Музеи","en":"Museums"}},{"title":{"uz":"Bog''lar","ru":"Парки","en":"Parks"}}]}'::jsonb,
   30, NULL,
   ARRAY['accessibility','metro','museums','parks'], NULL, NOW());

-- ════════════════════════════════════════════════════════════════════════════
-- HOUSING SCHEMA
-- ════════════════════════════════════════════════════════════════════════════

-- ── housing.properties (5 accessible listings) ──────────────────────────────
INSERT INTO housing.properties (slug, title, description, property_type, listing_type, location, latitude, longitude, rooms, area_sqm, floor, price_uzs, price_type, accessibility_features, has_elevator, has_ramp, has_wide_doors, has_accessible_bathroom, has_parking, images, contact_phone, contact_name, rating, review_count, verified, available, created_at)
VALUES
  ('toshkent-yunusobod-2-xona-moslashtirilgan',
   '{"uz":"Yunusobodda moslashtirilgan 2 xonali kvartira","ru":"Адаптированная 2-комнатная квартира в Юнусабаде","en":"Accessible 2-room apartment in Yunusabad"}'::jsonb,
   '{"uz":"Liftli binoning 1-qavatida, keng eshikli va moslashtirilgan hammomli kvartira.","ru":"Квартира на 1 этаже дома с лифтом, с широкими дверями и адаптированной ванной.","en":"A ground-floor apartment in a building with a lift, with wide doors and an adapted bathroom."}'::jsonb,
   'apartment', 'rent', 'Toshkent, Yunusobod tumani', 41.3640000, 69.2890000,
   2, 58.00, '1/9', 4500000, 'monthly',
   ARRAY['elevator','wide_doors','accessible_bathroom','ramp','ground_floor'],
   TRUE, TRUE, TRUE, TRUE, TRUE, NULL,
   '+998712208080', 'IMKON Uy-joy markazi', 4.50, 0, TRUE, TRUE, NOW()),

  ('samarqand-uy-pandusli',
   '{"uz":"Samarqandda pandusli hovli uy","ru":"Дом с пандусом в Самарканде","en":"House with ramp in Samarkand"}'::jsonb,
   '{"uz":"Bir qavatli, pandus va keng eshiklarga ega hovli uy.","ru":"Одноэтажный частный дом с пандусом и широкими дверями.","en":"A single-storey private house with a ramp and wide doors."}'::jsonb,
   'house', 'sale', 'Samarqand, Universitet shoh ko''chasi', 39.6700000, 66.9500000,
   4, 120.00, '1/1', 850000000, 'total',
   ARRAY['ramp','wide_doors','accessible_bathroom','single_floor','parking'],
   FALSE, TRUE, TRUE, TRUE, TRUE, NULL,
   '+998662208181', 'IMKON Uy-joy markazi', 4.30, 0, TRUE, TRUE, NOW()),

  ('buxoro-1-xona-1qavat',
   '{"uz":"Buxoroda 1-qavat 1 xonali kvartira","ru":"1-комнатная квартира на 1 этаже в Бухаре","en":"1-room ground-floor apartment in Bukhara"}'::jsonb,
   '{"uz":"Pandusli kirish va past ostonalarga ega 1-qavat kvartirasi.","ru":"Квартира на 1 этаже с пандусным входом и низкими порогами.","en":"A ground-floor apartment with a ramped entrance and low thresholds."}'::jsonb,
   'apartment', 'rent', 'Buxoro, Markaziy tuman', 39.7700000, 64.4300000,
   1, 36.00, '1/5', 2200000, 'monthly',
   ARRAY['ramp','ground_floor','low_thresholds'],
   FALSE, TRUE, FALSE, TRUE, FALSE, NULL,
   '+998652208282', 'IMKON Uy-joy markazi', 4.10, 0, TRUE, TRUE, NOW()),

  ('toshkent-chilonzor-3-xona-liftli',
   '{"uz":"Chilonzorda liftli 3 xonali kvartira","ru":"3-комнатная квартира с лифтом в Чиланзаре","en":"3-room apartment with lift in Chilanzar"}'::jsonb,
   '{"uz":"Keng liftli, moslashtirilgan hammom va avtoturargohli kvartira.","ru":"Квартира с широким лифтом, адаптированной ванной и парковкой.","en":"An apartment with a wide lift, an adapted bathroom and parking."}'::jsonb,
   'apartment', 'sale', 'Toshkent, Chilonzor tumani', 41.2750000, 69.2040000,
   3, 78.00, '3/12', 950000000, 'total',
   ARRAY['elevator','wide_doors','accessible_bathroom','parking'],
   TRUE, FALSE, TRUE, TRUE, TRUE, NULL,
   '+998712208383', 'IMKON Uy-joy markazi', 4.60, 0, TRUE, TRUE, NOW()),

  ('namangan-uy-moslashtirilgan',
   '{"uz":"Namanganda moslashtirilgan hovli uy","ru":"Адаптированный частный дом в Намангане","en":"Accessible house in Namangan"}'::jsonb,
   '{"uz":"Bir qavatli, pandus, keng yo''laklar va moslashtirilgan hammomli uy.","ru":"Одноэтажный дом с пандусом, широкими проходами и адаптированной ванной.","en":"A single-storey house with a ramp, wide passages and an adapted bathroom."}'::jsonb,
   'house', 'rent', 'Namangan, Davlatobod tumani', 40.9983000, 71.6726000,
   3, 95.00, '1/1', 3500000, 'monthly',
   ARRAY['ramp','wide_doors','accessible_bathroom','single_floor','parking'],
   FALSE, TRUE, TRUE, TRUE, TRUE, NULL,
   '+998692208484', 'IMKON Uy-joy markazi', 4.20, 0, TRUE, TRUE, NOW())
ON CONFLICT (slug) DO NOTHING;

-- ── housing.adaptation_services (4) ─────────────────────────────────────────
INSERT INTO housing.adaptation_services (title, description, service_type, price_from, duration_days, provider_name, provider_phone, warranty_months, subsidy_eligible, images, rating, review_count, created_at)
VALUES
  ('{"uz":"Pandus o''rnatish","ru":"Установка пандуса","en":"Ramp Installation"}'::jsonb,
   '{"uz":"Uy va bino kirishlariga standart va moslashtirilgan panduslar o''rnatish.","ru":"Установка стандартных и индивидуальных пандусов для входов в дома и здания.","en":"Installation of standard and custom ramps for home and building entrances."}'::jsonb,
   'ramp', 1500000, '2-5', 'IMKON Adaptatsiya xizmati', '+998712209090',
   24, TRUE, NULL, 4.60, 0, NOW()),

  ('{"uz":"Hammomni moslashtirish","ru":"Адаптация ванной комнаты","en":"Bathroom Adaptation"}'::jsonb,
   '{"uz":"Ushlagichlar, o''tirgich va pol darajasidagi dush bilan hammomni moslashtirish.","ru":"Адаптация ванной с поручнями, сиденьем и душем на уровне пола.","en":"Bathroom adaptation with grab bars, a seat and a level-access shower."}'::jsonb,
   'bathroom', 4000000, '5-10', 'IMKON Adaptatsiya xizmati', '+998712209090',
   24, TRUE, NULL, 4.70, 0, NOW()),

  ('{"uz":"Zinapoya ko''taruvchisi o''rnatish","ru":"Установка лестничного подъёмника","en":"Stair Lift Installation"}'::jsonb,
   '{"uz":"Ko''p qavatli uylar uchun zinapoya ko''taruvchi platformalarni o''rnatish.","ru":"Установка лестничных подъёмных платформ для многоэтажных домов.","en":"Installation of stair-lift platforms for multi-storey homes."}'::jsonb,
   'stair_lift', 18000000, '7-14', 'IMKON Adaptatsiya xizmati', '+998712209090',
   36, TRUE, NULL, 4.50, 0, NOW()),

  ('{"uz":"Aqlli uy moslashtirish","ru":"Адаптация умного дома","en":"Smart-Home Adaptation"}'::jsonb,
   '{"uz":"Ovozli boshqaruv, avtomatik eshik va yorug''lik tizimlarini o''rnatish.","ru":"Установка голосового управления, автоматических дверей и систем освещения.","en":"Installation of voice control, automatic doors and lighting systems."}'::jsonb,
   'smart_home', 8000000, '3-7', 'IMKON Adaptatsiya xizmati', '+998712209090',
   12, FALSE, NULL, 4.40, 0, NOW());

-- ════════════════════════════════════════════════════════════════════════════
-- PARENTING SCHEMA
-- ════════════════════════════════════════════════════════════════════════════

-- ── parenting.resources (6) ─────────────────────────────────────────────────
INSERT INTO parenting.resources (slug, title, content_md, resource_type, target_audience, topics, disability_relevance, author_type, has_video, has_audio, has_sign_language, is_simple_language, view_count, helpful_count, published, created_at)
VALUES
  ('bolaning-erta-rivojlanishi',
   '{"uz":"Bolaning erta rivojlanish bosqichlari","ru":"Этапы раннего развития ребёнка","en":"Stages of Early Child Development"}'::jsonb,
   '{"uz":"# Erta rivojlanish\n\nMaxsus ehtiyojli bolalarning erta rivojlanish bosqichlari va ota-onalar uchun amaliy maslahatlar.","ru":"# Раннее развитие\n\nЭтапы раннего развития детей с особыми потребностями и практические советы для родителей.","en":"# Early Development\n\nEarly development stages of children with special needs and practical advice for parents."}'::jsonb,
   'article', ARRAY['parents','caregivers'],
   ARRAY['child_development','early_intervention'],
   ARRAY['developmental_delay','cerebral_palsy','down_syndrome'],
   'specialist', FALSE, TRUE, FALSE, TRUE, 0, 0, TRUE, NOW()),

  ('inklyuziv-talimga-tayyorgarlik',
   '{"uz":"Inklyuziv ta''limga tayyorgarlik","ru":"Подготовка к инклюзивному образованию","en":"Preparing for Inclusive Education"}'::jsonb,
   '{"uz":"# Inklyuziv ta''lim\n\nBolani umumiy maktabga tayyorlash va o''qituvchilar bilan hamkorlik qilish.","ru":"# Инклюзивное образование\n\nПодготовка ребёнка к общеобразовательной школе и сотрудничество с учителями.","en":"# Inclusive Education\n\nPreparing a child for mainstream school and cooperating with teachers."}'::jsonb,
   'guide', ARRAY['parents','teachers'],
   ARRAY['inclusive_education','school_readiness'],
   ARRAY['autism','adhd','learning_disability','hearing','visual'],
   'specialist', TRUE, FALSE, TRUE, FALSE, 0, 0, TRUE, NOW()),

  ('nogironlik-bola-huquqlari',
   '{"uz":"Nogironligi bo''lgan bola huquqlari","ru":"Права ребёнка с инвалидностью","en":"Rights of a Child with a Disability"}'::jsonb,
   '{"uz":"# Huquqlar\n\nO''zbekistonda nogironligi bo''lgan bolalarning ta''lim, sog''liq va ijtimoiy himoya huquqlari.","ru":"# Права\n\nПрава детей с инвалидностью в Узбекистане на образование, здоровье и социальную защиту.","en":"# Rights\n\nThe education, health and social-protection rights of children with disabilities in Uzbekistan."}'::jsonb,
   'article', ARRAY['parents','caregivers'],
   ARRAY['legal_rights','social_protection'],
   ARRAY['all'],
   'legal_expert', FALSE, TRUE, FALSE, TRUE, 0, 0, TRUE, NOW()),

  ('uyda-nutq-mashqlari',
   '{"uz":"Uyda nutqni rivojlantirish mashqlari","ru":"Упражнения для развития речи дома","en":"Speech Development Exercises at Home"}'::jsonb,
   '{"uz":"# Nutq mashqlari\n\nUyda ota-ona bajara oladigan oddiy nutq va muloqot mashqlari.","ru":"# Речевые упражнения\n\nПростые речевые и коммуникативные упражнения, которые родитель может выполнять дома.","en":"# Speech Exercises\n\nSimple speech and communication exercises a parent can do at home."}'::jsonb,
   'video', ARRAY['parents'],
   ARRAY['child_development','speech_therapy'],
   ARRAY['speech_delay','autism','hearing'],
   'specialist', TRUE, TRUE, TRUE, TRUE, 0, 0, TRUE, NOW()),

  ('davlat-yordami-va-nafaqalar',
   '{"uz":"Davlat yordami va nafaqalar","ru":"Государственная помощь и пособия","en":"State Support and Allowances"}'::jsonb,
   '{"uz":"# Yordam va nafaqalar\n\nNogironligi bo''lgan bola oilalari uchun davlat nafaqalari va ularni rasmiylashtirish tartibi.","ru":"# Помощь и пособия\n\nГосударственные пособия для семей с детьми-инвалидами и порядок их оформления.","en":"# Support and Allowances\n\nState allowances for families with children with disabilities and the procedure for applying."}'::jsonb,
   'guide', ARRAY['parents','caregivers'],
   ARRAY['legal_rights','financial_support'],
   ARRAY['all'],
   'legal_expert', FALSE, TRUE, FALSE, TRUE, 0, 0, TRUE, NOW()),

  ('aka-uka-singil-munosabatlari',
   '{"uz":"Aka-uka va singillar munosabatlari","ru":"Отношения между братьями и сёстрами","en":"Sibling Relationships"}'::jsonb,
   '{"uz":"# Oila ichidagi munosabatlar\n\nMaxsus ehtiyojli bola va uning aka-uka, singillari o''rtasidagi sog''lom munosabatlarni qo''llab-quvvatlash.","ru":"# Отношения в семье\n\nПоддержка здоровых отношений между ребёнком с особыми потребностями и его братьями и сёстрами.","en":"# Family Relationships\n\nSupporting healthy relationships between a child with special needs and their siblings."}'::jsonb,
   'article', ARRAY['parents','siblings'],
   ARRAY['family_dynamics','emotional_support'],
   ARRAY['all'],
   'psychologist', FALSE, FALSE, FALSE, TRUE, 0, 0, TRUE, NOW())
ON CONFLICT (slug) DO NOTHING;

-- ── parenting.community_groups (3) ──────────────────────────────────────────
INSERT INTO parenting.community_groups (name, description, group_type, member_count, post_count, moderator_ids, rules, is_active, created_at)
VALUES
  ('{"uz":"Autizmli bolalar ota-onalari","ru":"Родители детей с аутизмом","en":"Parents of Children with Autism"}'::jsonb,
   '{"uz":"Autizm spektri bilan yashayotgan bolalar ota-onalari uchun qo''llab-quvvatlash guruhi.","ru":"Группа поддержки для родителей детей с расстройством аутистического спектра.","en":"A support group for parents of children on the autism spectrum."}'::jsonb,
   'support_group', 0, 0, NULL,
   '{"items":[{"uz":"Hurmat bilan muloqot qiling","ru":"Общайтесь уважительно","en":"Communicate with respect"},{"uz":"Maxfiylikni saqlang","ru":"Соблюдайте конфиденциальность","en":"Respect confidentiality"}]}'::jsonb,
   TRUE, NOW()),

  ('{"uz":"Inklyuziv ta''lim hamjamiyati","ru":"Сообщество инклюзивного образования","en":"Inclusive Education Community"}'::jsonb,
   '{"uz":"Inklyuziv ta''lim mavzusida tajriba almashish guruhi.","ru":"Группа для обмена опытом по теме инклюзивного образования.","en":"A group for sharing experience on inclusive education."}'::jsonb,
   'topic_group', 0, 0, NULL,
   '{"items":[{"uz":"Mavzudan chetga chiqmang","ru":"Не отклоняйтесь от темы","en":"Stay on topic"}]}'::jsonb,
   TRUE, NOW()),

  ('{"uz":"Yolg''iz ota-onalar","ru":"Одинокие родители","en":"Single Parents"}'::jsonb,
   '{"uz":"Maxsus ehtiyojli bolani yolg''iz tarbiyalayotgan ota-onalar uchun guruh.","ru":"Группа для одиноких родителей, воспитывающих ребёнка с особыми потребностями.","en":"A group for single parents raising a child with special needs."}'::jsonb,
   'support_group', 0, 0, NULL,
   '{"items":[{"uz":"Bir-biringizni qo''llab-quvvatlang","ru":"Поддерживайте друг друга","en":"Support one another"}]}'::jsonb,
   TRUE, NOW());

-- ── parenting.meetups (3 upcoming) ──────────────────────────────────────────
INSERT INTO parenting.meetups (title, description, meeting_type, schedule, location, max_participants, current_participants, created_at)
VALUES
  ('{"uz":"Ota-onalar uchun ochiq uchrashuv","ru":"Открытая встреча для родителей","en":"Open Meetup for Parents"}'::jsonb,
   '{"uz":"Tajriba almashish va savol-javob uchun jonli uchrashuv.","ru":"Очная встреча для обмена опытом и вопросов-ответов.","en":"An in-person meetup for sharing experience and Q&A."}'::jsonb,
   'in_person',
   '{"date_offset_days":14,"time":"15:00","duration_minutes":120}'::jsonb,
   'Toshkent, IMKON markazi', 30, 0, NOW()),

  ('{"uz":"Onlayn qo''llab-quvvatlash seansi","ru":"Онлайн-сессия поддержки","en":"Online Support Session"}'::jsonb,
   '{"uz":"Psixolog ishtirokidagi onlayn qo''llab-quvvatlash uchrashuvi.","ru":"Онлайн-встреча поддержки с участием психолога.","en":"An online support session with a psychologist."}'::jsonb,
   'online',
   '{"date_offset_days":21,"time":"19:00","duration_minutes":90}'::jsonb,
   NULL, 50, 0, NOW()),

  ('{"uz":"Oilaviy dam olish kuni","ru":"Семейный день отдыха","en":"Family Recreation Day"}'::jsonb,
   '{"uz":"Bolalar va ota-onalar uchun moslashtirilgan oilaviy dam olish tadbiri.","ru":"Адаптированное семейное мероприятие для детей и родителей.","en":"An adapted family recreation event for children and parents."}'::jsonb,
   'in_person',
   '{"date_offset_days":35,"time":"10:00","duration_minutes":240}'::jsonb,
   'Toshkent, Bog''i Eram', 60, 0, NOW());

-- ════════════════════════════════════════════════════════════════════════════
-- USL_TRANSLATOR SCHEMA
-- ════════════════════════════════════════════════════════════════════════════

-- ── usl_translator.signs (20 core USL entries) ──────────────────────────────
-- video_url left NULL (no fabricated external URLs). word + category per schema.
INSERT INTO usl_translator.signs (word, category, description, hand_shape, movement, location, video_url, animation_data, difficulty_level, usage_frequency, is_active, created_at)
VALUES
  ('Salom', 'greetings',
   '{"uz":"Salomlashish ishorasi","ru":"Жест приветствия","en":"Greeting sign"}'::jsonb,
   'open_hand', 'forward_wave', 'forehead', NULL, NULL, 'beginner', 100, TRUE, NOW()),
  ('Xayr', 'greetings',
   '{"uz":"Xayrlashish ishorasi","ru":"Жест прощания","en":"Goodbye sign"}'::jsonb,
   'open_hand', 'side_wave', 'shoulder_level', NULL, NULL, 'beginner', 95, TRUE, NOW()),
  ('Rahmat', 'greetings',
   '{"uz":"Minnatdorchilik bildirish","ru":"Выражение благодарности","en":"Expressing thanks"}'::jsonb,
   'flat_hand', 'chin_outward', 'chin', NULL, NULL, 'beginner', 98, TRUE, NOW()),
  ('Iltimos', 'greetings',
   '{"uz":"Iltimos qilish ishorasi","ru":"Жест просьбы","en":"Please sign"}'::jsonb,
   'flat_hand', 'circular_chest', 'chest', NULL, NULL, 'beginner', 90, TRUE, NOW()),
  ('Ha', 'greetings',
   '{"uz":"Tasdiqlash ishorasi","ru":"Жест согласия","en":"Yes sign"}'::jsonb,
   'fist', 'nod', 'front', NULL, NULL, 'beginner', 99, TRUE, NOW()),
  ('Yo''q', 'greetings',
   '{"uz":"Rad etish ishorasi","ru":"Жест отрицания","en":"No sign"}'::jsonb,
   'two_fingers', 'tap_thumb', 'front', NULL, NULL, 'beginner', 99, TRUE, NOW()),

  ('Ona', 'family',
   '{"uz":"Ona so''zi ishorasi","ru":"Жест слова мама","en":"Mother sign"}'::jsonb,
   'open_hand', 'thumb_to_chin', 'chin', NULL, NULL, 'beginner', 92, TRUE, NOW()),
  ('Ota', 'family',
   '{"uz":"Ota so''zi ishorasi","ru":"Жест слова папа","en":"Father sign"}'::jsonb,
   'open_hand', 'thumb_to_forehead', 'forehead', NULL, NULL, 'beginner', 92, TRUE, NOW()),
  ('Bola', 'family',
   '{"uz":"Bola so''zi ishorasi","ru":"Жест слова ребёнок","en":"Child sign"}'::jsonb,
   'flat_hand', 'pat_down', 'waist', NULL, NULL, 'beginner', 85, TRUE, NOW()),
  ('Aka', 'family',
   '{"uz":"Aka so''zi ishorasi","ru":"Жест слова брат","en":"Brother sign"}'::jsonb,
   'index_finger', 'side_by_side', 'chest', NULL, NULL, 'intermediate', 70, TRUE, NOW()),
  ('Opa', 'family',
   '{"uz":"Opa so''zi ishorasi","ru":"Жест слова сестра","en":"Sister sign"}'::jsonb,
   'index_finger', 'chin_to_chest', 'chin', NULL, NULL, 'intermediate', 70, TRUE, NOW()),
  ('Oila', 'family',
   '{"uz":"Oila so''zi ishorasi","ru":"Жест слова семья","en":"Family sign"}'::jsonb,
   'f_hand', 'circle_outward', 'chest', NULL, NULL, 'intermediate', 75, TRUE, NOW()),

  ('Ovqat', 'needs',
   '{"uz":"Ovqat yeyish ishorasi","ru":"Жест еды","en":"Food sign"}'::jsonb,
   'pinched_fingers', 'to_mouth', 'mouth', NULL, NULL, 'beginner', 88, TRUE, NOW()),
  ('Suv', 'needs',
   '{"uz":"Suv ichish ishorasi","ru":"Жест воды","en":"Water sign"}'::jsonb,
   'w_hand', 'tap_chin', 'chin', NULL, NULL, 'beginner', 88, TRUE, NOW()),
  ('Hojatxona', 'needs',
   '{"uz":"Hojatxona ishorasi","ru":"Жест туалета","en":"Toilet sign"}'::jsonb,
   't_hand', 'shake', 'front', NULL, NULL, 'beginner', 80, TRUE, NOW()),
  ('Uxlash', 'needs',
   '{"uz":"Uxlash ishorasi","ru":"Жест сна","en":"Sleep sign"}'::jsonb,
   'open_hand', 'to_cheek', 'cheek', NULL, NULL, 'beginner', 78, TRUE, NOW()),
  ('Dori', 'needs',
   '{"uz":"Dori-darmon ishorasi","ru":"Жест лекарства","en":"Medicine sign"}'::jsonb,
   'middle_finger_touch', 'rotate_palm', 'palm', NULL, NULL, 'intermediate', 65, TRUE, NOW()),

  ('Yordam', 'emergency',
   '{"uz":"Yordam so''rash ishorasi","ru":"Жест просьбы о помощи","en":"Help sign"}'::jsonb,
   'thumb_up_on_palm', 'lift_up', 'chest', NULL, NULL, 'beginner', 96, TRUE, NOW()),
  ('Shifokor', 'emergency',
   '{"uz":"Shifokor ishorasi","ru":"Жест врача","en":"Doctor sign"}'::jsonb,
   'd_hand', 'tap_wrist', 'wrist', NULL, NULL, 'intermediate', 72, TRUE, NOW()),
  ('Xavf', 'emergency',
   '{"uz":"Xavf-xatar ishorasi","ru":"Жест опасности","en":"Danger sign"}'::jsonb,
   'fist', 'strike_upward', 'chest', NULL, NULL, 'intermediate', 68, TRUE, NOW());

-- ════════════════════════════════════════════════════════════════════════════
-- AR_NAVIGATION SCHEMA
-- ════════════════════════════════════════════════════════════════════════════

-- ── ar_navigation.buildings (4) ─────────────────────────────────────────────
-- No unique natural key; explicit deterministic UUIDs so waypoints/routes FKs
-- resolve. Guarded by NOT EXISTS for re-runs.
INSERT INTO ar_navigation.buildings (id, name, address, building_type, latitude, longitude, floor_count, a11y_score, accessibility_features, has_indoor_nav, floor_plans, operating_hours, contact_info, is_active, created_at, updated_at)
SELECT * FROM (VALUES
  ('b1000000-0000-4000-8000-000000000001'::uuid,
   '{"uz":"Milliy reabilitatsiya markazi","ru":"Национальный реабилитационный центр","en":"National Rehabilitation Center"}'::jsonb,
   'Toshkent, Mustaqillik shoh ko''chasi 12', 'healthcare',
   41.3115000, 69.2800000, 4, 4.5,
   ARRAY['wheelchair_access','elevator','tactile_paths','braille_signage','accessible_toilets','ramp'],
   TRUE,
   '{"floors":[{"number":1,"name":{"uz":"Qabul","ru":"Приёмная","en":"Reception"}}]}'::jsonb,
   '{"mon_fri":"08:00-18:00","sat":"09:00-14:00"}'::jsonb,
   '{"phone":"+998712024400","email":"info@rehab.uz"}'::jsonb, TRUE, NOW(), NOW()),

  ('b1000000-0000-4000-8000-000000000002'::uuid,
   '{"uz":"Toshkent metro bekati (Mustaqillik maydoni)","ru":"Станция метро Ташкента (Площадь Мустакиллик)","en":"Tashkent Metro Station (Mustaqillik Maydoni)"}'::jsonb,
   'Toshkent, Mustaqillik maydoni', 'transit',
   41.3040000, 69.2680000, 2, 4.0,
   ARRAY['elevator','tactile_paths','audio_announcements','priority_seating','ramp'],
   TRUE,
   '{"floors":[{"number":-1,"name":{"uz":"Platforma","ru":"Платформа","en":"Platform"}}]}'::jsonb,
   '{"daily":"05:00-00:00"}'::jsonb,
   '{"phone":"+998712206060"}'::jsonb, TRUE, NOW(), NOW()),

  ('b1000000-0000-4000-8000-000000000003'::uuid,
   '{"uz":"IMKON bosh ofisi","ru":"Главный офис IMKON","en":"IMKON Head Office"}'::jsonb,
   'Toshkent, Amir Temur shoh ko''chasi 88', 'office',
   41.3150000, 69.2810000, 3, 4.8,
   ARRAY['wheelchair_access','elevator','tactile_paths','braille_signage','accessible_toilets','ramp','sign_language_staff'],
   TRUE,
   '{"floors":[{"number":1,"name":{"uz":"Qabul va maslahat","ru":"Приём и консультация","en":"Reception and consultation"}}]}'::jsonb,
   '{"mon_fri":"09:00-18:00"}'::jsonb,
   '{"phone":"+998712024455","email":"info@imkon.uz"}'::jsonb, TRUE, NOW(), NOW()),

  ('b1000000-0000-4000-8000-000000000004'::uuid,
   '{"uz":"Tuman poliklinikasi","ru":"Районная поликлиника","en":"District Polyclinic"}'::jsonb,
   'Toshkent, Chilonzor tumani, 7-kvartal', 'healthcare',
   41.2760000, 69.2050000, 5, 3.5,
   ARRAY['wheelchair_access','elevator','accessible_toilets','ramp'],
   FALSE,
   '{"floors":[{"number":1,"name":{"uz":"Registratura","ru":"Регистратура","en":"Registration"}}]}'::jsonb,
   '{"mon_sat":"08:00-19:00"}'::jsonb,
   '{"phone":"+998712020707"}'::jsonb, TRUE, NOW(), NOW())
) AS v(id, name, address, building_type, latitude, longitude, floor_count, a11y_score, accessibility_features, has_indoor_nav, floor_plans, operating_hours, contact_info, is_active, created_at, updated_at)
WHERE NOT EXISTS (SELECT 1 FROM ar_navigation.buildings b WHERE b.id = v.id);

-- ── ar_navigation.waypoints (8 across the 4 buildings) ───────────────────────
-- Explicit deterministic UUIDs; building_id FK -> buildings above.
INSERT INTO ar_navigation.waypoints (id, building_id, floor_number, name, waypoint_type, x_position, y_position, accessibility_info, is_accessible, created_at)
SELECT * FROM (VALUES
  -- National Rehabilitation Center (building 1)
  ('c1000000-0000-4000-8000-000000000001'::uuid, 'b1000000-0000-4000-8000-000000000001'::uuid, 1,
   '{"uz":"Asosiy kirish","ru":"Главный вход","en":"Main entrance"}'::jsonb, 'entrance', 0.00, 0.00,
   '{"has_ramp":true,"automatic_door":true,"step_free":true}'::jsonb, TRUE, NOW()),
  ('c1000000-0000-4000-8000-000000000002'::uuid, 'b1000000-0000-4000-8000-000000000001'::uuid, 1,
   '{"uz":"Qabulxona","ru":"Приёмная","en":"Reception"}'::jsonb, 'reception', 5.50, 3.00,
   '{"lowered_counter":true,"induction_loop":true}'::jsonb, TRUE, NOW()),
  ('c1000000-0000-4000-8000-000000000003'::uuid, 'b1000000-0000-4000-8000-000000000001'::uuid, 2,
   '{"uz":"Fizioterapiya bo''limi","ru":"Отделение физиотерапии","en":"Physiotherapy department"}'::jsonb, 'room', 12.00, 8.00,
   '{"wide_door":true,"accessible_equipment":true}'::jsonb, TRUE, NOW()),

  -- Tashkent Metro Station (building 2)
  ('c1000000-0000-4000-8000-000000000004'::uuid, 'b1000000-0000-4000-8000-000000000002'::uuid, 1,
   '{"uz":"Lift kirishi","ru":"Вход к лифту","en":"Lift entrance"}'::jsonb, 'elevator', 0.00, 0.00,
   '{"braille_buttons":true,"audio_floor_announcement":true}'::jsonb, TRUE, NOW()),
  ('c1000000-0000-4000-8000-000000000005'::uuid, 'b1000000-0000-4000-8000-000000000002'::uuid, -1,
   '{"uz":"Platforma","ru":"Платформа","en":"Platform"}'::jsonb, 'platform', 4.00, 10.00,
   '{"tactile_edge":true,"gap_filler":true}'::jsonb, TRUE, NOW()),

  -- IMKON Head Office (building 3)
  ('c1000000-0000-4000-8000-000000000006'::uuid, 'b1000000-0000-4000-8000-000000000003'::uuid, 1,
   '{"uz":"Kirish va qabul","ru":"Вход и приём","en":"Entrance and reception"}'::jsonb, 'entrance', 0.00, 0.00,
   '{"has_ramp":true,"sign_language_staff":true}'::jsonb, TRUE, NOW()),
  ('c1000000-0000-4000-8000-000000000007'::uuid, 'b1000000-0000-4000-8000-000000000003'::uuid, 2,
   '{"uz":"Maslahat xonasi","ru":"Консультационная комната","en":"Consultation room"}'::jsonb, 'room', 8.00, 6.00,
   '{"wide_door":true,"quiet_space":true}'::jsonb, TRUE, NOW()),

  -- District Polyclinic (building 4)
  ('c1000000-0000-4000-8000-000000000008'::uuid, 'b1000000-0000-4000-8000-000000000004'::uuid, 1,
   '{"uz":"Registratura","ru":"Регистратура","en":"Registration desk"}'::jsonb, 'reception', 3.00, 2.00,
   '{"lowered_counter":true,"step_free":true}'::jsonb, TRUE, NOW())
) AS v(id, building_id, floor_number, name, waypoint_type, x_position, y_position, accessibility_info, is_accessible, created_at)
WHERE NOT EXISTS (SELECT 1 FROM ar_navigation.waypoints w WHERE w.id = v.id);

-- ── ar_navigation.routes (3) ────────────────────────────────────────────────
-- building_id, from_waypoint_id, to_waypoint_id FKs resolve to rows above.
INSERT INTO ar_navigation.routes (building_id, from_waypoint_id, to_waypoint_id, distance_meters, estimated_time_seconds, route_type, path_data, accessibility_notes, is_active, created_at)
SELECT * FROM (VALUES
  ('b1000000-0000-4000-8000-000000000001'::uuid,
   'c1000000-0000-4000-8000-000000000001'::uuid, 'c1000000-0000-4000-8000-000000000002'::uuid,
   8.50, 40, 'accessible',
   '{"steps":[{"instruction":{"uz":"Kirishdan to''g''riga yuring","ru":"От входа идите прямо","en":"Go straight from the entrance"}}]}'::jsonb,
   'To''liq step-free, pandus va avtomatik eshik mavjud', TRUE, NOW()),

  ('b1000000-0000-4000-8000-000000000001'::uuid,
   'c1000000-0000-4000-8000-000000000002'::uuid, 'c1000000-0000-4000-8000-000000000003'::uuid,
   22.00, 110, 'accessible',
   '{"steps":[{"instruction":{"uz":"Liftdan 2-qavatga ko''tariling","ru":"Поднимитесь на лифте на 2 этаж","en":"Take the lift to the 2nd floor"}}]}'::jsonb,
   'Lift orqali — zinapoyasiz marshrut', TRUE, NOW()),

  ('b1000000-0000-4000-8000-000000000002'::uuid,
   'c1000000-0000-4000-8000-000000000004'::uuid, 'c1000000-0000-4000-8000-000000000005'::uuid,
   30.00, 150, 'accessible',
   '{"steps":[{"instruction":{"uz":"Lift bilan platformaga tushing","ru":"Спуститесь на платформу на лифте","en":"Take the lift down to the platform"}}]}'::jsonb,
   'Taktil yo''lak va ovozli e''lonlar bilan', TRUE, NOW())
) AS v(building_id, from_waypoint_id, to_waypoint_id, distance_meters, estimated_time_seconds, route_type, path_data, accessibility_notes, is_active, created_at)
WHERE NOT EXISTS (
  SELECT 1 FROM ar_navigation.routes r
  WHERE r.from_waypoint_id = v.from_waypoint_id AND r.to_waypoint_id = v.to_waypoint_id
);

COMMIT;

-- ════════════════════════════════════════════════════════════════════════════
-- VERIFY — row counts per seeded table (run after COMMIT)
-- ════════════════════════════════════════════════════════════════════════════
SELECT 'culture.artists'                AS table_name, count(*) AS rows FROM culture.artists
UNION ALL SELECT 'culture.artworks',              count(*) FROM culture.artworks
UNION ALL SELECT 'culture.events',                count(*) FROM culture.events
UNION ALL SELECT 'culture.films',                 count(*) FROM culture.films
UNION ALL SELECT 'culture.virtual_tours',         count(*) FROM culture.virtual_tours
UNION ALL SELECT 'culture.workshops',             count(*) FROM culture.workshops
UNION ALL SELECT 'sports.activities',             count(*) FROM sports.activities
UNION ALL SELECT 'sports.programs',               count(*) FROM sports.programs
UNION ALL SELECT 'sports.trainers',               count(*) FROM sports.trainers
UNION ALL SELECT 'sports.teams',                  count(*) FROM sports.teams
UNION ALL SELECT 'sports.events',                 count(*) FROM sports.events
UNION ALL SELECT 'tourism.destinations',          count(*) FROM tourism.destinations
UNION ALL SELECT 'tourism.hotels',                count(*) FROM tourism.hotels
UNION ALL SELECT 'tourism.transport',             count(*) FROM tourism.transport
UNION ALL SELECT 'tourism.travel_guides',         count(*) FROM tourism.travel_guides
UNION ALL SELECT 'housing.properties',            count(*) FROM housing.properties
UNION ALL SELECT 'housing.adaptation_services',   count(*) FROM housing.adaptation_services
UNION ALL SELECT 'parenting.resources',           count(*) FROM parenting.resources
UNION ALL SELECT 'parenting.community_groups',    count(*) FROM parenting.community_groups
UNION ALL SELECT 'parenting.meetups',             count(*) FROM parenting.meetups
UNION ALL SELECT 'usl_translator.signs',          count(*) FROM usl_translator.signs
UNION ALL SELECT 'ar_navigation.buildings',       count(*) FROM ar_navigation.buildings
UNION ALL SELECT 'ar_navigation.waypoints',       count(*) FROM ar_navigation.waypoints
UNION ALL SELECT 'ar_navigation.routes',          count(*) FROM ar_navigation.routes
ORDER BY table_name;
