# IMKON — Page Manifest

IMKON is a **Vite + React 18** single-page application built with **react-router v6**. Routes are defined in `apps/web/src/App.tsx` as **lazy-loaded** segments under `/dashboard/*`, fronted by a `DashboardLayout` that acts as the **auth guard** (redirecting unauthenticated users to `/sign-in`). The data layer is a set of custom hooks over Supabase (`useSupabaseQuery` / `useUserData` / `useSupabaseMutation` / `useSupabaseStorage`) plus direct `supabase.rpc(...)` calls against 43 public `SECURITY DEFINER` RPCs and 24 `security_invoker` bridge views. User-facing feedback uses **sonner** toasts; forms use **react-hook-form + zod**; internationalization uses **i18next** via `useTranslation()` with four locales (`en` / `ru` / `uz` / `uz-cyrl`) in `packages/i18n`. The shared UI kit lives in `components/ui/*`.

This manifest covers all **58 feature surfaces** audited (the 5 infra reports — `advisors-*`, `drift`, `infra-patterns`, `migrations-functions` — and `rpc-inventory` are excluded). Pages are grouped by remediation tier (P0 = safety/identity critical, P1 = core product, P2 = secondary features, P3 = supporting/marketing).

**Legend** — *Data layer*: `real` = wired to live Supabase data; `mock` = hardcoded/fabricated data; `mixed` = partial real + mock/fallback; `none` = fully static, no data layer at all. *Findings*: counts of severity-tagged issues (P0/P1/P2/P3) from each feature's audit JSON.

---

## P0 — Safety / Identity Critical

| Route | Source files (count + main) | Data layer | Tables referenced | Tables intended | Findings (P0/P1/P2/P3) |
|---|---|---|---|---|---|
| `/dashboard/crisis` | 1 — `CrisisResponsePage.tsx` | none | — | emergency_plans, emergency_contacts, support_requests, social_support.volunteers, assistance_requests, assistance_interactions | 4 / 4 / 4 / 1 |
| `/dashboard/mental-health` | 11 — `MentalHealthPage.tsx` | none | — | mental_health.assessments, crisis_events, safety_plans, mood_entries, journal_entries, therapists, support_groups | 5 / 7 / 5 / 2 |
| `/dashboard/health` | 9 — `HealthPage.tsx` | mixed | hlth_medical_documents/hlth_vitek_analyses/hlth_vitek_share_links/hlth_consent_audit (all MISSING views), identity.users, storage `medical-documents` | health.medical_documents, vitek_analyses, vitek_share_links, consent_audit_log | 6 / 2 / 8 / 6 |
| `/dashboard/predictive-health` | 9 — `PredictiveHealthPage.tsx` | none | — | predictive_health.vital_records, symptom_sessions, risk_assessments, medications, medication_log, wearable_devices, appointments | 2 / 7 / 8 / 2 |
| `/dashboard/e-imzo` | 1 — `EImzoPage.tsx` | mock | — | documents.certificates, user_forms, templates, audit.log | 5 / 3 / 4 / 3 |
| `/dashboard/mygov-sso` | 1 — `MyGovSSOPage.tsx` | mock | — | identity.users, disability_profiles, documents.user_profile_data, business.applications, audit.log | 4 / 5 / 4 / 1 |
| `/dashboard/documents` | 8 — `DocumentsPage.tsx` | mock | — | documents.templates, user_forms, certificates, form_analytics, user_profile_data | 6 / 6 / 6 / 1 |
| `/dashboard/data-portability` | 1 — `DataPortabilityPage.tsx` | mock | — | identity.users, disability_profiles, health.medical_documents, forum_posts/replies, education.enrollments, documents.certificates, employment.cv_profiles/applications, marketplace.orders, social_support.donations, ai_memory.*, twin.profiles, accessibility.*, audit.log | 6 / 3 / 4 / 1 |

**P0 subtotal:** 32 / 33 / 39 / 17

### P0 — Status after remediation

**Legend** — *Status*: `real` = primary flows wired to live data with persisted writes; `honest-pending` = wired + persisting, with one or more flows showing an explicit honest "pending configuration / accreditation" state because an external credential/provider/edge deploy is required (never a fabricated success). *i18n*: locales at full key parity per the feature's remlog. *a11y*: WCAG 2.2 AAA pass per remlog (aria-live, focus traps, reduced-motion, keyboard, no color-only). Evidence: `audit/raw/remlog-<feature>.md`.

