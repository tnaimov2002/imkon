-- ============================================================================
-- db-requests-pages.sql  (DRAFT — NOT EXECUTED)
-- Feature: pages (support / organization public pages)
-- Author: pages+landing remediation agent
--
-- Purpose: seed the EMPTY content tables that back the public help / FAQ / press
-- surfaces so the rewritten pages render real content instead of honest-empty
-- states. The UI already reads these via the anon-readable public bridge views:
--   public.content_help_articles  -> content.help_articles
--   public.content_faq_items      -> content.faq_items
--   public.content_press_releases -> content.press_releases
--
-- Localized jsonb columns follow the project canon: {uz, uz-cyrl, ru, en} with
-- `uz` as the fallback. Every key is present in all four locales.
--
-- Safety:
--   * ADDITIVE ONLY — inserts into currently-empty tables.
--   * Idempotent where a natural key exists (slug) via ON CONFLICT DO NOTHING.
--     faq_items has no unique business key, so re-running would duplicate; run
--     the FAQ block only once, or add a unique constraint first (see note).
--   * Run with a privileged role (service role / SQL editor); these tables are
--     content-managed, not user-writable.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1) HELP ARTICLES (~6)  — content.help_articles
--    category values match the UI i18n keys: getting_started, education,
--    employment, health, account, accessibility.
-- ---------------------------------------------------------------------------
insert into content.help_articles (slug, category, title, body_md, reading_time_minutes, tags, published)
values
  (
    'royxatdan-otish', 'getting_started',
    jsonb_build_object(
      'uz', 'Ro''yxatdan qanday o''tish kerak',
      'uz-cyrl', 'Рўйхатдан қандай ўтиш керак',
      'ru', 'Как зарегистрироваться',
      'en', 'How to sign up'
    ),
    jsonb_build_object(
      'uz', E'IMKON platformasiga ro''yxatdan o''tish bepul va bir necha daqiqa vaqt oladi.\n\n1. Bosh sahifadagi "Ro''yxatdan o''tish" tugmasini bosing.\n2. Email manzilingiz va parol kiriting.\n3. Emailingizga yuborilgan tasdiqlash havolasini bosing.\n4. Profilingizni to''ldiring — AI sizga mos takliflar berishi uchun.',
      'uz-cyrl', E'IMKON платформасига рўйхатдан ўтиш бепул ва бир неча дақиқа вақт олади.\n\n1. Бош саҳифадаги "Рўйхатдан ўтиш" тугмасини босинг.\n2. Email манзилингиз ва парол киритинг.\n3. Эмайлингизга юборилган тасдиқлаш ҳаволасини босинг.\n4. Профилингизни тўлдиринг — AI сизга мос таклифлар бериши учун.',
      'ru', E'Регистрация на платформе IMKON бесплатна и занимает несколько минут.\n\n1. Нажмите кнопку «Регистрация» на главной странице.\n2. Введите адрес электронной почты и пароль.\n3. Перейдите по ссылке подтверждения, отправленной на вашу почту.\n4. Заполните профиль — чтобы ИИ давал вам подходящие рекомендации.',
      'en', E'Signing up for IMKON is free and takes a few minutes.\n\n1. Click the "Sign Up" button on the home page.\n2. Enter your email address and a password.\n3. Click the confirmation link sent to your email.\n4. Complete your profile so the AI can give you relevant recommendations.'
    ),
    3, array['profil','boshlash'], true
  ),
  (
    'profil-sozlash', 'getting_started',
    jsonb_build_object(
      'uz', 'Profilni to''ldirish va sozlash',
      'uz-cyrl', 'Профилни тўлдириш ва созлаш',
      'ru', 'Заполнение и настройка профиля',
      'en', 'Filling in and configuring your profile'
    ),
    jsonb_build_object(
      'uz', E'To''liq profil AI tavsiyalarini aniqroq qiladi.\n\nProfil sozlamalarida qiziqishlaringiz, kasbiy maqsadlaringiz va kerakli moslashtirishlarni belgilang. Bu ma''lumotlar faqat sizga mos kurs, ish va xizmatlarni topish uchun ishlatiladi.',
      'uz-cyrl', E'Тўлиқ профил AI тавсияларини аниқроқ қилади.\n\nПрофил созламаларида қизиқишларингиз, касбий мақсадларингиз ва керакли мослаштиришларни белгиланг. Бу маълумотлар фақат сизга мос курс, иш ва хизматларни топиш учун ишлатилади.',
      'ru', E'Полный профиль делает рекомендации ИИ точнее.\n\nВ настройках профиля укажите свои интересы, профессиональные цели и необходимые адаптации. Эти данные используются только для подбора подходящих курсов, работы и услуг.',
      'en', E'A complete profile makes AI recommendations more accurate.\n\nIn profile settings, set your interests, career goals and any accommodations you need. This data is used only to find suitable courses, jobs and services for you.'
    ),
    4, array['profil'], true
  ),
  (
    'kurs-topish', 'education',
    jsonb_build_object(
      'uz', 'O''zingizga mos kurs qanday topish',
      'uz-cyrl', 'Ўзингизга мос курс қандай топиш',
      'ru', 'Как найти подходящий курс',
      'en', 'How to find a suitable course'
    ),
    jsonb_build_object(
      'uz', E'Ta''lim modulida kurslarni AI tavsiyalari asosida yoki qidiruv orqali topishingiz mumkin.\n\nKatalogni soha, daraja va format bo''yicha filtrlang. Har bir video kursda imo-ishora tarjimasi yoki subtitr mavjudligini belgisidan ko''rishingiz mumkin.',
      'uz-cyrl', E'Таълим модулида курсларни AI тавсиялари асосида ёки қидирув орқали топишингиз мумкин.\n\nКаталогни соҳа, даража ва формат бўйича фильтранг. Ҳар бир видео курсда имо-ишора таржимаси ёки субтитр мавжудлигини белгисидан кўришингиз мумкин.',
      'ru', E'В модуле образования вы можете найти курсы по рекомендациям ИИ или через поиск.\n\nФильтруйте каталог по сфере, уровню и формату. У каждого видеокурса по значку видно наличие сурдоперевода или субтитров.',
      'en', E'In the education module you can find courses by AI recommendations or via search.\n\nFilter the catalog by field, level and format. Each video course shows, by an icon, whether sign-language interpretation or subtitles are available.'
    ),
    4, array['talim','kurs'], true
  ),
  (
    'cv-yaratish', 'employment',
    jsonb_build_object(
      'uz', 'AI yordamida CV yaratish',
      'uz-cyrl', 'AI ёрдамида CV яратиш',
      'ru', 'Создание резюме с помощью ИИ',
      'en', 'Creating a CV with AI'
    ),
    jsonb_build_object(
      'uz', E'Ish modulida profilingiz ma''lumotlari asosida AI professional CV tuzadi.\n\nNatijani tahrirlashingiz va PDF formatda yuklab olishingiz mumkin. AI maslahat beradi, lekin yakuniy matnni siz nazorat qilasiz.',
      'uz-cyrl', E'Иш модулида профилингиз маълумотлари асосида AI профессионал CV тузади.\n\nНатижани таҳрирлашингиз ва PDF форматда юклаб олишингиз мумкин. AI маслаҳат беради, лекин якуний матнни сиз назорат қиласиз.',
      'ru', E'В модуле работы ИИ составляет профессиональное резюме на основе данных вашего профиля.\n\nРезультат можно отредактировать и скачать в формате PDF. ИИ даёт подсказки, но финальный текст контролируете вы.',
      'en', E'In the employment module, the AI builds a professional CV from your profile data.\n\nYou can edit the result and download it as a PDF. The AI assists, but you control the final text.'
    ),
    5, array['ish','cv'], true
  ),
  (
    'vitek-yuklash', 'health',
    jsonb_build_object(
      'uz', 'VITEK hujjatini qanday yuklash',
      'uz-cyrl', 'ВИТЕК ҳужжатини қандай юклаш',
      'ru', 'Как загрузить документ ВТЭК',
      'en', 'How to upload a VTEK document'
    ),
    jsonb_build_object(
      'uz', E'Salomatlik modulida VITEK hujjatingizni skaner yoki rasm sifatida yuklang.\n\nAI hujjatni o''qib, sizga tegishli imtiyozlar haqida dastlabki ma''lumot beradi. AI tashxis qo''ymaydi — yakuniy qaror litsenziyali shifokorга tegishli.',
      'uz-cyrl', E'Саломатлик модулида ВИТЕК ҳужжатингизни сканер ёки расм сифатида юкланг.\n\nAI ҳужжатни ўқиб, сизга тегишли имтиёзлар ҳақида дастлабки маълумот беради. AI ташхис қўймайди — якуний қарор лицензияли шифокорга тегишли.',
      'ru', E'В модуле здоровья загрузите документ ВТЭК в виде скана или фотографии.\n\nИИ прочитает документ и даст предварительную информацию о положенных льготах. ИИ не ставит диагноз — окончательное решение принимает лицензированный врач.',
      'en', E'In the health module, upload your VTEK document as a scan or photo.\n\nThe AI reads the document and gives preliminary information about the benefits you may be entitled to. The AI does not make a diagnosis — the final decision belongs to a licensed doctor.'
    ),
    3, array['salomatlik','vitek'], true
  ),
  (
    'shrift-ozgartirish', 'accessibility',
    jsonb_build_object(
      'uz', 'Shrift o''lchamini o''zgartirish',
      'uz-cyrl', 'Шрифт ўлчамини ўзгартириш',
      'ru', 'Изменение размера шрифта',
      'en', 'Changing the font size'
    ),
    jsonb_build_object(
      'uz', E'Maxsus imkoniyatlar paneli orqali matn o''lchamini kattalashtirishingiz mumkin.\n\nPanel sahifaning yuqori qismida joylashgan. Tanlovingiz hisobingizда saqlanadi va keyingi tashriflarда qo''llaniladi.',
      'uz-cyrl', E'Махсус имкониятлар панели орқали матн ўлчамини катталаштиришингиз мумкин.\n\nПанел саҳифанинг юқори қисмида жойлашган. Танловингиз ҳисобингизда сақланади ва кейинги ташрифларда қўлланилади.',
      'ru', E'Через панель специальных возможностей можно увеличить размер текста.\n\nПанель расположена в верхней части страницы. Ваш выбор сохраняется в аккаунте и применяется при последующих визитах.',
      'en', E'You can increase the text size via the accessibility panel.\n\nThe panel is at the top of the page. Your choice is saved to your account and applied on future visits.'
    ),
    2, array['accessibility'], true
  )
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------------
-- 2) FAQ ITEMS (~8)  — content.faq_items
--    NOTE: faq_items has no unique business key. To make this idempotent,
--    consider first adding a uniqueness guard, e.g.:
--      alter table content.faq_items
--        add column if not exists external_key text;
--      create unique index if not exists faq_items_external_key_uk
--        on content.faq_items (external_key) where external_key is not null;
--    Then insert with external_key + ON CONFLICT. Without that, run this block
--    exactly once. category values match UI i18n keys.
-- ---------------------------------------------------------------------------
insert into content.faq_items (category, question, answer_md, sort_order, published)
values
  ('general',
    jsonb_build_object('uz','IMKON nima?','uz-cyrl','IMKON нима?','ru','Что такое IMKON?','en','What is IMKON?'),
    jsonb_build_object(
      'uz','IMKON — O''zbekistondagi nogironligi bo''lgan shaxslar uchun ta''lim, ish, salomatlik va ijtimoiy yordamni birlashtirgan bepul raqamli platforma.',
      'uz-cyrl','IMKON — Ўзбекистондаги ногиронлиги бўлган шахслар учун таълим, иш, саломатлик ва ижтимоий ёрдамни бирлаштирган бепул рақамли платформа.',
      'ru','IMKON — бесплатная цифровая платформа, объединяющая образование, трудоустройство, здоровье и социальную поддержку для людей с инвалидностью в Узбекистане.',
      'en','IMKON is a free digital platform combining education, employment, health and social support for persons with disabilities in Uzbekistan.'),
    1, true),
  ('general',
    jsonb_build_object('uz','IMKON bepulmi?','uz-cyrl','IMKON бепулми?','ru','IMKON бесплатен?','en','Is IMKON free?'),
    jsonb_build_object(
      'uz','Ha, IMKON to''liq bepul. Ro''yxatdan o''tish, kurslar, ish qidirish va AI yordamchi — barchasi bepul.',
      'uz-cyrl','Ҳа, IMKON тўлиқ бепул. Рўйхатдан ўтиш, курслар, иш қидириш ва AI ёрдамчи — барчаси бепул.',
      'ru','Да, IMKON полностью бесплатен. Регистрация, курсы, поиск работы и ИИ-ассистент — всё бесплатно.',
      'en','Yes, IMKON is completely free. Registration, courses, job search and the AI assistant are all free.'),
    2, true),
  ('general',
    jsonb_build_object('uz','Qaysi tillarda ishlaydi?','uz-cyrl','Қайси тилларда ишлайди?','ru','На каких языках работает?','en','Which languages are supported?'),
    jsonb_build_object(
      'uz','IMKON 4 tilda ishlaydi: O''zbek (lotin), O''zbek (kirill), Rus va Ingliz. Tilni istalgan vaqtda o''zgartirishingiz mumkin.',
      'uz-cyrl','IMKON 4 тилда ишлайди: Ўзбек (лотин), Ўзбек (кирилл), Рус ва Инглиз. Тилни исталган вақтда ўзгартиришингиз мумкин.',
      'ru','IMKON работает на 4 языках: узбекский (латиница), узбекский (кириллица), русский и английский. Язык можно сменить в любой момент.',
      'en','IMKON works in 4 languages: Uzbek (Latin), Uzbek (Cyrillic), Russian and English. You can change the language at any time.'),
    3, true),
  ('education',
    jsonb_build_object('uz','Sertifikat olamanmi?','uz-cyrl','Сертификат оламанми?','ru','Получу ли я сертификат?','en','Will I receive a certificate?'),
    jsonb_build_object(
      'uz','Kursni muvaffaqiyatli tugatganda raqamli sertifikat beriladi va profilingizda saqlanadi.',
      'uz-cyrl','Курсни муваффақиятли тугатганда рақамли сертификат берилади ва профилингизда сақланади.',
      'ru','По успешном завершении курса выдаётся цифровой сертификат, который хранится в вашем профиле.',
      'en','On successfully completing a course you receive a digital certificate, stored in your profile.'),
    1, true),
  ('employment',
    jsonb_build_object('uz','Remote ish imkoniyatlari bormi?','uz-cyrl','Remote иш имкониятлари борми?','ru','Есть ли удалённая работа?','en','Are there remote work options?'),
    jsonb_build_object(
      'uz','Ha, ko''pchilik vakansiyalar uydan ishlash imkoniyatini taklif qiladi. Bu IMKON''ning asosiy ustuvorliklaridan biri.',
      'uz-cyrl','Ҳа, кўпчилик вакансиялар уйдан ишлаш имкониятини таклиф қилади. Бу IMKON''нинг асосий устуворликларидан бири.',
      'ru','Да, большинство вакансий предлагают возможность работать из дома. Это один из главных приоритетов IMKON.',
      'en','Yes, most vacancies offer the option to work from home. This is one of IMKON''s key priorities.'),
    1, true),
  ('health',
    jsonb_build_object('uz','AI tibbiy tashxis qo''yadimi?','uz-cyrl','AI тиббий ташхис қўядими?','ru','Ставит ли ИИ медицинский диагноз?','en','Does the AI make a medical diagnosis?'),
    jsonb_build_object(
      'uz','Yo''q. AI faqat dastlabki tahlil va ma''lumot beradi. Tashxis faqat litsenziyali shifokor tomonidan qo''yiladi.',
      'uz-cyrl','Йўқ. AI фақат дастлабки таҳлил ва маълумот беради. Ташхис фақат лицензияли шифокор томонидан қўйилади.',
      'ru','Нет. ИИ даёт только предварительный анализ и информацию. Диагноз ставит только лицензированный врач.',
      'en','No. The AI only provides preliminary analysis and information. A diagnosis is made only by a licensed doctor.'),
    1, true),
  ('account',
    jsonb_build_object('uz','Parolni qanday tiklash mumkin?','uz-cyrl','Паролни қандай тиклаш мумкин?','ru','Как восстановить пароль?','en','How do I reset my password?'),
    jsonb_build_object(
      'uz','Kirish sahifasidagi "Parolni unutdim" havolasini bosing. Emailingizga tiklash havolasi yuboriladi.',
      'uz-cyrl','Кириш саҳифасидаги "Паролни унутдим" ҳаволасини босинг. Эмайлингизга тиклаш ҳаволаси юборилади.',
      'ru','Нажмите ссылку «Забыли пароль» на странице входа. На вашу почту будет отправлена ссылка для сброса.',
      'en','Click the "Forgot password" link on the sign-in page. A reset link will be sent to your email.'),
    1, true),
  ('accessibility_settings',
    jsonb_build_object('uz','Animatsiyalarni o''chirish mumkinmi?','uz-cyrl','Анимацияларни ўчириш мумкинми?','ru','Можно ли отключить анимации?','en','Can I turn off animations?'),
    jsonb_build_object(
      'uz','Ha. Maxsus imkoniyatlar panelida "Harakatni kamaytirish" tugmasi bor. Tizim sozlamasi ham hisobga olinadi.',
      'uz-cyrl','Ҳа. Махсус имкониятлар панелида "Ҳаракатни камайтириш" тугмаси бор. Тизим созламаси ҳам ҳисобга олинади.',
      'ru','Да. В панели специальных возможностей есть переключатель «Уменьшить движение». Учитывается и системная настройка.',
      'en','Yes. The accessibility panel has a "Reduce motion" toggle. The system setting is also respected.'),
    1, true);

