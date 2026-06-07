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

---

## Totals

| Tier | Features | Findings P0 | Findings P1 | Findings P2 | Findings P3 |
|---|---|---|---|---|---|
| P0 | 8 | 32 | 33 | 39 | 17 |
| P1 | 14 | 5 | 103 | 107 | 50 |
| P2 | 29 | 3 | 248 | 213 | 89 |
| P3 | 7 | 0 | 24 | 36 | 29 |
| **Total** | **58** | **40** | **408** | **395** | **185** |

**Grand total findings: 1,028** across 58 feature surfaces. Data-layer distribution: `real` = 1 (auth only), `mixed` = 9, `mock` = 24, `none` = 24. Only the auth surface is fully wired to live data; the overwhelming majority of pages are either fully static (`none`) or render hardcoded mock content presented as live/personalized data.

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