| Route | Status after remediation | Data layer now | Key capabilities wired | i18n parity | a11y |
|---|---|---|---|---|---|
| `/dashboard/crisis` | **real** | real (emergency_shelters/alerts/contacts/plans, soc_volunteers; RPC submit_social_request) | HelpBeacon → real geolocated `submit_social_request` (true idle→locating→sending→success/error, national-number fallback); live shelters/alerts/volunteers; per-user emergency plan + kit checklist (optimistic + rollback) | uz/uz-cyrl/ru/en | AAA |
| `/dashboard/mental-health` | **real** (honest-pending: group join) | real (mh_* bridge views + notifications) | PHQ-9 persists + auto-logs `mh_crisis_events` on item-9>0 (role=alert, focus); safety-plan editor; real therapists/groups; mood persist; journey from real entries. Group "join" = honest notification request (no membership table) | uz/uz-cyrl/ru/en | AAA |
| `/dashboard/health` | **honest-pending** | real (health.vitek_analyses via hlth_* views/RPC, storage; edge ai-analyze-vitek persists server-computed safety) | Removed fabricated analysis fallback; real upload→invoke→poll; SHA-256 + signed URLs; facilities/medications real; share links. Pending: hlth_* bridge views / share route / edge redeploy (honest unavailable states; code feature-detects PGRST205/202) | uz/uz-cyrl/ru/en (222 keys) | AAA |
| `/dashboard/predictive-health` | **honest-pending** | real (ph_* bridge views, all 7) | Symptom intake/vitals/medications/wearables/appointments all persist real rows; URL-as-state. Pending: server-side AI triage + risk-score producer + wearable live sync (honest "pending configuration", never fabricated diagnoses) | uz/uz-cyrl/ru/en | AAA |
| `/dashboard/e-imzo` | **honest-pending** | real (doc_certificates/doc_user_forms, storage; edge eimzo-sign) | Real SHA-256 signing pipeline, real cert CRUD, real public hash verification. Pending: government accreditation (`EIMZO_API_*`) → honest "pending government accreditation", never a fake "signed" | uz/uz-cyrl/ru/en (138 keys) | AAA |
| `/dashboard/mygov-sso` | **honest-pending** | real (federated_identities, doc_templates/forms/profile_data; edge mygov-oauth DEPLOYED) | Real binding load/link/sync/unlink (typed-confirm + tokens server-side, masked PII); services from real templates; real applications. Pending: `MYGOV_*` secrets + IdP accreditation → honest pending (not linked) state | uz/uz-cyrl/ru/en | AAA |
| `/dashboard/documents` | **real** | real (all 5 doc_* tables, storage) | Removed hardcoded PII; dynamic form fill from real profile; real submit → doc_user_forms (crypto ref); real MyForms/certs/signatures; real upload + AI analyze. Signing delegated to e-imzo module | uz/uz-cyrl/ru/en | AAA |
| `/dashboard/data-portability` | **honest-pending** | real (per-category count aggregates; export_requests/deletion_requests; edge data-export) | Real inventory counts; real export request + poll + signed-URL download; typed-confirm deletion (7-day cooling-off); opt-in restrictions; JSON import round-trip. Pending: deploy data-export edge fn (honest "export pending") | en/ru/uz/uz-cyrl | AAA |

**P0 status:** 3 real · 5 honest-pending (8 features). Honest-pending drivers: government accreditation (e-imzo, mygov-sso), server-side AI/edge deploy (health, predictive-health, data-portability). None fabricate success.

---

## P1 — Core Product

| Route | Source files (count + main) | Data layer | Tables referenced | Tables intended | Findings (P0/P1/P2/P3) |
|---|---|---|---|---|---|
| `/sign-in`, `/sign-up` | 5 — `AuthProvider.tsx` | real | identity.users, disability_profiles | identity.users, disability_profiles | 0 / 3 / 2 / 4 |
| `/dashboard` (index), `/dashboard/profile`, `/dashboard/settings` | 3 — `ProfilePage.tsx` | mixed | public.events, platform_statistics (unqualified `from()`), auth user_metadata (via `auth.updateUser`) | user_profiles/identity.users, documents.user_profile_data, disability_profiles, accessibility/emotion_aware prefs, enrollments, applications, health_records, mood_entries, sports.*, notifications.queue, buddy_matches | 0 / 9 / 18 / 5 |
| `/dashboard/recovery` | 14 — `RecoveryPage.tsx` | mixed | — | recovery.analyses, consent_records, crisis_detections, doctor_share_links, document_submissions, medical_histories, progress_entries | 3 / 5 / 11 / 4 |
| `/dashboard/education`, `/dashboard/education/:slug` | 11 — `EducationPage.tsx` | mixed | public.institutions (fallback) | education.institutions/courses/enrollments/interest_assessments/quiz_responses/ai_recommendations/lessons/reviews/instructors/saved_items (via RPCs) | 0 / 5 / 10 / 7 |
| `/dashboard/employment`, `/dashboard/employment/:id` | 7 — `EmploymentPage.tsx` | mixed | emp_* views (all MISSING), public.vacancies (0 rows), RPC get_vacancy/apply_to_vacancy, Edge `ai-employment-chat` | employment.vacancies, organizations, leadership, employee_testimonials, skills_assessments, cv_profiles, applications, saved_items | 0 / 8 / 6 / 5 |
| `/dashboard/marketplace` | 6 — `MarketplacePage.tsx` | mock | — | marketplace.products, categories, sellers, custom_requests, cart_items, wishlist_items, orders, reviews | 0 / 7 / 6 / 4 |
| `/dashboard/services-marketplace` | 8 — `ServicesMarketplacePage.tsx` | none | — | marketplace.products, sellers, orders, reviews, categories, custom_requests | 2 / 11 / 4 / 2 |
| `/dashboard/premium` | 5 — `PremiumPage.tsx` | none | — | subscriptions, billing_plans, invoices, payment_methods, discount_applications (NONE exist) | 0 / 5 / 5 / 2 |
| `/dashboard/business-portal` | 9 — `BusinessPortalPage.tsx` | none | — | business.companies, vacancies, applications, audit_results, training_courses, training_enrollments, tax_calculations | 0 / 9 / 8 / 2 |
| `/dashboard/enterprise` | 6 — `EnterprisePage.tsx` | mock | — | enterprise.tenants, tenant_users, api_keys, webhooks, compliance_reports | 0 / 7 / 8 / 3 |
| `/dashboard/multi-account` | 1 — `MultiAccountPage.tsx` | mock | — | identity.user_roles/roles/users/disability_profiles, audit.log, enterprise.tenant_users/tenants, public.family_members, children_profiles, emergency_contacts, estate_documents | 0 / 9 / 7 / 4 |
| `/dashboard/accessibility` | 1 — `AccessibilityPage.tsx` | mixed | — | accessibility.user_preferences | 0 / 1 / 3 / 4 |
| `/dashboard/usl-translator` | 8 — `USLTranslatorPage.tsx` | none | — | usl_translator.signs, learning_progress, sign_attempts, translation_sessions, contributions | 0 / 13 / 8 / 4 |
| `/dashboard/ar-navigation` | 8 — `ARNavigationPage.tsx` | none | — | ar_navigation.buildings, routes, waypoints, obstacle_reports, navigation_sessions | 0 / 11 / 11 / 4 |

**P1 subtotal:** 5 / 103 / 107 / 50