-- ---------------------------------------------------------------------------
-- 3) PRESS RELEASES (~3)  — content.press_releases
--    Only seed factually-verifiable releases. Dates below are placeholders for
--    the content owner to confirm before publishing (set published=false to
--    stage). No fabricated media-outlet coverage is seeded.
-- ---------------------------------------------------------------------------
insert into content.press_releases (slug, title, subtitle, body_md, published_at, published)
values
  (
    'imkon-platform-launch',
    jsonb_build_object(
      'uz','IMKON platformasi ishga tushirildi',
      'uz-cyrl','IMKON платформаси ишга туширилди',
      'ru','Запущена платформа IMKON',
      'en','The IMKON platform has launched'),
    jsonb_build_object(
      'uz','Nogironligi bo''lgan shaxslar uchun yagona raqamli platforma',
      'uz-cyrl','Ногиронлиги бўлган шахслар учун ягона рақамли платформа',
      'ru','Единая цифровая платформа для людей с инвалидностью',
      'en','A unified digital platform for persons with disabilities'),
    jsonb_build_object(
      'uz','IMKON ta''lim, ish, salomatlik va ijtimoiy yordamni bitta joyda birlashtiruvchi platforma sifatida ishga tushirildi.',
      'uz-cyrl','IMKON таълим, иш, саломатлик ва ижтимоий ёрдамни битта жойда бирлаштирувчи платформа сифатида ишга туширилди.',
      'ru','IMKON запущена как платформа, объединяющая образование, работу, здоровье и социальную поддержку в одном месте.',
      'en','IMKON has launched as a platform bringing education, employment, health and social support together in one place.'),
    null,        -- TODO(content owner): set the verified launch date
    false        -- staged; flip to true once the date/text is confirmed
  ),
  (
    'imkon-five-modules',
    jsonb_build_object(
      'uz','IMKON beshta modul bilan ishlaydi',
      'uz-cyrl','IMKON бешта модул билан ишлайди',
      'ru','IMKON работает с пятью модулями',
      'en','IMKON runs five integrated modules'),
    jsonb_build_object(
      'uz','Ta''lim, ish, salomatlik, ijtimoiy yordam va maxsus imkoniyatlar',
      'uz-cyrl','Таълим, иш, саломатлик, ижтимоий ёрдам ва махсус имкониятлар',
      'ru','Образование, работа, здоровье, социальная поддержка и доступность',
      'en','Education, employment, health, social support and accessibility'),
    jsonb_build_object(
      'uz','Platformaning beshta moduli nogironligi bo''lgan shaxslarning aniq ehtiyojlariga qaratilgan.',
      'uz-cyrl','Платформанинг бешта модули ногиронлиги бўлган шахсларнинг аниқ эҳтиёжларига қаратилган.',
      'ru','Пять модулей платформы ориентированы на конкретные потребности людей с инвалидностью.',
      'en','The platform''s five modules target the specific needs of persons with disabilities.'),
    null,
    false
  ),
  (
    'imkon-accessibility-commitment',
    jsonb_build_object(
      'uz','IMKON maxsus imkoniyatlar bo''yicha majburiyati',
      'uz-cyrl','IMKON махсус имкониятлар бўйича мажбурияти',
      'ru','Обязательства IMKON по доступности',
      'en','IMKON''s accessibility commitment'),
    jsonb_build_object(
      'uz','WCAG 2.2 tamoyillari asosida loyihalashtirilgan',
      'uz-cyrl','WCAG 2.2 тамойиллари асосида лойиҳалаштирилган',
      'ru','Спроектировано на основе принципов WCAG 2.2',
      'en','Designed around WCAG 2.2 principles'),
    jsonb_build_object(
      'uz','IMKON har bir element barcha foydalanuvchilar uchun qulay bo''lishini ko''zlab WCAG 2.2 tamoyillari asosida ishlab chiqilgan.',
      'uz-cyrl','IMKON ҳар бир элемент барча фойдаланувчилар учун қулай бўлишини кўзлаб WCAG 2.2 тамойиллари асосида ишлаб чиқилган.',
      'ru','IMKON разработан на основе принципов WCAG 2.2 с целью сделать каждый элемент удобным для всех пользователей.',
      'en','IMKON is built around WCAG 2.2 principles aiming to make every element usable for all users.'),
    null,
    false
  )
on conflict (slug) do nothing;

-- ============================================================================
-- End of draft. Review localized text + dates with the content owner before
-- running. Flip press_releases.published to true only for confirmed releases.
-- ============================================================================