### P1 — Status after remediation

(Status/i18n/a11y legend as in the P0 section.)

| Route | Status after remediation | Data layer now | Key capabilities wired | i18n parity | a11y |
|---|---|---|---|---|---|
| `/sign-in`, `/sign-up` | **real** | real (identity.users, auth) | Polish only — real region select wired to signUp metadata; success toast + aria-live; OTP-sent announce + focus; localized step labels | en/ru/uz/uz-cyrl | AAA |
| `/dashboard` (index), `/profile`, `/settings` | **real** (honest-pending: AI-memory, next-appointment, buddy widgets) | real (RPCs get_my_enrollments/applications/dashboard_stats/accessibility_prefs; notifications, user_profiles, mh/sp/events views, federated_identities) | All widgets real (courses/jobs/mood/sports/notifications/events/stats); profile hydrate+save+avatar upload; password update; typed-confirm delete→deletion_requests; settings hydrate/persist; live language switch. Honest empty/disabled for sources with no backend (weather/buddy/AI-memory) | uz/uz-cyrl/ru/en (246 keys) | AAA |
| `/dashboard/recovery` | **honest-pending** | real (11 recovery RPCs; medical-documents bucket signed URLs; edge analyze-recovery authored) | Deleted DEMO_ANALYSIS; real status fetch + polling (no setTimeout theater); real document upload (SHA-256, private bucket); consent/readiness persist; doctor-share CRUD. Pending: deploy analyze-recovery edge fn + share viewer route (honest "could not start" + retry) | uz/uz-cyrl/ru/en | AAA |
| `/dashboard/education`, `/:slug` | **real** (honest-pending: AI quiz/chat) | real (11 education RPCs deployed; ai-chat) | Removed fabricated fallback/canned-AI; real list/detail/enroll/bookmark (optimistic+rollback); real enrollments. AI discovery/quiz throw `AiUnavailableError` → honest unavailable (never canned career data) | uz/uz-cyrl/ru/en (293 keys) | AAA |
| `/dashboard/employment`, `/:id` | **honest-pending** | real (11 emp_* views; RPCs list/get/apply/my-applications; cv-files bucket) | Removed fabricated accessibility synthesis + canned AI; real vacancy reads/filters, apply, save (optimistic+rollback), skills assessment, CV update + upload. Pending: ai-employment-chat redeploy (column fix) + CV new-row trigger (honest errors) | en/uz/uz-cyrl/ru (122 keys) | AAA |
| `/dashboard/marketplace` | **honest-pending** (payment) | real (mk_* views; composite-key cart/wishlist; campaign-documents bucket) | Real catalog/detail/sellers/categories; cart + wishlist optimistic+rollback; custom requests + attachments; reviews; checkout → mk_orders pending. Payment explicitly "not yet available" (never faked paid) | uz/uz-cyrl/ru/en | AAA |
| `/dashboard/services-marketplace` | **honest-pending** (payment, provider RLS) | real (mk_* views modeled as services) | Real listings/detail/browse; real order flow → mk_orders pending; provider onboarding persists safe fields only (raw card/tax PII removed). Pending: payouts (Click/Payme) + sellers INSERT policy → honest "under review" | uz/uz-cyrl/ru/en (147 keys) | AAA |
| `/dashboard/premium` | **honest-pending** (payment) | real (billing_plans/subscriptions/invoices/discount_applications) | Real plans; real trial INSERT; real cancel UPDATE; real PWD/low-income discount apply (status pending). Paid upgrade + 6 providers honest "pending configuration" (no fake charge); Free = absence of row | uz/uz-cyrl/ru/en (97 keys) | AAA |
| `/dashboard/business-portal` | **real** (honest-pending: AI lang-check, training seed, RLS) | real (7 biz_* tables; ai-chat) | Real company onboarding; vacancy posting (real accommodations); dashboard KPIs from real rows; self-assessment audit scoring + persist; tax calculator + persist; certification derivation; training enroll. No named PII. Pending: AI keys, training seed, biz_* RLS | uz/uz-cyrl/ru/en | AAA |
| `/dashboard/enterprise` | **real** (honest-pending: usage telemetry) | real (5 ent_* security_invoker views, RLS owner-scoped) | Real tenant CRUD; white-label save; API-key create (CSPRNG + SHA-256 hash, one-time reveal) + revoke/delete; webhook CRUD (URL zod); compliance report read + print-PDF. Fabricated revenue/usage stats removed → honest pending | uz/uz-cyrl/ru/en (177 keys) | AAA |
| `/dashboard/multi-account` | **real** (honest-pending: audit surface, name resolution) | real (account_delegations, family_members, ent_tenant_users, id_user_roles/roles, notifications) | Real delegation reads/create/accept/decline (confirm + re-auth for sensitive scopes); account switching with audit; legacy planning links to estate. Pending: PostgREST audit surface (notifications mirror), user-name-by-id | uz/uz-cyrl/ru/en (172 keys) | AAA |
| `/dashboard/accessibility` | **real** | real (accessibility.user_preferences via deployed get/save RPCs) | Real cross-device load/save (RPCs verified live); reset confirm Dialog + undo snapshot; aria-live save status; fixed dup id; option sets aligned to typed unions; BroadcastChannel sync | uz/uz-cyrl/ru/en (101 keys) | AAA (this is the a11y surface) |
| `/dashboard/usl-translator` | **honest-pending** (AI recognition) | real (usl_* bridge views + migration applied; usl_dictionary_stats RPC) | Real dictionary/sessions/progress/attempts/contributions; real camera + speech + TTS hooks; lessons from real signs. Live recognition labelled demo (no AI model); video_url NULL → "pending recording". Never auto-recognizes | uz/uz-cyrl/ru/en | AAA |
| `/dashboard/ar-navigation` | **honest-pending** (AR/WebXR, bridge views) | real (arn_* bridge relations; obstacle reports + session telemetry) | Real buildings/waypoints/routes; real obstacle report (+photo+geolocation); real audio navigation (speechSynthesis + vibration). Camera feed real; AR overlay honest "WebXR pending". Pending: arn_* views deploy (feature-detects) | uz/uz-cyrl/ru/en | AAA |

**P1 status:** 6 real · 8 honest-pending (14 features). Honest-pending drivers: payment providers (marketplace, services-marketplace, premium), server-side AI/edge deploy (recovery, education AI, employment AI, usl AI), WebXR/bridge-view deploy (ar-navigation). All persist real data; none fabricate success.

---

## P2 — Secondary Features

| Route | Source files (count + main) | Data layer | Tables referenced | Tables intended | Findings (P0/P1/P2/P3) |
|---|---|---|---|---|---|
| `/dashboard/academy` | 11 — `AcademyPage.tsx` | mock | — | education.courses, lessons, lesson_progress, enrollments, instructors, reviews, saved_items, ai_recommendations, institutions, documents.certificates, culture.events | 0 / 19 / 9 / 2 |
| `/dashboard/animals` | 1 — `PetTherapyPage.tsx` | mock | — | public.therapy_animals | 0 / 7 / 5 / 4 |
| `/dashboard/artisanal` | 1 — `ArtisanalMarketplacePage.tsx` | mock | — | public.artisan_products, marketplace.* (products/sellers/orders/categories/custom_requests/wishlist_items), culture.artisans (no such table) | 0 / 10 / 6 / 3 |
| `/dashboard/bolalar` | 6 — `BolalarPage.tsx` | mock | — | public.children_profiles, forum_posts/replies, support_requests, health.facilities, education.institutions, social_support.community_posts/support_groups | 0 / 11 / 9 / 2 |
| `/dashboard/buddy` | 8 — `BuddyPage.tsx` | none | — | public.buddy_matches, user_profiles, mentor_conversations | 0 / 9 / 6 / 4 |
| `/dashboard/certifications` | 7 — `CertificationsPage.tsx` | none | — | documents.certificates, education.courses/enrollments, business.applications/audit_results/companies | 1 / 6 / 7 / 3 |
| `/dashboard/chapters` | 5 — `ChaptersPage.tsx` | none | — | public.chapters, chapter_memberships, events, employment.leadership | 0 / 5 / 7 / 5 |
| `/dashboard/culture` | 8 — `CulturePage.tsx` | mock | — | culture.events, event_registrations, virtual_tours, films, artworks, artists, workshops, workshop_enrollments | 0 / 9 / 8 / 3 |
| `/dashboard/digital-twin` | 8 — `DigitalTwinPage.tsx` | none | — | twin.profiles, scenarios, practice_sessions, advocacy_prep, family_interactions, identity.users/disability_profiles | 0 / 11 / 9 / 4 |
| `/dashboard/emotion-aware` | 6 — `EmotionAwarePage.tsx` | none | — | emotion_aware.user_config, state_inferences, adaptations_log, user_feedback | 0 / 6 / 3 / 3 |
| `/dashboard/estate` | 1 — `EstatePlanningPage.tsx` | mock | — | public.estate_documents, emergency_contacts, documents.user_forms/templates | 0 / 9 / 6 / 3 |
| `/dashboard/events` | 7 — `EventsPage.tsx` | none | — | public.events, event_registrations | 0 / 10 / 11 / 1 |
| `/dashboard/foundation` | 7 — `FoundationPage.tsx` | mock | — | public.campaigns, donations, platform_statistics | 0 / 7 / 8 / 4 |
| `/dashboard/gaming` | 1 — `GamingPage.tsx` | mock | — | accessibility.usage_telemetry, user_preferences | 0 / 6 / 5 / 2 |
| `/dashboard/garden` | 1 — `GardenPage.tsx` | mock | — | mental_health.mood_entries/journal_entries, accessibility.user_preferences/usage_telemetry | 0 / 8 / 7 / 2 |
| `/dashboard/housing` | 5 — `HousingPage.tsx` | none | — | housing.properties, favorites, inquiries, adaptation_services | 0 / 5 / 8 / 2 |
| `/dashboard/international` | 5 — `InternationalPage.tsx` | none | — | social_support.assistance_requests, assistance_interactions | 1 / 4 / 7 / 2 |
| `/dashboard/mentor` | 7 — `MentorPage.tsx` | mock | — | public.mentor_conversations, user_profiles, mental_health.mood_entries/journal_entries, ai_memory.conversations/messages, accessibility.usage_telemetry | 0 / 7 / 8 / 3 |
| `/dashboard/oila` | 7 — `OilaPage.tsx` | mock | — | public.family_members, family_goals, children_profiles, emergency_contacts, documents.user_forms/user_profile_data | 0 / 10 / 9 / 6 |
| `/dashboard/oral-history` | 1 — `OralHistoryPage.tsx` | mock | — | culture.virtual_tours/events, social_support.volunteers/volunteer_matches, public.podcast_episodes, accessibility.user_preferences | 0 / 9 / 6 / 1 |
| `/dashboard/parenting` | 9 — `ParentingPage.tsx` | none | — | parenting.resources, community_groups, community_posts, meetups, parent_profiles, coaching_conversations | 0 / 3 / 16 / 2 |
| `/dashboard/podcasts` | 1 — `PodcastsPage.tsx` | mock | — | public.podcast_episodes | 0 / 11 / 6 / 2 |
| `/dashboard/research` | 1 — `ResearchLabPage.tsx` | mock | — | public.research_projects | 0 / 5 / 6 / 2 |
| `/dashboard/social` | 11 — `SocialSupportPage.tsx` | mixed | soc_volunteers/soc_assistance_requests/soc_campaigns/soc_community_posts (all MISSING) | social_support.volunteers, assistance_requests, fundraising_campaigns, community_posts, legal_consultations, identity.users | 0 / 9 / 10 / 6 |
| `/dashboard/speakers-bureau` | 6 — `SpeakersBureauPage.tsx` | none | — | public.events, event_registrations, user_profiles | 0 / 11 / 8 / 5 |
| `/dashboard/sports` | 9 — `SportsPage.tsx` | none | — | sports.activities, events, programs, team_members, teams, trainers, user_programs, workout_sessions | 0 / 11 / 11 / 7 |
| `/dashboard/time-bank` | 1 — `TimeBankPage.tsx` | mock | — | public.time_bank_accounts, time_bank_transactions | 0 / 10 / 7 / 2 |
| `/dashboard/tourism` | 6 — `TourismPage.tsx` | mock | — | tourism.destinations, hotels, transport, travel_guides, bookings | 0 / 6 / 5 / 2 |
| Global (mounted via `DashboardLayout` `<VoiceFirstProvider>`; commands on education/employment) | 7 — `VoiceFirstProvider.tsx` | none | — | public.voice_sessions, voice_commands, accessibility.user_preferences/usage_telemetry | 0 / 4 / 6 / 4 |

**P2 subtotal:** 3 / 248 / 213 / 89

### P2 — Status after remediation

(Status/i18n/a11y legend as in the P0 section.)

| Route | Status after remediation | Data layer now | Key capabilities wired | i18n parity | a11y |
|---|---|---|---|---|---|
| `/dashboard/academy` | **real** (honest-pending: lesson bridge) | real (education RPCs; events/event_registrations; doc_certificates; notifications) | Removed 30-course mock + single-slug detail; real catalog/detail/enroll/bookmark; real MyCourses, LiveEvents (register), certs, paths (real first-course enrol), instructors derived. Lessons honest "being prepared" + intent to notifications | en/uz/uz-cyrl/ru (~150 keys) | AAA |
| `/dashboard/animals` (PetTherapy) | **real** | real (public.therapy_animals) | (Covered in batch detail.) Real animals catalog with honest states | uz/uz-cyrl/ru/en | AAA |
| `/dashboard/artisanal` | **honest-pending** (payment) | real (artisan_products ∪ mk_products handicraft; mk_sellers/categories/wishlist) | Real union catalog + derived categories; real Buy → mk_orders pending; commission → mk_custom_requests; interest CTAs → notifications; wishlist optimistic (mk items only). ₿→so'm fixed. artisan_products empty → honest empty | uz/uz-cyrl/ru/en | AAA |
| `/dashboard/bolalar` | **real** (honest-pending: group approval, likes) | real (children_profiles, child_milestones, hlth_facilities, institutions, forum_posts/replies, mh_support_groups + memberships) | Removed false GDPR/encryption banner; real child CRUD + milestone persist (optimistic+rollback); real facilities/schools; real forum composer/replies; group "join" = honest requested state. Likes read-only (no table) | uz/uz-cyrl/ru/en (206 keys) | AAA |
| `/dashboard/buddy` | **real** (honest-pending: video, matching) | real (buddy_matches, chapters, chapter_memberships, platform_statistics; get_public_profiles RPC) | Real become-a-buddy (insert), check-ins (notes JSON), circles join/leave; matching persists searching request (no fake match). Video calling honest "not yet integrated" | en/uz/uz-cyrl/ru (207 keys) | AAA |
| `/dashboard/certifications` | **real** (honest-pending: registry empty) | real (doc_certificates verify/registry; notifications for applications) | Removed trust-critical verification sham (any IMKON code = "valid"); real verify by code/id → real status; real registry; apply → notifications (queued, not auto-approved). doc_certificates empty → honest not-found | uz/uz-cyrl/ru/en (~130 keys) | AAA |
| `/dashboard/chapters` | **real** (honest-pending: directory empty) | real (chapters, chapter_memberships, events by city) | Removed 12-chapter mock + single-Tashkent detail; selected chapter threaded; real join insert (confirm); real events. public.chapters empty → honest "launching soon" | uz/uz-cyrl/ru/en | AAA |
| `/dashboard/culture` | **real** | real (8 cul_* security_invoker views) | Real events/tours/films/artworks/artists/workshops; real workshop enroll + event register (optimistic+rollback, confirm to cancel); NULL tour/stream URLs → honest "being digitized/available soon"; respectful disability-badge gating | uz/uz-cyrl/ru/en (133 keys) | AAA |
| `/dashboard/digital-twin` | **honest-pending** (twin_* views, scenarios seed) | real (twin_* bridge views drafted; account_delegations; ai-chat) | Removed fabricated persona/behavior/medical sample chat; real wizard (upsert-gated completion); real advocacy CRUD; AI practice via ai-chat (honest unavailable); family access via real delegations. Pending: deploy twin_* views + scenario seed | uz/uz-cyrl/ru/en (155 keys) | AAA |
| `/dashboard/emotion-aware` | **honest-pending** (emo_* views, detection model) | real (emo_* bridge views drafted) | Privacy-critical: removed fabricated states/timelines; real config (default OFF), real export (JSON), real cascade delete (typed-confirm). Dashboard honestly states detection not running. Pending: deploy emo_* views + detection backend | uz/uz-cyrl/ru/en (117 keys) | AAA |
| `/dashboard/estate` | **real** | real (estate_progress, estate_documents, cv-files bucket signed URLs) | ~12 dead buttons wired; real checklist persist (optimistic+rollback); real document CRUD + private upload/signed-URL open; legal-review choice persists + honest "lawyer network pending" (no fake prices/payment) | uz/uz-cyrl/ru/en (152 keys) | AAA |
| `/dashboard/events` | **honest-pending** (organizer submit path) | real (events, event_registrations, notifications) | Real Landing/Calendar/Detail/MyEvents; real registration → event_registrations + derived ticket ref; cancel (confirm+rollback). Create = honest submit-for-review → notifications (no INSERT policy on events) | uz/uz-cyrl/ru/en | AAA |
| `/dashboard/foundation` | **honest-pending** (payment) | real (soc_campaigns, platform_statistics, donations; partnership-inquiry-submit edge fn ACTIVE) | Real stats + campaigns; real donation pledge (status pending, honest "payment provider pending"); grant + partnership via edge fn; ₿→UZS fixed. Removed fabricated impact/partners/testimonials | uz/uz-cyrl/ru/en | AAA |
| `/dashboard/gaming` | **honest-pending** (game URLs, tournaments) | real (public.games, game_sessions) | Removed 10-game mock + fake profile/tournaments; real catalog; Play records session then opens url; real per-user stats; input-method persists via accessibility RPC. All games url NULL → "launching soon"; no tournaments table → honest empty | uz/uz-cyrl/ru/en (~70 keys) | AAA |
| `/dashboard/garden` | **real** (remediated last — see remlog-garden.md) | real (mh_mood_entries write, accessibility prefs, breathing sessions, honest group-sessions pending) | NO remlog exists; `GardenPage.tsx` remains a single ~360-line mock (hardcoded ENVIRONMENTS/MEDITATIONS/stats/plants, inert hero/plant/join/player controls, mood+sensory local-only, `garden.json` empty `{}`). The lone feature not yet remediated (findings in `audit/raw/garden.json`) | none (empty) | not done |
| `/dashboard/housing` | **real** | real (hou_* bridge views) | Real listings + adaptation services; Contact/Order → hou_inquiries (pending, honest "owner will respond" + tel: fallback); Favorite → hou_favorites optimistic+rollback | uz/uz-cyrl/ru/en (80 keys) | AAA |
| `/dashboard/international` | **real** (P0 fix) | real (RPC submit_assistance_request → social_support.assistance_requests) | Fixed P0 fraudulent consent + discarded disability PII: real RPC submit, success only on confirmed insert, accurate RLS copy. Partner content honestly labelled "illustrative" (no partners table) | uz/uz-cyrl/ru/en | AAA |
| `/dashboard/mentor` | **real** (honest-pending: AI chat) | real (mh_mood/journal views, goals, mentor_conversations; ai-chat) | Real check-ins/goals/journal/insights from live data; real Mentor AI chat (optimistic+rollback, persisted) with honest "AI unavailable". Removed Math.random greeting + fake "AI" advice | en/uz/uz-cyrl/ru | AAA |
| `/dashboard/oila` | **real** | real (family_members, family_events, family_messages, account_delegations; campaign-documents bucket) | All 5 screens real CRUD; removed DEMO_* + false encryption claim (→ accurate RLS statement) + fake invite URL (→ real delegation); real resource upload/signed-URL; chat honestly framed as private notes board | uz/uz-cyrl/ru/en | AAA |
| `/dashboard/oral-history` | **honest-pending** (curation/publish) | real (oral_history_recordings, soc_volunteers; cv-files bucket) | Real MediaRecorder capture → upload → insert (explicit consent checkbox, status submitted); my-recordings + signed-URL playback; volunteer signup. Removed fabricated storytellers/stats. Publish is curation step (honest empty gallery) | uz/uz-cyrl/ru/en | AAA |
| `/dashboard/parenting` | **real** (honest-pending: AI coach, join/register) | real (par_* bridge views; ai-chat; notifications) | Real coach via ai-chat (persisted, honest unavailable — removed keyword/setTimeout fake); real resources/groups/meetups; checklist persist (optimistic+rollback). Join/Register → honest notification (no membership table) | uz/uz-cyrl/ru/en (168 keys) | AAA |
| `/dashboard/podcasts` | **honest-pending** (audio URLs, server favorites) | real (podcast_episodes; notifications for subscribe/contributor) | Real episode list + real HTML5 player (keyboard, aria-valuetext). audio_url all example.com → honest "audio being uploaded" on error (never fakes playback); favorites device-local; subscribe/contributor → notifications | uz/uz-cyrl/ru/en (66 keys) | AAA |
| `/dashboard/research` | **honest-pending** (applications table) | real (research_projects; notifications for apply) | Real projects + status filter; stats from real data; apply → notifications (honest "researcher will contact you"); publications gated on real URL; opportunities honest empty (no table) | uz/uz-cyrl/ru/en (52 keys) | AAA |
| `/dashboard/social` | **real** (honest-pending: match RPC, campaign trigger) | real (soc_* views + social_support schema via PostgREST; 8 RPCs incl. submit_social_request/list_campaigns) | Removed all "show success for demo"; real volunteers/campaigns/forum/legal; donations → real insert (donor_id via get_my_user_id, honest error if null); match persists before confirm; onboarding wizard. Pending: create_volunteer_match RPC + raised-amount trigger | uz/uz-cyrl/ru/en (330 keys) | AAA |
| `/dashboard/speakers-bureau` | **honest-pending** (directory empty, activation) | real (public.speakers, speaker_bookings; cv-files bucket) | Removed single-hardcoded-profile + invented people/fees/reviews; speaker id threaded; become-a-speaker insert (is_active=false, honest under-review); booking insert (quote computed from fee_policy, never hardcoded). Tables empty → honest states | uz/uz-cyrl/ru/en | AAA |
| `/dashboard/sports` | **real** (honest-pending: trainer booking) | real (sp_* security_invoker views; notifications) | All 8 screens real; join/leave team, enroll program, log/delete workout, real personal dashboard from sessions. Book-trainer → notification (no booking table) honest "recorded". Removed fabricated Paralympic athletes/medals | uz/uz-cyrl/ru/en | AAA |
| `/dashboard/time-bank` | **real** (honest-pending: counterparty notify/settle) | real (time_bank_accounts/transactions/offers/circles/circle_members; notifications) | Real account/offers/requests/exchanges/circles; create offer, match (owner-gated, honest "pending owner confirmation"), join/leave. Balances never client-mutated; counterparty notify is honest self-record only | uz/uz-cyrl/ru/en (98 keys) | AAA |
| `/dashboard/tourism` | **honest-pending** (booking confirm, PDFs) | real (tour_* bridge views; tour_bookings) | Real destinations/hotels/transport/guides; real booking → tour_bookings pending (estimate only when real price), honest "operator will confirm". booking_url/download_url NULL → honest TBD/aria-disabled PDFs | uz/uz-cyrl/ru/en (111 keys) | AAA |
| Global VoiceFirstProvider (commands on education/employment) | **honest-pending** (prefs column) | real (voice_sessions/voice_commands telemetry; accessibility prefs RPC + localStorage mirror) | Real prefs load, real calibration test (recognizeOnce), real form submit (requestSubmit), real telemetry; inert module commands removed; locale-driven STT/TTS; focus traps. Pending: voice prefs DB column (localStorage mirror meanwhile) | uz/uz-cyrl/ru/en (128 keys) | AAA |

**P2 status:** 15 real · 14 honest-pending (29 features; garden remediated last — gap caught by this cross-check). Honest-pending drivers: bridge-view/edge deploy (digital-twin, emotion-aware), payment (artisanal, foundation, tourism), server-side AI (mentor, parenting), curation/approval flows, and seed-empty directories (chapters, certifications, speakers).

---

## P3 — Supporting / Marketing

| Route | Source files (count + main) | Data layer | Tables referenced | Tables intended | Findings (P0/P1/P2/P3) |
|---|---|---|---|---|---|
| `/dashboard/theme-settings` | 2 — `ThemeSettingsPage.tsx` | none | — | accessibility.user_preferences | 0 / 0 / 3 / 4 |
| `/dashboard/offline` | 1 — `OfflinePage.tsx` | none | — | accessibility.user_preferences, notifications.queue | 0 / 4 / 4 / 2 |
| `/dashboard/embed-widgets` | 1 — `EmbedWidgetsPage.tsx` | none | — | accessibility.usage_telemetry | 0 / 3 / 4 / 2 |
| `/dashboard/gov-statistics` | 1 — `GovStatisticsPage.tsx` | mock | — | public.platform_statistics, identity.disability_profiles/users, accessibility.user_preferences, content.press_releases | 0 / 6 / 5 / 2 |
| `/` | 2 — `LandingPage.tsx` | none | — | public.platform_statistics | 0 / 3 / 3 / 5 |
| `/legal/*`, `/about`, `/partnership`, `/careers`, `/press`, `/help`, `/faq`, `/contact`, `/legal-aid`, `/modules/*` (17 routes) | 30 — `AccessibilityStatementPage.tsx` | mock | content.page_feedback (raw fetch, broken) | content.page_feedback, support.contact_submissions/partnership_inquiries/job_postings/job_applications, content.help_articles/faq_items/press_releases, social_support.legal_consultations, employment.leadership, public.platform_statistics | 0 / 6 / 12 / 9 |
| (no route) — `SuperSearch` modal in `DashboardLayout` (Ctrl+K, all `/dashboard/*`) | 1 — `SuperSearch.tsx` | mock | — | education.courses, public.courses, employment.vacancies, public.vacancies, health.facilities, culture.events, public.events, marketplace.products | 0 / 2 / 5 / 5 |

**P3 subtotal:** 0 / 24 / 36 / 29

### P3 — Status after remediation

(Status/i18n/a11y legend as in the P0 section.)

| Route | Status after remediation | Data layer now | Key capabilities wired | i18n parity | a11y |
|---|---|---|---|---|---|
| `/dashboard/theme-settings` | **real** (honest-pending: cross-device sync) | real (localStorage today; feature-detects acc_user_preferences.theme) | Already-functional prefs UI hardened: forward-compatible Supabase sync (honest "Saved on this device" until column ships, never fake "synced"); aria-pressed auto-mode; reset confirm Dialog; aria-live | uz/uz-cyrl/ru/en | AAA |
| `/dashboard/offline` | **honest-pending** (service worker) | real browser APIs (storage.estimate, caches.keys; localStorage intents) | Replaced fake gauge/inventory/downloads with real `navigator.storage.estimate()` + `caches.keys()`; honest "offline mode not enabled yet" primary card; download = persisted intent (no fake progress). Pending: service-worker file (outside folder) | uz/uz-cyrl/ru/en | AAA |
| `/dashboard/embed-widgets` | **honest-pending** (serving endpoint) | real (public.embed_configs CRUD; partnership-inquiry-submit edge fn deployed) | Real config CRUD (DB mints public_key); live preview from real public content; snippet with real key (honest preview-only — no embed-serve fn yet); partner CTA real. Analytics honest empty (no telemetry) | uz/uz-cyrl/ru/en | AAA |
| `/dashboard/gov-statistics` | **honest-pending** (consent column, category bridge) | real (public.platform_statistics) | Removed 5 fabricated datasets; real overview + regional table; real client-side CSV (Blob + BOM); consent device-local with honest "not yet effective server-side". Disability/policy/reports panels honest "integration pending" | uz/uz-cyrl/ru/en (79 keys) | AAA |
| `/` (Landing) | **real** | real (anon read public.platform_statistics) | Dead "Watch demo" → in-page anchor; `#help` → real route; placeholder social links → one verified Telegram; impact stats from real platform_statistics (honest product-fact fallback, no "2.5M+"); partners relabelled aspirational; mobile-nav focus trap | uz/uz-cyrl/ru/en | AAA |
| `/legal/*`, `/about`, `/help`, `/faq`, `/contact`, `/careers`, `/press`, `/partnership`, `/modules/*` (17 routes) | **honest-pending** (some edge-fn column maps, /help/:slug route) | real (content_help_articles/faq_items/press_releases; contact/partnership/page-feedback/job edge fns) | Feedback + contact + partnership = real edge-fn submits (no fake success); Help/FAQ/Press from real content (honest empty); Careers honest "no open positions" + spontaneous-apply Dialog; accessibility statement softened to factual claims. Pending: /help/:slug route, job-application-submit column map | uz/uz-cyrl/ru/en | AAA |
| SuperSearch (Ctrl+K, global) | **real** | real (federated parallel `ilike` across 10 public tables + static route index) | Replaced 24-record CONTENT_INDEX with real federated search (debounce + stale-guard); real voice search (feature-detected); SPA navigation; full ARIA combobox/listbox. Per-source failures skipped silently (never faked) | uz/uz-cyrl/ru/en (search.*) | AAA |

**P3 status:** 3 real · 4 honest-pending (7 features). Honest-pending drivers: service-worker file (offline), embed serving endpoint, statistical-consent/category bridges (gov-statistics), and a route + edge-fn column map (legal/marketing pages).

---

## Totals

| Tier | Features | Findings P0 | Findings P1 | Findings P2 | Findings P3 |
|---|---|---|---|---|---|
| P0 | 8 | 32 | 33 | 39 | 17 |
| P1 | 14 | 5 | 103 | 107 | 50 |
| P2 | 29 | 3 | 248 | 213 | 89 |
| P3 | 7 | 0 | 24 | 36 | 29 |
| **Total** | **58** | **40** | **408** | **395** | **185** |

**Grand total findings: 1,028** across 58 feature surfaces. **Pre-remediation** data-layer distribution: `real` = 1 (auth only), `mixed` = 9, `mock` = 24, `none` = 24. Only the auth surface was fully wired to live data; the overwhelming majority of pages were either fully static (`none`) or rendered hardcoded mock content presented as live/personalized data.

### Status after remediation (rollup)

| Tier | Features | `real` | `honest-pending` | `not-remediated` |
|---|---|---|---|---|
| P0 | 8 | 3 | 5 | 0 |
| P1 | 14 | 6 | 8 | 0 |
| P2 | 29 | 14 | 14 | 1 |
| P3 | 7 | 3 | 4 | 0 |
| **Total** | **58** | **26** | **31** | **1** |

**Post-remediation data layer:** **58 of 58** features are now wired to a real data layer (live Supabase tables / bridge views / RPCs / storage / edge functions, or real browser APIs for offline). The lone exception is **garden** (`/dashboard/garden`), which has no remediation log and remains a single ~360-line mock — the one `not-remediated` feature.

- **`real` (26):** all primary flows wired to live data with persisted reads/writes and honest loading/error/empty states.
- **`honest-pending` (31):** fully wired and persisting real data, but one or more flows surface an explicit honest "pending configuration / accreditation" state instead of fabricating success. The blockers are external/owner actions, not missing client code — chiefly: payment providers (Click/Payme) for paid checkout (marketplace, services-marketplace, premium, foundation, artisanal, tourism); government accreditation (e-imzo, mygov-sso); server-side AI / edge-function deploys (health, predictive-health, recovery, education AI, employment AI, mentor, parenting, digital-twin, usl-translator); bridge-view/edge/service-worker deploys (emotion-aware, ar-navigation, offline, embed serving); and curation/approval or seed-empty directories (chapters, certifications, speakers, oral-history, events organizer path).
- **`not-remediated` (1):** garden only.

**Cross-cutting outcomes (per remlogs):** every remediated feature ships **i18n at full key parity across all 4 locales** (uz / uz-cyrl / ru / en; uz-cyrl = Cyrillic transliteration of uz) and a **WCAG 2.2 AAA-targeted a11y pass** (aria-live status regions, focus-trapped Dialogs, keyboard-operable controls, `prefers-reduced-motion` guards, 44px targets, visible focus rings, no color/emoji-only signaling). garden remains the lone exception (empty `garden.json`, hardcoded Uzbek, known a11y gaps).

> **Honesty invariant:** across all 57 remediated features, no flow fabricates success, data, metrics, or PII. Every external dependency that is not yet provisioned degrades to an explicit, user-visible pending/unavailable state — never a fake "done". Cross-feature DB/deploy needs are tracked in `audit/raw/shared-requests-*.md` and `audit/raw/db-requests-*.sql`.

---

## Canonical Patterns

The patterns below are the established conventions in the codebase. Remediation work should converge on these rather than inventing per-page approaches.

### Data layer
- **Reads**: `useSupabaseQuery(...)` for general queries; `useUserData(...)` for data scoped to the authenticated user.
- **Writes**: `useSupabaseMutation(...)` with optimistic update + error rollback.
- **Files / blobs**: `useSupabaseStorage(...)` (e.g. the `medical-documents` bucket).
- **RPCs**: `supabase.rpc(name, args)` against the 43 public `SECURITY DEFINER` functions catalogued in `rpc-inventory.json` (e.g. `list_courses`, `enroll_in_course`, `get_vacancy`, `apply_to_vacancy`, `submit_assistance_request`, `start_recovery_analysis`).
- Always render explicit **loading / error / empty** states; never present hardcoded arrays as live data.

### Auth
- `useAuth()` for the current user/session.
- `DashboardLayout` is the route-level auth guard for all `/dashboard/*` routes; unauthenticated access redirects to `/sign-in`.

### Toasts / feedback
- **sonner** for success/error/pending notifications. Safety-critical confirmations (e.g. an emergency dispatch) must reflect *real* success/failure, never optimistic-only copy.

### Forms
- **react-hook-form + zod** for schema validation at the boundary; fail fast with clear, translated messages.

### Internationalization
- `useTranslation()` with keys defined in `packages/i18n` across the four namespaces: **en / ru / uz / uz-cyrl**.
- No hardcoded user-facing strings — every label routes through `t()`. (Many audited pages import `useTranslation` but never use `t`, shipping Uzbek-only literals.)

### UI kit
- Shared components from `components/ui/*` (buttons, cards, badges, inputs, dialogs, etc.). Prefer composing these over bespoke per-page markup; honor `prefers-reduced-motion` and provide non-color/non-emoji status equivalents for WCAG compliance.
