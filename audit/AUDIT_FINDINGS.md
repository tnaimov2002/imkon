# IMKON Audit Findings Register

_Generated from 58 per-feature audit JSONs in `audit/raw/`. Meta reports (advisors-security, advisors-performance, drift, infra-patterns, migrations-functions, rpc-inventory) are tracked separately._

**Total findings: 1044** across **58 features/pages**.

## Totals Dashboard

### By Severity

| Severity | Count | Meaning |
|---|---:|---|
| C  | 1 | Critical (data-layer / systemic blocker) |
| P0 | 45 | Safety-critical / blocking |
| P1 | 402 | High вЂ” broken core functionality |
| P2 | 405 | Medium вЂ” quality / a11y / UX |
| P3 | 191 | Low вЂ” polish / i18n / minor |
| **Total** | **1044** | |

### By Category

| Category | Count |
|---|---:|
| mock-data | 274 |
| fake-control | 262 |
| a11y | 216 |
| i18n | 92 |
| state-feedback | 74 |
| missing-backend | 66 |
| other | 34 |
| security | 17 |
| dead-link | 9 |

### By Page Tier

| Tier | Pages | Findings |
|---|---:|---:|
| P0 | 8 | 135 |
| P1 | 14 | 270 |
| P2 | 29 | 550 |
| P3 | 7 | 89 |

### By Data Layer (pages)

| dataLayer | Pages |
|---|---:|
| mock | 26 |
| none | 24 |
| mixed | 7 |
| real | 1 |

### Top 10 Systemic Patterns

Recurring failure modes ranked by prevalence across the codebase:

| # | Pattern | Category | Approx. count | Note |
|---:|---|---|---:|---|
| 1 | Hardcoded mock data presented as live/personalized | mock-data | 274 | Inline module-scope arrays for shelters, volunteers, courses, jobs, etc. |
| 2 | Dead CTAs / fake controls (no onClick or href) | fake-control | 262 | Primary buttons mutate only local state or do nothing |
| 3 | Accessibility gaps (missing aria-live, color/emoji-only status, unguarded motion) | a11y | 216 | ~46 findings explicitly cite missing aria-live |
| 4 | Hardcoded Uzbek-only strings despite en/ru/uz/uz-cyrl support | i18n | 92 | useTranslation imported but t() unused on many pages |
| 5 | No loading / error / empty / success states | state-feedback | 74 | Static pages render synchronously, no async feedback |
| 6 | Missing backend relations (tables, RPCs, edge functions) | missing-backend | 66 | notifications, chat_messages, forum_comments, ai-* edge fns |
| 7 | Empty backend tables behind UI that assumes data | mock-data/missing-backend | n/a | health.facilities, culture.*, sports.*, tourism.*, housing.*, marketplace.* |
| 8 | Security: client-trusted data, weak validation, exposure | security | 17 | e-imzo, mygov-sso, documents, multi-account delegation |
| 9 | Non-interactive form controls (checkboxes/toggles without onChange) | fake-control | n/a | Emergency kit checklists, settings toggles |
| 10 | Dead / placeholder links | dead-link | 9 | href="#" and unrouted nav targets |

---

## Findings by Feature

## [P0] crisis

- **Route(s):** `/dashboard/crisis`
- **Data layer:** `none`
- **Findings:** 13
- **Summary:** CrisisResponsePage is a single-file, P0 safety-critical page that is 100% static: no Supabase hooks, no useAuth, no mutations — dataLayer is 'none'. Every data set (alerts, shelters, volunteers, emergency plan, kit) is hardcoded mock content presented as live/personalized, and the central 'Emergency Help' beacon is ...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/crisis/CrisisResponsePage.tsx:15` | P0 | mock-data | ALERTS is a hardcoded inline array of two fake alerts (heat wave + water outage with literal dates 2026-04-23/2026-04-25). On a disaster-response page, presenting fabricated, stale 'live alerts' as... |
| `apps/web/src/features/crisis/CrisisResponsePage.tsx:35` | P0 | mock-data | SHELTERS is a hardcoded array of three fake shelters with invented names, capacities (500/200/300), current=0, distances ('2.3 km') and a11y tags, all stamped 'Tayyor' (Ready). Directing a person w... |
| `apps/web/src/features/crisis/CrisisResponsePage.tsx:42` | P0 | mock-data | VOLUNTEERS is a hardcoded array of three fake volunteers (Sardor A., Zulfiya M., Rustam K.) all marked available='Tayyor' with invented distances/skills. The HelpBeacon copy promises these voluntee... |
| `apps/web/src/features/crisis/CrisisResponsePage.tsx:57` | P0 | fake-control | HelpBeacon — the primary life-saving 'Favqulodda Yordam Tugmasi' (Emergency Help button). onClick only toggles local React state (setActive(!active)). It claims 'YORDAM CHAQIRILDI — Joylashuvingiz ... |
| `apps/web/src/features/crisis/CrisisResponsePage.tsx:21` | P1 | mock-data | PLAN_STATUS (the user's 'Shaxsiy favqulodda rejam' / personal emergency plan, completed 5/7, lastReviewed 2026-03-15, section list) is fully hardcoded. The card claims 'AI yordamida yaratilgan — si... |
| `apps/web/src/features/crisis/CrisisResponsePage.tsx:105` | P1 | fake-control | Hero CTA buttons 'Mening rejam' (My plan) and 'Ogohlantirishlar' (Alerts) at lines 105-106 have no onClick/href — they perform no navigation and no action. Two of the page's most prominent controls... |
| `apps/web/src/features/crisis/CrisisResponsePage.tsx:148` | P1 | fake-control | Plan section 'To'ldirish' (Complete/Fill) button has no onClick handler — it mutates nothing and cannot let the user actually complete the missing 'Favqulodda to'plam' or 'Muhim hujjatlar' sections... |
| `apps/web/src/features/crisis/CrisisResponsePage.tsx:161` | P1 | mock-data | Emergency Kit checklist is a hardcoded inline array of 8 items with fixed checked/unchecked state rendered as if it were the user's personalized kit ('Sizning ehtiyojlaringizga moslashtirilgan'). T... |
| `apps/web/src/features/crisis/CrisisResponsePage.tsx:1` | P2 | state-feedback | Because the entire page renders only static module-scope arrays, there are no loading, error, or real empty states anywhere. The only 'empty' branch (line 117-118, no active alerts) is unreachable ... |
| `apps/web/src/features/crisis/CrisisResponsePage.tsx:63` | P2 | a11y | HelpBeacon uses animate-pulse and scale transitions (line 63) with no prefers-reduced-motion guard. A pulsing/scaling emergency button can be problematic for users with vestibular or motion sensiti... |
| `apps/web/src/features/crisis/CrisisResponsePage.tsx:63` | P2 | a11y | HelpBeacon success state ('YORDAM CHAQIRILDI...') and the dynamically rendered emergency-contact list (lines 72-80) appear on click with no aria-live region, so screen-reader users get no announcem... |
| `apps/web/src/features/crisis/CrisisResponsePage.tsx:191` | P2 | a11y | Accessibility status of shelters and volunteer availability is conveyed via emoji + color Badges only (e.g. '♿ Aravach', '✅ Tayyor' vs '⏳ Band'). Emoji semantics are inconsistently exposed to assis... |
| `apps/web/src/features/crisis/CrisisResponsePage.tsx:88` | P3 | i18n | Pervasive hardcoded user-facing strings despite useTranslation() being imported (t is destructured at line 89 but never used). The entire UI ships single-language Uzbek literals: hero title 'Inqiro... |

## [P0] data-portability

- **Route(s):** `/dashboard/data-portability`
- **Data layer:** `mock`
- **Findings:** 14
- **Summary:** data-portability is a single-file (DataPortabilityPage.tsx), entirely mocked P0 SAFETY-CRITICAL surface: it presents IMKON's GDPR/Uzbek-data-law rights (access, export, erasure, restriction-of-processing, import, rectification) but has zero data layer — no useAuth, no Supabase query/mutation/storage, no '@/lib/supab...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/data-portability/DataPortabilityPage.tsx:16` | P0 | mock-data | DATA_CATEGORIES is a hardcoded inline array of fabricated record counts and sizes (identity count:12, health count:34/156KB, behavioral count:450, ai count:67, etc.) rendered as the user's actual p... |
| `apps/web/src/features/data-portability/DataPortabilityPage.tsx:41` | P0 | mock-data | MOCK_EXPORTS is a hardcoded array of fake prior export requests (full-export ZIP 'ready' with a fabricated expiry, a medical PDF 'downloaded') rendered in 'Avvalgi eksportlar' (Previous exports). U... |
| `apps/web/src/features/data-portability/DataPortabilityPage.tsx:185` | P0 | fake-control | The export 'Eksport qilish' (Export) flow is purely cosmetic: step 1->2->3 only call setStep. Step 3 (line 214-230) shows 'Eksport so'rovi yuborildi!' (Export request sent) with fabricated '~12 MB ... |
| `apps/web/src/features/data-portability/DataPortabilityPage.tsx:291` | P0 | fake-control | The 'O'chirishni boshlash' (Start deletion) button — the GDPR Article 17 Right-to-Erasure control, including the 'Hisobni butunlay' (delete entire account) option selected at line 256 — has no onCl... |
| `apps/web/src/features/data-portability/DataPortabilityPage.tsx:336` | P0 | fake-control | The processing-restriction toggles (ai_training, research, marketing, personalization, data_sharing) only flip local React state via toggleRestriction (line 306). They never persist to accessibilit... |
| `apps/web/src/features/data-portability/DataPortabilityPage.tsx:416` | P0 | fake-control | The Download button on a 'ready' export (PreviousExports) has no onClick handler at all — it renders an icon and does nothing when activated. A user trying to download their (fabricated) export get... |
| `apps/web/src/features/data-portability/DataPortabilityPage.tsx:382` | P1 | fake-control | All four 'Yuklash' (Upload) import buttons (medical records, work history, education docs, contacts) have no onClick handler, no file input, and no upload logic. The entire DataImport section is a ... |
| `apps/web/src/features/data-portability/DataPortabilityPage.tsx:429` | P1 | missing-backend | useTranslation() is imported and destructured (const { t }) but t() is never called — the page imports auth/i18n scaffolding while shipping zero real data wiring. There is no useAuth(), no useSupab... |
| `apps/web/src/features/data-portability/DataPortabilityPage.tsx:445` | P1 | fake-control | The four top-level 'User Rights' cards (Ko'rish/Eksport/Tuzatish/O'chirish huquqi — View/Export/Rectify/Delete) are static, non-interactive divs. They advertise a 'Tuzatish huquqi' (Right to rectif... |
| `apps/web/src/features/data-portability/DataPortabilityPage.tsx:56` | P2 | a11y | Headings use raw color via inline style with no semantic landmark structure: the page is a flat div (line 432) with no <main>/<section> landmarks, and section <h2> elements (e.g. line 56, 149, 246,... |
| `apps/web/src/features/data-portability/DataPortabilityPage.tsx:100` | P2 | a11y | The category accordion toggle button (line 80) expands/collapses a detail panel (line 100) but has no aria-expanded and no aria-controls linking the trigger to the revealed region, and the disclose... |
| `apps/web/src/features/data-portability/DataPortabilityPage.tsx:159` | P2 | a11y | The export step indicator (numbered 1/2/3 circles) is purely visual with color-only signaling (bg-blue-500 vs bg-gray-100) and no aria-current / progress semantics, so a screen-reader user cannot t... |
| `apps/web/src/features/data-portability/DataPortabilityPage.tsx:291` | P2 | state-feedback | Beyond being a fake control, the deletion flow has no confirmation gate for a destructive irreversible action (account/category erasure) and no loading/error/success feedback. Even once wired, the ... |
| `apps/web/src/features/data-portability/DataPortabilityPage.tsx:17` | P3 | i18n | Pervasive hardcoded single-language (Uzbek-Latin) UI strings throughout the file despite useTranslation being imported. Examples: header 'Ma'lumotlar huquqlari' (line 437), all DATA_CATEGORIES labe... |

## [P0] documents

- **Route(s):** `/dashboard/documents`
- **Data layer:** `mock`
- **Findings:** 19
- **Summary:** The entire documents feature is 100% mocked: no Supabase client, hooks, useAuth, mutations, or i18n appear in any of the 8 files, despite live documents.* tables existing (templates, user_forms, certificates, form_analytics, user_profile_data) — which are additionally unreachable through the canonical supabase-js ho...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/documents/MyForms.tsx:4` | P0 | mock-data | FORMS is a hardcoded array of fabricated application records with fake official reference numbers and statuses (e.g. 'VTK-2026-0412' submitted, 'PF-2026-1187' approved, 'SSV-2026-0834' approved, 'H... |
| `apps/web/src/features/documents/FormFillFlow.tsx:7` | P0 | security | AI_FIELDS hardcodes a fabricated person's full PII into the client bundle and renders it as the current user's data: full name 'Toshmatov Anvar Karimovich', DOB '15.03.1985', passport 'AB 1234567',... |
| `apps/web/src/features/documents/DigitalSignatures.tsx:34` | P0 | mock-data | Imzo tarixi (signature history) is a hardcoded array claiming three government applications (VITEK arizasi, Nafaqa arizasi, Stipendiya arizasi) were successfully E-signed. This fabricates legally m... |
| `apps/web/src/features/documents/FormFillFlow.tsx:61` | P0 | fake-control | Step 1 (AI fill) is theater: clicking 'AI to'ldirishni boshlash' just calls setStep(1), then step 1's 'To'ldirish tayyor' calls setStep(2). No AI call, no profile read, no analysis happens — the 'A... |
| `apps/web/src/features/documents/FormFillFlow.tsx:113` | P0 | fake-control | Step 4 'Imzo' (Signature) — the three signature method rows (Raqamli imzo / E-imzo davlat / Chop etib imzolash) are plain non-interactive divs (className 'doc-template', no onClick). Selecting a si... |
| `apps/web/src/features/documents/FormFillFlow.tsx:135` | P0 | fake-control | Step 5 'Ariza tayyor!' (Application ready!) success screen with 'Onlayn yuborish' (Submit online), 'PDF chop etish' (Print PDF) and 'Email orqali yuborish' (Send via email) buttons. None have onCli... |
| `apps/web/src/features/documents/CertificateLibrary.tsx:4` | P1 | mock-data | CERTS is a hardcoded array of fake certificates (IT asoslari, Mehnat huquqi, etc.) with fabricated 'verified' badges. Summary counters (lines 23-25) derive from this mock. Intended table: documents... |
| `apps/web/src/features/documents/FormTemplateLibrary.tsx:5` | P1 | mock-data | CATEGORIES is a large hardcoded template catalog (9 categories, 45+ templates) with hardcoded official agency names and processing times marked 'official: true' (VITEK, Pensiya fondi, SSV, Sud, FHD... |
| `apps/web/src/features/documents/FormUploadAnalyze.tsx:16` | P1 | fake-control | The file dropzone has no real file input — clicking it only calls setUploaded(true). No <input type=file>, no drag/drop handler, no actual upload to useSupabaseStorage. After the fake upload it dis... |
| `apps/web/src/features/documents/DigitalSignatures.tsx:26` | P1 | fake-control | Signature-method action buttons 'Imzo yaratish' / 'Sozlash' / 'Ulash' (Create signature / Set up / Connect) have no onClick handlers — they mutate nothing. The signature management screen is entire... |
| `apps/web/src/features/documents/CertificateLibrary.tsx:48` | P1 | fake-control | Per-certificate action buttons 'PDF' (download), 'Ulashish' (share), 'LinkedIn' (lines 48-50) have no onClick handlers — none download, share, or open LinkedIn. Dead controls on every certificate row. |
| `apps/web/src/features/documents/FormUploadAnalyze.tsx:60` | P1 | fake-control | Post-analysis action buttons 'AI bilan to'ldirish' and 'Shablonga qo'shish' (lines 60-61) have no onClick handlers — dead controls. |
| `apps/web/src/features/documents/DocumentsPage.tsx:1` | P2 | state-feedback | Entire feature has no data layer: no import of useSupabaseQuery/useUserData/useSupabaseMutation/useSupabaseStorage, no useAuth, no supabase client usage anywhere in the folder. Consequently there a... |
| `apps/web/src/features/documents/DocumentsLanding.tsx:6` | P2 | a11y | role='banner' applied to the in-page hero div. The banner landmark is reserved for the top-level site header; nesting another banner inside the app main content creates duplicate/incorrect landmark... |
| `apps/web/src/features/documents/DocumentsLanding.tsx:18` | P2 | mock-data | Hardcoded static stat counters ('50+' shablonlar, '80%+' avtomatik to'ldirish, '10+' kategoriyalar, '4' tillar) and a hardcoded 'Eng ko'p ishlatiladigan arizalar' (most-used applications) list (lin... |
| `apps/web/src/features/documents/FormFillFlow.tsx:31` | P2 | a11y | Stepper progress and the async 'AI analyzing...' panel (step 1) have no aria-live region and no programmatic current-step indicator (aria-current). Screen-reader users get no announcement of step c... |
| `apps/web/src/features/documents/DocumentsLanding.tsx:63` | P2 | a11y | Popular-template rows are divs with onClick + tabIndex={0} but no role='button' and no onKeyDown handler — not operable via keyboard (Enter/Space do not trigger onSelectTemplate). Same pattern in F... |
| `apps/web/src/features/documents/FormFillFlow.tsx:78` | P2 | a11y | Editable AI field rows are clickable divs (onClick=setEditingField) with no role, tabIndex, keyboard handler, or aria — not keyboard operable. editingField state is set but never used to render an ... |
| `apps/web/src/features/documents/DocumentsLanding.tsx:8` | P3 | i18n | Feature-wide: 100% of user-facing strings are hardcoded Uzbek Latin literals with zero useTranslation()/t() usage in any of the 8 files (titles, buttons, statuses, agency names, the security/blockc... |

## [P0] e-imzo

- **Route(s):** `/dashboard/e-imzo`
- **Data layer:** `mock`
- **Findings:** 15
- **Summary:** EImzoPage is a single-file, P0 SAFETY-CRITICAL legal digital-signature surface that is 100% mock with zero backend: it renders fabricated certificates (MOCK_CERTIFICATES), fabricated signed legal documents with fake SHA256 hashes (MOCK_DOCUMENTS), and a counterfeit signing wizard driven purely by local useState that...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/e-imzo/EImzoPage.tsx:16` | P0 | mock-data | MOCK_CERTIFICATES is a hardcoded inline array representing a legally-binding digital signature certificate (cloud E-Imzo, issuer, validity window, fingerprint). The entire certificate inventory on ... |
| `apps/web/src/features/e-imzo/EImzoPage.tsx:31` | P0 | mock-data | MOCK_DOCUMENTS is a hardcoded inline array of signed legal documents (employment contract, medical consent, disability certificate renewal, lease, academy certificate) with fake SHA256 hashes, fake... |
| `apps/web/src/features/e-imzo/EImzoPage.tsx:99` | P0 | fake-control | SigningFlow is a fake multi-step signing wizard driven only by local useState(step). Steps advance via setStep with no document upload, no certificate selection persistence, no cryptographic signin... |
| `apps/web/src/features/e-imzo/EImzoPage.tsx:173` | P0 | fake-control | Step 3 'Muvaffaqiyatli imzolandi!' (Successfully signed!) renders a hardcoded fake hash 'SHA256:q7r8s9...' (line 181) and client-side new Date() as the signing timestamp. It claims a successful leg... |
| `apps/web/src/features/e-imzo/EImzoPage.tsx:186` | P0 | fake-control | Post-sign action buttons 'Yuklab olish' (Download), 'QR kod' (QR code), and the per-document QR/Download/Eye buttons (lines 249-251) have no onClick handlers — they mutate and do nothing. On a lega... |
| `apps/web/src/features/e-imzo/EImzoPage.tsx:52` | P1 | fake-control | 'Qo'shish' (Add certificate) button in CertificateManagement header has no onClick and performs no action. Same for the empty-state 'Sertifikat qo'shish' button (line 89). Core action of the certif... |
| `apps/web/src/features/e-imzo/EImzoPage.tsx:132` | P1 | fake-control | 'Fayl tanlash' (Choose file) upload button in SigningFlow step 0 has no onClick and no file input; the dashed dropzone is non-functional. The 'Keyingi' (Next) button (line 134) advances the step re... |
| `apps/web/src/features/e-imzo/EImzoPage.tsx:280` | P1 | fake-control | PublicVerification: 'Demo tekshirish' (Demo verify) QR button (line 280) and the hash-verification 'Search' button (line 293) plus the SHA256 input (line 287) have no handlers/state — they verify n... |
| `apps/web/src/features/e-imzo/EImzoPage.tsx:161` | P2 | a11y | The signing progress spinner ('Imzolanmoqda...') and the success state are not announced via aria-live, so screen-reader users are not notified when the async-looking signing state changes or compl... |
| `apps/web/src/features/e-imzo/EImzoPage.tsx:199` | P2 | state-feedback | DocumentVault filters MOCK_DOCUMENTS purely in local state; there is no loading, error, or empty state for the document list (filtered.map renders an empty container silently when no documents matc... |
| `apps/web/src/features/e-imzo/EImzoPage.tsx:249` | P2 | a11y | Icon-only action buttons (QR code, Download, Eye on each document row, lines 249-251; QR/Download on success screen lines 186-187) contain only an SVG icon with no text label and no aria-label, lea... |
| `apps/web/src/features/e-imzo/EImzoPage.tsx:287` | P2 | a11y | The SHA256 verification <input> has only a placeholder and no associated <label> or aria-label, so screen-reader users get no programmatic name for the field on a verification control. (WCAG 2.2 — ... |
| `apps/web/src/features/e-imzo/EImzoPage.tsx:1` | P3 | other | Many imported lucide icons are unused (e.g. Shield, AlertTriangle, FileText, UserCheck, Briefcase, Heart, GraduationCap, Filter, Calendar, ExternalLink, Stamp, ArrowRight, RefreshCw) indicating the... |
| `apps/web/src/features/e-imzo/EImzoPage.tsx:117` | P3 | a11y | Step progress indicators use color (emerald vs gray) plus a numeric/checkmark glyph; the completed-vs-current distinction leans on color. Borderline color-only signaling on the wizard; verify contr... |
| `apps/web/src/features/e-imzo/EImzoPage.tsx:304` | P3 | i18n | useTranslation() is imported and `t` is destructured (line 304) but NEVER used; every user-facing string in the entire page is hardcoded single-language Uzbek (Latin). Worst offenders: page title/s... |

## [P0] health

- **Route(s):** `/dashboard/health`
- **Data layer:** `mixed`
- **Findings:** 22
- **Summary:** The Health module's VITEK AI medical-analysis flow is P0 SAFETY-CRITICAL and substantially broken end-to-end. The edge function persists nothing, every DB call targets non-existent public hlth_* views (real data lives in the client-unreachable health.* schema), and as a result the results screen reliably renders fab...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `supabase/functions/ai-analyze-vitek/index.ts:1` | P0 | missing-backend | SAFETY-CRITICAL backend drift: the ai-analyze-vitek edge function performs ZERO database writes (no .from/.insert/.upsert anywhere). The AI result is returned inline and never persisted to health.v... |
| `apps/web/src/features/health/vitek/VitekConsentScreen.tsx:40` | P0 | state-feedback | SAFETY-CRITICAL: handleAccept awaits logConsent but ignores its return value and proceeds to onAccept() unconditionally even when the consent audit write fails (which it always does given the missi... |
| `apps/web/src/features/health/HealthPage.tsx:100` | P0 | mock-data | SAFETY-CRITICAL: handleUploadComplete builds a `mockAnalysis` object that hardcodes warning_signs (e.g. chest pain, breathing difficulty, fainting), confidence_level 0.75, safety_validation_passed:... |
| `apps/web/src/features/health/HealthPage.tsx:189` | P0 | mock-data | SAFETY-CRITICAL: When no real analysis data is available, the results screen renders a fully hardcoded `defaultAnalysis` object (classification 'B', fabricated summary, fabricated specialist recomm... |
| `apps/web/src/features/health/healthApi.ts:236` | P0 | missing-backend | SAFETY-CRITICAL schema drift: createDocumentRecord/getUserDocuments/getVitekAnalysis/getLatestAnalysis/createShareLink/logConsent all read/write public views named hlth_medical_documents, hlth_vite... |
| `apps/web/src/features/health/healthApi.ts:365` | P0 | security | SAFETY-CRITICAL consent integrity: logConsent writes the medico-legal consent audit using a non-cryptographic 32-bit string hash (DJB-like, line 370-379) labeled 'Simple hash for audit'. This is tr... |
| `apps/web/src/features/health/HealthPage.tsx:252` | P1 | fake-control | The hub advertises three primary modules (Telemedicine, Medical Facilities, Medications) as navigable cards, but all three route to a hardcoded 'Tez kunda' (Coming soon) placeholder screen. These a... |
| `apps/web/src/features/health/vitek/VitekAnalysisResults.tsx:300` | P1 | fake-control | Dead control on a core/safety flow: the 'Xotirada saqlash' (Save) button has no onClick handler and mutates nothing. It implies the user is saving their analysis but does nothing. |
| `apps/web/src/features/health/vitek/VitekAnalysisProgress.tsx:37` | P2 | fake-control | The 9-stage progress display is purely simulated on a fixed timer (3-5s per stage) and is decoupled from any real analysis status. It auto-calls onComplete after the last fake stage regardless of w... |
| `apps/web/src/features/health/HealthPage.tsx:40` | P2 | missing-backend | Internal user id resolution queries supabase.schema('identity').from('users'). Per codebase canon the supabase-js 'schema' selection cannot reach non-public schemas (the schema option is silently i... |
| `apps/web/src/features/health/vitek/VitekDoctorShare.tsx:42` | P2 | missing-backend | handleGenerate builds a share URL `${origin}/share/vitek/${share_token}` but no /share/vitek/:token route exists in App.tsx (the catch-all redirects to '/'). Even if createShareLink succeeded, the ... |
| `apps/web/src/features/health/HealthHub.tsx:42` | P2 | a11y | Module cards use role='button' on a div with onKeyDown handling Enter/Space, which is acceptable, but the 'Coming soon' cards expose a badge with class 'hlth-module-card__badge--broken' yet remain ... |
| `apps/web/src/features/health/vitek/VitekDoctorShare.tsx:50` | P2 | a11y | Copy-to-clipboard success ('Nusxalandi!') and the generated-link success state are not announced to assistive tech (no aria-live region). The async share-link generation result and copy confirmatio... |
| `apps/web/src/features/health/vitek/VitekConsentScreen.tsx:60` | P2 | a11y | Consent items use role='checkbox' on a div with aria-checked, but each checkbox lacks an associated accessible label/labelledby linking the visible text, and there is no group role/legend tying the... |
| `apps/web/src/features/health/healthApi.ts:168` | P2 | security | uploadMedicalDocument reads VITE_SUPABASE_URL and POSTs the raw medical file to the storage REST endpoint via hand-rolled XHR with the user's access token. While the token is the user's own, bypass... |
| `apps/web/src/features/health/vitek/VitekDocumentUpload.tsx:336` | P2 | a11y | Upload progress (overall % and per-file %) and upload error blocks (lines 336-342, 394-401) are rendered visually only with no aria-live announcement, so screen-reader users get no feedback during/... |
| `apps/web/src/features/health/vitek/VitekConsentScreen.tsx:12` | P3 | i18n | All 6 legally-significant consent items and UI labels ('AI tahlil uchun rozilik', 'Keyingi', etc.) are hardcoded Uzbek with no t(). Consent text is medico-legal and must be available/auditable in e... |
| `apps/web/src/features/health/vitek/VitekWelcomeScreen.tsx:24` | P3 | i18n | Entire VITEK welcome screen ships single-language hardcoded Uzbek (title, descriptions, AI-can/cannot copy, security copy, mandatory legal disclaimer at line 84) with no useTranslation. The health.... |
| `apps/web/src/features/health/vitek/VitekDocumentUpload.tsx:57` | P3 | i18n | All upload UI strings, validation error messages, and the file-category labels (FILE_CATEGORIES in healthApi.ts lines 424-431) are hardcoded Uzbek. Validation messages shown to users (file too larg... |
| `apps/web/src/features/health/vitek/VitekAnalysisResults.tsx:138` | P3 | i18n | Results screen (classification banner copy, section titles, chips like 'Yengil'/'O\'rtacha'/'Og\'ir', emergency-call banner '...darhol 103 ga qo\'ng\'iroq qiling', all buttons) is hardcoded Uzbek w... |
| `apps/web/src/features/health/HealthPage.tsx:256` | P3 | i18n | Coming-soon placeholder hardcodes Uzbek strings ('Tez kunda', 'Bu bo\'lim hozirda ishlab chiqilmoqda...', 'Orqaga qaytish') even though a fully-populated health.json 'coming_soon' i18n namespace (t... |
| `apps/web/src/features/health/vitek/VitekAnalysisResults.tsx:297` | P3 | state-feedback | Print button calls window.print() with no print-optimized stylesheet shown; share/save/find-doctor actions give no loading/disabled feedback. Minor polish on a results page that prints medical info. |

## [P0] mental-health

- **Route(s):** `/dashboard/mental-health`
- **Data layer:** `none`
- **Findings:** 19
- **Summary:** The mental-health feature is a P0 safety-critical module that is entirely UI-only: there is zero Supabase usage in any of the 10 files, so no data is ever read or persisted despite mental_health.assessments/crisis_events/safety_plans/mood_entries/journal_entries/therapists/support_groups all existing in the live DB....

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/mental-health/TherapistFinder.tsx:6` | P0 | mock-data | All 8 therapists are hardcoded fake people (THERAPISTS array) with fabricated names, PhD/psychiatrist titles, '✓ Tasdiqlangan' (Verified) badges, ratings (4.6-5.0), prices, addresses, and disabilit... |
| `apps/web/src/features/mental-health/CrisisResources.tsx:60` | P0 | fake-control | 'Xavfsizlik rejamni yaratish' (Create my safety plan) button has NO onClick handler. The 6-step safety plan is purely static informational text with no inputs and no persistence. A crisis safety pl... |
| `apps/web/src/features/mental-health/TherapistFinder.tsx:62` | P0 | fake-control | Therapist 'Online' booking button has no onClick handler (does nothing), and the contact link is `<a href="tel:+998">` (line 63) — an incomplete, non-dialable phone number identical for every thera... |
| `apps/web/src/features/mental-health/MentalHealthAssessment.tsx:71` | P0 | missing-backend | Suicidal-ideation handler is an empty no-op. When the user answers PHQ-9 item 9 (self-harm/death thoughts) with score >= 1, the code does `if (i === 8 && o.score >= 1) { /* Flag suicidal ideation *... |
| `apps/web/src/features/mental-health/MentalHealthAssessment.tsx:77` | P0 | missing-backend | PHQ-9 'Natijalarni ko'rish' (View results) computes severity client-side only and never saves the assessment. mental_health.assessments exists in the live DB but is never written. Screening history... |
| `apps/web/src/features/mental-health/SupportGroupsHub.tsx:5` | P1 | mock-data | All 9 support groups are hardcoded (GROUPS array) with fabricated member counts (18-45), weekly schedules, and named facilitators. Presents non-existent groups as joinable real services. Intended t... |
| `apps/web/src/features/mental-health/MentalHealthJourney.tsx:17` | P1 | mock-data | MOOD_DATA is hardcoded simulated mood data (explicit comment 'Simulated mood data for last 7 days') rendered as the user's 'Haftalik kayfiyat' (Weekly mood) chart, plus a fabricated '↑ Yaxshilanmoq... |
| `apps/web/src/features/mental-health/PsychoeducationHub.tsx:32` | P1 | dead-link | All 15 psychoeducation topic cards are non-interactive `<div role="article">` with a ChevronRight affordance and '{n} maqola' (n articles) badges implying navigation to article content, but there i... |
| `apps/web/src/features/mental-health/SelfHelpTools.tsx:38` | P1 | fake-control | Mood selector shows '✅ Kayfiyatingiz saqlandi! Har kuni kuzating.' (Your mood was saved!) but the value is only stored in local component state (useState selectedMood) and is never persisted. The s... |
| `apps/web/src/features/mental-health/SelfHelpTools.tsx:42` | P1 | fake-control | All 9 self-help tool cards (meditation, breathing, grounding, CBT thought records, journaling, sleep hygiene, worry time, social-anxiety toolkit, anger management) are non-interactive `<div classNa... |
| `apps/web/src/features/mental-health/SupportGroupsHub.tsx:43` | P1 | fake-control | 'Qo'shilish' (Join) button on every support group has no onClick handler — clicking does nothing. No membership is recorded. Combined with the fully fabricated GROUPS array (fake members counts, sc... |
| `apps/web/src/features/mental-health/MentalHealthJourney.tsx:59` | P1 | fake-control | All 8 journey section cards (mood trends, screening history, therapy-session log, medication tracker, what-helped list, warning signs, recovery milestones, gratitude journal) are non-interactive `<... |
| `apps/web/src/features/mental-health/mental-health.css:29` | P2 | a11y | Multiple components animate `transition: all` (cards line 29, .mh-btn line 47, .mh-topic-row line 55, .mh-likert-btn line 61, .mh-mood-btn line 66, .mh-therapist-card line 69) and MentalHealthJourn... |
| `apps/web/src/features/mental-health/FamilyMentalHealth.tsx:32` | P2 | dead-link | All 13 family-resource rows across three sections are non-interactive `<div className="mh-topic-row">` with a ChevronRight affordance (line 38) implying navigation, but have no onClick and no desti... |
| `apps/web/src/features/mental-health/SelfHelpTools.tsx:35` | P2 | a11y | The mood-selector buttons use aria-label `Kayfiyat {i+1}/7` (Mood n/7) which conveys only a numeric position, not the actual emotion, and selection state is signaled by the 'selected' CSS class (co... |
| `apps/web/src/features/mental-health/mental-health.css:55` | P2 | a11y | Non-interactive elements present a false interactive affordance: .mh-topic-row (line 55), .mh-therapist-card (line 69), and .mh-card (line 29) all set `cursor: pointer`, but in PsychoeducationHub/F... |
| `apps/web/src/features/mental-health/MentalHealthAssessment.tsx:88` | P2 | a11y | The PHQ-9 results block and the critical self-harm warning (lines 88-97) appear dynamically after clicking 'View results' but are not wrapped in an aria-live region. Screen-reader users get no anno... |
| `apps/web/src/features/mental-health/MentalHealthLanding.tsx:13` | P3 | a11y | The always-visible crisis bar uses role="alert" (line 13) on static, persistent content. role="alert" implies an assertive live region for transient urgent messages; applying it to permanent UI cau... |
| `apps/web/src/features/mental-health/MentalHealthLanding.tsx:14` | P3 | i18n | Entire feature ships hardcoded Uzbek-Latin user-facing strings with no react-i18next (no useTranslation in any of the 10 files; only MentalHealthPage uses voice commands). Worst offenders: MentalHe... |

## [P0] mygov-sso

- **Route(s):** `/dashboard/mygov-sso`
- **Data layer:** `mock`
- **Findings:** 14
- **Summary:** MyGovSSOPage is a single-file, P0 safety-critical government SSO/identity surface that is 100% mock: there is no Supabase/auth wiring at all. The core government-identity controls are fake — link/unlink toggle React local state (setIsLinked true/false), 'Sinxronlash' is a 2s setTimeout with no backend, the primary '...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/mygov-sso/MyGovSSOPage.tsx:16` | P0 | mock-data | GOV_SERVICES — hardcoded inline array of 8 government services (disability certificate, benefits, special equipment, healthcare, pension, housing subsidy, education grants, complaint filing) with f... |
| `apps/web/src/features/mygov-sso/MyGovSSOPage.tsx:44` | P0 | fake-control | MyGovConnection — the entire government SSO (MyGov.uz) link/unlink flow is fake. `isLinked` is React local state initialized to `true` (line 45). 'MyGov bilan ulash' (link) just calls setIsLinked(t... |
| `apps/web/src/features/mygov-sso/MyGovSSOPage.tsx:48` | P0 | fake-control | handleSync — 'Sinxronlash' (Sync official profile data) is a pure setTimeout(2000) animation: setSyncing(true) then setSyncing(false) after 2s (lines 48-51, button lines 114-117). No fetch of gover... |
| `apps/web/src/features/mygov-sso/MyGovSSOPage.tsx:208` | P0 | fake-control | 'Ariza boshlash' (Start application) button has NO onClick handler — it is a dead primary CTA on the government-services detail panel. The core action of the entire page (actually applying for a go... |
| `apps/web/src/features/mygov-sso/MyGovSSOPage.tsx:1` | P1 | missing-backend | Whole page has zero data layer: no import of useSupabaseQuery/useUserData/useSupabaseMutation/useSupabaseStorage, no '@/lib/supabase', no useAuth. Every section (connection, synced fields, services... |
| `apps/web/src/features/mygov-sso/MyGovSSOPage.tsx:28` | P1 | mock-data | ACTIVE_APPLICATIONS — hardcoded inline array of 2 fabricated government applications with fake reference numbers (GOV-2026-04-1234), submission dates and statuses, rendered as the user's real 'Famo... |
| `apps/web/src/features/mygov-sso/MyGovSSOPage.tsx:34` | P1 | mock-data | SYNCED_FIELDS — hardcoded array claiming six PII fields (full name, DOB, address, JSHSHIR national ID, disability category, benefits status) are 'verified: true' and synced from MyGov on 2026-04-23... |
| `apps/web/src/features/mygov-sso/MyGovSSOPage.tsx:79` | P1 | mock-data | Hardcoded connection metadata rendered as if live: masked MyGov ID '••••••4567' (line 79), 'Ulangan sana' 2026-01-15 (line 83), 'Oxirgi sinxronizatsiya' 2026-04-23 09:30 (line 87), 'Rozilik: Toliq ... |
| `apps/web/src/features/mygov-sso/MyGovSSOPage.tsx:118` | P1 | state-feedback | Destructive action 'Uzish' (unlink government account) executes immediately on click (setIsLinked(false)) with no confirmation dialog and no aria-live announcement. Even once wired to a real unbind... |
| `apps/web/src/features/mygov-sso/MyGovSSOPage.tsx:79` | P2 | security | PII handling on a P0 identity page: JSHSHIR (Uzbek national ID) is presented as a synced verified field (line 38) and a masked MyGov ID is shown (line 79). Currently fabricated, but the design rend... |
| `apps/web/src/features/mygov-sso/MyGovSSOPage.tsx:102` | P2 | a11y | Decorative emoji used as the only icon/label carrier in multiple actionable/info contexts without aria-hidden or text alternative: GOV_SERVICES service icons (line 180, emoji from data), benefit-ca... |
| `apps/web/src/features/mygov-sso/MyGovSSOPage.tsx:114` | P2 | a11y | Async 'Sinxronlash' action has no aria-live region: when syncing toggles, the spinner (Loader2) and label change visually but the state change is not announced to assistive tech. The page never use... |
| `apps/web/src/features/mygov-sso/MyGovSSOPage.tsx:193` | P2 | a11y | Service detail disclosure: clicking a service button (lines 174-190) toggles a detail panel (lines 193-210) but the trigger buttons have no aria-expanded / aria-controls relationship to the reveale... |
| `apps/web/src/features/mygov-sso/MyGovSSOPage.tsx:266` | P3 | i18n | Pervasive hardcoded Uzbek (Latin) user-facing strings despite `const { t } = useTranslation()` being imported (line 266) and never used — `t` is dead. Every visible label is a literal: page title '... |

## [P0] predictive-health

- **Route(s):** `/dashboard/predictive-health`
- **Data layer:** `none`
- **Findings:** 19
- **Summary:** predictive-health is a P0 safety-critical health-monitoring feature that is a fully static prototype with NO data layer: it has zero useSupabase/useAuth/@/lib/supabase/useTranslation imports across all 8 components, despite 7 live predictive_health.* tables existing for exactly this data. The most dangerous issues a...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/predictive-health/HealthRiskScore.tsx:4` | P0 | mock-data | SAFETY-CRITICAL: Disease-risk percentages are entirely fabricated hardcoded constants (RISK_CATEGORIES: Yurak-qon tomir 15%, Diabet 35%, Onkologik 30%, etc.) plus a hardcoded overall '22/100' risk ... |
| `apps/web/src/features/predictive-health/SymptomChecker.tsx:60` | P0 | mock-data | SAFETY-CRITICAL: The AI symptom-checker renders a hardcoded inline array of medical 'diagnoses' with fabricated probability percentages (45% 'Stress bosh og'rig'i', 30% 'Migren', 15% 'Sinusit', 10%... |
| `apps/web/src/features/predictive-health/MedicationManager.tsx:4` | P1 | mock-data | SAFETY-RELEVANT: Medication list and reminders are hardcoded (MEDICATIONS: Metformin 500mg, Lisinopril 10mg, etc.; REMINDERS at line 12). These look like the patient's real prescriptions/dose sched... |
| `apps/web/src/features/predictive-health/HealthDashboard.tsx:4` | P1 | mock-data | All vitals are hardcoded mock records (VITALS: heart 72bpm, BP 120/80, SpO2 98%, temp 36.6, weight 72.5kg/BMI 23.4, glucose 5.2 mmol/L) plus a hardcoded health score of 78/100 (lines 27) and a stat... |
| `apps/web/src/features/predictive-health/MedicationManager.tsx:37` | P1 | fake-control | SAFETY-RELEVANT: 'Qabul qildim' (I took it) medication-adherence button has no onClick handler. A patient confirming they took a dose results in nothing being recorded — the reminder never updates ... |
| `apps/web/src/features/predictive-health/WearableSync.tsx:44` | P1 | fake-control | 'Yangi qurilma qo'shish' (Add new device) Bluetooth pairing button has no onClick handler. The primary action of the wearable-sync screen does nothing — no pairing flow, no Web Bluetooth call, no D... |
| `apps/web/src/features/predictive-health/MedicationManager.tsx:46` | P1 | fake-control | 'Qo'shish' (Add medication) button has no onClick handler and no add form. A core action of a medication manager mutates nothing. |
| `apps/web/src/features/predictive-health/SymptomChecker.tsx:53` | P1 | missing-backend | The 'AI tahlilni boshlash' (Start AI analysis) button only flips a local boolean (setShowResult(true)). No symptom session is recorded, no analysis is performed, and there is no loading/error/empty... |
| `apps/web/src/features/predictive-health/AppointmentScheduler.tsx:58` | P1 | fake-control | 'Yozilish' (Book) button on each doctor has no onClick handler. Booking a doctor appointment — a core flow on this screen — mutates nothing and gives no feedback. |
| `apps/web/src/features/predictive-health/AppointmentScheduler.tsx:4` | P2 | mock-data | Upcoming appointments (UPCOMING: Dr. Karimov 27-aprel etc.) and available doctors (DOCTORS) are hardcoded constants presented as the user's real upcoming appointments and a real provider directory.... |
| `apps/web/src/features/predictive-health/WearableSync.tsx:4` | P2 | mock-data | Connected devices, battery levels, and last-sync times are hardcoded (DEVICES: Mi Band 8 72%, Omron M3, Accu-Chek disconnected, etc.). Presented as the user's actually-paired devices with live batt... |
| `apps/web/src/features/predictive-health/PredictiveHealthPage.tsx:13` | P2 | missing-backend | Screen navigation uses local useState ('landing'\|'dashboard'\|...) instead of routing/URL state, so deep links, back-button, and shareable state do not work (e.g. /dashboard/predictive-health alwa... |
| `apps/web/src/features/predictive-health/predictive-health.css:26` | P2 | a11y | No prefers-reduced-motion handling anywhere in the stylesheet despite multiple transforms/transitions (.ph-card translateY hover line 27, .ph-btn-primary translateY hover line 43, .ph-chart-bar hei... |
| `apps/web/src/features/predictive-health/HealthDashboard.tsx:33` | P2 | a11y | Status is signaled by color + emoji only in several places: vital trend arrows colored green/grey (lines 50), risk badges colored by score (HealthRiskScore line 46), device connected/disconnected b... |
| `apps/web/src/features/predictive-health/SymptomChecker.tsx:36` | P2 | a11y | Body-part and symptom selectors are toggle buttons whose selected state is conveyed only by background color/border and a leading checkmark glyph; they lack aria-pressed, so screen readers do not a... |
| `apps/web/src/features/predictive-health/PredictiveHealthLanding.tsx:52` | P2 | mock-data | 'Tezkor salomatlik holati' (Quick health status) tiles render hardcoded vitals (Yurak 72 bpm, Bosim 120/80, Uyqu 7.5 soat, Qadamlar 6,240, Harorat 36.6, Suv 1.8L) on the landing page, presented as ... |
| `apps/web/src/features/predictive-health/HealthDashboard.tsx:59` | P2 | a11y | Weekly heart-rate bar 'chart' is presented purely visually (colored bars with numeric labels) with no role/img + aria-label or accessible table alternative, so screen-reader users get an unlabeled ... |
| `apps/web/src/features/predictive-health/PredictiveHealthLanding.tsx:8` | P3 | i18n | Entire feature ships single-language hardcoded Uzbek strings with no useTranslation/t() usage anywhere in the folder (confirmed: zero react-i18next imports). Every heading, label, button, disclaime... |
| `apps/web/src/features/predictive-health/predictive-health.css:26` | P3 | a11y | No explicit :focus-visible styling is defined for interactive elements (.ph-card, .ph-btn, .ph-back, and the inline-styled toggle buttons in SymptomChecker). Keyboard focus relies entirely on the U... |

## [P1] accessibility

- **Route(s):** `/dashboard/accessibility`
- **Data layer:** `mixed`
- **Findings:** 8
- **Summary:** The Accessibility page is largely real and functional on the client: useAccessibility applies every preference to the DOM and persists to localStorage with cross-tab BroadcastChannel sync, and the Voice-First integration wires to a genuine engine context. However the DB persistence layer is the weak point: both load...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/hooks/useAccessibility.ts:279` | P1 | missing-backend | saveToDatabase() persists preferences exclusively via RPC supabase.rpc('save_my_accessibility_prefs', { prefs }). This RPC function is NOT defined in any migration under supabase/migrations/*.sql (... |
| `apps/web/src/hooks/useAccessibility.ts:182` | P2 | missing-backend | Hydration on mount calls supabase.rpc('get_my_accessibility_prefs'). Same undefined RPC. The error is swallowed by try/catch (console.warn only), so a missing function silently degrades to localSto... |
| `apps/web/src/features/accessibility/AccessibilityPage.tsx:361` | P2 | state-feedback | Reset control ('Qaytarish' -> resetToDefaults) is destructive: it wipes ALL accessibility preferences (high contrast, font size, TTS, motor settings, etc.) instantly with no confirmation dialog and... |
| `apps/web/src/features/accessibility/AccessibilityPage.tsx:365` | P2 | a11y | Save status feedback (saving / saved / error) is rendered only as a changing icon+label inside the button with no aria-live region. Screen-reader users get no announcement when a save succeeds ('Sa... |
| `apps/web/src/features/accessibility/AccessibilityPage.tsx:67` | P3 | i18n | Pervasive hardcoded single-language (Uzbek) user-facing strings. No 'accessibility' locale namespace exists in packages/i18n (en/ru/uz/uz-cyrl have no accessibility.json). Only t('modules.accessibi... |
| `apps/web/src/features/accessibility/AccessibilityPage.tsx:113` | P3 | other | Pref/data drift between UI and hook type: the font-size Select offers value '0.8' (Kichik 80%) but DEFAULTS.font_size_multiplier and the load path floor invalid values via Number()\|\|DEFAULT. Also... |
| `apps/web/src/features/accessibility/AccessibilityPage.tsx:295` | P3 | other | Duplicate DOM id 'voice-nav': used once at line 121 region (id="voice-nav" on the Motor 'Ovozli navigatsiya' toggle, line 206) and again at line 295 for the Voice-First 'Ovozli navigatsiya' toggle.... |
| `apps/web/src/features/accessibility/AccessibilityPage.tsx:333` | P3 | a11y | The 'Ovoz rejimini sozlash va yoqish' activation control is a raw <button> with custom gradient styling rather than the shared Button component. It does include min-h-[44px] and an aria-hidden icon... |

## [P1] ar-navigation

- **Route(s):** `/dashboard/ar-navigation`
- **Data layer:** `none`
- **Findings:** 26
- **Summary:** The ar-navigation feature (mounted at /dashboard/ar-navigation, P1 core) is a fully static UI shell with NO data layer: zero imports of @/hooks/useSupabase, @/lib/supabase, useAuth, or i18n, despite four live ar_navigation tables (buildings, routes, waypoints, obstacle_reports, navigation_sessions) existing and bein...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/ar-navigation/BuildingDirectory.tsx:5` | P1 | mock-data | BUILDINGS catalog (8 buildings with names, addresses, a11y_score, features, floors) is fully hardcoded. The landing page advertises '50+ bino' but only 8 static records exist. Intended table ar_nav... |
| `apps/web/src/features/ar-navigation/IndoorNavigation.tsx:6` | P1 | mock-data | FLOORS and BUILDINGS are hardcoded. Worse, FLOORS is a single static 3-floor plan reused for EVERY building regardless of selection, and the 'Jonli' (Live) badge (line 63) falsely claims the floor ... |
| `apps/web/src/features/ar-navigation/AudioNavigation.tsx:6` | P1 | mock-data | DEMO_STEPS is a hardcoded 8-step demo route (variable name literally 'DEMO_STEPS'). The audio navigation — explicitly marketed for blind/low-vision users — is a canned demo, not a real route from a... |
| `apps/web/src/features/ar-navigation/ARCameraView.tsx:10` | P1 | mock-data | DESTINATIONS is a hardcoded inline array of 5 fake places with fabricated distances/times. This is the primary data the AR/navigation flow operates on; should be derived from ar_navigation.building... |
| `apps/web/src/features/ar-navigation/AccessibleRoutes.tsx:14` | P1 | mock-data | SAMPLE_ROUTES (3 fake routes) and ROUTE_TYPES are hardcoded. The 'Namuna yo'llar' rows are styled and tabIndex=0 (focusable) but non-actionable, and represent navigation data that should come from ... |
| `apps/web/src/features/ar-navigation/ObstacleReporter.tsx:16` | P1 | mock-data | RECENT_REPORTS is a hardcoded array of 5 fake obstacle reports (Pandus buzilgan, chuqurlik, etc.) rendered as if it were a live community feed. Should come from ar_navigation.obstacle_reports order... |
| `apps/web/src/features/ar-navigation/ARCameraView.tsx:40` | P1 | fake-control | 'AR navigatsiyani boshlash' only flips local isActive state into a SIMULATED viewport. Despite landing-page 'WebXR' / camera-feed claims, there is no getUserMedia, no <video>, no WebXR session — th... |
| `apps/web/src/features/ar-navigation/AudioNavigation.tsx:46` | P1 | fake-control | The Play/Pause button only toggles isPlaying state; NOTHING is ever spoken. Despite being a screen-reader/low-vision audio navigation tool, there is no SpeechSynthesis (TTS), no audio element, no v... |
| `apps/web/src/features/ar-navigation/ObstacleReporter.tsx:49` | P1 | fake-control | 'Rasm biriktirish' (Attach photo) button has no onClick handler — dead control. No file input, no useSupabaseStorage upload. |
| `apps/web/src/features/ar-navigation/ObstacleReporter.tsx:50` | P1 | fake-control | 'Joylashuvni qo'shish' (Add location) button has no onClick handler — dead control. No geolocation capture, yet obstacle reports are location-centric. |
| `apps/web/src/features/ar-navigation/ObstacleReporter.tsx:53` | P1 | missing-backend | Primary 'Xabar yuborish' (Submit report) button has NO onClick handler and no mutation. The entire crowdsourced obstacle-reporting flow is non-functional: selecting a type and typing a description ... |
| `apps/web/src/features/ar-navigation/ARNavigationPage.tsx:16` | P2 | fake-control | Registered voice commands (AR_COMMANDS) declare defaultTarget values 'camera'/'indoor'/'audio' that correspond to this page's internal Screen state, but the component never subscribes to voice inte... |
| `apps/web/src/features/ar-navigation/AccessibleRoutes.tsx:48` | P2 | a11y | Sample-route rows have tabIndex={0} (keyboard focusable) and a ChevronRight affordance implying navigation, but no onClick, role, or keydown handler. Focusable-but-inert controls are a WCAG 2.2 ope... |
| `apps/web/src/features/ar-navigation/AudioNavigation.tsx:51` | P2 | a11y | Step progress bar and the changing current-step text have no aria-live region; for blind users of an audio-nav tool, step changes are announced neither visually-for-AT nor via speech. The progress ... |
| `apps/web/src/features/ar-navigation/BuildingDirectory.tsx:53` | P2 | fake-control | 'Ichki navigatsiya' (Indoor navigation) button on every building card calls onGoIndoor (a generic screen switch) without passing the selected building id. IndoorNavigation then ignores it and shows... |
| `apps/web/src/features/ar-navigation/ObstacleReporter.tsx:53` | P2 | state-feedback | No loading/success/error/empty states anywhere in the feature. Even where buttons exist (submit report, start AR, play audio), there is no pending indicator, no success confirmation, and no error p... |
| `apps/web/src/features/ar-navigation/IndoorNavigation.tsx:69` | P2 | a11y | Floor-plan room cells use cursor:pointer and look interactive (style 'cursor: pointer', hover transition) but are plain <div>s with no onClick, no role, no tabIndex, no keyboard handler — non-opera... |
| `apps/web/src/features/ar-navigation/AudioNavigation.tsx:71` | P2 | a11y | All-steps list rows use a clickable <div> with onClick (set current step) but no role='button'/tabIndex/keyboard handler — not keyboard operable, fails WCAG 2.2 keyboard requirement on a low-vision... |
| `apps/web/src/features/ar-navigation/ARCameraView.tsx:76` | P2 | fake-control | 'Ovozli' (Voice) control button in the active AR view has no onClick handler — dead control. |
| `apps/web/src/features/ar-navigation/ARCameraView.tsx:82` | P2 | mock-data | Live HUD telemetry is hardcoded: GPS='Yaxshi', Batareya='78%', Kompas='Shimol', plus distance '350m' and '~5 daq'. Presented as real sensor data inside an active navigation session. |
| `apps/web/src/features/ar-navigation/AudioNavigation.tsx:84` | P2 | fake-control | Settings panel (Tebranish/Takrorlash/Masofa birliklar/Til) renders as static cards with no toggles, inputs, or handlers — purely decorative settings that mutate nothing. |
| `apps/web/src/features/ar-navigation/IndoorNavigation.tsx:95` | P2 | fake-control | 'AR navigatsiyani boshlash' button at the bottom of the indoor view has no onClick handler — dead control (does not even switch to the AR camera screen). |
| `apps/web/src/features/ar-navigation/ARNavigationLanding.tsx:1` | P3 | i18n | Entire feature ships hardcoded single-language (Uzbek Latin) user-facing strings with zero useTranslation/t() usage across all 8 files (headings, button labels, descriptions, badges, demo step text... |
| `apps/web/src/features/ar-navigation/ARNavigationLanding.tsx:11` | P3 | a11y | role='banner' applied to a nested in-page hero <div>. The banner landmark should be reserved for the top-level page header; duplicating it inside a routed page can create multiple/competing banner ... |
| `apps/web/src/features/ar-navigation/ARNavigationLanding.tsx:39` | P3 | mock-data | Hardcoded marketing counters/claims rendered as fact: '50+ bino' badge (directory actually has 8 static records) and 'Crowdsource' badge for a reporting flow that persists nothing. Static counters ... |
| `apps/web/src/features/ar-navigation/ARCameraView.tsx:45` | P3 | a11y | Active AR/audio views use animated/blinking simulation elements (ar-viewport-grid, ar-direction-arrow, pulsing path points) with no visible prefers-reduced-motion guard in the component; combined w... |

## [P1] auth

- **Route(s):** `/sign-in, /sign-up`
- **Data layer:** `real`
- **Findings:** 9
- **Summary:** The auth feature is built on real Supabase auth (email/password, phone OTP, multi-step sign-up) with solid form validation (zod + react-hook-form), i18n coverage, error translation that never leaks raw messages, and good baseline a11y (44px targets, focus-on-error, labeled inputs). However there are two P1 functiona...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/auth/useProfile.ts:19` | P1 | missing-backend | useProfile is exported but never imported or called anywhere in the app (grep shows only its own definition). SignUpFlow stores all profile fields (full_name, account_type, phone, date_of_birth, ge... |
| `apps/web/src/features/auth/useProfile.ts:35` | P1 | missing-backend | createProfile()/getProfile() call `supabase.schema('identity').from('users')`. The supabase-js client can only reach the public schema; the non-public 'identity' schema is not exposed via the data ... |
| `apps/web/src/features/auth/SignInForm.tsx:249` | P1 | dead-link | The 'Forgot password?' link points to href="/forgot-password", but no such route is registered in App.tsx. The catch-all route `<Route path="*" element={<Navigate to="/" replace />} />` silently re... |
| `apps/web/src/features/auth/SignUpFlow.tsx:114` | P2 | fake-control | The profileSchema declares a `region` field (line 42) and it is submitted into signUp metadata (line 114: region: profileData.region), but the Profile step (lines 313-365) renders NO input for regi... |
| `apps/web/src/features/auth/SignInForm.tsx:285` | P2 | a11y | When the phone OTP is sent, the UI swaps to the OTP step and shows the 'Code sent to {phone}' message (line 287-289) with no aria-live region. Screen-reader users get no announcement that an SMS wa... |
| `apps/web/src/features/auth/AuthProvider.tsx:32` | P3 | state-feedback | The initial supabase.auth.getSession() promise has no .catch handler. If session retrieval rejects (network/storage error), isLoading is never set to false and the app is stuck on the loading spinn... |
| `apps/web/src/features/auth/SignUpFlow.tsx:157` | P3 | state-feedback | On successful sign-up (and sign-in) the code navigates straight to /dashboard with no success feedback (no sonner toast). The auth.json already defines unused keys signup_success and redirecting_to... |
| `apps/web/src/features/auth/SignUpFlow.tsx:184` | P3 | i18n | The step-indicator nav uses a hardcoded aria-label="Sign up steps" instead of a translated string, again bypassing i18n for an accessibility label on an otherwise fully-translated flow. |
| `apps/web/src/features/auth/SignInForm.tsx:238` | P3 | i18n | The show/hide password toggle uses hardcoded English aria-labels: aria-label={showPassword ? 'Hide password' : 'Show password'}. These user-facing (screen-reader) strings bypass i18n while the rest... |

## [P1] business-portal

- **Route(s):** `/dashboard/business-portal`
- **Data layer:** `none`
- **Findings:** 19
- **Summary:** The entire business-portal feature is a non-functional static mockup. All 8 screens (landing, dashboard, vacancy posting, workplace audit, employee training, tax-benefits calculator, certification) render hardcoded inline arrays with zero Supabase wiring — no file imports useSupabase*, supabase, useAuth, or useTrans...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/business-portal/EmployeeTraining.tsx:6` | P1 | mock-data | Employee training module is fully mocked: summary tiles ('8' Kurslar, '45' Xodimlar, '82%' Tugallangan) and all 8 course rows with enrollment/completion percentages are hardcoded inline arrays. Cou... |
| `apps/web/src/features/business-portal/TaxBenefits.tsx:6` | P1 | mock-data | Tax-benefits 'calculator' performs no calculation. Annual saving '54,000,000 UZS', the named employee breakdown (Rustamov A. / Karimova D. / Toshmatov B. with disability groups, salaries, tax-saved... |
| `apps/web/src/features/business-portal/BusinessDashboard.tsx:7` | P1 | mock-data | Dashboard KPI tiles ('12' Faol vakansiyalar, '156' Jami arizalar, '8' Qabul qilingan, '78%' Inklyuzivlik bali) are fully hardcoded. This is the primary business panel and shows fabricated metrics f... |
| `apps/web/src/features/business-portal/WorkplaceAudit.tsx:7` | P1 | mock-data | Workplace accessibility audit is entirely fabricated: overall score 78/100 plus per-category scores (Fizik 82, Raqamli 65, Siyosat 90, Madaniyat 75) and all checklist items are hardcoded inline. No... |
| `apps/web/src/features/business-portal/VacancyPosting.tsx:8` | P1 | fake-control | All four form inputs (Lavozim nomi, Kompaniya, Maosh, Tavsif) are uncontrolled with no value/onChange and no name attributes. No react-hook-form, no zod, no state. Nothing the user types is capture... |
| `apps/web/src/features/business-portal/BusinessDashboard.tsx:13` | P1 | mock-data | 'Faol vakansiyalar' (Active vacancies) list — Frontend dasturchi/Dizayner/Ma'lumotlar tahlilchisi with fixed application counts and ages — is a hardcoded inline array. Each row is non-interactive (... |
| `apps/web/src/features/business-portal/VacancyPosting.tsx:15` | P1 | fake-control | Accessibility-settings 'checkboxes' (Masofaviy ish, Moslashuvchan soatlar, Qulay kirish, Eshitish qurilmalari, Ekran o'quvchi muvofiq) are plain <div> squares with no input, no checked state, no cl... |
| `apps/web/src/features/business-portal/BusinessLanding.tsx:18` | P1 | mock-data | Landing stat counters ('500+' Nomzodlar bazasi, '3%' Qonuniy kvota, '50%' Soliq imtiyozi, '4' Sertifikat darajasi) are a hardcoded inline array presented as live platform metrics. |
| `apps/web/src/features/business-portal/VacancyPosting.tsx:19` | P1 | fake-control | Primary submit button '📤 Vakansiya joylash' (Post vacancy) has NO onClick handler. The entire vacancy-creation form is non-functional: clicking the only CTA does nothing. This is the core write fl... |
| `apps/web/src/features/business-portal/BusinessDashboard.tsx:1` | P2 | a11y | Across the whole feature there is NO data fetching and therefore no loading/error/empty states, and no aria-live regions. Once wired to async Supabase data, screen-reader users will get no status f... |
| `apps/web/src/features/business-portal/VacancyPosting.tsx:7` | P2 | fake-control | Banner promises 'AI avtomatik inklyuziv tilni tekshiradi va tavsiyalar beradi' (AI automatically checks inclusive language and gives recommendations) but no AI call, validation, or recommendation l... |
| `apps/web/src/features/business-portal/TaxBenefits.tsx:11` | P2 | security | Hardcoded named individuals with disability group classification and salary (e.g. 'Rustamov A. · II guruh · Maosh: 6,000,000') are rendered in UI. Even as placeholder, shipping named persons tied t... |
| `apps/web/src/features/business-portal/VacancyPosting.tsx:11` | P2 | a11y | Form labels are <label> elements not associated with their inputs (no htmlFor / id linkage), so clicking the label does not focus the field and AT may not announce the label. Inputs also lack requi... |
| `apps/web/src/features/business-portal/BusinessPortalPage.tsx:17` | P2 | state-feedback | Navigation is local useState screen-switching only ('landing'\|'dashboard'\|... ). There is no URL/route state, so deep-linking, browser back/forward, and refresh all reset to landing. The 6 sub-sc... |
| `apps/web/src/features/business-portal/CertificationProgram.tsx:18` | P2 | mock-data | 'Sizning kompaniyangiz: 🥉 Bronza' (Your company: Bronze) certification status is hardcoded for every viewer. No company lookup, no real certification level, and no apply/upgrade action — the page ... |
| `apps/web/src/features/business-portal/BusinessDashboard.tsx:21` | P2 | mock-data | 'Oylik soliq tejami' (Monthly tax saving) '4,500,000 UZS' and '3 nogiron xodim' are hardcoded financial figures presented as this company's real savings. |
| `apps/web/src/features/business-portal/BusinessLanding.tsx:57` | P2 | mock-data | Pricing tiers (Bepul/Standart/Premium/Enterprise with prices $0/$100/$500/Maxsus) are hardcoded inline. No plan selection, no checkout, no link — purely decorative pricing that mutates nothing. |
| `apps/web/src/features/business-portal/BusinessLanding.tsx:8` | P3 | i18n | Entire feature ships single-language hardcoded Uzbek-Latin strings; useTranslation/t() is never imported in any of the 8 files. Every user-facing string is a literal (e.g. "Inklyuziv ish beruvchi b... |
| `apps/web/src/features/business-portal/BusinessLanding.tsx:10` | P3 | other | Heavy use of inline style objects throughout all screens instead of the design-token CSS already defined in business-portal.css. Inconsistent with the codebase web coding-style (CSS custom properti... |

## [P1] dashboard

- **Route(s):** `/dashboard (index -> DashboardOverview), /dashboard/profile (ProfilePage), /dashboard/settings (SettingsPage)`
- **Data layer:** `mixed`
- **Findings:** 32
- **Summary:** The dashboard tier is mixed: only EventsWidget and StatsWidget touch real Supabase tables (public.events, public.platform_statistics), and even those keep fabricated fallback data and lack error/loading states. Eight overview widgets (courses, jobs, health, mood, sports, notifications, weather, buddy) render fully h...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/dashboard/DashboardOverview.tsx:49` | P1 | mock-data | CoursesWidget renders fully hardcoded course names and progress percentages ([65,23,89]% via i18n keys coursesWidget.*). No Supabase query. Presented as the user's real course progress on the prima... |
| `apps/web/src/features/dashboard/DashboardOverview.tsx:64` | P1 | mock-data | JobsWidget renders hardcoded static counters (New Jobs 12, Applications 3, Interviews 1). No data layer; these are decorative numbers masquerading as live employment stats. |
| `apps/web/src/features/dashboard/DashboardOverview.tsx:75` | P1 | mock-data | HealthWidget shows a hardcoded 'Next Appointment' (Dr. Karimov, Cardiologist 10:00 via healthWidget.* keys). Fake medical/appointment data on a P1 core surface; could mislead a user about a real ap... |
| `apps/web/src/features/dashboard/profile/ProfilePage.tsx:86` | P1 | missing-backend | Profile save persists ALL profile data (name, phone, bio, region, gender, DOB, disability categories/group, mobility aids, CV headline/summary/skills) into auth user_metadata via supabase.auth.upda... |
| `apps/web/src/features/dashboard/settings/SettingsPage.tsx:103` | P1 | missing-backend | Settings save writes notification/privacy/interface preferences into auth user_metadata via supabase.auth.updateUser, not into accessibility.user_preferences / emotion_aware.user_config. Settings a... |
| `apps/web/src/features/dashboard/profile/ProfilePage.tsx:134` | P1 | fake-control | 'Rasm yuklash' (avatar upload) button has no onClick handler and no file input — it does nothing. Dead control on the primary profile surface. |
| `apps/web/src/features/dashboard/profile/ProfilePage.tsx:199` | P1 | fake-control | Career tab 'PDF yuklab olish' and '✨ AI bilan yaxshilash' buttons have no onClick handlers — both dead. Also the 'Kurslarni ko'rish' button in the achievements tab (line 213) has no handler/link. |
| `apps/web/src/features/dashboard/profile/ProfilePage.tsx:224` | P1 | fake-control | Security tab: 'Parolni yangilash' (update password) form (current/new/confirm inputs + button) has no onClick handler and no state — the password change does nothing. Uncontrolled inputs, no valida... |
| `apps/web/src/features/dashboard/profile/ProfilePage.tsx:245` | P1 | fake-control | Security tab data-management controls are dead: 'Ma'lumotlarimni yuklab olish' (export, line 245) and 'Hisobimni o'chirish' (delete account, line 247) have no handlers. Account deletion is a destru... |
| `apps/web/src/features/dashboard/DashboardOverview.tsx:86` | P2 | mock-data | MoodWidget renders a hardcoded 7-day emoji array ['😊','😐','😔',...]. Static fake mood history rendered as the user's week. |
| `apps/web/src/features/dashboard/DashboardOverview.tsx:99` | P2 | state-feedback | EventsWidget seeds state with hardcoded fake events ('IMKON Summit 2026', 'Webinar: Huquqlar') and only replaces them if the Supabase query returns rows. On query error or empty result the fake eve... |
| `apps/web/src/features/dashboard/DashboardOverview.tsx:135` | P2 | state-feedback | StatsWidget queries public.platform_statistics (real) but ignores the error from the destructured response and shows '—' placeholders indefinitely on failure. No loading or error state distinguishe... |
| `apps/web/src/features/dashboard/profile/ProfilePage.tsx:154` | P2 | fake-control | Personal tab 'Interfeys tili' Select (line 154) is uncontrolled (no value/onChange) and not saved; it duplicates the language control in Settings and changes nothing. |
| `apps/web/src/features/dashboard/profile/ProfilePage.tsx:183` | P2 | fake-control | Disability tab inputs 'VITEK guvohnoma raqami', 'Berilgan sana', 'Amal qilish muddati' (lines 183-186) are uncontrolled (no value/onChange) and not included in handleSave's payload, so they are nev... |
| `apps/web/src/features/dashboard/DashboardOverview.tsx:187` | P2 | mock-data | MentorWidget shows a hardcoded quote ('Har qanday yo'l...' / Lao Tzu). Static placeholder content, not user-specific and not from any data source. |
| `apps/web/src/features/dashboard/DashboardOverview.tsx:197` | P2 | mock-data | SportsWidget renders a hardcoded weekly progress (5/7 kun, 71% bar). Static fake fitness data presented as the user's activity. |
| `apps/web/src/features/dashboard/DashboardOverview.tsx:211` | P2 | mock-data | NotificationsWidget renders two hardcoded notifications with fake timestamps ('2 soat oldin', 'kecha'). No query to notifications.queue. |
| `apps/web/src/features/dashboard/DashboardOverview.tsx:227` | P2 | mock-data | WeatherWidget shows a fully hardcoded forecast (28°C, Toshkent, ochiq, ☀️). Static fabricated weather with no API/data source. |
| `apps/web/src/features/dashboard/DashboardOverview.tsx:239` | P2 | mock-data | BuddyWidget renders a hardcoded buddy ('Aziza R.', '● Onlayn'). Fabricated person and online presence indicator. |
| `apps/web/src/features/dashboard/profile/ProfilePage.tsx:259` | P2 | mock-data | Connections tab renders hardcoded social accounts ([{Telegram, connected:false},{Google, connected:true}]) with non-functional 'Ulash' (connect) buttons (no handler). Fabricated connection state pl... |
| `apps/web/src/features/dashboard/settings/SettingsPage.tsx:269` | P2 | fake-control | Language & region section: 'Interfeys tili' Select (269) and 'Sana formati' Select (278) are uncontrolled (no value/onChange) and not part of handleSave — selecting a language/date format does noth... |
| `apps/web/src/features/dashboard/settings/SettingsPage.tsx:295` | P2 | a11y | Accessibility section uses window.location.href = '/dashboard/accessibility' for navigation inside a Button onClick, forcing a full-page reload instead of client-side react-router navigation (break... |
| `apps/web/src/features/dashboard/settings/SettingsPage.tsx:305` | P2 | fake-control | Data-management section buttons 'Ma'lumotlarimni eksport qilish (JSON)' (305), 'AI suhbat tarixini tozalash' (308), 'Kesh va oflayn ma'lumotlarni tozalash' (311) have no onClick handlers — all dead... |
| `apps/web/src/features/dashboard/DashboardOverview.tsx:394` | P2 | a11y | Preset dropdown menu is a plain div of buttons toggled by presetMenuOpen with no focus management, no Escape-to-close, no outside-click-to-close, and no aria-expanded/role=menu on the trigger. Keyb... |
| `apps/web/src/features/dashboard/DashboardOverview.tsx:492` | P2 | a11y | Widget move/remove control aria-labels ('Move up', 'Move down', 'Remove widget') are hardcoded English, not via t(), and are generic (not scoped to which widget). Screen-reader users in uz/ru get E... |
| `apps/web/src/features/dashboard/DashboardOverview.tsx:497` | P2 | a11y | Move-up / move-down controls use Minimize2 (line 497) and Maximize2 (line 504) icons, which visually signify shrink/expand, not reorder. Misleading iconography for sighted users; aria-labels say 'M... |
| `apps/web/src/features/dashboard/DashboardOverview.tsx:518` | P2 | fake-control | Edit mode shows a GripVertical drag handle with cursor-grab styling implying drag-to-reorder, but there is no drag-and-drop implementation. Reordering is only possible via the up/down buttons. The ... |
| `apps/web/src/features/dashboard/profile/ProfilePage.tsx:61` | P3 | i18n | ProfilePage ships almost entirely hardcoded Uzbek user-facing strings (page subtitle line 290, all tab labels 273-278, every Input/Select label, avatar helper, save-state labels 'Saqlandi'/'Xatolik... |
| `apps/web/src/features/dashboard/settings/SettingsPage.tsx:75` | P3 | i18n | SettingsPage ships hardcoded Uzbek for nearly all user-facing strings (subtitle 149, every section title/Toggle label/Select label/option, save-state labels). useTranslation() imported but only use... |
| `apps/web/src/features/dashboard/profile/ProfilePage.tsx:106` | P3 | security | console.error('Failed to save profile:', err) logs raw error objects to the browser console in production (also SettingsPage line 133). Minor: can leak backend/error detail to the client console. |
| `apps/web/src/features/dashboard/DashboardOverview.tsx:173` | P3 | i18n | Major i18n drift: dashboard.json defines keys for statsWidget, quickActions, mentorWidget, sportsWidget, notificationsWidget, weatherWidget, buddyWidget, and the widget registry names/categories, b... |
| `apps/web/src/features/dashboard/DashboardOverview.tsx:363` | P3 | i18n | Date is formatted with hardcoded 'uz-UZ' locale (also lines 113, 364) regardless of the active i18n language; ru/en/uz-cyrl users see Uzbek-formatted dates. |

## [P1] education

- **Route(s):** `/dashboard/education (EducationPage — internal screen router: welcome | discovery | quiz | results | institutions | institution-detail | courses), /dashboard/education/:slug (CourseDetailPage)`
- **Data layer:** `mixed`
- **Findings:** 22
- **Summary:** The education feature is a well-structured, multi-screen UI (AI discovery chat, quiz, results, institution/course catalogs and detail pages) but its data layer is largely disconnected from the actual backend. The migrations define only simple public.courses/enrollments/institutions tables and NONE of the ~10 RPCs th...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/education/CourseCatalog.tsx:78` | P1 | missing-backend | fetchCourses() calls RPC 'list_courses' which does not exist in migrations and has NO table fallback (unlike listInstitutions). On error it console.errors and leaves courses=[]; the page then rende... |
| `apps/web/src/features/education/CourseDetailPage.tsx:82` | P1 | missing-backend | Course detail loads via RPC 'get_course_by_slug' which does not exist; on failure course stays null and the page shows 'Kurs topilmadi' (not found) for every course. Every course deep-link (/dashbo... |
| `apps/web/src/features/education/CourseDetailPage.tsx:97` | P1 | fake-control | handleEnroll() calls RPC 'enroll_in_course' which does not exist. On failure it console.errors and the finally only clears the spinner; success path sets enrolled=true. Because the RPC throws, the ... |
| `apps/web/src/features/education/educationApi.ts:161` | P1 | missing-backend | getEducationStatus() calls RPC 'get_education_status' which does not exist in any migration (supabase/migrations only define public.courses, public.enrollments, public.institutions and no functions... |
| `apps/web/src/features/education/educationApi.ts:171` | P1 | missing-backend | saveAssessment() calls RPC 'save_interest_assessment' which does not exist in migrations. All AI-assessment persistence (discovery start, discovery completion, quiz completion, results generation, ... |
| `apps/web/src/features/education/AssessmentExitModal.tsx:70` | P2 | a11y | The dialog overlay has role='dialog' aria-modal='true' and a focus trap, but the modal does not restore focus to the triggering element on close, and aria-label uses the title text only (no aria-la... |
| `apps/web/src/features/education/AssessmentResults.tsx:89` | P2 | state-feedback | Recommended-institutions section has a loading spinner but no error state and no empty state: if listInstitutions returns [] (the likely real-world result given the missing list_institutions RPC an... |
| `apps/web/src/features/education/CourseDetailPage.tsx:97` | P2 | state-feedback | Enrollment failure is silent: handleEnroll catches the error and only resets the spinner; the dialog stays open with no toast/message, so the user cannot tell enrollment failed. Also there is no au... |
| `apps/web/src/features/education/InterestDiscoveryChat.tsx:131` | P2 | state-feedback | On DISCOVERY_COMPLETE the code does setTimeout(() => onComplete(...), 2000) — a fixed 2s delay before advancing to the quiz. This is a brittle timeout-based transition (flagged by web testing rules... |
| `apps/web/src/features/education/AssessmentResults.tsx:134` | P2 | fake-control | Two visually distinct primary/secondary buttons — 'results.start_learning' (Start learning, line 134) and 'welcome.browse_all_btn' (Browse all courses, line 139) — both invoke the identical onBrows... |
| `apps/web/src/features/education/InterestAnalysisQuiz.tsx:193` | P2 | a11y | Quiz options use role='radiogroup' with role='radio' buttons (aria-checked correct), but there is no arrow-key handling and no roving tabindex, so keyboard users cannot navigate the radio group wit... |
| `apps/web/src/features/education/educationApi.ts:219` | P2 | mock-data | listInstitutions() fallback queries public.institutions (which DOES exist) but the column/value mapping is drifted: it maps inst.is_accessible -> free_for_pwd (semantically wrong: accessibility != ... |
| `apps/web/src/features/education/InstitutionDetailPage.tsx:330` | P2 | a11y | renderAccessValue() signals accessibility-audit status by color+icon only (green CheckCircle = yes, red XCircle = no, amber AlertCircle = partial) with no text/aria-label. The adjacent label names ... |
| `apps/web/src/features/education/InstitutionDetailPage.tsx:361` | P2 | a11y | Review star ratings (361-363) render filled/empty stars by color/fill only with no text alternative or aria-label for the numeric rating. Hero rating (line 100) and all card ratings show a number b... |
| `apps/web/src/features/education/educationApi.ts:396` | P2 | mock-data | getDefaultQuizQuestions() (396-455) and getDefaultAssessmentResults() (457-490) return large hardcoded Uzbek-only quiz banks and fabricated career-path results (e.g. 'Veb-dasturchi 85% match', fixe... |
| `packages/i18n/src/locales/en/education.json:1` | P3 | i18n | en, ru, and uz-cyrl education locales are 65-line stubs while uz is 193 lines fully populated. ~70% of keys used by components are missing in 3 of 4 languages: e.g. discovery.greeting/progress/back... |
| `apps/web/src/features/education/CourseCatalog.tsx:31` | P3 | i18n | Pervasive hardcoded Uzbek user-facing strings not routed through t(): ACCESSIBILITY_LABELS (31-37), LEVEL_LABEL (45-49), CATEGORIES labels (51-59), 'Bepul va qulay kurslar...' (125), 'Kurs qidirish... |
| `apps/web/src/features/education/InstitutionDetailPage.tsx:70` | P3 | other | Tab type is 'overview'\|'courses'\|'accessibility'\|'reviews' but the reviews tab is constructed with id:'reviews_tab' as Tab (line 70) and compared via activeTab === ('reviews_tab' as Tab) (line 1... |
| `apps/web/src/features/education/educationApi.ts:218` | P3 | security | console.info('[Education] Falling back to public.institutions table') plus numerous console.error/console.info across the feature (educationApi 218,229; EducationWelcomeScreen 50; InterestDiscovery... |
| `apps/web/src/features/education/InterestDiscoveryChat.tsx:225` | P3 | a11y | Chat messages container uses aria-live='polite' on the scrolling region while the outer div is role='log'; the typing indicator (235-241) is purely visual (animated dots) with no accessible 'AI is ... |
| `apps/web/src/features/education/educationApi.ts:302` | P3 | missing-backend | callDiscoveryChat() POSTs to ${VITE_SUPABASE_URL}/functions/v1/ai-chat. An ai-chat edge function is not present under supabase/functions in this feature's verified set (voice-intent-classify exists... |
| `apps/web/src/features/education/EducationWelcomeScreen.tsx:321` | P3 | fake-control | Enrolled-courses section (321-329) is a non-interactive placeholder: it renders only the heading and count ('Yozilgan kurslaringiz (N)') with no list, no links, and no way to open any enrolled cour... |

## [P1] employment

- **Route(s):** `/dashboard/employment (EmploymentPage — internal screen state machine: welcome | discovery_chat | catalog | vacancy_detail), /dashboard/employment/:id (VacancyDetailPage — route-driven variant using useParams + RPC get_vacancy)`
- **Data layer:** `mixed`
- **Findings:** 19
- **Summary:** Employment is a mixed data layer: the routed VacancyDetailPage correctly uses the real public RPCs get_vacancy and apply_to_vacancy, but the core employmentApi.ts module is heavily drifted — it queries non-existent emp_* relations (emp_vacancies_full, emp_organizations, emp_skills_assessments, emp_cv_profiles, emp_a...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/employment/EmploymentWelcomeScreen.tsx:81` | P1 | fake-control | 'Update resume' button has an empty handler: `<Button variant="outline" onClick={() => {}}>` ... welcome.update_cv. The control is fully rendered and actionable-looking but does nothing on click — ... |
| `apps/web/src/features/employment/VacancyDetailPage.tsx:118` | P1 | state-feedback | handleApply() calls the real apply_to_vacancy RPC but on error or falsy data does nothing visible — `if (!error && data) { setApplied(true); applyDialog.close(); }` with the catch only console.erro... |
| `apps/web/src/features/employment/employmentApi.ts:129` | P1 | missing-backend | getEmploymentStatus() reads three non-existent relations: db.from('emp_skills_assessments'), db.from('emp_cv_profiles'), db.from('emp_applications'). All three error at runtime (no such relations i... |
| `apps/web/src/features/employment/employmentApi.ts:190` | P1 | missing-backend | listVacancies() reads `db.from('emp_vacancies_full')` directly via the supabase-js client. The supabase client is configured for the public schema only (lib/supabase.ts creates the client with NO .... |
| `apps/web/src/features/employment/employmentApi.ts:252` | P1 | mock-data | Hardcoded fabricated accessibility data: when a fallback vacancy has disability_friendly=true, the code fabricates `suitable_for_disabilities: ['motor', 'visual', 'hearing']`. This invents accessib... |
| `apps/web/src/features/employment/employmentApi.ts:290` | P1 | missing-backend | saveSkillsAssessment() insert/update against db.from('emp_skills_assessments') will fail at runtime (no such public relation; no employment save RPC exists — the RPC inventory has none, while the a... |
| `apps/web/src/features/employment/employmentApi.ts:335` | P1 | mock-data | generateFallbackResponse() fabricates AI output client-side, including a hardcoded DISCOVERY_COMPLETE JSON blob (line 344) with invented specialization/experience_years/skills/salary. SkillsDiscove... |
| `apps/web/src/features/employment/employmentApi.ts:366` | P1 | missing-backend | toggleSaveVacancy() and getSavedVacancyIds() read/write db.from('emp_saved_items') — non-existent public relation. The Heart 'save' button in VacancyCatalog (line 278-284) calls toggleSaveVacancy, ... |
| `apps/web/src/features/employment/EmploymentWelcomeScreen.tsx:22` | P2 | state-feedback | getEmploymentStatus().then(...) has no .catch — and because the underlying queries error silently (see employmentApi:129) there is no error state at all. If the promise rejects, loading stays handl... |
| `apps/web/src/features/employment/VacancyCatalog.tsx:46` | P2 | state-feedback | fetchData() has no try/catch; listVacancies/getSavedVacancyIds swallow their own errors and return []. The catalog therefore conflates 'query failed' with 'no results' — the empty state (line 196 '... |
| `apps/web/src/features/employment/employmentApi.ts:159` | P2 | missing-backend | getOrganization(), getOrganizationLeadership(), getOrganizationTestimonials(), getVacancy(slug), getOrgVacancies() all query non-existent emp_organizations / emp_leadership / emp_testimonials / emp... |
| `apps/web/src/features/employment/SkillsDiscoveryChat.tsx:190` | P2 | a11y | Exit modal: role='dialog' aria-modal='true' is set on the overlay, but there is no focus trap and no initial focus move into the dialog, and no Escape-to-close handler (only overlay click + close b... |
| `apps/web/src/features/employment/VacancyCatalog.tsx:206` | P2 | a11y | Vacancy card is a div with role='article' and an onClick navigation handler; keyboard support only handles Enter (line 212 onKeyDown={e=>e.key==='Enter'...}), not Space, and role='article' is not a... |
| `apps/web/src/features/employment/employmentApi.ts:215` | P2 | missing-backend | Fallback path queries `supabase.from('vacancies')` (public.vacancies — real and PostgREST-reachable, but 0 rows live) and maps an entirely different column set (company_name, company_logo_url, disa... |
| `apps/web/src/features/employment/EmploymentPage.tsx:39` | P3 | other | goToCatalog (line 35) and goToCatalogSkip (line 39) are duplicate callbacks with identical bodies; goToCatalog is defined but never used (catalog is reached via goToCatalogSkip). Minor dead code / ... |
| `apps/web/src/features/employment/VacancyDetailPage.tsx:46` | P3 | i18n | Entire VacancyDetailPage ships hardcoded Uzbek strings with no t() usage at all: label maps (line 46-48 WORK_LABEL/TYPE_LABEL/DISABILITY_LABEL), 'Kelishiladi'/'so'm' (50-55), 'Vakansiya topilmadi' ... |
| `apps/web/src/features/employment/VacancyCatalog.tsx:110` | P3 | i18n | Typo in the en (and likely uz) hint string surfaced via defaultValue: 'Ataigi 5-10 daqiqa...' (should be 'Atigi'). User-facing copy defect in the AI hint card. |
| `apps/web/src/features/employment/employmentApi.ts:215` | P3 | other | console.info('[Employment] Falling back to public.vacancies table') (line 215), plus console.error at line 230 and console.error in the chat catch path. Debug/log statements left in production data... |
| `apps/web/src/features/employment/employmentApi.ts:405` | P3 | i18n | Data-layer label constants are hardcoded Uzbek and rendered directly in UI: formatSalary returns 'Kelishiladi'/'mln'/'K'/'gacha' (line 405-413), WORK_LABELS (.uz only, line 415), EMPLOYMENT_TYPE_LA... |

## [P1] enterprise

- **Route(s):** `/dashboard/enterprise`
- **Data layer:** `mock`
- **Findings:** 18
- **Summary:** The enterprise feature (single route /dashboard/enterprise) is a fully mocked UI shell: all five screens render hardcoded inline arrays and static figures with no Supabase queries, no mutations, and no loading/error/empty states, despite the existence of live enterprise.tenants, enterprise.tenant_users, enterprise.a...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/enterprise/ComplianceReporting.tsx:6` | P1 | mock-data | Compliance score (92/100) and all category breakdowns (job-quota 3%, WCAG 2.2 AAA 88%, policy docs 95%, staff training 82%, physical accessibility 95%) are hardcoded fabricated compliance results. ... |
| `apps/web/src/features/enterprise/APIManagement.tsx:7` | P1 | mock-data | API key list (Production/Staging/Development with masked keys and statuses) is a hardcoded inline array. The enterprise.api_keys table exists but is never queried; these are fabricated credentials ... |
| `apps/web/src/features/enterprise/EnterpriseDashboard.tsx:7` | P1 | mock-data | Primary dashboard KPI tiles (Users '2,450', Active modules '18', Uptime '99.8%', Tenant '3') are a hardcoded inline array rendered where live aggregate data should appear. The enterprise.tenants / ... |
| `apps/web/src/features/enterprise/EnterpriseDashboard.tsx:13` | P1 | mock-data | Tenant list (O'zbekiston Mehnat Vazirligi 850 users, Toshkent Davlat Universiteti 1200, UzAuto Motors 400) is a hardcoded inline array masquerading as a real tenant directory. Intended source enter... |
| `apps/web/src/features/enterprise/APIManagement.tsx:15` | P1 | fake-control | 'Yangi kalit yaratish' (Create new key) button has no onClick handler — a primary actionable control that does nothing. No key-generation mutation exists. |
| `apps/web/src/features/enterprise/ComplianceReporting.tsx:20` | P1 | fake-control | 'Hisobotni yuklab olish (PDF)' (Download report PDF) button has no onClick handler — primary export control does nothing. No PDF generation/download is wired. |
| `apps/web/src/features/enterprise/WhiteLabelConfig.tsx:26` | P1 | fake-control | Primary 'Saqlash va deploy qilish' (Save and deploy) submit button has NO onClick handler and no form/mutation behind it. The branding inputs (platform name, domain, logo URL), color scheme, and mo... |
| `apps/web/src/features/enterprise/EnterpriseDashboard.tsx:3` | P2 | state-feedback | No loading, error, or empty states anywhere in the dashboard — consistent with the fact that nothing is fetched. A real data wiring would need all three. |
| `apps/web/src/features/enterprise/WhiteLabelConfig.tsx:8` | P2 | mock-data | Branding fields use hardcoded defaultValue ('O'zbekiston Inklyuziv', 'inclusive.mehnat.uz', 'https://mehnat.uz/logo.svg') instead of loading the tenant's saved config; uncontrolled inputs with no s... |
| `apps/web/src/features/enterprise/EnterprisePage.tsx:11` | P2 | a11y | Screen switching is implemented as local useState (landing/dashboard/whitelabel/compliance/api) rather than routes, and there is no focus management on screen change. Keyboard/screen-reader users g... |
| `apps/web/src/features/enterprise/APIManagement.tsx:19` | P2 | mock-data | Usage statistics (145K requests/day, 23ms avg response, 99.9% uptime) are hardcoded fabricated metrics. |
| `apps/web/src/features/enterprise/EnterpriseLanding.tsx:22` | P2 | mock-data | Pricing tier cards (Government 'Maxsus narxlash', Universities '$2,000/oy', Enterprise '$5,000/oy') are hardcoded marketing/pricing content with no source. |
| `apps/web/src/features/enterprise/WhiteLabelConfig.tsx:24` | P2 | fake-control | Module-selection checkboxes are plain styled divs (not <input type=checkbox> / role=checkbox), have no checked state, no toggle handler, and are not keyboard-operable. They mutate nothing. |
| `apps/web/src/features/enterprise/EnterpriseDashboard.tsx:24` | P2 | mock-data | Monthly revenue card ($12,500, 'MRR +15% growth') is a static hardcoded financial figure. Financial/billing data presented as real with no backing table. |
| `apps/web/src/features/enterprise/APIManagement.tsx:26` | P2 | mock-data | Webhook list (mehnat.uz/api/webhook, analytics.uzauto.uz/hook) is a hardcoded inline array; enterprise.webhooks table exists but is never read. No add/edit/delete controls exist either. |
| `apps/web/src/features/enterprise/EnterprisePage.tsx:1` | P3 | i18n | Entire feature ships hardcoded Uzbek (Latin) user-facing strings and never calls useTranslation/t(). Dedicated locale files exist and are unused: packages/i18n/src/locales/{en,ru,uz,uz-cyrl}/enterp... |
| `apps/web/src/features/enterprise/EnterpriseLanding.tsx:4` | P3 | a11y | role="banner" is applied to the hero div. There should be only one banner landmark per page; the app shell/header already provides the banner role, so this creates a duplicate/incorrect landmark. |
| `apps/web/src/features/enterprise/APIManagement.tsx:7` | P3 | security | API keys are displayed as masked client-side strings (imkon_ent_pk_live_****7h2k). Currently harmless because data is mock, but when wired, full secret values must never be returned to the client e... |

## [P1] marketplace

- **Route(s):** `/dashboard/marketplace`
- **Data layer:** `mock`
- **Findings:** 17
- **Summary:** The marketplace feature is a fully mocked UI shell: every screen (landing, product catalog, seller directory, custom requests) renders hardcoded inline arrays with zero Supabase integration, no useAuth, no i18n, no forms library, and no loading/error/empty states (confirmed by absence of any @/hooks/useSupabase, @/l...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/marketplace/CustomRequests.tsx:8` | P1 | mock-data | 'Mening buyurtmalarim' (My requests) list is a hardcoded SAMPLE_REQUESTS array of 4 fake records (REQ-001..004 with statuses, dates, sellers). Shows fabricated order history regardless of the logge... |
| `apps/web/src/features/marketplace/SellerDirectory.tsx:8` | P1 | mock-data | Seller directory is a hardcoded SELLERS array of 8 fake vendors (names, ratings, review counts, product counts, locations, warranties). Core marketplace data rendered with zero Supabase backing and... |
| `apps/web/src/features/marketplace/ProductCatalog.tsx:9` | P1 | mock-data | Entire product catalog is a hardcoded inline array (PRODUCTS, 16 fake records with names, prices, ratings, reviews, sellers, stock flags). This is the primary data of the core marketplace flow and ... |
| `apps/web/src/features/marketplace/CustomRequests.tsx:75` | P1 | fake-control | 'Buyurtma yuborish' (Submit request) button has no onClick handler, no form element, no react-hook-form/zod validation, and no mutation. The custom-request submission form (product name, category, ... |
| `apps/web/src/features/marketplace/CustomRequests.tsx:76` | P1 | fake-control | 'Fayl biriktirish' (Attach file) button has no onClick handler and no file input. Does nothing. Useful for adaptive-equipment specs/photos. |
| `apps/web/src/features/marketplace/ProductCatalog.tsx:78` | P1 | fake-control | 'Savatga' (Add to cart) button has no onClick handler and mutates nothing. It is the principal conversion action of the marketplace and does nothing when clicked. Intended table: marketplace.cart_i... |
| `apps/web/src/features/marketplace/ProductCatalog.tsx:79` | P1 | fake-control | Wishlist/favorite (Heart) button has no onClick handler and mutates nothing. Intended table: marketplace.wishlist_items. |
| `apps/web/src/features/marketplace/MarketplaceLanding.tsx:12` | P2 | mock-data | CATEGORIES array (10 categories with hardcoded product counts like 45, 28, 56) is fully static. Counts are fabricated and never reflect real inventory. Intended table: marketplace.categories. |
| `apps/web/src/features/marketplace/MarketplaceLanding.tsx:25` | P2 | mock-data | FEATURED products array (4 hardcoded products with prices, ratings, sellers) on the landing page is static mock data. Intended table: marketplace.products (featured flag). |
| `apps/web/src/features/marketplace/CustomRequests.tsx:39` | P2 | a11y | Form inputs use aria-label but the visible <label> elements (lines 38, 47, 65) are not programmatically associated (no htmlFor / id pairing). Required fields are marked only with a visual '*' in th... |
| `apps/web/src/features/marketplace/MarketplaceLanding.tsx:43` | P2 | mock-data | Hero stat counters are hardcoded static text ('300+' mahsulot, '25' sotuvchi, '100%' tasdiqlangan). Presented as live platform metrics but never computed from data. |
| `apps/web/src/features/marketplace/MarketplaceLanding.tsx:93` | P2 | fake-control | Featured product cards have role='article' and tabIndex={0} (focusable) but no activation handler — keyboard/click focus lands on a card that does nothing (no navigation to a product detail, no add... |
| `apps/web/src/features/marketplace/marketplace.css:362` | P2 | a11y | Actionable buttons (.mk-btn, .mk-filter-chip, .mk-cat-card, .mk-back, .mk-section-link) have :hover states but no :focus-visible styling (only .mk-product-card:focus-visible exists, css:109). The s... |
| `apps/web/src/features/marketplace/CustomRequests.tsx:1` | P3 | i18n | All user-facing strings across the feature are hardcoded Uzbek-Latin literals with zero useTranslation/t() usage (confirmed: no react-i18next import in any file). The platform ships en/ru/uz/uz-cyr... |
| `apps/web/src/features/marketplace/MarketplacePage.tsx:16` | P3 | i18n | Voice command patterns/descriptions are hardcoded Uzbek only (e.g. description 'Mahsulotlar katalogi'), so voice navigation will not work for ru / en / uz-cyrl users. |
| `apps/web/src/features/marketplace/ProductCatalog.tsx:69` | P3 | a11y | Stock status is signaled with color plus a check/cross glyph inside badges, and category/price emphasis relies on color; ratings rely on amber color. Mostly mitigated by text/glyphs, but in-stock v... |
| `apps/web/src/features/marketplace/marketplace.css:99` | P3 | a11y | Hover transitions use 'transition: all' (also lines 175, 208, 240, 280, 342) which animates layout/paint properties, and there is no prefers-reduced-motion guard anywhere in the stylesheet. |

## [P1] multi-account

- **Route(s):** `/dashboard/multi-account`
- **Data layer:** `mock`
- **Findings:** 21
- **Summary:** MultiAccountPage is a single-file, fully mocked UI for a P1-core account-delegation / guardianship / business-roles / legacy-planning surface. It imports no Supabase data layer at all: relationships, incoming consent/delegation requests, business members, switch history, and the audit log are all hardcoded inline ar...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/multi-account/MultiAccountPage.tsx:1` | C | state-feedback | Data layer assessment: the entire page has no real data layer (no '@/hooks/useSupabase' or '@/lib/supabase' import). Consequently there are no loading, error, empty, or success states for any of th... |
| `apps/web/src/features/multi-account/MultiAccountPage.tsx:38` | P1 | mock-data | MOCK_RELATIONSHIPS is a hardcoded inline array of fake account-management relationships (parent/child, caregiver) rendered as the primary data of the Account Switcher. No Supabase query is performe... |
| `apps/web/src/features/multi-account/MultiAccountPage.tsx:43` | P1 | mock-data | MOCK_DELEGATIONS is a hardcoded inline array (one fake medical-access request from 'Dr. Karimova') rendered as incoming permission/consent requests. No backend. This is a consent/permissions surfac... |
| `apps/web/src/features/multi-account/MultiAccountPage.tsx:217` | P1 | fake-control | 'Qabul qilish' (Accept) button on a pending delegation request has no onClick handler. It is a primary actionable control on a permissions/consent flow that mutates nothing — clicking it appears to... |
| `apps/web/src/features/multi-account/MultiAccountPage.tsx:218` | P1 | fake-control | 'Rad etish' (Decline) button on a pending delegation request has no onClick handler; declining a consent request does nothing. |
| `apps/web/src/features/multi-account/MultiAccountPage.tsx:250` | P1 | fake-control | 'Qo'shish' (Add member) button in BusinessAccountSection has no onClick handler — cannot add an organization member. |
| `apps/web/src/features/multi-account/MultiAccountPage.tsx:291` | P1 | fake-control | 'Aloqa qo'shish' (Add legacy contact) button has no onClick handler. Estate/legacy planning control mutates nothing. |
| `apps/web/src/features/multi-account/MultiAccountPage.tsx:296` | P1 | fake-control | 'Sozlash' (Configure memorial account) button has no onClick handler; does nothing. |
| `apps/web/src/features/multi-account/MultiAccountPage.tsx:301` | P1 | fake-control | 'Belgilash' (Mark data disposition) button has no onClick handler; data-fate selection control mutates nothing. |
| `apps/web/src/features/multi-account/MultiAccountPage.tsx:434` | P1 | fake-control | All four 'Yangi munosabat qo'shish' cards (Create child account / Link as guardian / Caregiver request / Create business account) are <button> elements with no onClick handler. The primary CTA clus... |
| `apps/web/src/features/multi-account/MultiAccountPage.tsx:47` | P2 | mock-data | SWITCH_HISTORY is hardcoded fake account-switch history ('2 soat oldin' etc.) rendered as if it were a real activity log. |
| `apps/web/src/features/multi-account/MultiAccountPage.tsx:105` | P2 | a11y | The amber 'you are acting as another account' warning banner (lines 100-108) appears/disappears based on activeAccount state but is not announced to assistive tech — no role='alert' or aria-live re... |
| `apps/web/src/features/multi-account/MultiAccountPage.tsx:113` | P2 | fake-control | Account switcher buttons (lines 113, 132) set local activeAccount state only. 'Switching' merely changes a header label; it does not change session context, scope data, persist, or write to the aud... |
| `apps/web/src/features/multi-account/MultiAccountPage.tsx:217` | P2 | state-feedback | Destructive / consequential consent actions (Accept/Decline delegation at 217-218, account switch at 113/132, grant/revoke implied) have no confirmation dialogs. Granting medical/financial/full acc... |
| `apps/web/src/features/multi-account/MultiAccountPage.tsx:233` | P2 | mock-data | BusinessAccountSection renders a hardcoded inline array of fake org members (Aziz Karimov, Nilufar Rashidova, etc. with fabricated @company.uz emails) instead of real tenant members. |
| `apps/web/src/features/multi-account/MultiAccountPage.tsx:360` | P2 | a11y | PermissionsMatrix conveys allow/deny purely via colored icons: green CheckCircle2 (allowed) vs red X (denied) with no text alternative or aria-label. This is color/icon-only signaling; the icons ha... |
| `apps/web/src/features/multi-account/MultiAccountPage.tsx:471` | P2 | mock-data | Audit log section renders a hardcoded inline array of fake access events ('Profil ko'rildi' by Zulfiya, etc.). An audit/security log showing fabricated entries is misleading — users may trust it as... |
| `apps/web/src/features/multi-account/MultiAccountPage.tsx:6` | P3 | other | Many imported icons/components are unused (e.g. ChevronDown, EyeOff, Plus, Sparkles, Crown, Scale, KeyRound usage aside) and the `isOpen`/`setIsOpen` state (line 79) is declared but never used — de... |
| `apps/web/src/features/multi-account/MultiAccountPage.tsx:311` | P3 | mock-data | PermissionsMatrix is a static hardcoded table of permission booleans per relationship type. Acceptable as a static informational reference, but it is presented like live policy and not sourced from... |
| `apps/web/src/features/multi-account/MultiAccountPage.tsx:379` | P3 | i18n | useTranslation is imported and `t` is destructured (line 379) but never used; every user-facing string in the page is hardcoded Uzbek (e.g. 'Ko'p hisobli boshqaruv' line 387, 'Hisob almashtirish' l... |
| `apps/web/src/features/multi-account/MultiAccountPage.tsx:478` | P3 | a11y | Audit log rows use bare decorative lucide icons (Eye/FileText/etc., lines 479-482) with no aria-hidden and no text equivalent for the event type; the visual type indicator is icon-only. |

## [P1] premium

- **Route(s):** `/dashboard/premium`
- **Data layer:** `none`
- **Findings:** 12
- **Summary:** The premium feature is a four-file paid-subscription/billing UI (landing, plans, billing) mounted at /dashboard/premium with ZERO data layer and ZERO functional backend. dataLayer is 'none': no Supabase hooks are imported, and no subscriptions/billing/invoices/payment_methods/discount-application tables exist in the...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/premium/PremiumBilling.tsx:10` | P1 | fake-control | 'Yangilash' (Upgrade) button on the Current Plan card has no onClick handler. The primary upgrade action in the billing screen mutates nothing and navigates nowhere. |
| `apps/web/src/features/premium/PremiumBilling.tsx:15` | P1 | mock-data | 'Joriy reja: Bepul' (Current plan: Free) and the empty 'Hali to'lovlar mavjud emas' (No payments yet) payment-history block are hardcoded static UI, not read from any user subscription/invoice reco... |
| `apps/web/src/features/premium/PremiumBilling.tsx:21` | P1 | fake-control | All six payment-method buttons (Click, Payme, Uzcard, Humo, Stripe, PayPal) are rendered as <button> elements with cursor:pointer but NO onClick handler. They look interactive and signal an actiona... |
| `apps/web/src/features/premium/PremiumPlans.tsx:27` | P1 | fake-control | Plan 'Sinov boshlash' (Start trial) / 'Hozirgi reja' (Current plan) CTA buttons on every pricing card have NO onClick handler. The single most important conversion action in a paid-subscription fea... |
| `apps/web/src/features/premium/PremiumBilling.tsx:28` | P1 | fake-control | 'Ariza berish' (Apply) button for the PWD/low-income discount application has no onClick handler. This is a safety-/equity-relevant flow (disability and low-income users applying for free or 50%-of... |
| `apps/web/src/features/premium/PremiumLanding.tsx:4` | P2 | a11y | role="banner" is applied to the in-page hero <div>. role="banner" is a top-level landmark intended for the page/site header; the app shell already provides the banner landmark (App.tsx header role=... |
| `apps/web/src/features/premium/PremiumPlans.tsx:10` | P2 | a11y | Monthly/Annual billing toggle is built from two plain <button>s with no role="tablist"/role="tab"/aria-pressed/aria-selected. The selected state is conveyed only by background color and text color ... |
| `apps/web/src/features/premium/PremiumPlans.tsx:13` | P2 | mock-data | All pricing tiers, prices (50,000 / 41,700 / 120,000 / 200,000 UZS), feature lists and badges are hardcoded inline arrays. Pricing for a billing product should come from a server-side billing_plans... |
| `apps/web/src/features/premium/PremiumBilling.tsx:21` | P2 | a11y | Payment-provider buttons label the provider only via an emoji + provider name string (e.g. '🔵 Click'). Emoji color dots carry no accessible meaning and there are no aria-labels; provider identity ... |
| `apps/web/src/features/premium/PremiumLanding.tsx:46` | P2 | fake-control | '14 kunlik bepul sinov boshlash' (Start 14-day free trial) full-width CTA only flips local component state to the plans screen (onGoPlans); it does not start any trial. Combined with the no-op butt... |
| `apps/web/src/features/premium/premium.css:1` | P3 | a11y | No prefers-reduced-motion handling. The hero uses a large decorative radial-gradient overlay and .prem-btn uses transition: all 0.2s; while motion is light, there is no @media (prefers-reduced-moti... |
| `apps/web/src/features/premium/PremiumLanding.tsx:2` | P3 | i18n | Entire feature is hardcoded single-language (Uzbek Latin) text with NO useTranslation/t() usage anywhere across PremiumLanding, PremiumPlans, PremiumBilling. The app ships en/ru/uz/uz-cyrl locales ... |

## [P1] recovery

- **Route(s):** `/dashboard/recovery`
- **Data layer:** `mixed`
- **Findings:** 23
- **Summary:** The recovery module is a polished, well-structured UI shell sitting on a backend that does not exist, with safety-critical fakery on a P1 medical flow. Every recoveryApi call targets Postgres RPCs and an 'analyze-recovery' edge function that are absent from the repo, so consent, medical history, document uploads, an...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/recovery/recoveryApi.ts:70` | P0 | missing-backend | The entire API layer calls Postgres RPCs that do not exist in the repo's migrations: get_recovery_status (l.72), save_medical_history (l.84), submit_recovery_document (l.121), start_recovery_analys... |
| `apps/web/src/features/recovery/AnalysisResultsScreen.tsx:112` | P0 | mock-data | SAFETY-CRITICAL: The medical analysis results screen renders a 100% hardcoded DEMO_ANALYSIS object (defined lines 39-85) instead of fetching real results via analysisId. A real patient (this is the... |
| `apps/web/src/features/recovery/recoveryApi.ts:142` | P0 | missing-backend | SAFETY-CRITICAL: startAnalysis() invokes the Edge Function 'analyze-recovery', which does not exist (supabase/functions only contains ai-analyze-vitek, ai-employment-chat, payment-webhook, voice-in... |
| `apps/web/src/features/recovery/AnalysisResultsScreen.tsx:39` | P1 | mock-data | Worst-offender hardcoded data: DEMO_ANALYSIS (lines 39-85) embeds an entire fabricated clinical assessment in Uzbek directly in the component — conditions, severities, recovery-potential percentage... |
| `apps/web/src/features/recovery/MedicalHistoryIntake.tsx:40` | P1 | fake-control | Component is documented as an 'AI-powered conversational medical history collector' but contains no AI. Questions are a hardcoded Uzbek map TOPIC_QUESTIONS (lines 40-51), the assistant 'typing' is ... |
| `apps/web/src/features/recovery/AnalysisProcessingScreen.tsx:44` | P1 | fake-control | The 'AI processing' screen is a pure setTimeout-driven animation through hardcoded STAGES (lines 17-29) with fixed durations. It never polls recoveryApi.getAnalysisStatus(analysisId); it always 'co... |
| `apps/web/src/features/recovery/RecoveryDocumentUpload.tsx:81` | P1 | fake-control | The medical document uploader never uploads anything. Files are added to local state with status hardcoded to 'done' (l.81; comment 'In production, this would track real upload progress'), and hand... |
| `apps/web/src/features/recovery/RecoveryPage.tsx:132` | P1 | missing-backend | Emotional readiness answers are not persisted: handleReadinessContinue computes avgScore and only console.log's it ('Readiness saved:', { consentId, avgScore, answers }) — there is no API call to s... |
| `apps/web/src/features/recovery/ProgressTracker.tsx:24` | P2 | mock-data | PLAN_ITEMS is a hardcoded Uzbek array (lines 24-30) used as the weekly check-in plan items, with the comment 'in production: pull from analysis results'. These should be derived from the user's act... |
| `apps/web/src/features/recovery/AnalysisProcessingScreen.tsx:64` | P2 | state-feedback | Processing screen has no error or timeout path. Because it ignores the real analysis status, it cannot represent a failed analysis (recovery.analyses.error_message) — it always shows progress then ... |
| `apps/web/src/features/recovery/RecoveryConsentScreen.tsx:64` | P2 | i18n | Hardcoded Uzbek error string shipped in UI on the consent-save failure path: setError("Rozilikni saqlashda xatolik yuz berdi. Qayta urinib ko'ring."). All other errors use t(); this single-language... |
| `apps/web/src/features/recovery/DoctorShareDialog.tsx:70` | P2 | state-feedback | copyLink (l.70-76) calls navigator.clipboard.writeText with no catch — on failure (insecure context / permissions) the 'copied' confirmation never appears and no error is surfaced. Link generation ... |
| `apps/web/src/features/recovery/RecoveryConsentScreen.tsx:70` | P2 | state-feedback | Decline of informed consent is a significant action with no confirmation: handleDecline (l.70) sets declined and auto-navigates away after a fixed 2s setTimeout (l.73). There is no way to cancel/un... |
| `apps/web/src/features/recovery/RecoveryWelcomeScreen.tsx:71` | P2 | fake-control | The 'Learn more' (cta_learn_more) button has no onClick handler — it renders as an actionable button but does nothing when clicked or activated by keyboard. Dead control on the first screen of the ... |
| `apps/web/src/features/recovery/DoctorShareDialog.tsx:93` | P2 | a11y | Modal dialog (role='dialog' aria-modal='true') has no focus management: focus is not moved into the dialog on open, focus is not trapped within it, and there is no Escape-to-close handler. Keyboard... |
| `apps/web/src/features/recovery/recoveryApi.ts:102` | P2 | security | File 'hash' for dedupe/integrity is computed as `${file.name}-${file.size}-${Date.now()}` (l.102) — not a real content hash (comment: 'simplified; use crypto in production'). Date.now() makes it no... |
| `apps/web/src/features/recovery/recoveryApi.ts:115` | P2 | security | Medical documents are stored and registered using getPublicUrl() (l.115-117) from the 'medical-documents' bucket, persisting a public URL into the document record. If the bucket is public (or becom... |
| `apps/web/src/features/recovery/RecoveryLandingPage.tsx:123` | P2 | a11y | Custom clickable step rows use role='button' + tabIndex but only handle Enter in onKeyDown (l.123); Space does not activate them (native buttons activate on both Enter and Space). The three info 'r... |
| `apps/web/src/features/recovery/RecoveryPage.tsx:132` | P2 | security | PII/PHI leakage to browser console across the flow: RecoveryPage logs readiness assessment data (l.132). Combined with console.error logging of full Supabase errors (which can echo back submitted m... |
| `apps/web/src/features/recovery/MedicalHistoryIntake.tsx:119` | P3 | i18n | Multiple hardcoded Uzbek user-facing strings outside i18n: all-topics-done message (l.119), ackPhrases array (l.150-156), and the final 'Tayyor tugmasini bosing' message (l.169). The recovery i18n ... |
| `apps/web/src/features/recovery/RecoveryConsentScreen.tsx:144` | P3 | i18n | Loading affordances use hardcoded English 'Loading' in sr-only text (RecoveryConsentScreen l.144; AnalysisInitiationScreen l.139) and a literal '...' spinner placeholder in several buttons (DoctorS... |
| `apps/web/src/features/recovery/RecoveryLandingPage.tsx:167` | P3 | i18n | Hardcoded Uzbek aria-label='Tugallangan' on the completed-step CheckCircle (l.167). Should be localized. |
| `apps/web/src/features/recovery/RecoveryDocumentUpload.tsx:201` | P3 | i18n | Hardcoded English aria-label `Remove ${f.name}` on file-remove buttons (l.201) and 'Close' aria-label in DoctorShareDialog (l.96). Minor untranslated a11y labels. |

## [P1] services-marketplace

- **Route(s):** `/dashboard/services-marketplace`
- **Data layer:** `none`
- **Findings:** 19
- **Summary:** The entire services-marketplace feature (route /dashboard/services-marketplace) is a static prototype with NO data layer: no file imports useSupabase, the supabase client, useAuth, or react-i18next. Every screen renders hardcoded inline arrays/counters that should come from the marketplace.* schema (products, seller...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/services-marketplace/ServiceDetail.tsx:16` | P0 | fake-control | Primary 'Buyurtma berish - 150,000 UZS' (Place order) button has no onClick handler. The single most important conversion/transaction control on a core commerce flow does nothing. On a P1 commerce ... |
| `apps/web/src/features/services-marketplace/BecomeProvider.tsx:34` | P0 | security | The payout step collects bank card number, bank name, and tax information ('Bank karta raqami', 'Soliq ma'lumotlari') in plain uncontrolled inputs with no validation, no consent text, no masking, a... |
| `apps/web/src/features/services-marketplace/MyServices.tsx:3` | P1 | missing-backend | 'Mening xizmatlarim' (My services) is a static promo card only. It never queries the current seller's listings from marketplace.products, has no create/edit/delete controls, and no loading/empty/er... |
| `apps/web/src/features/services-marketplace/MarketplaceBrowse.tsx:4` | P1 | mock-data | SERVICES is a 15-item hardcoded array of fake listings (titles, providers, prices, ratings, order counts). This is the core browse/search dataset and should be marketplace.products. Search and cate... |
| `apps/web/src/features/services-marketplace/ServiceDetail.tsx:4` | P1 | mock-data | ServiceDetail takes no service id and renders a fully hardcoded single service ('Professional logo dizayn' by Kamola Davlatova) across all tabs: description, pricing tiers, reviews, portfolio, FAQ ... |
| `apps/web/src/features/services-marketplace/MarketplaceOrders.tsx:8` | P1 | missing-backend | Orders screen hardcodes an 'Hali buyurtmalar mavjud emas' (No orders yet) empty state unconditionally. It never queries marketplace.orders for the current user, so a user with real orders always se... |
| `apps/web/src/features/services-marketplace/ServicesMarketplacePage.tsx:11` | P1 | missing-backend | The entire feature is driven by local useState screen navigation with zero data layer. No file in this folder imports useSupabaseQuery/useSupabaseMutation/useUserData, the supabase client, or useAu... |
| `apps/web/src/features/services-marketplace/MarketplaceLanding.tsx:14` | P1 | mock-data | Platform stat counters ('200+' services, '80+' providers, '8%' commission, '4.8' avg rating) are a hardcoded inline array rendered as if real. Should reflect live aggregates from marketplace.produc... |
| `apps/web/src/features/services-marketplace/BecomeProvider.tsx:19` | P1 | missing-backend | The 5-step provider onboarding wizard (qualification -> profile -> first service -> payout -> finish) collects profile, service, and PAYOUT/bank/tax data via uncontrolled inputs (no value/onChange,... |
| `apps/web/src/features/services-marketplace/MarketplaceLanding.tsx:30` | P1 | mock-data | 'Top services' grid is a hardcoded inline array of fake providers/prices/ratings (Kamola D., Sardor M., etc.). This is the primary content of the landing page and should come from marketplace.produ... |
| `apps/web/src/features/services-marketplace/MarketplaceLanding.tsx:37` | P1 | fake-control | Every 'top service' card button calls onOpenService which always navigates to a single static ServiceDetail (no service id is passed). Clicking any of the 6 distinct cards opens the identical hardc... |
| `apps/web/src/features/services-marketplace/MarketplaceBrowse.tsx:38` | P1 | fake-control | Each result card button calls onOpenService() with no service identifier, so every card opens the same static ServiceDetail regardless of which listing was clicked. The selection is not propagated. |
| `apps/web/src/features/services-marketplace/ServiceDetail.tsx:38` | P1 | fake-control | Each pricing-tier 'Tanlash' (Select / choose package) button has no onClick handler. These purchase-path controls mutate nothing and provide no feedback. |
| `apps/web/src/features/services-marketplace/ServiceDetail.tsx:18` | P2 | a11y | Tabs are implemented as plain buttons with no ARIA tab semantics: missing role="tablist"/role="tab"/role="tabpanel", aria-selected, aria-controls, and no roving-tabindex/arrow-key handling. The act... |
| `apps/web/src/features/services-marketplace/MarketplaceLanding.tsx:21` | P2 | mock-data | Eight service categories with fixed per-category counts (e.g. 35, 20, 15) are hardcoded. Intended source: marketplace.categories. Category cards are also clickable but only call onGoBrowse without ... |
| `apps/web/src/features/services-marketplace/BecomeProvider.tsx:24` | P2 | a11y | Step inputs use <label> elements that are not associated with their inputs (no htmlFor / id, no aria-labelledby). The label and input are siblings only by DOM order, so the accessible name is not r... |
| `apps/web/src/features/services-marketplace/MarketplaceBrowse.tsx:30` | P2 | a11y | Search input has only a placeholder and no associated <label> or aria-label. The decorative Search icon is not labeled. The results-count line (line 35) updates as you filter but is not an aria-liv... |
| `apps/web/src/features/services-marketplace/MarketplaceLanding.tsx:6` | P3 | i18n | All user-facing copy across the entire feature is hardcoded Uzbek-Latin string literals with zero useTranslation/t() usage anywhere in the folder (Grep found no react-i18next imports). The app ship... |
| `apps/web/src/features/services-marketplace/MarketplaceLanding.tsx:8` | P3 | other | Pervasive inline style objects across all files (hero, grids, cards, buttons) instead of using the existing marketplace.css design tokens/classes. This is a maintainability/consistency concern and ... |

## [P1] usl-translator

- **Route(s):** `/dashboard/usl-translator`
- **Data layer:** `none`
- **Findings:** 25
- **Summary:** The usl-translator feature is a fully mocked UI shell with no data layer: zero Supabase/useAuth/i18n usage across all 8 files, despite five live usl_translator.* tables (signs, learning_progress, sign_attempts, translation_sessions, contributions) existing for it. Every primary flow is fake or dead — live translatio...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/usl-translator/SignDictionary.tsx:6` | P1 | mock-data | Entire dictionary is a hardcoded inline CATEGORIES array (12 categories, partial sign lists). Page advertises '500+ ishora' but ships only a few dozen literal strings. Should be backed by usl_trans... |
| `apps/web/src/features/usl-translator/LearningMode.tsx:6` | P1 | mock-data | All lesson content is a hardcoded LEVELS array. Should be backed by usl_translator.signs/learning_progress. The unlocked/locked flags are static literals, not derived from any user progress. |
| `apps/web/src/features/usl-translator/TwoWayChat.tsx:9` | P1 | mock-data | Chat is seeded with 4 hardcoded fake messages and lives only in local component state. Nothing is persisted (should use usl_translator.translation_sessions / a conversation table), no real translat... |
| `apps/web/src/features/usl-translator/LiveTranslator.tsx:10` | P1 | fake-control | The core 'Jonli tarjima' (Live translation) feature is entirely fake. simulateTranslation() picks a random word from a hardcoded array ["Salom","Rahmat",...] and prepends it to state. No camera str... |
| `apps/web/src/features/usl-translator/TextToSign.tsx:10` | P1 | fake-control | translate() merely splits input on whitespace into words; the 'sign' output (lines 40-43) is the same 🤟 emoji for every word. There is no text->sign mapping at all, so the AI-badged Matn→Ishora fe... |
| `apps/web/src/features/usl-translator/TextToSign.tsx:28` | P1 | fake-control | 'Ovozli' (voice input) button has no onClick — no speech recognition is wired despite the page subtitle promising 'Matn yoki ovozni imo-ishora tiliga aylantiring' (convert text OR voice). |
| `apps/web/src/features/usl-translator/LiveTranslator.tsx:31` | P1 | fake-control | 'Boshlash' (Start) button only sets isActive=true and swaps an emoji from 🤟 to ✋. No camera permission request, no video element, no real activation. UI text 'AI ishga tushdi...' / 'MediaPipe Hand... |
| `apps/web/src/features/usl-translator/LearningMode.tsx:41` | P1 | mock-data | Progress widget displays hardcoded '3/15', a static 20% bar, and '3 dars tugatildi · 64 ishora o'rganildi'. This is fabricated progress identical for every user; should come from usl_translator.lea... |
| `apps/web/src/features/usl-translator/LiveTranslator.tsx:44` | P1 | fake-control | The Volume2 (text-to-speech) button in the camera controls has no onClick handler — it mutates nothing. Recognized signs are never spoken aloud, defeating the sign-to-voice promise stated on the la... |
| `apps/web/src/features/usl-translator/TextToSign.tsx:49` | P1 | fake-control | 'Animatsiyani ko'rish' (View animation) button has no onClick handler and mutates nothing. There is no animation to play. |
| `apps/web/src/features/usl-translator/TwoWayChat.tsx:53` | P1 | fake-control | 'Kamera' button (deaf mode input) has no onClick — no camera/sign capture is wired. In deaf mode the only working input is the text box, so the sign-based half of the two-way conversation does noth... |
| `apps/web/src/features/usl-translator/SignDictionary.tsx:55` | P1 | fake-control | Each sign detail card ('Ko'rish' / View) renders only a static 🤟 emoji and has no onClick — there is no actual sign animation, video, or illustration to view. The dictionary cannot teach any sign;... |
| `apps/web/src/features/usl-translator/LearningMode.tsx:58` | P1 | fake-control | Lesson rows are styled as clickable (cursor:pointer, tabIndex 0) but have no onClick/onKeyDown — selecting a lesson does nothing. There is no lesson player. The entire learning flow is a dead end. |
| `apps/web/src/features/usl-translator/USLTranslatorLanding.tsx:11` | P2 | a11y | role="banner" is applied to the hero div, but role=banner is a landmark intended for site-level headers and there is normally only one per page; nesting another banner inside the dashboard shell ca... |
| `apps/web/src/features/usl-translator/USLTranslatorPage.tsx:22` | P2 | a11y | Screen navigation is local component state (useState<Screen>) with no URL/router integration. Browser Back does not return to landing (it leaves the feature), deep-linking to /dashboard/usl-transla... |
| `apps/web/src/features/usl-translator/TextToSign.tsx:26` | P2 | state-feedback | No async/loading/error/empty handling anywhere in text-to-sign (translation is synchronous string splitting). Once a real backend/model is wired there is no scaffolding for pending/error states, an... |
| `apps/web/src/features/usl-translator/LiveTranslator.tsx:49` | P2 | a11y | Translation output region updates asynchronously (via simulate) but is not an aria-live region, so screen-reader users are not notified of new recognized signs — critical for a tool whose primary u... |
| `apps/web/src/features/usl-translator/USLTranslatorLanding.tsx:56` | P2 | mock-data | Stats block hardcodes '500+ Ishoralar', '95% Aniqlik', '<1s Tarjima tezligi', '20+ Darslar'. These are fabricated marketing metrics rendered as facts where real counts (from usl_translator.signs / ... |
| `apps/web/src/features/usl-translator/LearningMode.tsx:58` | P2 | a11y | Lesson rows act as buttons (clickable, tabIndex=0) but use a plain <div> with no role="button", no keyboard activation (onKeyDown for Enter/Space), and no aria-disabled for locked rows (only tabInd... |
| `apps/web/src/features/usl-translator/TwoWayChat.tsx:59` | P2 | fake-control | Volume2 (speak) button in hearing mode has no onClick — typed hearing-side messages are never read aloud for the conversation flow. |
| `apps/web/src/features/usl-translator/LiveTranslator.tsx:66` | P2 | mock-data | Hardcoded accuracy claim '~95%' (also stats on landing line 59) presented as a real metric. No model exists to produce an accuracy figure; this is fabricated trust signalling on an accessibility tool. |
| `apps/web/src/features/usl-translator/USLTranslatorLanding.tsx:13` | P3 | i18n | Entire feature ships hardcoded Uzbek-Latin user-facing strings with no useTranslation()/t() usage anywhere in the folder (0 i18n calls across all 8 files). The platform supports en/ru/uz/uz-cyrl bu... |
| `apps/web/src/features/usl-translator/USLAbout.tsx:13` | P3 | mock-data | About content (history/statistics/law sections) is hardcoded inline. Acceptable as static editorial copy, but the demographic statistics ('500 000+ kar...', '280+ maxsus maktab', '73 ta hududiy bo'... |
| `apps/web/src/features/usl-translator/USLTranslatorLanding.tsx:15` | P3 | other | Pervasive inline style objects across every file instead of CSS classes/tokens (usl-translator.css exists and defines tokens like --usl-gradient but most layout/colors are inlined). Hurts maintaina... |
| `apps/web/src/features/usl-translator/TextToSign.tsx:59` | P3 | other | Typo in sample phrase 'Kechirasz, tushunmadim' (should be 'Kechirasiz'). Shipped user-facing content error in an example users will click. |

## [P2] academy

- **Route(s):** `/dashboard/academy`
- **Data layer:** `mock`
- **Findings:** 30
- **Summary:** The entire academy feature (/dashboard/academy) is a presentation-only mock: all 10 screens render hardcoded inline arrays with zero Supabase, auth, or i18n usage anywhere in the folder. Primary flows are non-functional — CourseDetail ignores the selected slug and always shows one fake course, and Start-learning, Ma...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/academy/AcademyLanding.tsx:3` | P1 | mock-data | FEATURED_COURSES is a hardcoded inline array of 6 fake course records (titles, ratings, student counts) rendered as the landing 'Mashhur kurslar' grid. No Supabase fetch. This is primary data on th... |
| `apps/web/src/features/academy/AcademyCatalog.tsx:5` | P1 | mock-data | ALL_COURSES is a 30-item hardcoded inline array driving the entire catalog (the feature's primary browse experience). Search and category/free filters operate purely client-side over fake data; no ... |
| `apps/web/src/features/academy/CourseDetail.tsx:5` | P1 | mock-data | CourseDetail ignores the courseSlug prop entirely and renders one hardcoded course ('Nogironligi bo'lgan shaxslar huquqlari') with fabricated modules, instructor, reviews, FAQ for EVERY course sele... |
| `apps/web/src/features/academy/LearningInterface.tsx:5` | P1 | mock-data | LESSONS is a hardcoded inline array; the lesson list, progress (% completed) and done flags are all fabricated. This is the core learning surface and reflects no real enrollment/progress. |
| `apps/web/src/features/academy/EarnedCertificates.tsx:6` | P1 | mock-data | Certificate stats, the earned certificate (with a fabricated future issue date 2026-04-15 and ID #IMKON-CERT-2026-0001), and in-progress list are all hardcoded. No documents.certificates fetch; ide... |
| `apps/web/src/features/academy/LiveEvents.tsx:6` | P1 | mock-data | Live/today, upcoming, and past event lists (including '156 tomoshabin', '450 views', specific dates/seats) are all hardcoded inline arrays. No fetch from culture.events or similar. |
| `apps/web/src/features/academy/MyCourses.tsx:6` | P1 | mock-data | Stats (3 active / 1 completed / 12 hours), in-progress courses, and the completed course are all hardcoded. No useUserData/auth; the same fake list shows for every user. |
| `apps/web/src/features/academy/LearningPaths.tsx:7` | P1 | mock-data | All 10 learning paths (names, course counts, hours, student counts) are a hardcoded inline array. No backend. |
| `apps/web/src/features/academy/InstructorDirectory.tsx:7` | P1 | mock-data | All 9 instructors (names, specialties, course/student counts, ratings) are a hardcoded inline array. No fetch from education.instructors. |
| `apps/web/src/features/academy/LiveEvents.tsx:15` | P1 | fake-control | 'Efirga qo'shilish' (Join live stream) button has no onClick — dead control on the headline live event. |
| `apps/web/src/features/academy/CourseDetail.tsx:20` | P1 | fake-control | 'O'rganishni boshlash' (Start learning) calls onStartLearning which only switches local screen state to the LearningInterface — it does not create/update an enrollment. No backend enrollment is rec... |
| `apps/web/src/features/academy/CourseDetail.tsx:21` | P1 | fake-control | 'Syllabusni yuklab olish' (Download syllabus) button has no onClick handler — dead control. |
| `apps/web/src/features/academy/EarnedCertificates.tsx:24` | P1 | fake-control | Certificate actions 'PDF yuklab olish' (download PDF), 'Ulashish' (share), and 'QR kod' all lack onClick handlers — three dead controls on the certificate card. |
| `apps/web/src/features/academy/LearningPaths.tsx:27` | P1 | fake-control | Every 'Boshlash' (Start path) button has no onClick handler — dead control. Selecting a learning path does nothing. |
| `apps/web/src/features/academy/LiveEvents.tsx:30` | P1 | fake-control | Every upcoming-event 'Ro'yxat' (Register) button has no onClick handler — registration is non-functional. |
| `apps/web/src/features/academy/LiveEvents.tsx:40` | P1 | fake-control | Each past-recording 'Ko'rish' (Watch) button has no onClick — cannot open recordings. |
| `apps/web/src/features/academy/LearningInterface.tsx:48` | P1 | fake-control | Video player is a static placeholder (emoji ▶️, fixed '2:55 / 8:20', 35% progress bar). The play/pause button (line 56), sign-language button (line 63), Materiallar/AI tutor/Saqlash buttons (lines ... |
| `apps/web/src/features/academy/AcademyLanding.tsx:82` | P1 | fake-control | Category tiles have cursor:pointer and look clickable but have NO onClick handler and are non-interactive <div>s. Clicking a category does nothing (should filter the catalog). |
| `apps/web/src/features/academy/LearningInterface.tsx:87` | P1 | fake-control | 'Darsni tugatdim — keyingisiga o'tish' (Mark lesson complete / next) button has no onClick — it cannot record completion or advance. Core progress action is non-functional. |
| `apps/web/src/features/academy/CourseDetail.tsx:6` | P2 | a11y | Tab UI (course detail) and catalog category tabs are implemented as plain buttons with active class only — no role=tab/tablist/tabpanel, no aria-selected, no arrow-key tab semantics. Same pattern i... |
| `apps/web/src/features/academy/AcademyPage.tsx:16` | P2 | other | Navigation is local component state (useState screen) instead of react-router routes. Sub-screens (catalog, course detail, learning, certificates, etc.) are not URL-addressable, breaking deep links... |
| `apps/web/src/features/academy/MyCourses.tsx:17` | P2 | fake-control | Every 'continue course' row calls onOpenCourse('pwd-rights') with a hardcoded slug regardless of which course is clicked, so all three rows open the same (already-mocked) detail page. |
| `apps/web/src/features/academy/InstructorDirectory.tsx:17` | P2 | fake-control | Instructor cards are non-interactive <div>s with no way to view an instructor's profile or courses; the directory is purely cosmetic. |
| `apps/web/src/features/academy/AcademyLanding.tsx:27` | P2 | mock-data | Hardcoded static stat counters ('60+' kurslar, '10K+' talabalar, '30+' o'qituvchilar, '10' kategoriyalar, '4.8' o'rtacha baho). Fabricated platform metrics shown as if real. |
| `apps/web/src/features/academy/AcademyCatalog.tsx:58` | P2 | a11y | Search input has placeholder only and no associated <label>/aria-label; the decorative Search icon is not labeled. Screen-reader users get no field name. |
| `apps/web/src/features/academy/CourseDetail.tsx:63` | P2 | mock-data | Reviews tab renders 3 hardcoded fake reviews and a fabricated 4.9/2,450 aggregate. Secondary data presented as real. |
| `apps/web/src/features/academy/AcademyLanding.tsx:82` | P2 | a11y | Category cards use div with cursor:pointer but no role=button, no tabIndex, no keyboard handler — not keyboard operable and not announced as actionable. |
| `apps/web/src/features/academy/LearningInterface.tsx:84` | P2 | state-feedback | Notes textarea is local-only state (notes) that is never persisted and never read back; notes are lost on unmount. No save action, no mutation. |
| `apps/web/src/features/academy/AcademyLanding.tsx:15` | P3 | a11y | Hero <div> uses role='banner'; the page-level banner landmark is typically reserved for the top-of-page header. Multiple feature pages reusing role=banner inside the dashboard content area can crea... |
| `apps/web/src/features/academy/AcademyLanding.tsx:17` | P3 | i18n | All user-facing copy is hardcoded Uzbek-Latin strings ('Bilim — eng kuchli qurol', hero subtitle, button labels, section titles). No useTranslation()/t() despite en/ru/uz/uz-cyrl locale support bei... |

## [P2] animals

- **Route(s):** `/dashboard/animals`
- **Data layer:** `mock`
- **Findings:** 16
- **Summary:** The animals feature is a single static page (PetTherapyPage) mounted at /dashboard/animals and is 100% mock: every section (service types, available animals, therapy programs, vet directory, legal rights, adoption) renders hardcoded inline arrays with no Supabase access, despite a real backing table (public.therapy_...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/animals/PetTherapyPage.tsx:15` | P1 | mock-data | SERVICE_TYPES is a hardcoded inline array of 6 fake service-animal categories with static availability counts (e.g. count: 12). This is the page's primary data and drives the role filter, but nothi... |
| `apps/web/src/features/animals/PetTherapyPage.tsx:25` | P1 | mock-data | ANIMALS is a hardcoded inline array of 4 fake animal records (Rex, Luna, Mushuk, Sharik) rendered as the 'Mavjud hayvonlar' (Available animals) listing — the core surface of the page. No Supabase q... |
| `apps/web/src/features/animals/PetTherapyPage.tsx:65` | P1 | fake-control | Hero 'Hayvon topish' (Find animal) button has no onClick handler — dead control on the primary CTA. |
| `apps/web/src/features/animals/PetTherapyPage.tsx:66` | P1 | fake-control | Hero 'Terapiya seanssi' (Therapy session) button has no onClick handler — dead control. |
| `apps/web/src/features/animals/PetTherapyPage.tsx:107` | P1 | fake-control | Per-animal 'Ariza berish' (Apply) button has no onClick handler and no mutation. The page's main conversion action does nothing — no form, no useSupabaseMutation. |
| `apps/web/src/features/animals/PetTherapyPage.tsx:139` | P1 | fake-control | Therapy-program 'Yozilish' (Enroll/Register) button has no onClick handler — dead control with no enrollment mutation. |
| `apps/web/src/features/animals/PetTherapyPage.tsx:205` | P1 | fake-control | Adoption 'Ko'rish' (View) button has no onClick handler — dead control; no detail view or route exists. |
| `apps/web/src/features/animals/PetTherapyPage.tsx:33` | P2 | mock-data | THERAPY_PROGRAMS is a hardcoded inline array of 4 fake therapy programs (hippotherapy, dolphin therapy, etc.) with static participant counts and fees. Secondary data presented as real offerings; no... |
| `apps/web/src/features/animals/PetTherapyPage.tsx:41` | P2 | mock-data | VETS is a hardcoded inline array of 2 fake veterinarian records with fabricated phone numbers (+998901234567), ratings and distances. Presented as a real 'accessible vets' directory; no Supabase so... |
| `apps/web/src/features/animals/PetTherapyPage.tsx:47` | P2 | state-feedback | Page is entirely static with no data-fetching, therefore no loading, error, or empty states anywhere. Once wired to Supabase these must exist; currently the role filter can silently render an empty... |
| `apps/web/src/features/animals/PetTherapyPage.tsx:154` | P2 | mock-data | Legal-rights list ('Huquqiy asoslar') is a hardcoded inline array making legal claims (e.g. 'Xizmatchi hayvon jamoat transportida — Qonuniy', 'Ish beruvchi majburiy'). Presenting unverified legal s... |
| `apps/web/src/features/animals/PetTherapyPage.tsx:194` | P2 | mock-data | Adoption section renders a hardcoded inline array of 3 fake adoptable animals (Toshba, Pushok, Buddy) with fabricated fees, using array index as React key (key={i}). |
| `apps/web/src/features/animals/PetTherapyPage.tsx:1` | P3 | i18n | useTranslation()/t is imported (lines 2, 48) but never used. The ENTIRE user-facing UI is hardcoded Uzbek-Latin string literals (hero title/subtitle, section headings, badges, button labels, status... |
| `apps/web/src/features/animals/PetTherapyPage.tsx:77` | P3 | a11y | Service-type filter buttons toggle a selection (roleFilter) but expose no pressed state to assistive tech (no aria-pressed). Selection is conveyed only visually via a ring. Also no aria-live region... |
| `apps/web/src/features/animals/PetTherapyPage.tsx:93` | P3 | a11y | Animal/program/adoption thumbnails are large emoji glyphs used as imagery inside non-text containers without aria-hidden; decorative emoji throughout (hero 🐾, section headers) are not marked aria-... |
| `apps/web/src/features/animals/PetTherapyPage.tsx:99` | P3 | a11y | Animal status is signaled with color-coded Badge variants (success vs info) plus text; acceptable for text, but the legal-rights list (lines 155-159) and vet a11y badges (line 180) rely on emoji gl... |

## [P2] artisanal

- **Route(s):** `/dashboard/artisanal`
- **Data layer:** `mock`
- **Findings:** 19
- **Summary:** ArtisanalMarketplacePage is a single-file, fully-mocked marketplace page: every dataset (categories, artisans, products, traditions, apprenticeships, patron tiers, impact stats) is a hardcoded module/inline constant with no Supabase integration, despite public.artisan_products and marketplace.* tables existing for t...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/artisanal/ArtisanalMarketplacePage.tsx:16` | P1 | mock-data | CRAFT_CATEGORIES is a hardcoded module-level array of craft categories with fabricated per-category counts (count: 45, 32, 18, 14, 56, 28). This is primary marketplace navigation data rendered as t... |
| `apps/web/src/features/artisanal/ArtisanalMarketplacePage.tsx:26` | P1 | mock-data | FEATURED_ARTISANS is a hardcoded array of fake artisan records (names, regions, ratings 4.9/4.8/5.0, sales counts 234/156/89/67, bios). Rendered as the 'Tanlangan Ustalar' grid — a core marketplace... |
| `apps/web/src/features/artisanal/ArtisanalMarketplacePage.tsx:50` | P1 | mock-data | FEATURED_ITEMS is a hardcoded array of fake products (titles, artisan names, prices 12,500,000 so'm / $980 etc., hours, stories). This is the primary product catalog of the marketplace and is fully... |
| `apps/web/src/features/artisanal/ArtisanalMarketplacePage.tsx:137` | P1 | fake-control | ArtisanCard 'Profil' (View profile) and 'Buyurtma' (Commission/Order) buttons have no onClick handlers and no navigation. Both are dead controls on a core marketplace card. |
| `apps/web/src/features/artisanal/ArtisanalMarketplacePage.tsx:171` | P1 | fake-control | 'Sotib olish' (Buy) button on every ItemCard has no onClick handler and triggers no mutation. The core purchase action of the marketplace is a dead button — nothing is added to cart, no order creat... |
| `apps/web/src/features/artisanal/ArtisanalMarketplacePage.tsx:236` | P1 | fake-control | CommissionSection commission-type buttons ('To'qimachilik buyurtmasi', 'Kulolchilik buyurtmasi', etc. with 'Boshlash →') have no onClick and never advance the step state or create a custom request.... |
| `apps/web/src/features/artisanal/ArtisanalMarketplacePage.tsx:279` | P1 | fake-control | PatronshipSection 'Homiy bo'lish' (Become a patron) buttons on all three tiers have no onClick and no payment/subscription mutation. This is a money-related subscription CTA that does nothing. |
| `apps/web/src/features/artisanal/ArtisanalMarketplacePage.tsx:318` | P1 | fake-control | ApprenticeshipSection 'Ariza berish' (Apply) buttons have no onClick handler and create no application record. The apprenticeship-application action is a dead control. The apprenticeship listings t... |
| `apps/web/src/features/artisanal/ArtisanalMarketplacePage.tsx:368` | P1 | fake-control | Hero CTAs 'Xarid qilish' (Shop) and 'Usta bo'lish' (Become an artisan) have no onClick and no navigation — primary above-the-fold calls to action are dead. |
| `apps/web/src/features/artisanal/ArtisanalMarketplacePage.tsx:474` | P1 | fake-control | Bottom CTA 'Usta sifatida ro'yxatdan o'tish' (Register as an artisan) button has no onClick — the seller-registration conversion action does nothing. |
| `apps/web/src/features/artisanal/ArtisanalMarketplacePage.tsx:84` | P2 | mock-data | TRADITIONS is a hardcoded array of cultural heritage records (master counts 12/45/8/60/15, ages, endangered/vulnerable/thriving status). Secondary informational data rendered in the 'Madaniy meros'... |
| `apps/web/src/features/artisanal/ArtisanalMarketplacePage.tsx:152` | P2 | a11y | The favorite/like button (icon-only) has no accessible name (no aria-label / aria-pressed). Screen-reader users get an unlabeled button and no indication of toggle state. Liked state is conveyed by... |
| `apps/web/src/features/artisanal/ArtisanalMarketplacePage.tsx:152` | P2 | fake-control | ItemCard 'like'/favorite heart button toggles only local component state (useState liked) and persists nothing. Favoriting is not saved to marketplace.wishlist_items, so the action is cosmetic and ... |
| `apps/web/src/features/artisanal/ArtisanalMarketplacePage.tsx:189` | P2 | a11y | Tradition status (endangered/vulnerable/thriving) is signaled primarily through color-coded badges (red/amber/green). While a text label is present here, the broader pattern relies on color; the LE... |
| `apps/web/src/features/artisanal/ArtisanalMarketplacePage.tsx:328` | P2 | mock-data | ImpactStats renders fabricated static counters: '127' artisans, '1,247' sold works, '₿850M' artisan income (also a wrong/nonsensical currency symbol — Bitcoin glyph for so'm), '23' traditions prese... |
| `apps/web/src/features/artisanal/ArtisanalMarketplacePage.tsx:349` | P2 | state-feedback | Because the page has no data layer at all, there are zero loading, error, or empty states anywhere. The category filter (line 352) can produce an empty filteredItems result with no empty-state mess... |
| `apps/web/src/features/artisanal/ArtisanalMarketplacePage.tsx:332` | P3 | a11y | Stat values and decorative emoji (ImpactStats, category emojis, avatars like '👩‍🦯' representing a blind artisan) are rendered as bare text/spans without aria-hidden on purely decorative glyphs, a... |
| `apps/web/src/features/artisanal/ArtisanalMarketplacePage.tsx:334` | P3 | other | ImpactStats uses the Bitcoin symbol '₿850M' to denote artisan income that is otherwise quoted in so'm/USD across the page — a likely copy/data error that misrepresents currency. |
| `apps/web/src/features/artisanal/ArtisanalMarketplacePage.tsx:349` | P3 | i18n | useTranslation() is imported and destructured (const { t } = useTranslation()) but t() is never called. 100% of user-facing strings are hardcoded Uzbek literals (e.g. 'IMKON Hunarmandchilik Bozori'... |

## [P2] bolalar

- **Route(s):** `/dashboard/bolalar`
- **Data layer:** `mock`
- **Findings:** 22
- **Summary:** The Bolalar (children with disabilities) feature is a fully-mocked, single-language (Uzbek-Latin) UI with no data layer: none of its 6 files touch Supabase, auth, i18n, or toast. Every screen renders hardcoded demo arrays — including a specific child's developmental milestones, named therapists with real-format phon...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/bolalar/ParentCommunity.tsx:31` | P1 | mock-data | DEMO_POSTS and DEMO_GROUPS (lines 31 and 54) are hardcoded forum threads and support groups for parents of disabled children, with fake authors, like/reply counts, member counts, and meeting times.... |
| `apps/web/src/features/bolalar/InclusiveEducation.tsx:32` | P1 | mock-data | DEMO_RESOURCES hardcodes named schools/programs (e.g. 'Toshkent maxsus maktab-internati #37', '1-son inklyuziv maktab') with addresses and ratings as the entire content of the inclusive-education f... |
| `apps/web/src/features/bolalar/DevelopmentTracker.tsx:35` | P1 | mock-data | DEMO_MILESTONES is a hardcoded array of a specific child's developmental milestones (speech/motor/social/cognitive/self-care) with completion dates. This is the primary content of the tracker and i... |
| `apps/web/src/features/bolalar/TherapyFinder.tsx:36` | P1 | mock-data | DEMO_SPECIALISTS hardcodes named therapists with real-format Uzbek phone numbers (e.g. '+998 90 123 4567'), prices, ratings, review counts, and addresses. These are rendered as bookable specialists... |
| `apps/web/src/features/bolalar/DevelopmentTracker.tsx:53` | P1 | fake-control | toggleComplete only mutates local component state (setMilestones). Checking/unchecking a developmental milestone — including auto-stamping a completedDate — performs no mutation and is lost on relo... |
| `apps/web/src/features/bolalar/InclusiveEducation.tsx:54` | P1 | dead-link | Two education resources expose external links pointing to placeholder 'https://example.com' (id 4 'Autism Speaks Uzbekistan' line 54, id 5 'Logoped.uz' line 60). Rendered at line 130 as a 'Saytga o... |
| `apps/web/src/features/bolalar/BolalarPage.tsx:76` | P1 | missing-backend | The entire Bolalar (children with disabilities) feature has NO data layer. No file in the folder imports useSupabase/useUserData/useSupabaseMutation, @/lib/supabase, or useAuth. Every screen render... |
| `apps/web/src/features/bolalar/ParentCommunity.tsx:131` | P1 | fake-control | Forum 'like' (ThumbsUp, line 131) and 'reply' (MessageCircle, line 135) buttons have no onClick handlers — clicking does nothing. There is also no compose/new-post control and no group 'Qo'shilish'... |
| `apps/web/src/features/bolalar/InclusiveEducation.tsx:135` | P1 | fake-control | The 'Batafsil' (Details) button rendered for resources without a url has no onClick handler — it is a non-functional control that mutates/navigates nothing when clicked. |
| `apps/web/src/features/bolalar/BolalarHub.tsx:145` | P1 | security | Trust banner makes explicit, false security/compliance guarantees: 'Barcha tibbiy va ta'lim ma'lumotlari shifrlangan. Faqat siz ruxsat bergan mutaxassislar ko'ra oladi. GDPR va O'zbekiston qonunlar... |
| `apps/web/src/features/bolalar/ParentCommunity.tsx:164` | P1 | fake-control | The 'Qo'shilish' (Join group) button on each support-group card has no onClick handler. Joining a peer-support group for parents of disabled children does nothing. |
| `apps/web/src/features/bolalar/DevelopmentTracker.tsx:8` | P2 | fake-control | Plus icon is imported and the JSDoc promises 'individual recommendations', but there is no Add-milestone control, no recommendations UI, and no way to register a child. The tracker is read/toggle-o... |
| `apps/web/src/features/bolalar/BolalarHub.tsx:13` | P2 | mock-data | HERO_STATS are fabricated static counters ('1,280+' bolalar, '8,500+' terapiya seanslari, '340+' ota-onalar guruhi) rendered as if they were live platform metrics. These are presented to parents of... |
| `apps/web/src/features/bolalar/DevelopmentTracker.tsx:78` | P2 | state-feedback | No loading, error, or empty states. Because data is a static array the component never handles the real-data cases (no milestones for a newly added child, fetch failure). Toggling also gives no suc... |
| `apps/web/src/features/bolalar/BolalarPage.tsx:87` | P2 | a11y | Navigation between sub-screens (hub/tracker/therapy/education/community) is a useState switch that swaps the whole view with no focus management. On back/forward the keyboard focus is not moved to ... |
| `apps/web/src/features/bolalar/ParentCommunity.tsx:94` | P2 | a11y | The Forum/Groups tab strip uses plain <button>s without tablist semantics: no role="tablist"/role="tab", no aria-selected, and the conditionally rendered panels have no role="tabpanel"/aria-labelle... |
| `apps/web/src/features/bolalar/ParentCommunity.tsx:112` | P2 | state-feedback | Forum and Groups tabs have no loading/error/empty states (static arrays). Tab switching is fine, but with real data there is no handling for empty forum, fetch failure, or a parent who has joined n... |
| `apps/web/src/features/bolalar/TherapyFinder.tsx:114` | P2 | fake-control | toggleFavorite stores favorites only in a local useState Set. The heart/favorite control persists nothing and is reset on navigation away or reload. There is also no booking/scheduling action beyon... |
| `apps/web/src/features/bolalar/TherapyFinder.tsx:132` | P2 | state-feedback | Results count ('{filtered.length} ta mutaxassis topildi') updates but there is no empty state when search/filter yields zero specialists — the grid simply renders nothing. No loading or error state... |
| `apps/web/src/features/bolalar/DevelopmentTracker.tsx:158` | P2 | a11y | Milestone expand/collapse is implemented as onClick on a non-interactive <div> (bolalar-milestone__content) with no role, tabIndex, or keyboard handler. The expand/collapse chevron toggle is keyboa... |
| `apps/web/src/features/bolalar/BolalarHub.tsx:1` | P3 | i18n | The entire feature ships hardcoded Uzbek-Latin strings with zero useTranslation/t() usage across all 6 files (titles, descriptions, button labels, stat labels, availability text, trust banner). The... |
| `apps/web/src/features/bolalar/DevelopmentTracker.tsx:119` | P3 | a11y | Category filter bars and the per-milestone category indicator rely on color (config.color) to convey category. The category bar buttons lack aria-pressed to indicate active-filter state, and the co... |

## [P2] buddy

- **Route(s):** `/dashboard/buddy`
- **Data layer:** `none`
- **Findings:** 19
- **Summary:** The buddy feature (/dashboard/buddy) is a fully static, self-contained UI mockup with no data layer whatsoever: zero Supabase, useAuth, react-i18next, react-hook-form, zod, or sonner usage across all 7 files. Every primary flow is theater — Find Buddy renders the same 5 hardcoded 'AI-matched' people regardless of in...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/buddy/MyBuddy.tsx:4` | P1 | mock-data | Entire 'My buddy' screen is hardcoded: assigned buddy (Sardor Karimov, 2 yil tajriba), stats (3 hafta / 5 uchrashuv / 4.9 baho), the 4-week program with statuses, and 'Keyingi uchrashuv' (2026-04-2... |
| `apps/web/src/features/buddy/BuddyCheckIns.tsx:7` | P1 | mock-data | Check-in history (weeks 3/2/1 with dates 2026-04-19/12/05, durations, mood before/after, topics) is a hardcoded inline array rendered as the primary content of the screen. No Supabase query and no ... |
| `apps/web/src/features/buddy/BuddyCircles.tsx:9` | P1 | mock-data | All 8 buddy circles (Yangi tashxis guruhi, Ota-ona guruhi, etc. with member counts like '4/5' and schedules) are a hardcoded inline array. No Supabase query backs the list; member counts and open/f... |
| `apps/web/src/features/buddy/BuddyCircles.tsx:24` | P1 | fake-control | The 'Qo'shilish' (Join) / 'To'lgan' (Full) button on every circle card has no onClick handler — joining a circle does nothing. The 'full' state is derived from hardcoded c.open, not from real capac... |
| `apps/web/src/features/buddy/MyBuddy.tsx:30` | P1 | fake-control | 'Video qo'ng'iroq' (video call) and 'Xabar yozish' (send message) buttons have no onClick handlers — primary communication actions on the buddy relationship are dead. |
| `apps/web/src/features/buddy/BuddyFind.tsx:32` | P1 | missing-backend | The step-1 questionnaire form (disability type, life stage, communication style, challenges textarea, region) collects no state and submits nothing. The 'Buddylarni topish' button just advances the... |
| `apps/web/src/features/buddy/BuddyFind.tsx:39` | P1 | mock-data | The 'matched buddies' list (b1-b5: Sardor K., Dilnoza M., Akbar T., Gulnora S., Jamshid R. with hardcoded match scores 94/91/88/85/82) is an inline static array rendered where AI-matched candidates... |
| `apps/web/src/features/buddy/BecomeBuddy.tsx:59` | P1 | fake-control | The 'Become a buddy' multi-step wizard never submits an application. Step 4 success screen ('Arizangiz qabul qilindi!') is reached purely by setStep(4) with no mutation; eligibility checkboxes (ste... |
| `apps/web/src/features/buddy/BuddyFind.tsx:60` | P1 | fake-control | The primary 'So'rov yuborish' (Send request) button only advances local step state (setStep(3)); it performs no mutation. Selected buddy IDs are never written to public.buddy_matches. The success s... |
| `apps/web/src/features/buddy/BuddyLanding.tsx:17` | P2 | mock-data | Landing stat counters (340+ active pairs, 850+ buddies, 92% satisfaction, 4.9 rating, 15 circles) are hardcoded fake numbers presented as real platform metrics. public.platform_statistics exists as... |
| `apps/web/src/features/buddy/BuddyFind.tsx:24` | P2 | fake-control | Communication-style 'tag' buttons ('Gapdon', 'O'ylanuvchi', 'Tinch') are clickable <button> elements with no onClick handler and no selected state; clicking does nothing and selection is not tracked. |
| `apps/web/src/features/buddy/BecomeBuddy.tsx:32` | P2 | mock-data | Training modules (3 modules with titles/durations and 'Boshlash'/'Qulflangan' statuses) are hardcoded; module status is static, not tied to any progress record, and the 'Treningni boshlash' button ... |
| `apps/web/src/features/buddy/BuddyFind.tsx:45` | P2 | a11y | Buddy match cards use an onClick on a non-interactive <div> for selection (no role, tabIndex, or keyboard handler), so selection is mouse-only and unreachable by keyboard/screen-reader users. Selec... |
| `apps/web/src/features/buddy/BecomeBuddy.tsx:51` | P2 | fake-control | Profile 'areas of help' tag buttons (Platforma yo'riqnomasi, Ish qidirish, etc.) and the '🎥 Video yuklash' (upload video) button have no onClick and no state; they cannot be selected and the video... |
| `apps/web/src/features/buddy/BuddyFind.tsx:63` | P2 | state-feedback | Async-style flows (matching, request submission) render an instant success screen with no loading state, no error state, and no aria-live region. Because nothing is actually async this masks the mi... |
| `apps/web/src/features/buddy/BuddyLanding.tsx:5` | P3 | a11y | role='banner' is applied to the in-page hero <div>. The banner landmark is reserved for the top-level site header; a duplicate banner inside dashboard content content creates a misleading/duplicate... |
| `apps/web/src/features/buddy/BuddyLanding.tsx:5` | P3 | i18n | Feature-wide i18n gap: every user-facing string across all 7 buddy files is a hardcoded Uzbthe Latin literal with no useTranslation/t() usage (e.g. \"Siz yolg'iz emassiz\", \"Buddy topish\", \"So'r... |
| `apps/web/src/features/buddy/BuddyFind.tsx:15` | P3 | a11y | Form <select> and <textarea> controls are associated to labels only visually (adjacent <label> without htmlFor and inputs without id), so the programmatic label association is missing for assistive... |
| `apps/web/src/features/buddy/BuddyLanding.tsx:42` | P3 | mock-data | Success-story testimonials (Rustam va Sardor, Nilufar va Madina, Akbar va Jamshid) are hardcoded fabricated stories presented as real outcomes. Lower severity as secondary marketing content. |

## [P2] certifications

- **Route(s):** `/dashboard/certifications`
- **Data layer:** `none`
- **Findings:** 17
- **Summary:** The certifications feature (route /dashboard/certifications, 6 tsx files + 1 css) is a fully static, non-functional prototype with dataLayer 'none' — no Supabase hooks, no mutations, no forms library, and no i18n anywhere. The most serious issue is certificate verification (CertificationVerify.tsx), a trust-critical...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/certifications/CertificationVerify.tsx:7` | P0 | fake-control | Certificate verification is a client-side string-prefix sham: verify() returns 'valid' for ANY code starting with 'IMKON' (code.toUpperCase().startsWith('IMKON')) and 'invalid' otherwise. No DB loo... |
| `apps/web/src/features/certifications/CertificationRegistry.tsx:7` | P1 | mock-data | The public certification registry renders an inline hardcoded array of 8 fake people/organizations (e.g. 'Abdullayev Bobur — Disability Rights Specialist', 'Hilton Tashkent', 'TechPro LLC') with fa... |
| `apps/web/src/features/certifications/CertificationVerify.tsx:15` | P1 | fake-control | The 'QR kodni skanerlash' (Scan QR code) button has no onClick handler — it is a dead control on the primary advertised verification method (the landing page CTA at CertificationsLanding.tsx:48 exp... |
| `apps/web/src/features/certifications/CertificationVerify.tsx:19` | P1 | mock-data | The 'valid' verification panel hardcodes the certificate holder ('Egasi: Xurshidov Aziz'), program ('Self-Advocacy Certified') and date ('2026-04-01'). These are shown for every valid-prefixed code... |
| `apps/web/src/features/certifications/CertificationApply.tsx:21` | P1 | fake-control | Personal-info inputs (full name, phone, email, profession, experience) are uncontrolled and unbound — no value/onChange, no state, no labels associated to inputs. Whatever the user types is discard... |
| `apps/web/src/features/certifications/CertificationApply.tsx:26` | P1 | fake-control | Document-upload tiles ('Fayl yuklang (PDF, JPG)') are styled dashed-border divs with no file input, no onClick, and no handler. They imply uploading but cannot upload anything. The 'Keyingi' button... |
| `apps/web/src/features/certifications/CertificationApply.tsx:31` | P1 | missing-backend | The application wizard is a pure UI shell with no persistence. Step 3 ('Ariza yuborish') shows a hardcoded success screen ('Ariza qabul qilindi!') without ever submitting anything — there is no mut... |
| `apps/web/src/features/certifications/CertificationPrograms.tsx:4` | P2 | mock-data | The full program catalog (16 programs across 3 categories with titles, descriptions, requirements and fees such as '2,000,000 UZS') is a hardcoded inline array. Fees and requirements are pricing/el... |
| `apps/web/src/features/certifications/CertificationApply.tsx:14` | P2 | mock-data | Step 0 program picker hardcodes a 4-item subset of programs ('Self-Advocacy Certified (PWD)', etc.) that diverges from the 16-program catalog in CertificationPrograms.tsx — the apply flow cannot ta... |
| `apps/web/src/features/certifications/CertificationsLanding.tsx:14` | P2 | mock-data | Landing statistics ('15+ Dasturlar', '500+ Sertifikatlar', '3 Kategoriyalar', '100% Xalqaro mos') are hardcoded counters presented as platform metrics. The '500+ Sertifikatlar' figure in particular... |
| `apps/web/src/features/certifications/CertificationVerify.tsx:16` | P2 | a11y | Verification result (success/failure) appears without an aria-live region, so screen-reader users get no announcement when the async-style result renders. Result is also signaled heavily by color (... |
| `apps/web/src/features/certifications/CertificationApply.tsx:20` | P2 | a11y | Form labels are not programmatically associated with their inputs (no htmlFor/id pairing; placeholder reused as the only accessible name). Screen-reader users cannot reliably associate the label te... |
| `apps/web/src/features/certifications/CertificationRegistry.tsx:33` | P2 | state-feedback | Because data is static there is no loading/error state, and the empty state is only a bare count ('0 natija') with no message guiding the user when a search/filter yields nothing. Once wired to Sup... |
| `apps/web/src/features/certifications/CertificationRegistry.tsx:40` | P2 | mock-data | Every registry entry is hardcoded to status 'active' and renders a green dot + 'Faol' label. There is no representation of expired, revoked, or pending credentials — a registry whose entire purpose... |
| `apps/web/src/features/certifications/CertificationsLanding.tsx:4` | P3 | a11y | role='banner' is applied to a per-section hero div. role='banner' is intended for the top-level site header landmark and should generally appear once per page; applying it to a feature sub-section ... |
| `apps/web/src/features/certifications/CertificationsLanding.tsx:6` | P3 | i18n | Entire feature ships single-language hardcoded Uzbek strings with zero i18n. No useTranslation/t() anywhere across all 6 files; all user-facing copy is literal (e.g. 'Kasbiy kompetensiyani tasdiqla... |
| `apps/web/src/features/certifications/CertificationsLanding.tsx:8` | P3 | other | Pervasive inline-style objects across all files instead of the CSS-token approach used by certifications.css; heavy hardcoded colors/spacing duplicated dozens of times. Maintainability/consistency ... |

## [P2] chapters

- **Route(s):** `/dashboard/chapters`
- **Data layer:** `none`
- **Findings:** 17
- **Summary:** The chapters feature (mounted at /dashboard/chapters) is a fully static brochure with no data layer whatsoever — zero Supabase, auth, or i18n imports across all four .tsx files. The chapter directory, stats, leadership, events, and local resources are hardcoded inline arrays where public.chapters/chapter_memberships...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/chapters/ChapterDetail.tsx:13` | P1 | mock-data | Detail screen is entirely hardcoded: stats (520 a'zo, 15 yetakchilar, 8 tadbir/oy, 4.9 baho), leadership team (Akbar Mirzo etc.), upcoming events with fixed 2026 dates, and local resources are all ... |
| `apps/web/src/features/chapters/ChaptersLanding.tsx:15` | P1 | mock-data | Stat counters (14 bo'limlar, 2,800+ a'zolar, 120+ yillik tadbirlar, 48 yetakchilar) are hardcoded inline literals, not derived from any Supabase aggregate. These are primary KPIs on the landing scr... |
| `apps/web/src/features/chapters/ChaptersLanding.tsx:23` | P1 | mock-data | The entire chapter directory (12 regional chapters with member counts, status, events/month, emoji) is a hardcoded inline array. This is the primary list content of the feature and renders fake rec... |
| `apps/web/src/features/chapters/ChapterJoin.tsx:30` | P1 | missing-backend | The Join form's submit handler is onClick={() => setJoined(true)} — it only flips local state to show a fake success screen. No mutation persists the membership, selected region, interests, or lead... |
| `apps/web/src/features/chapters/ChaptersLanding.tsx:36` | P1 | fake-control | Every chapter card has onClick={onOpenChapter} which always navigates to the same hardcoded 'Toshkent shahri' detail screen regardless of which chapter was clicked. The control mutates nothing chap... |
| `apps/web/src/features/chapters/ChapterJoin.tsx:7` | P2 | state-feedback | Join flow has no loading, error, or validation states — only an instant fake success. There is no aria-live region announcing the success transition, and no confirmation/validation that a region wa... |
| `apps/web/src/features/chapters/ChaptersPage.tsx:13` | P2 | missing-backend | Screen state machine (landing/detail/join) carries no selected-chapter identity. go('detail') opens a detail with no parameter, structurally guaranteeing the detail screen can never show a specific... |
| `apps/web/src/features/chapters/ChapterJoin.tsx:18` | P2 | a11y | The 'Viloyat tanlang' <label> is a sibling of the <select> with no htmlFor/id association (the select has no id). Screen readers will not reliably announce the label for this control. WCAG 1.3.1 / ... |
| `apps/web/src/features/chapters/ChapterJoin.tsx:18` | P2 | fake-control | Form controls are entirely uncontrolled and unused: the <select> (region), interest checkboxes, and leadership radios have no value/onChange, name (on select/checkboxes), or form binding. Their val... |
| `apps/web/src/features/chapters/ChapterDetail.tsx:31` | P2 | mock-data | Upcoming events list with hardcoded future dates ('2026-04-26', '2026-05-03', '2026-05-10') will silently become stale/past and never updates. Secondary content that should be backed by public.events. |
| `apps/web/src/features/chapters/ChaptersLanding.tsx:36` | P2 | a11y | Chapter cards are clickable <div> elements (onClick on a div) with no role='button', tabIndex, or keyboard handler. They are not keyboard operable and not announced as interactive — WCAG 2.1.1 / 4.... |
| `apps/web/src/features/chapters/ChaptersLanding.tsx:41` | P2 | a11y | Chapter status (Faol/Yangi/Boshlang'ich) is signaled by color-coded badge backgrounds only; the status text is present but the meaning relies on color. Acceptable text exists, but the green/amber/b... |
| `apps/web/src/features/chapters/ChapterJoin.tsx:1` | P3 | i18n | All form labels, options, success copy ('Xush kelibsiz!', 'Bo'limga qo'shilish', interest tags, Ha/Hozircha yo'q) are hardcoded Uzbek with no t() usage. |
| `apps/web/src/features/chapters/ChaptersLanding.tsx:1` | P3 | i18n | All user-facing strings are hardcoded single-language Uzbek (hero title, subtitle, section titles, stat labels, leadership roles) with no useTranslation/t() usage. The app ships en/ru/uz/uz-cyrl lo... |
| `apps/web/src/features/chapters/ChaptersLanding.tsx:5` | P3 | a11y | The landing wrapper sets role='banner' on an inner content div. role='banner' is a top-level landmark and is already provided by the dashboard header; duplicating it inside page content is an incor... |
| `apps/web/src/features/chapters/chapters.css:17` | P3 | a11y | Card hover applies transform: translateY(-3px) with no prefers-reduced-motion guard. Buttons/cards also lack explicit :focus-visible styles, so keyboard focus is not clearly indicated for the (curr... |
| `apps/web/src/features/chapters/ChapterDetail.tsx:47` | P3 | i18n | All strings hardcoded in Uzbek (heading 'IMKON Toshkent shahri', stat labels, section titles, CTA 'Bu bo'limga qo'shilish') with no t() usage. |

## [P2] culture

- **Route(s):** `/dashboard/culture`
- **Data layer:** `mock`
- **Findings:** 20
- **Summary:** The culture feature (/dashboard/culture) is a fully mocked UI: all six sub-screens (events, museums, films, gallery, artists, workshops) plus the landing page render hardcoded inline arrays, with zero Supabase usage despite eight matching live tables in the culture schema (events, films, artworks, artists, workshops...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/culture/ArtistShowcase.tsx:8` | P1 | mock-data | ARTISTS is a hardcoded array of 8 fabricated artist profiles with fabricated stats (works/awards/exhibitions counts). Live table culture.artists exists and is unused. Profiles also expose disabilit... |
| `apps/web/src/features/culture/CreativeWorkshops.tsx:8` | P1 | mock-data | WORKSHOPS is a hardcoded array of 8 fabricated workshops with fake enrolled/max seat counts. Live tables culture.workshops and culture.workshop_enrollments exist and are unused. Seat counts are sta... |
| `apps/web/src/features/culture/ArtGallery.tsx:9` | P1 | mock-data | ARTWORKS is a hardcoded array of 12 fabricated artworks (entire screen). Live table culture.artworks exists and is unused. Artworks display a price ('so'm') but there is no buy/inquire/contact acti... |
| `apps/web/src/features/culture/AccessibleEvents.tsx:9` | P1 | mock-data | EVENTS is a hardcoded array of 8 fabricated cultural events (the entire screen content). Live table culture.events exists and is unused. No way to register for an event (no link to culture.event_re... |
| `apps/web/src/features/culture/AccessibleFilms.tsx:9` | P1 | mock-data | FILMS is a hardcoded array of 8 fabricated films (entire screen). Live table culture.films exists and is unused. Film cards have no play/watch/details action — they are display-only with no actiona... |
| `apps/web/src/features/culture/CultureLanding.tsx:25` | P1 | mock-data | FEATURED_EVENTS is a hardcoded inline array of fake event records rendered in the landing hero/section. Should come from culture.events. Duplicates the same fabricated events in AccessibleEvents.ts... |
| `apps/web/src/features/culture/CultureLanding.tsx:31` | P1 | mock-data | FEATURED_ART is a hardcoded inline array of fake artwork records (titles, artists, media). Should be sourced from culture.artworks. Static decorative emoji used in place of real artwork images. |
| `apps/web/src/features/culture/VirtualMuseums.tsx:85` | P1 | fake-control | The 'Virtual turni boshlash' (Start virtual tour) button has no onClick handler. It is the primary CTA for every museum card (8 cards) and is completely inert — no navigation, no external link, no ... |
| `apps/web/src/features/culture/CreativeWorkshops.tsx:104` | P1 | fake-control | The 'Yozilish' (Enroll) button has no onClick handler and no form/mutation. It is the primary action of the workshops screen yet does nothing on click. There is no enrollment flow, no auth check, n... |
| `apps/web/src/features/culture/CulturePage.tsx:59` | P2 | a11y | Sub-screen navigation is local useState (screen switch) rather than routes. On switching screens there is no focus management — focus is not moved to the new screen heading or the back button, so k... |
| `apps/web/src/features/culture/CultureLanding.tsx:60` | P2 | mock-data | Hero stat counters are hardcoded literals ('15' tadbir, '40+' rassom, '8' virtual muzey) presented as live platform metrics. These are static fake counters not derived from any data. |
| `apps/web/src/features/culture/ArtistShowcase.tsx:69` | P2 | security | Artist profiles render a disability/medical category (e.g. 'Serebral falaj', 'Orqa miya jarohati', 'Eshitish zaif') as a fixed public badge tied to named individuals. Currently this is fabricated m... |
| `apps/web/src/features/culture/VirtualMuseums.tsx:75` | P2 | a11y | Decorative emoji (museum icons) are rendered as text inside cards while also being the only visual representation of the item; combined with cards using tabIndex={0} role='article', emoji are read ... |
| `apps/web/src/features/culture/AccessibleEvents.tsx:86` | P2 | state-feedback | Filtering can yield an empty array (e.g. a category with no matches), but there is no empty-state UI — the screen just renders nothing below the filters. Same in AccessibleFilms.tsx (line 75) and A... |
| `apps/web/src/features/culture/CultureLanding.tsx:95` | P2 | a11y | Event cards use role='article' with tabIndex={0} but contain no interactive control and no accessible label, making them focusable dead stops for keyboard users (focus lands on a non-actionable reg... |
| `apps/web/src/features/culture/AccessibleEvents.tsx:101` | P2 | a11y | Filter chips are toggle controls but lack aria-pressed (active state conveyed by CSS class only). Screen-reader users cannot perceive which filter is selected. Same pattern in AccessibleFilms.tsx l... |
| `apps/web/src/features/culture/AccessibleEvents.tsx:105` | P2 | a11y | Filtering changes the rendered list with no aria-live region, so screen-reader users get no announcement that results updated (and no announcement of result count / empty result). Same gap in Acces... |
| `apps/web/src/features/culture/AccessibleEvents.tsx:9` | P3 | i18n | Worst-offender i18n pattern: entire datasets are authored as hardcoded Uzbek-Latin strings inside the component (event titles, descriptions, locations, a11y labels, filter chip labels at line 81). ... |
| `apps/web/src/features/culture/CultureLanding.tsx:55` | P3 | i18n | A culture i18n namespace exists (packages/i18n/.../culture.json) but only contains 3 keys (quick_actions, featured_events, featured_art). Virtually all user-facing copy is hardcoded Uzbek-Latin str... |
| `apps/web/src/features/culture/culture.css:155` | P3 | a11y | Multiple transitions/transforms are defined (lines 121,155,165,211,302,369,418,472,488,528,554,572) but there is no @media (prefers-reduced-motion: reduce) block anywhere in culture.css, so motion-... |

## [P2] digital-twin

- **Route(s):** `/dashboard/digital-twin`
- **Data layer:** `none`
- **Findings:** 24
- **Summary:** The digital-twin feature (mounted at /dashboard/digital-twin) is a fully static, front-end-only prototype with zero backend integration: no Supabase hooks, no useAuth, no mutations, and no persistence anywhere in the folder. Every screen renders hardcoded inline mock records (twin AI summary, key facts, behavioral '...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/digital-twin/DigitalTwinPage.tsx:12` | P1 | missing-backend | The entire feature is a client-only screen switcher (useState 'screen'). No Supabase hook (useSupabaseQuery/useUserData/useSupabaseMutation), no useAuth, no data fetch anywhere in the folder. The l... |
| `apps/web/src/features/digital-twin/FamilyTwin.tsx:14` | P1 | mock-data | Family access grants (Onam Dilnoza, Akam Sardor, Dr. Karimova) are hardcoded inline records with static granted/pending state. This is a privacy/sharing control surface backed by fake data and no p... |
| `apps/web/src/features/digital-twin/TwinDashboard.tsx:20` | P1 | mock-data | The twin 'AI summary' is a hardcoded paragraph describing a fictional 38-year-old male developer with group II disability. Presented as the user's own AI-generated profile but identical for every u... |
| `apps/web/src/features/digital-twin/FamilyTwin.tsx:28` | P1 | fake-control | '➕ Yangi oila a'zosini qo'shish' (add family member) button has no onClick and no mutation — the only way to grant/revoke family access is dead. |
| `apps/web/src/features/digital-twin/TwinDashboard.tsx:28` | P1 | mock-data | Key facts (Kasb: Dasturchi, Tajriba: 5 yil, Nogironlik: II guruh, etc.) are a hardcoded inline array — fake records shown where per-user twin/profile data belongs. |
| `apps/web/src/features/digital-twin/AdvocacyPreparation.tsx:36` | P1 | fake-control | '🎭 Mashq qilish' (practice) and '📝 Nutq tayyorlash' (prepare speech) buttons have no onClick — the actionable advocacy controls do nothing. |
| `apps/web/src/features/digital-twin/TwinCreation.tsx:44` | P1 | fake-control | Data-sharing consent toggles are non-functional: they are presentational <div>s whose on/off position is driven by a hardcoded boolean (s.enabled) with cursor:pointer but no onClick and no state. T... |
| `apps/web/src/features/digital-twin/ScenarioPractice.tsx:58` | P1 | mock-data | The practice conversation is a hardcoded scripted AI/user exchange (doctor role) identical for every scenario id selected — the core 'AI realistic environment' value prop is faked with static text.... |
| `apps/web/src/features/digital-twin/TwinCreation.tsx:64` | P1 | fake-control | Communication-style calibration buttons (Rasman/Erkin/Aralash etc.) have no onClick; selection is hardcoded to index 0 (j === 0). The user cannot change any answer and nothing is recorded. |
| `apps/web/src/features/digital-twin/ScenarioPractice.tsx:72` | P1 | fake-control | Primary action buttons 'Javob yozish' (reply) and 'Qayta boshlash' (restart) have no onClick handlers — the central interaction of the practice feature is dead. |
| `apps/web/src/features/digital-twin/TwinCreation.tsx:92` | P1 | missing-backend | The 5-step 'Create your twin' wizard collects nothing and persists nothing. onComplete (line 92) merely navigates to the dashboard; no twin.profiles row is created, no react-hook-form/zod, no mutat... |
| `apps/web/src/features/digital-twin/AdvocacyPreparation.tsx:14` | P2 | mock-data | 'Upcoming important meetings' (VITEK re-exam, IMKON LLC interview, child IEP) are hardcoded inline records with fixed 2026-05 dates and fabricated AI recommendations. Intended source: twin.advocacy... |
| `apps/web/src/features/digital-twin/TwinDashboard.tsx:16` | P2 | mock-data | Static 'Oxirgi yangilash: bugun, 14:30' (last updated) timestamp is hardcoded, never reflects real data. |
| `apps/web/src/features/digital-twin/FamilyTwin.tsx:34` | P2 | mock-data | 'Sample conversation' between mother and the twin is hardcoded scripted text presented as a live family-facing twin interaction, including medication/wellbeing claims. |
| `apps/web/src/features/digital-twin/ScenarioPractice.tsx:35` | P2 | mock-data | Copy claims '50+ hayotiy stsenariyda mashq qiling' but only 12 hardcoded scenarios exist in the SCENARIOS array (lines 5-26). Overstated/fake count plus mock scenario catalog (intended: twin.scenar... |
| `apps/web/src/features/digital-twin/ScenarioPractice.tsx:42` | P2 | a11y | Scenario list items are clickable <div>s with onClick and tabIndex={0} but no role='button' and no onKeyDown handler — keyboard users can focus but cannot activate with Enter/Space. WCAG 2.1.1 keyb... |
| `apps/web/src/features/digital-twin/TwinCreation.tsx:44` | P2 | a11y | Consent toggle is a <div> with cursor:pointer styled as a switch but is not focusable, has no role='switch', no aria-checked, and no keyboard support. A privacy control is entirely inaccessible to ... |
| `apps/web/src/features/digital-twin/TwinDashboard.tsx:48` | P2 | mock-data | 'Recent patterns' (sleep stable, social activity down, etc.) are hardcoded inline records implying behavioral analytics that do not exist. Misleading health/behavior claims rendered as if computed. |
| `apps/web/src/features/digital-twin/TwinCreation.tsx:79` | P2 | a11y | Avatar selection tiles are non-focusable <div>s with no role, no aria-label, and emoji-only labels — not operable by keyboard or screen reader (WCAG 2.1.1 / 1.1.1). |
| `apps/web/src/features/digital-twin/TwinCreation.tsx:79` | P2 | fake-control | Avatar picker tiles are <div>s with cursor:pointer but no onClick; the selected avatar is hardcoded (a === '🧑'). Avatar choice cannot be made or saved. |
| `apps/web/src/features/digital-twin/TwinLanding.tsx:6` | P3 | a11y | role='banner' is applied to the hero section inside a routed dashboard page. The landmark 'banner' role is reserved for the top-level site header; duplicating it here creates a conflicting/duplicat... |
| `apps/web/src/features/digital-twin/TwinLanding.tsx:8` | P3 | i18n | Entire feature ships hardcoded Uzbek-Latin strings with no react-i18next t() usage anywhere in the folder (canon requires useTranslation with en/ru/uz/uz-cyrl). Every visible string is a single-lan... |
| `apps/web/src/features/digital-twin/TwinDashboard.tsx:49` | P3 | a11y | Pattern severity is signaled by color + emoji only (green vs amber backgrounds for positive vs caution) with no text/aria alternative; emoji are decorative and not labeled. Color-only signaling ris... |
| `apps/web/src/features/digital-twin/TwinCreation.tsx:87` | P3 | state-feedback | No loading/error/success feedback on the creation flow because nothing async happens; once wired to a mutation the final step will need pending/error handling. Currently the 'Dublyoringiz tayyor!' ... |

## [P2] emotion-aware

- **Route(s):** `/dashboard/emotion-aware`
- **Data layer:** `none`
- **Findings:** 12
- **Summary:** The emotion-aware feature is a fully static, single-language (Uzbek) prototype with no data layer: all five screens render hardcoded module-level arrays and none use the Supabase hooks, useAuth, mutations, or i18n. Privacy- and consent-critical controls are fake — detection-source toggles are non-interactive decorat...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/emotion-aware/AdaptationHistory.tsx:4` | P1 | mock-data | Adaptation history is entirely hardcoded (HISTORY array lines 4-19 plus the summary counters 8/6/2/75% at lines 30-35). Grouped days ('Bugun', 'Kecha', '3 kun oldin'), per-item state/reason/feedbac... |
| `apps/web/src/features/emotion-aware/EmotionDashboard.tsx:4` | P1 | mock-data | The entire 'current emotional state' dashboard is rendered from hardcoded module-level arrays (STATES, TIMELINE, ADAPTATIONS_TODAY at lines 4-27). The 'Hozirgi holat: Tinch', state-probability bars... |
| `apps/web/src/features/emotion-aware/EmotionSettings.tsx:21` | P1 | fake-control | Master Emotion-Aware enable/disable toggle only flips local component state (useState 'enabled', line 6); toggling it (onClick line 21) persists nothing to the backend. This is the top-level consen... |
| `apps/web/src/features/emotion-aware/EmotionSettings.tsx:44` | P1 | fake-control | Detection-source toggles are non-interactive decorative <div> switches. Each 'switch' (line 44-46) is a styled div whose knob position is driven solely by the static s.enabled value from the inline... |
| `apps/web/src/features/emotion-aware/EmotionSetup.tsx:49` | P1 | fake-control | Setup wizard source toggles (lines 49-51) are decorative non-interactive divs (knob position driven by static s.recommended); selections cannot be changed. The whole 5-step wizard (steps 0-4) advan... |
| `apps/web/src/features/emotion-aware/EmotionSettings.tsx:67` | P1 | fake-control | Destructive 'Hammasini o'chirish' (Delete everything) button has no onClick handler and no confirmation dialog — it deletes nothing. The adjacent 'Ma'lumotni eksport' (export data) button (line 66)... |
| `apps/web/src/features/emotion-aware/EmotionAwarePage.tsx:11` | P2 | missing-backend | Feature uses ad-hoc local screen state (useState<Screen>) for navigation between landing/dashboard/settings/setup/history instead of routes, and no screen reads or writes Supabase. There is no data... |
| `apps/web/src/features/emotion-aware/EmotionSettings.tsx:44` | P2 | a11y | Toggle switches are rendered as plain <div> with cursor:pointer but no role, no tabIndex, no aria-checked, and no keyboard handler (lines 44-46). Keyboard and screen-reader users cannot perceive or... |
| `apps/web/src/features/emotion-aware/EmotionDashboard.tsx:49` | P2 | a11y | State-probability bars (lines 49-59) and the today's-flow timeline bars (lines 67-73) convey data through color/height only, with no aria/text alternative on the bar elements and no role=img or acc... |
| `apps/web/src/features/emotion-aware/EmotionAwareLanding.tsx:6` | P3 | a11y | role="banner" is applied to a nested hero <div> (line 6) inside the dashboard content area; banner is a top-level landmark and should not be duplicated within page content (the dashboard layout alr... |
| `apps/web/src/features/emotion-aware/EmotionAwareLanding.tsx:6` | P3 | i18n | Entire feature ships hardcoded single-language (Uzbek Latin) user-facing strings with zero use of react-i18next useTranslation across all six files. No emotion-aware keys exist in packages/i18n loc... |
| `apps/web/src/features/emotion-aware/EmotionSettings.tsx:56` | P3 | mock-data | Data-retention panel shows hardcoded facts: '30 kun' retention, 'Faqat xulosalar' data type, and a fixed 'Oxirgi tozalash: 2026-04-01' (lines 56-58). These secondary informational values are static... |

## [P2] estate

- **Route(s):** `/dashboard/estate`
- **Data layer:** `mock`
- **Findings:** 18
- **Summary:** EstatePlanningPage is a single static, presentational mock with no data layer at all: every section (will wizard, advance directives, special-needs trust, digital legacy, legal-review pricing, grief support) is rendered from hardcoded inline arrays, and progress/completion state is faked by array index rather than l...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/estate/EstatePlanningPage.tsx:15` | P1 | mock-data | ESTATE_SECTIONS is a hardcoded inline array of fake estate-plan sections with static progress values (progress/steps e.g. 3/11, 1/4) rendered as the primary content of the page. None of it is read ... |
| `apps/web/src/features/estate/EstatePlanningPage.tsx:86` | P1 | fake-control | Hero CTA 'Vasiyatnoma' button has no onClick handler and no navigation; it renders but does nothing when activated. |
| `apps/web/src/features/estate/EstatePlanningPage.tsx:87` | P1 | fake-control | Hero CTA 'Tibbiy ko'rsatmalar' (advance directives) button has no onClick handler; non-functional control on a core flow. |
| `apps/web/src/features/estate/EstatePlanningPage.tsx:139` | P1 | fake-control | 'Davom etish' (Continue) button on the active will step has no onClick handler; the primary 'continue the will wizard' action does nothing. |
| `apps/web/src/features/estate/EstatePlanningPage.tsx:162` | P1 | fake-control | 'Boshlash' (Start) buttons rendered for each of the 4 advance-directive cards (living will, medical power of attorney, care location, organ donation) have no onClick handlers; all are dead. |
| `apps/web/src/features/estate/EstatePlanningPage.tsx:174` | P1 | mock-data | Digital-legacy account list is a hardcoded inline array with static set/unset state (e.g. IMKON account 'set: true', social/email/crypto 'set: false'). The displayed configuration state is fake and... |
| `apps/web/src/features/estate/EstatePlanningPage.tsx:187` | P1 | fake-control | 'Sozlash' (Configure) buttons in the digital-legacy list have no onClick handler; configuring an account does nothing. |
| `apps/web/src/features/estate/EstatePlanningPage.tsx:215` | P1 | fake-control | 'Trast yaratishni boshlash' (Start creating trust) button for the special-needs trust has no onClick handler; dead control on a key flow. |
| `apps/web/src/features/estate/EstatePlanningPage.tsx:235` | P1 | fake-control | 'Tanlash' (Select) buttons on all three legal-review pricing tiers (free / 500,000 so'm / 2,000,000 so'm) have no onClick handler. Purchase/selection of a paid legal service is completely non-funct... |
| `apps/web/src/features/estate/EstatePlanningPage.tsx:25` | P2 | mock-data | WILL_STEPS is a hardcoded 11-step wizard array; completion state is faked purely by array index (i < 3 marked complete with checkmarks at lines 130-140). No real per-user step completion is loaded ... |
| `apps/web/src/features/estate/EstatePlanningPage.tsx:40` | P2 | mock-data | GRIEF_RESOURCES is a hardcoded array of support resources, including a hardcoded crisis/psychological hotline number '1199' and a fixed group schedule. Safety-relevant contact info shipped as a sta... |
| `apps/web/src/features/estate/EstatePlanningPage.tsx:72` | P2 | state-feedback | Page has no loading, error, or empty states anywhere because it never fetches data. Once wired to Supabase it will need all three; today it presents fabricated 'in-progress' data that misrepresents... |
| `apps/web/src/features/estate/EstatePlanningPage.tsx:100` | P2 | a11y | Section cards are <button> toggles that set activeSection but expose no aria-pressed/aria-expanded state, and selecting a section produces no visible content change other than a ring (no panel is r... |
| `apps/web/src/features/estate/EstatePlanningPage.tsx:152` | P2 | mock-data | Advance-directive option cards (living will, medical power of attorney, care location, organ donation) are a hardcoded inline array rendered where user-configurable directive data should live. |
| `apps/web/src/features/estate/EstatePlanningPage.tsx:226` | P2 | mock-data | Legal-review pricing tiers (titles, descriptions, and prices including '500,000 so'm' and '2,000,000 so'm') are a hardcoded inline array rendered as offered services. |
| `apps/web/src/features/estate/EstatePlanningPage.tsx:69` | P3 | i18n | useTranslation() is imported and `t` destructured but never used; the entire page (hero, all section titles, descriptions, button labels, grief resources, cultural-sensitivity note, pricing) is har... |
| `apps/web/src/features/estate/EstatePlanningPage.tsx:106` | P3 | a11y | Progress bars (section progress at line 106-109 and step indicators) are purely visual divs with no role=progressbar / aria-valuenow / aria-valuemin / aria-valuemax and no text alternative beyond a... |
| `apps/web/src/features/estate/EstatePlanningPage.tsx:254` | P3 | a11y | Emergency status is signaled by color/badge variant only (variant 'error' for 'Shoshilinch') plus the contact number; the urgency is not otherwise programmatically distinguished, and emergency cont... |

## [P2] events

- **Route(s):** `/dashboard/events`
- **Data layer:** `none`
- **Findings:** 22
- **Summary:** The entire /dashboard/events feature is a non-functional UI shell: all six components render hardcoded inline mock data (landing stats, upcoming list, calendar, event detail, speakers/schedule, and 'My Events' registrations) with zero Supabase/useAuth/i18n integration (dataLayer: none). The two primary write flows a...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/events/EventsCalendar.tsx:5` | P1 | mock-data | Calendar months and all events are a hardcoded inline array (months/day/title/time/format) covering Apr-Jun 2026. The calendar — a core flow — is entirely static; no Supabase query, no loading/erro... |
| `apps/web/src/features/events/EventCreate.tsx:5` | P1 | missing-backend | Multi-step 'Yangi tadbir yaratish' wizard collects title, description, datetime, duration, capacity, category, format, location, ticketing, and accessibility options but persists nothing. Inputs ar... |
| `apps/web/src/features/events/EventDetail.tsx:5` | P1 | mock-data | EventDetail renders a single hardcoded event ('Assistiv texnologiya ko'rgazmasi 2026') with hardcoded overview, speakers, accessibility features, and schedule arrays. It accepts no event id prop, s... |
| `apps/web/src/features/events/MyEvents.tsx:8` | P1 | mock-data | 'Mening tadbirlarim' (My Events) is the user's personalized registration list but is entirely hardcoded: upcoming registrations (with fake ticket codes EVT-8472/EVT-8501) and past events with fake ... |
| `apps/web/src/features/events/EventsLanding.tsx:16` | P1 | mock-data | Landing stat counters ('50+ Yillik tadbirlar', '5K+ Ishtirokchilar', '15 Viloyatlar', '4.8 O'rt. baho') are a hardcoded inline array rendered as if they were live platform metrics. No Supabase quer... |
| `apps/web/src/features/events/EventsLanding.tsx:23` | P1 | mock-data | The 'IMKON Summit 2026' highlight card is fully hardcoded (title, dates, venue, speaker/attendee badges). It is clickable (onClick={onOpenEvent}) but navigates to a single static EventDetail regard... |
| `apps/web/src/features/events/EventsCalendar.tsx:27` | P1 | fake-control | Filter buttons 'Barchasi / Virtual / Shaxsan / Gibrid' have no onClick handler and no state; they mutate nothing. The filtering UI is purely decorative. |
| `apps/web/src/features/events/EventsLanding.tsx:34` | P1 | mock-data | 'Yaqinlashayotgan tadbirlar' (upcoming events) list is a hardcoded 6-item inline array (title/date/format/free/attendees/emoji). This is the primary content of the events landing and should come fr... |
| `apps/web/src/features/events/EventsLanding.tsx:41` | P1 | fake-control | Each event card has onClick={onOpenEvent} but passes no event identifier; every card opens the same static EventDetail. The control appears interactive but does not select the clicked event. |
| `apps/web/src/features/events/EventDetail.tsx:89` | P1 | missing-backend | Registration form 'Ro'yxatdan o'tish' only flips local state setRegistered(true); it does not persist a registration. No useSupabaseMutation/insert into public.event_registrations. The success scre... |
| `apps/web/src/features/events/EventsLanding.tsx:5` | P2 | a11y | role="banner" is applied to a content hero <div> inside the dashboard page. The dashboard layout already provides a banner landmark; a second banner landmark here is incorrect and confuses assistiv... |
| `apps/web/src/features/events/EventCreate.tsx:9` | P2 | a11y | Wizard progress indicator (4 colored bars + labels) is a purely visual <div> stack with no aria (no aria-current, no 'Step X of 4' text). Progress is conveyed by color/position only, failing status... |
| `apps/web/src/features/events/EventsPage.tsx:11` | P2 | state-feedback | Screen navigation is purely local component state with no URL/route reflection (all sub-screens live under the single /dashboard/events route). Deep-linking, back-button, and refresh do not preserv... |
| `apps/web/src/features/events/EventCreate.tsx:16` | P2 | a11y | Step-1 form inputs and textarea (lines 16-21) and the category <select> (line 23) use sibling <label> text with no htmlFor/id association; controls have no accessible name. Step-3 accessibility che... |
| `apps/web/src/features/events/EventCreate.tsx:31` | P2 | fake-control | Format selector buttons ('💻 Virtual / 📍 Shaxsan / 🔄 Gibrid', line 31) and ticket buttons ('🆓 Bepul / 💰 Pullik', line 41) have no onClick and no selected state — they mutate nothing and cannot ... |
| `apps/web/src/features/events/EventsCalendar.tsx:34` | P2 | fake-control | Each calendar row's onClick={onOpenEvent} opens the same static EventDetail regardless of which event row was clicked; no id is propagated. |
| `apps/web/src/features/events/EventsCalendar.tsx:34` | P2 | a11y | Calendar event rows are clickable <div onClick={onOpenEvent}> with no role/tabIndex/keyboard handler — not keyboard operable. Filter buttons also lack aria-pressed to convey selection state. |
| `apps/web/src/features/events/EventsLanding.tsx:41` | P2 | a11y | Clickable event cards are plain <div onClick> elements with no role=button, tabIndex, or keyboard (onKeyDown) handler, so they are not keyboard operable or focusable. Same applies to the Summit hig... |
| `apps/web/src/features/events/EventDetail.tsx:81` | P2 | a11y | Ticket-type <select> (line 81) and the 6 accessibility-needs checkboxes (line 87) have visible <label> text but the controls are not programmatically associated (no htmlFor/id, checkboxes wrapped b... |
| `apps/web/src/features/events/EventDetail.tsx:91` | P2 | state-feedback | Registration success state renders with no aria-live region, so screen-reader users get no announcement that registration succeeded. There is also no loading or error state (because there is no rea... |
| `apps/web/src/features/events/EventDetail.tsx:95` | P2 | fake-control | Ticket code 'EVT-2026-8472' is a hardcoded fabricated value presented to the user as a real ticket identifier, reinforcing the fake-success illusion. |
| `apps/web/src/features/events/EventsLanding.tsx:7` | P3 | i18n | Entire feature ships single-language Uzbek hardcoded strings with no useTranslation/t(). Worst offenders here: hero title 'Jamoaga qo'shiling!', subtitle, button labels 'Kalendar'/'Tadbir yaratish'... |

## [P2] foundation

- **Route(s):** `/dashboard/foundation`
- **Data layer:** `mock`
- **Findings:** 19
- **Summary:** The foundation feature (/dashboard/foundation) is a static, presentation-only mockup: every screen renders hardcoded inline arrays with no Supabase imports (dataLayer = mock) and no loading/error/empty/success states. All four primary actions are dead controls - the donation submit, grant 'Apply', partnership inquir...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/foundation/FoundationPrograms.tsx:6` | P1 | mock-data | All 7 grant programs (budgets, beneficiary counts, deadlines, statuses) are a hardcoded inline array rendered as if they were live program data. |
| `apps/web/src/features/foundation/FoundationLanding.tsx:14` | P1 | mock-data | Headline impact stats are hardcoded inline ('₿ 2.3B' raised, '1,200+' beneficiaries, '7' programs, '15' partners, '92%'). These are presented as live foundation figures but are static fabricated va... |
| `apps/web/src/features/foundation/FoundationDonate.tsx:18` | P1 | fake-control | Program <select> (Dastur tanlang) is uncontrolled with no value/onChange and is never read; selection mutates nothing and is not submitted with the donation. |
| `apps/web/src/features/foundation/FoundationDonate.tsx:21` | P1 | fake-control | Primary donation submit button ('Xayriya qilish') has NO onClick handler. The entire donate flow (amount selection, program select, payment provider list) is pure UI theater - no mutation, no payme... |
| `apps/web/src/features/foundation/FoundationPrograms.tsx:25` | P1 | fake-control | Grant 'Ariza berish' (Apply) button on every program card has no onClick handler. Apply is the primary action of the grant programs screen and is non-functional for all 7 programs. |
| `apps/web/src/features/foundation/FoundationPartners.tsx:33` | P1 | fake-control | 'Hamkorlik uchun murojaat qilish' (Apply for partnership) button has no onClick handler; the corporate-partnership lead capture is a dead control. |
| `apps/web/src/features/foundation/FoundationImpact.tsx:39` | P1 | fake-control | 'Yillik hisobot yuklab olish (PDF)' (Download annual report) button has no onClick handler; advertises a downloadable artifact that does not exist. |
| `apps/web/src/features/foundation/FoundationImpact.tsx:7` | P2 | mock-data | Impact dashboard data is entirely hardcoded: top metric tiles, per-program allocation breakdown with fixed percentages/bars, and three named 'success stories' (Dilnoza K., Rustam M., Sarvinoz A.) p... |
| `apps/web/src/features/foundation/FoundationPrograms.tsx:9` | P2 | missing-backend | Two programs (Tadqiqot Grantlari line 9, Yetakchilik Dasturi line 10) carry a 'Tez orada' (Coming soon) status badge - placeholder/not-yet-available markers shipped in UI, with their Apply buttons ... |
| `apps/web/src/features/foundation/FoundationDonate.tsx:16` | P2 | a11y | The custom-amount <input> has only a placeholder ('Boshqa miqdor (UZS)') and no associated <label> or aria-label; placeholders are not accessible names (WCAG 1.3.1 / 3.3.2). |
| `apps/web/src/features/foundation/FoundationDonate.tsx:17` | P2 | a11y | The program-select <label> on line 17 is a bare <label> not associated with the <select> on line 18 (no htmlFor/id pairing), so the control has no programmatic name. |
| `apps/web/src/features/foundation/FoundationPartners.tsx:21` | P2 | mock-data | Current partners list (TechPro LLC, Uzbekistan Airways, NBU Bank, Artel Electronics, IT Park Tashkent) with named contribution amounts is a hardcoded inline array presented as real sponsor data, in... |
| `apps/web/src/features/foundation/FoundationDonate.tsx:21` | P2 | state-feedback | Donate flow has no loading, error, success, or confirmation state and no destructive/confirm step; after the (non-functional) submit the user receives no feedback. No aria-live region for async res... |
| `apps/web/src/features/foundation/FoundationImpact.tsx:25` | P2 | a11y | Allocation bars are decorative divs conveying data visually only; no role='progressbar', aria-valuenow/min/max, or text equivalent for the bar itself (percentage is in adjacent text but the bar is ... |
| `apps/web/src/features/foundation/FoundationLanding.tsx:29` | P2 | a11y | Program preview cards are clickable <div> elements with onClick={onGoPrograms} but no role='button', tabIndex, or keyboard (Enter/Space) handler, so they are not keyboard-operable (WCAG 2.1.1). |
| `apps/web/src/features/foundation/FoundationLanding.tsx:4` | P3 | a11y | role='banner' is applied to a hero <div> inside the page content; banner is a top-level landmark and is misused here (likely already a banner landmark at app shell level), creating duplicate/incorr... |
| `apps/web/src/features/foundation/FoundationLanding.tsx:6` | P3 | i18n | Entire feature ships hardcoded Uzbek user-facing strings with zero useTranslation/t() usage, despite the en/ru/uz/uz-cyrl canon. Worst offenders: all headings, button labels, stat labels and card c... |
| `apps/web/src/features/foundation/FoundationPage.tsx:10` | P3 | other | Navigation is local useState screen-switching rather than routed; sub-views (programs/donate/impact/partners) are not addressable URLs and not shareable/deep-linkable, and back navigation does not ... |
| `apps/web/src/features/foundation/FoundationLanding.tsx:17` | P3 | a11y | Stat labels use 0.62rem font (also lines 38/47 use ~0.62-0.72rem) - extremely small text harming legibility and AAA contrast/size expectations on supporting copy. |

## [P2] gaming

- **Route(s):** `/dashboard/gaming`
- **Data layer:** `mock`
- **Findings:** 13
- **Summary:** GamingPage (/dashboard/gaming, single file) is a fully static UI mockup with zero backend: no Supabase imports, no hooks, and no live gaming tables exist in the schema. All primary data (10-game catalog, 3 tournaments, per-user gamer stats) is hardcoded mock data, and every core control is dead — the Play buttons (h...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/gaming/GamingPage.tsx:17` | P1 | mock-data | GAMES is a hardcoded inline array of 10 fake game records (titles, ratings, play counts e.g. 12500, a11y tags). This is the page's primary content and is rendered directly in the catalog (line 251)... |
| `apps/web/src/features/gaming/GamingPage.tsx:31` | P1 | mock-data | TOURNAMENTS is a hardcoded inline array of 3 fake tournaments with fabricated prize money ('5,000,000 so'm'), participant counts, and dates. Rendered as a primary 'Turnirlar' section (line 268). No... |
| `apps/web/src/features/gaming/GamingPage.tsx:38` | P1 | mock-data | GAMER_STATS is a single hardcoded object (gamerTag 'OyinBoz_2026', gamesPlayed 156, hoursPlayed 89, winRate 67, rank 'Oltin') rendered in GamerProfile (lines 169-187). This impersonates a per-user ... |
| `apps/web/src/features/gaming/GamingPage.tsx:85` | P1 | fake-control | The primary 'O'ynash' (Play) button on every GameCard has no onClick handler and no navigation — it mutates nothing and launches no game. This is the core action of the entire feature and is comple... |
| `apps/web/src/features/gaming/GamingPage.tsx:119` | P1 | fake-control | The 'Qatnashish' (Join/Register) button on every TournamentCard has no onClick handler. Tournament registration is advertised (status 'Ro'yxat ochiq') but the button does nothing — no mutation, no ... |
| `apps/web/src/features/gaming/GamingPage.tsx:215` | P1 | fake-control | Hero CTA buttons 'O'ynash' (Play) and 'Turnirlar' (Tournaments) have no onClick handlers and perform no navigation. The two most prominent calls-to-action on the page are dead. |
| `apps/web/src/features/gaming/GamingPage.tsx:58` | P2 | a11y | Game-card genre header backgrounds and many surfaces use hardcoded light hex gradients (e.g. #eff6ff/#dbeafe, #fef3c7, line 58; tournament card #fffbeb/#fef3c7 line 94) instead of theme tokens. In ... |
| `apps/web/src/features/gaming/GamingPage.tsx:61` | P2 | a11y | Accessibility-capability indicators on game cards use emoji inside <span title=...> only (voice control 🎤, screen reader 👁️). title attributes are not reliably exposed to screen readers or keyboa... |
| `apps/web/src/features/gaming/GamingPage.tsx:196` | P2 | state-feedback | No loading, error, or empty states exist anywhere. The page renders static arrays synchronously, so once wired to Supabase there is no async handling. The genre filter (line 199) can also produce z... |
| `apps/web/src/features/gaming/GamingPage.tsx:230` | P2 | fake-control | Input method tiles in 'Boshqaruv usullari' (lines 229-234) render INPUT_METHODS but are non-interactive divs with no selection, no persistence, and the desc field (m.desc) is never even displayed. ... |
| `apps/web/src/features/gaming/GamingPage.tsx:245` | P2 | a11y | Genre filter is implemented as plain <button> elements without aria-pressed / role=tab / aria-current to communicate the active selection to assistive tech. Selection is conveyed by color/backgroun... |
| `apps/web/src/features/gaming/GamingPage.tsx:196` | P3 | other | Unused imports: t is destructured but unused, and a large set of lucide-react icons imported on lines 4-10 (e.g. Zap, Brain, Eye, Ear, Hand, ChevronRight, BarChart3, Crown, Medal, Swords, Shield, T... |
| `apps/web/src/features/gaming/GamingPage.tsx:196` | P3 | i18n | useTranslation() is imported and t is destructured (line 196) but never called — every user-facing string is hardcoded Uzbek-Latin only (hero copy lines 209-213, section headings, button labels 'O'... |

## [P2] garden

- **Route(s):** `/dashboard/garden`
- **Data layer:** `mock`
- **Findings:** 17
- **Summary:** GardenPage is a single 360-line, fully self-contained mock: it imports no Supabase hooks and renders 100% hardcoded inline data (10 environments, 10 meditations, personal garden stats/plants, group sessions) as if it were real user progress. Multiple primary controls are inert — the hero 'Boshlash'/'Meditatsiya' CTA...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/garden/GardenPage.tsx:17` | P1 | mock-data | ENVIRONMENTS is a hardcoded inline array of 10 fake meditation environments rendered as primary content of the page. No Supabase fetch, no useSupabaseQuery/useUserData. The page never touches the d... |
| `apps/web/src/features/garden/GardenPage.tsx:31` | P1 | mock-data | MEDITATIONS is a hardcoded inline array of 10 fake meditations. These are the core library items the user plays; there are no real audio URLs, no track records, no Supabase source. Selecting one on... |
| `apps/web/src/features/garden/GardenPage.tsx:45` | P1 | mock-data | GARDEN_STATS is hardcoded (plantsGrown 34, totalMinutes 1240, streak 12, etc.) and presented as the user's personal progress. These are static counters that never change regardless of activity, fal... |
| `apps/web/src/features/garden/GardenPage.tsx:50` | P1 | mock-data | GARDEN_PLANTS is a hardcoded array of 4 fake personal plants with fixed dates and dedications (e.g., 'Onam Zarinaxon'). Rendered as the user's own garden collection but identical for every user. |
| `apps/web/src/features/garden/GardenPage.tsx:146` | P1 | fake-control | 'Yangi o'simlik ekish' (Plant new) Button has no onClick handler. It is the primary action of the Personal Garden card and does nothing when clicked/activated. |
| `apps/web/src/features/garden/GardenPage.tsx:180` | P1 | fake-control | 'Qo'shilish' (Join) Button on each Group Session row has no onClick handler and no backend. The group sessions list itself is hardcoded inline (lines 167-171) with fake participant counts and facil... |
| `apps/web/src/features/garden/GardenPage.tsx:275` | P1 | fake-control | Hero 'Boshlash' (Start) Button has no onClick handler — the main CTA of the page is inert. |
| `apps/web/src/features/garden/GardenPage.tsx:276` | P1 | fake-control | Hero 'Meditatsiya' Button has no onClick handler; secondary hero CTA does nothing. |
| `apps/web/src/features/garden/GardenPage.tsx:87` | P2 | a11y | Mute toggle button (line 87) is icon-only with no aria-label and no aria-pressed to convey toggle state. Similar icon-only-without-label issue applies to the EnvironmentCard which conveys mood only... |
| `apps/web/src/features/garden/GardenPage.tsx:91` | P2 | a11y | Meditation player progress bar is a div-only visual with no role=progressbar, aria-valuenow/min/max, no aria-live; screen reader users get no playback position. Play/pause and skip buttons (95-99) ... |
| `apps/web/src/features/garden/GardenPage.tsx:96` | P2 | fake-control | MeditationPlayer play/pause toggles local isPlaying state only; no audio element, no playback. progress is initialized to a fake 35% (line 74) and never advances. The previous/next (SkipForward) bu... |
| `apps/web/src/features/garden/GardenPage.tsx:190` | P2 | state-feedback | SensorySettings activeMode is local state only; choosing an accessibility mode (autism-friendly, photophobia, anxiety, etc.) does not persist to user preferences nor alter any actual rendering/beha... |
| `apps/web/src/features/garden/GardenPage.tsx:226` | P2 | state-feedback | MoodTracker selection updates local selectedMood state but never persists. No save action, no mutation, no confirmation — mood selection is lost on navigation. Intended table mental_health.mood_ent... |
| `apps/web/src/features/garden/GardenPage.tsx:242` | P2 | a11y | MoodTracker buttons rely on emoji + small text; selected state is signaled by background/ring color (color-only signaling) without aria-pressed or aria-checked, so assistive tech cannot perceive th... |
| `apps/web/src/features/garden/GardenPage.tsx:261` | P2 | state-feedback | Because the page uses zero async data, there are no loading, error, or empty states anywhere. Once any section is wired to Supabase (stats, plants, meditations, group sessions), these states will b... |
| `apps/web/src/features/garden/GardenPage.tsx:92` | P3 | a11y | Several animated/transition affordances (progress bar transition-all, emoji group-hover scale at line 61, mood emoji scale-125 at 243) do not respect prefers-reduced-motion. Minor since transitions... |
| `apps/web/src/features/garden/GardenPage.tsx:254` | P3 | i18n | useTranslation() is imported and t is destructured but never called; the entire page ships hardcoded single-language Uzbek strings. Worst offenders: hero title/subtitle (269-273), card titles/descr... |

## [P2] housing

- **Route(s):** `/dashboard/housing`
- **Data layer:** `none`
- **Findings:** 15
- **Summary:** The housing feature (route /dashboard/housing) is a fully mocked, presentation-only module: all three screens (landing, property listings, adaptation services) render hardcoded inline arrays and static counters with zero Supabase integration, despite four live tables existing (housing.properties, housing.favorites, ...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/housing/HomeAdaptation.tsx:5` | P1 | mock-data | The adaptation services grid is rendered from a hardcoded inline array SERVICES (8 fake services with static descriptions, prices, durations). This is primary data that should come from the live ho... |
| `apps/web/src/features/housing/PropertyListings.tsx:6` | P1 | mock-data | The entire property listings grid is rendered from a hardcoded inline array LISTINGS (8 fake properties with static titles, locations, prices, ratings, areas, floors). This is the primary data of t... |
| `apps/web/src/features/housing/HomeAdaptation.tsx:36` | P1 | fake-control | The 'Buyurtma' (Order) button on every adaptation service card has no onClick handler. Ordering an adaptation service is the primary action of this screen and does nothing. |
| `apps/web/src/features/housing/PropertyListings.tsx:52` | P1 | fake-control | The 'Aloqa' (Contact) button has no onClick handler. It is the core conversion action of the listings page (initiate an inquiry to a landlord) and does nothing when clicked. There is no inquiry mut... |
| `apps/web/src/features/housing/PropertyListings.tsx:53` | P1 | fake-control | The favorite (Heart) button has no onClick handler and no state. It cannot toggle, persists nothing, and gives no feedback. A live housing.favorites table exists for exactly this purpose. |
| `apps/web/src/features/housing/HousingLanding.tsx:14` | P2 | a11y | role='banner' is applied to the hero <div> inside the dashboard page content. The dashboard layout already provides a page banner/header; multiple banner landmarks per page is a landmark misuse and... |
| `apps/web/src/features/housing/HousingLanding.tsx:19` | P2 | mock-data | Hero stat counters are hardcoded: '120+ e'lon', '14 viloyat', '100% tekshirilgan'. These are presented as factual platform metrics but are static fabricated numbers (secondary data). |
| `apps/web/src/features/housing/PropertyListings.tsx:21` | P2 | state-feedback | Because all data is a static array, there are no loading, error, or empty states. The type filter can produce an empty result set (no 'Sotish' edge case here, but a real fetch will need it) yet the... |
| `apps/web/src/features/housing/housing.css:25` | P2 | a11y | No prefers-reduced-motion handling anywhere. Multiple hover transitions animate transform: translateY (lines 26, 46, 57) and there are radial/gradient hero effects. Users who request reduced motion... |
| `apps/web/src/features/housing/HomeAdaptation.tsx:25` | P2 | a11y | Adaptation service cards are <div>s with tabIndex={0} and role='article' but no keyboard activation and no visible focus indicator (.hs-card class is used but the inner content is keyboard-reachabl... |
| `apps/web/src/features/housing/PropertyListings.tsx:35` | P2 | a11y | Listing cards are non-interactive <div>s given tabIndex={0} and role='article'. They receive keyboard focus but have no keyboard activation (no onKeyDown/Enter handler) and no visible focus indicat... |
| `apps/web/src/features/housing/HousingLanding.tsx:44` | P2 | a11y | Featured listing cards are non-interactive <div>s with tabIndex={0} but no role, no aria-label, no keyboard handler, and no :focus-visible style (.hs-listing has no focus rule in housing.css). Focu... |
| `apps/web/src/features/housing/PropertyListings.tsx:53` | P2 | a11y | The favorite (Heart) icon-only button has no accessible name (no aria-label, no text). Screen readers announce it as an unlabeled button. Same pattern: the 'Aloqa' button has a text label but the h... |
| `apps/web/src/features/housing/HousingLanding.tsx:16` | P3 | i18n | All user-facing copy across the entire housing feature is hardcoded Uzbek-Latin literals with no useTranslation/t() usage and no i18n keys. The codebase ships en/ru/uz/uz-cyrl locales, but this fea... |
| `apps/web/src/features/housing/PropertyListings.tsx:35` | P3 | other | List items use the array index as the React key (key={i}). With a static array this is harmless, but once wired to real data with filtering/sorting it will cause reconciliation bugs. |

## [P2] international

- **Route(s):** `/dashboard/international`
- **Data layer:** `none`
- **Findings:** 14
- **Summary:** The international feature is a static, non-functional mockup. It has no data layer at all: no Supabase hooks, no auth, no i18n (zero t() calls and no international.json locale exists for any of the 4 languages). All content (stats, partner map, partner directory, joint projects) is hardcoded fabricated data presente...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/international/TravelAssistance.tsx:33` | P0 | security | Consent/privacy notice is fraudulent: '🔒 Ma'lumotlaringiz faqat sizning rozilisingiz bilan hamkor platformaga yuboriladi' (Your data is only sent to the partner platform with your consent) is show... |
| `apps/web/src/features/international/PartnerDirectory.tsx:7` | P1 | mock-data | Partner directory: 6 fully hardcoded partner records with fabricated user counts ('15,000+', '500,000+'), languages, partnership types, and 'since' years. No Supabase query; loading/error/empty sta... |
| `apps/web/src/features/international/InternationalLanding.tsx:16` | P1 | mock-data | Hardcoded statistics counters ('12' Hamkor platformalar, '8' Mamlakatlar, '5' Birgalikdagi loyihalar, '3' MoU imzolangan) rendered as if real platform metrics. Static fabricated numbers presented a... |
| `apps/web/src/features/international/InternationalLanding.tsx:24` | P1 | mock-data | Partnership map: 8 inline fake country/platform records (AccessKZ, ErisimTR, AccessKorea, AccessUAE, InklusionDE, DisabilityRightsUK, AccessJP, EqualIndia) with fabricated statuses (Faol/Muzokara/M... |
| `apps/web/src/features/international/TravelAssistance.tsx:34` | P1 | fake-control | Primary CTA 'So'rov yuborish' (Submit request) only calls setSubmitted(true). No Supabase mutation, no network call, no persistence. All collected form data (destination country, travel dates, need... |
| `apps/web/src/features/international/InternationalLanding.tsx:5` | P2 | a11y | role="banner" is applied to the in-page hero <div> on a sub-route screen. There should be only one banner landmark per page (the app header). Duplicating role="banner" inside dashboard content crea... |
| `apps/web/src/features/international/TravelAssistance.tsx:7` | P2 | state-feedback | Success state swap (submitted ? success : form) has no aria-live region, so screen-reader users get no announcement that the request 'succeeded'. There is also no loading or error state at all (bec... |
| `apps/web/src/features/international/international.css:17` | P2 | a11y | Hover animation uses transform: translateY(-3px) and a 0.25s transition on .intl-card (and 0.2s on .intl-btn) with no prefers-reduced-motion guard. Users who request reduced motion still get moveme... |
| `apps/web/src/features/international/TravelAssistance.tsx:18` | P2 | a11y | Form controls are not programmatically associated with their labels. The 'Manzil mamlakat' <label> (line 18) and its <select> (line 19), the date inputs (lines 24-25), and the textarea (line 32) us... |
| `apps/web/src/features/international/TravelAssistance.tsx:29` | P2 | a11y | Service checkboxes ('Mahalliy resurslar', 'Mahalliy buddy', etc.) are bare <input type="checkbox"> with text only adjacent inside the label wrapper — acceptable association exists via wrapping labe... |
| `apps/web/src/features/international/InternationalLanding.tsx:33` | P2 | a11y | Country cards use onClick on a non-interactive <div> (role=button/keyboard not provided). The div has cursor:pointer and onClick={onGoDirectory} but no role, tabIndex, or onKeyDown handler, so the ... |
| `apps/web/src/features/international/InternationalLanding.tsx:60` | P2 | mock-data | Joint-projects section: 3 hardcoded fake projects ('Markaziy Osiyo Accessibility Tadqiqoti', 'Global PWD Summit 2026', 'Assistiv Texnologiya Open Source Loyiha') with fabricated statuses/years. Sec... |
| `apps/web/src/features/international/InternationalLanding.tsx:7` | P3 | i18n | Entire feature ships hardcoded single-language Uzbek strings with zero useTranslation/t() usage. No international.json locale file exists in packages/i18n for any of en/ru/uz/uz-cyrl. Every user-fa... |
| `apps/web/src/features/international/InternationalLanding.tsx:9` | P3 | other | Pervasive inline style objects instead of the codebase's CSS-token / className approach (the feature already has international.css with design tokens, yet most styling is inline literals with hardc... |

## [P2] mentor

- **Route(s):** `/dashboard/mentor`
- **Data layer:** `mock`
- **Findings:** 18
- **Summary:** The /dashboard/mentor feature is a fully mocked prototype: all five screens (hub, goals, check-in, journal, insights) render hardcoded inline arrays and static counters with zero Supabase, useAuth, or persistence, despite intended tables (public.mentor_conversations, mental_health.mood_entries/journal_entries) exist...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/mentor/MentorJournal.tsx:21` | P1 | mock-data | DEMO_ENTRIES is a hardcoded journal seeded into useState; addEntry (line 49) only prepends to local state with no persistence, and the 'Mentor AI tavsiyasi' (AI advice) blocks (aiResponse, lines 26... |
| `apps/web/src/features/mentor/MentorInsights.tsx:29` | P1 | mock-data | Entire Insights screen is static: WELLNESS_TRENDS (line 29), AI_INSIGHTS (line 37, labelled 'AI tavsiyalar' / AI recommendations), and ACHIEVEMENTS (line 55) are all hardcoded arrays. No data, no A... |
| `apps/web/src/features/mentor/GoalTracker.tsx:39` | P1 | mock-data | DEMO_GOALS is a hardcoded goal list seeded into useState. All add/toggle/complete edits live only in component state and are lost on unmount/refresh — addGoal (line 104) and toggleStep (line 94) ne... |
| `apps/web/src/features/mentor/MentorHub.tsx:50` | P1 | mock-data | Hero streak/stat counters are hardcoded literals rendered as if real user data: '7 kun ketma-ket' (streak), '3/5 maqsad bajarildi', '+12% haftalik o'sish'. These never change per user and are not d... |
| `apps/web/src/features/mentor/DailyCheckIn.tsx:59` | P1 | fake-control | handleSubmit only sets local step to 'done' and the 'Saqlandi!' (Saved!) success screen claims 'Kundalik tekshiruvingiz muvaffaqiyatli saqlandi' (your check-in was successfully saved) — but nothing... |
| `apps/web/src/features/mentor/MentorPage.tsx:77` | P1 | missing-backend | MentorPage is the entire /dashboard/mentor feature and uses zero data layer: no useAuth, no useSupabaseQuery/useUserData/useSupabaseMutation, no '@/lib/supabase'. Every child screen renders hardcod... |
| `apps/web/src/features/mentor/MentorHub.tsx:97` | P1 | mock-data | Feature-card footer counts are hardcoded and contradict the underlying screens' own demo data: '3 faol maqsad' (GoalTracker actually has 3 active + 1 completed = 4 goals), '12 yozuv' (MentorJournal... |
| `apps/web/src/features/mentor/MentorHub.tsx:29` | P2 | mock-data | Motivational message is picked with Math.random() on every render (non-memoized), so the greeting text flips on each re-render; also the 'AI Motivation Quote' (line 138) is a hardcoded blockquote a... |
| `apps/web/src/features/mentor/DailyCheckIn.tsx:37` | P2 | mock-data | PAST_ENTRIES is a hardcoded 7-entry array (dates 2026-04-15..21) rendered as the 'So'nggi 7 kun' (last 7 days) mood chart. It never reflects the user's actual check-ins, and a freshly submitted che... |
| `apps/web/src/features/mentor/MentorInsights.tsx:62` | P2 | state-feedback | MentorInsights has no loading, empty, or error states whatsoever — it unconditionally maps static arrays. With real async data it would render blank/broken; with no data it has no empty state. |
| `apps/web/src/features/mentor/DailyCheckIn.tsx:116` | P2 | a11y | Wellness rating uses 5 bare <button> dots per area with only aria-label='{label} {val}/5'; there is no radiogroup/radio semantics, no indication of the currently selected value to AT (selection is ... |
| `apps/web/src/features/mentor/GoalTracker.tsx:149` | P2 | mock-data | Stats bar shows a hardcoded '7 kunlik streak' literal alongside computed counts; average progress (line 153) divides by goals.length with no guard, so an empty goals list yields NaN% (division by z... |
| `apps/web/src/features/mentor/DailyCheckIn.tsx:159` | P2 | a11y | Async/step-transition success feedback ('Saqlandi!' done screen) and the step counter (line 74) are not announced via aria-live, so screen-reader users get no notification when the check-in 'comple... |
| `apps/web/src/features/mentor/GoalTracker.tsx:177` | P2 | a11y | Goal card header is an expand/collapse control implemented as a <div> with onClick (line 177) — not keyboard focusable/operable, no role='button', no aria-expanded, no tabIndex. Same pattern in Men... |
| `apps/web/src/features/mentor/GoalTracker.tsx:222` | P2 | a11y | Add-Goal modal (and the identical MentorJournal modal at MentorJournal.tsx line 125) uses role='dialog' but lacks aria-modal='true', aria-labelledby tied to the heading, focus trapping, focus retur... |
| `apps/web/src/features/mentor/mentor.css:1` | P3 | a11y | mentor.css defines multiple transitions (transform/opacity/box-shadow/width/height) but has no @media (prefers-reduced-motion: reduce) block to disable motion for users who request it. |
| `apps/web/src/features/mentor/MentorHub.tsx:13` | P3 | i18n | Entire feature ships hardcoded Uzbek (Latin) strings with no useTranslation/t() usage anywhere — greetings, card titles/descriptions, quotes, button labels, mood/category labels, AI insight text, e... |
| `apps/web/src/features/mentor/MentorJournal.tsx:100` | P3 | other | Journal preview truncates with content.slice(0, 100) + '...' unconditionally — entries shorter than 100 chars get a misleading trailing ellipsis. |

## [P2] oila

- **Route(s):** `/dashboard/oila`
- **Data layer:** `mock`
- **Findings:** 25
- **Summary:** The IMKON Oila (Family Hub) feature is a fully mocked UI prototype: all five screens (members, calendar, resources, chat) render hardcoded DEMO_* arrays held in local useState with zero Supabase, useAuth, or persistence. Adds/removes/messages are lost on navigation, and several primary actions (document upload, per-...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/oila/FamilyChat.tsx:21` | P1 | mock-data | Chat thread is a hardcoded DEMO_MESSAGES array in useState. Sent messages append to local state only — no persistence, no realtime, no other participant ever receives them. The 'online' status and ... |
| `apps/web/src/features/oila/FamilyResources.tsx:29` | P1 | mock-data | Resources/documents are a hardcoded DEMO_RESOURCES array; useState has no setter wired to any source (read-only mock). Real document tables exist (documents.user_forms, documents.user_profile_data)... |
| `apps/web/src/features/oila/FamilyCalendar.tsx:30` | P1 | mock-data | Calendar events are a hardcoded DEMO_EVENTS array in useState. Added events live only in local state and are lost on navigation/refresh. No backing table exists for family calendar events in the li... |
| `apps/web/src/features/oila/FamilyMembers.tsx:41` | P1 | mock-data | Entire family-members list is a hardcoded DEMO_MEMBERS array held in useState. Adding/removing members only mutates local state and is lost on navigation/refresh. This is the primary flow of a core... |
| `apps/web/src/features/oila/FamilyMembers.tsx:65` | P1 | missing-backend | handleAddMember writes only to local React state (setMembers); no mutation persists the member. The 'A'zo qo'shish' submit button therefore mutates nothing durable. |
| `apps/web/src/features/oila/FamilyChat.tsx:95` | P1 | missing-backend | handleSend only mutates local state; the Send button delivers nothing to any backend or other user. Message read receipts (Check/CheckCheck at lines 171-173) are driven by a static mock 'read' flag. |
| `apps/web/src/features/oila/FamilyResources.tsx:109` | P1 | fake-control | 'Hujjat yuklash' (Upload document) button has no onClick handler at all — it is a dead primary action on a core flow. |
| `apps/web/src/features/oila/FamilyCalendar.tsx:118` | P1 | missing-backend | handleAddEvent only appends to local state; the 'Saqlash' (Save) button persists nothing. Reminders flag is set but no reminder is ever scheduled. |
| `apps/web/src/features/oila/FamilyResources.tsx:185` | P1 | fake-control | Per-row Download button (line 185) and Open/ExternalLink button (line 188) have no onClick handlers — both actionable controls do nothing. |
| `apps/web/src/features/oila/FamilyChat.tsx:185` | P1 | fake-control | Attach-image button (line 185) and attach-file button (line 188) have no onClick handlers — dead actionable controls in the message composer. |
| `apps/web/src/features/oila/OilaHub.tsx:14` | P2 | mock-data | HERO_STATS are hardcoded marketing counters ('2,450+' families, '12,800+' meetings, '5,300+' documents) presented as live platform metrics. public.platform_statistics exists for real figures. |
| `apps/web/src/features/oila/OilaHub.tsx:68` | P2 | mock-data | Feature card counts are hardcoded placeholders: '0 a'zo' (line 68), '0 voqea' (line 87), '0 resurs' (line 105), 'Yangi xabarlar' (line 125). These never reflect actual counts. |
| `apps/web/src/features/oila/FamilyMembers.tsx:83` | P2 | fake-control | Invite link is a hardcoded fake URL 'https://imkon.uz/oila/invite/ABC123'. The same literal appears at line 239. No real invite token is generated or persisted, so the 'Taklif qilish' flow does not... |
| `apps/web/src/features/oila/FamilyMembers.tsx:89` | P2 | state-feedback | removeMember deletes a family member immediately on the X button click with no confirmation dialog. Destructive action without confirmation; also no backend delete. |
| `apps/web/src/features/oila/FamilyChat.tsx:92` | P2 | a11y | messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }) runs on every message change with no prefers-reduced-motion guard. oila.css contains no @media (prefers-reduced-motion) rules anywhere... |
| `apps/web/src/features/oila/FamilyResources.tsx:149` | P2 | a11y | Category filter chips and the 'Barchasi' chip are toggle controls but expose no aria-pressed state; selection is conveyed by color/border only (color-only signaling). |
| `apps/web/src/features/oila/FamilyMembers.tsx:160` | P2 | a11y | Modal backdrop is a <div> with onClick to close but no keyboard equivalent and no role; the close-on-overlay interaction is mouse-only. |
| `apps/web/src/features/oila/FamilyMembers.tsx:161` | P2 | a11y | Add-member modal: role='dialog' lacks aria-modal='true' and aria-labelledby; there is no focus trap, no Escape-to-close handler, and no focus restoration to the trigger on close. Keyboard/screen-re... |
| `apps/web/src/features/oila/FamilyCalendar.tsx:276` | P2 | a11y | Add-event modal has role='dialog' but no aria-modal, no aria-label/labelledby, no focus trap, no Escape handler, and no focus restoration. Backdrop close is mouse-only (div onClick). |
| `apps/web/src/features/oila/FamilyCalendar.tsx:1` | P3 | i18n | All user-facing strings are hardcoded Uzbek-Latin literals (month names, day names, event-type labels, headings, placeholders). No useTranslation usage; multi-locale support is bypassed. |
| `apps/web/src/features/oila/FamilyResources.tsx:1` | P3 | i18n | No useTranslation; all labels, category names, placeholder and empty-state text are hardcoded Uzbek-Latin literals. |
| `apps/web/src/features/oila/OilaHub.tsx:21` | P3 | i18n | useTranslation() imported and t destructured but never used; the hero title/subtitle, card titles/descriptions, stat labels, and trust banner are all hardcoded Uzbek-Latin literals. |
| `apps/web/src/features/oila/FamilyMembers.tsx:54` | P3 | i18n | useTranslation() is imported and t is destructured but never used; every user-facing string ('Oila a'zolari', 'A'zo qo'shish', role labels, placeholders, etc.) is a hardcoded Uzbek-Latin literal. T... |
| `apps/web/src/features/oila/OilaHub.tsx:137` | P3 | other | Trust banner claims 'Barcha oilaviy ma'lumotlar shifrlangan va faqat ruxsat berilgan a'zolarga ko'rinadi' (all family data is encrypted and visible only to authorized members). Since the feature ha... |
| `apps/web/src/features/oila/FamilyChat.tsx:140` | P3 | i18n | Hardcoded Uzbek-Latin strings throughout ('Oila chati', '2 a'zo • 1 onlayn', 'Xabar yozing...', 'Bugun'/'Kecha' date labels). No useTranslation. Date/time formatting is hardwired to 'uz-UZ' locale ... |

## [P2] oral-history

- **Route(s):** `/dashboard/oral-history`
- **Data layer:** `mock`
- **Findings:** 16
- **Summary:** The oral-history feature is a single presentational file (OralHistoryPage.tsx, ~349 lines) that is 100% mock: all primary content (STORYTELLERS, FEATURED_RECORDINGS, QUESTION_CATEGORIES) is hardcoded inline arrays and impact stats are fabricated/derived constants — there is zero Supabase integration and no backing t...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/oral-history/OralHistoryPage.tsx:17` | P1 | mock-data | STORYTELLERS is a hardcoded inline array of 4 fake elder profiles (names, birth years, regions, languages, disabilities, recording counts, quotes). This is the primary dataset of the page and is re... |
| `apps/web/src/features/oral-history/OralHistoryPage.tsx:53` | P1 | mock-data | FEATURED_RECORDINGS is a hardcoded inline array of 5 fake audio recordings with fabricated titles, excerpts, durations and play counts (plays: 1234, 890, 2100, etc.). Rendered directly via FEATURED... |
| `apps/web/src/features/oral-history/OralHistoryPage.tsx:93` | P1 | fake-control | 'Tinglash' (Listen) button on every StorytellerCard has no onClick handler. It is the primary action of the card (play this storyteller's recordings) and does nothing when clicked. |
| `apps/web/src/features/oral-history/OralHistoryPage.tsx:104` | P1 | fake-control | Play button on RecordingCard (the core audio-playback control of an oral-history archive) has no onClick handler and no audio element. Clicking the play icon does nothing; there is no audio player ... |
| `apps/web/src/features/oral-history/OralHistoryPage.tsx:127` | P1 | fake-control | RecordSection uses useState(0) for 'step' but step is never advanced — setStep is never called. The multi-step recording wizard (Tayyorgarlik/Sozlash/Suhbat/Tekshirish/Saqlash) is a static visual; ... |
| `apps/web/src/features/oral-history/OralHistoryPage.tsx:156` | P1 | fake-control | The four recording-method option buttons in RecordSection ('O'zingiz yozing', 'Ko'ngillichi yordamida', 'Oila bilan birga', 'Telefon orqali') have no onClick handlers. They are styled as selectable... |
| `apps/web/src/features/oral-history/OralHistoryPage.tsx:165` | P1 | fake-control | 'Yozishni boshlash' (Start recording) button — the primary CTA of the entire Record-Your-Story flow — has no onClick handler. No MediaRecorder, no upload, no mutation. The core write path of the fe... |
| `apps/web/src/features/oral-history/OralHistoryPage.tsx:199` | P1 | fake-control | 'Ko'ngilli bo'lish' (Become a volunteer) button in VolunteerSection has no onClick handler. The volunteer counts (volunteers: 23/12/8 at lines 187-189) are hardcoded fake numbers. The whole volunte... |
| `apps/web/src/features/oral-history/OralHistoryPage.tsx:224` | P1 | fake-control | Hero CTA buttons 'Tinglash' (Listen) and 'Hikoya qoldirish' (Leave a story) at lines 224-225 have no onClick handlers. The two top-level entry points of the page are inert. |
| `apps/web/src/features/oral-history/OralHistoryPage.tsx:1` | P2 | state-feedback | No loading, error, or empty states anywhere in the feature because there is no async data fetching at all. Should the page ever be wired to Supabase, none of the required states exist. As shipped, ... |
| `apps/web/src/features/oral-history/OralHistoryPage.tsx:62` | P2 | mock-data | QUESTION_CATEGORIES is a hardcoded array of 9 categories with fabricated counts (count: 25, 30, 20...). The header at line 280 advertises 'AI yordamida yaratilgan suhbat savollari — 185+ ta' (185+ ... |
| `apps/web/src/features/oral-history/OralHistoryPage.tsx:104` | P2 | a11y | Icon-only buttons throughout the page lack accessible names: the Play button (line 104), Bookmark/Share2 buttons (lines 118-119) contain only an SVG icon with no aria-label or visible text, so scre... |
| `apps/web/src/features/oral-history/OralHistoryPage.tsx:118` | P2 | fake-control | Bookmark and Share2 icon buttons on RecordingCard (lines 118-119) have no onClick handlers and no accessible labels. They mutate nothing and provide no feedback. |
| `apps/web/src/features/oral-history/OralHistoryPage.tsx:208` | P2 | fake-control | browseFilter state (useState('all')) is declared in OralHistoryPage but never read or updated — there is no filter UI bound to it and no setBrowseFilter call. Dead state. Search and Filter icons ar... |
| `apps/web/src/features/oral-history/OralHistoryPage.tsx:230` | P2 | mock-data | Impact Stats row renders fabricated/derived metrics: '26+ soat' (26+ hours audio archive) and '12' viloyat are hardcoded literals, while Hikoyachilar/Yozuvlar are derived from the mock arrays (STOR... |
| `apps/web/src/features/oral-history/OralHistoryPage.tsx:207` | P3 | i18n | useTranslation() is imported and t is destructured (line 207) but t() is never called — every single user-facing string is a hardcoded Uzbek literal (hero title 'AI Og'zaki Tarix Loyihasi' line 218... |

## [P2] parenting

- **Route(s):** `/dashboard/parenting (ParentingPage — internal screen state machine: landing | disabled-parents | parents-of-pwd | coach | community | rights | preparing)`
- **Data layer:** `none`
- **Findings:** 21
- **Summary:** The parenting feature (P2/P3 tier, mounted at /dashboard/parenting via an in-component screen state machine) has NO data layer at all — zero Supabase, useAuth, or i18n usage — despite six dedicated live tables existing (parenting.resources, community_groups, community_posts, meetups, parent_profiles, coaching_conver...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/parenting/AIParentingCoach.tsx:27` | P1 | fake-control | The 'AI Parenting Coach' is entirely fake. AI_RESPONSES is a hardcoded keyword->canned-text map (lines 27-34); handleSend (lines 36-48) does substring keyword matching and replies via setTimeout(12... |
| `apps/web/src/features/parenting/ParentCommunity.tsx:45` | P1 | fake-control | 'Qo'shilish' (Join group) button has no onClick handler — it is a dead control. Communities are rendered from the hardcoded COMMUNITIES array (lines 5-14) with fabricated member/post counts. The li... |
| `apps/web/src/features/parenting/ParentCommunity.tsx:60` | P1 | fake-control | 'Ro'yxatdan o'tish' (Register for meetup) button has no onClick handler — dead control. Meetups come from the hardcoded MEETUPS array (lines 16-20). Live table parenting.meetups exists but is never... |
| `apps/web/src/features/parenting/DisabledParentsHub.tsx:5` | P2 | mock-data | Entire hub is static: BY_AGE (5-12), BY_DISABILITY (14-20), TOPICS (22-33), and the inline 'Ekspert kontenti' array (101-114) are hardcoded with fabricated article counts (e.g. '50+ maqola', '8 ta ... |
| `apps/web/src/features/parenting/ParentsOfPWDHub.tsx:5` | P2 | mock-data | All content is hardcoded inline arrays (EMOTIONAL_JOURNEY 5-12, LONG_TERM 14-20, SIBLINGS 22-27, TRANSITION 29-34, GRANDPARENTS 36-40) instead of being sourced from parenting.resources. This is a s... |
| `apps/web/src/features/parenting/PreparingForParenthood.tsx:5` | P2 | mock-data | TOPICS (5-14) and CHECKLIST (16-25) are hardcoded inline arrays; the topic cards (line 44) are focusable (tabIndex={0}, role="article") but have no handler and navigate nowhere. |
| `apps/web/src/features/parenting/ParentCommunity.tsx:5` | P2 | mock-data | COMMUNITIES (lines 5-14) and MEETUPS (lines 16-20) are inline fabricated records (fake member counts e.g. 340, post counts e.g. 1200, fake schedules) rendered where parenting.community_groups / par... |
| `apps/web/src/features/parenting/ParentingLanding.tsx:12` | P2 | a11y | role="banner" is applied to the in-page hero div (line 12). The app already provides a top-level banner landmark (header role="banner" in App.tsx / DashboardLayout). Multiple banner landmarks on on... |
| `apps/web/src/features/parenting/ParentingLanding.tsx:17` | P2 | mock-data | Hero stats are hardcoded vanity numbers: '2 000+ oila' (line 17), '100+ maqola' (line 18), '24/7 yordam' (line 19). Audience cards also hardcode '50+ maqola' badges (lines 33, 42). These static cou... |
| `apps/web/src/features/parenting/ParentingPage.tsx:22` | P2 | a11y | Screen switching is a useState machine (line 22) that swaps the entire view with no focus management. After navigating to a sub-screen or pressing 'Orqaga' (back), focus is not moved to the new vie... |
| `apps/web/src/features/parenting/parenting.css:28` | P2 | a11y | No prefers-reduced-motion handling anywhere in the stylesheet. Cards/rows/buttons use transform translateY + scale transitions (lines 28-29, 50, 57, 61) and AIParentingCoach uses scrollIntoView({ b... |
| `apps/web/src/features/parenting/ParentalRightsHub.tsx:40` | P2 | fake-control | Legal-rights rows (FOR_DISABLED_PARENTS line 40, FOR_PARENTS_OF_PWD line 54) are focusable (tabIndex={0}, role="article") with ChevronRight 'open' affordance but no handler — users tabbing to a leg... |
| `apps/web/src/features/parenting/AIParentingCoach.tsx:42` | P2 | state-feedback | Simulated latency via setTimeout(..., 1200) fakes a network call that does not exist. There is no error state path at all (no try/catch, no failure handling) because there is no real request — mask... |
| `apps/web/src/features/parenting/ParentsOfPWDHub.tsx:47` | P2 | fake-control | SectionBlock renders every item as a focusable row (tabIndex={0}, role="article", ChevronRight affordance, cursor:pointer) with no handler. All five sections (EMOTIONAL_JOURNEY, LONG_TERM, SIBLINGS... |
| `apps/web/src/features/parenting/DisabledParentsHub.tsx:54` | P2 | fake-control | Cards/rows are marked interactive (tabIndex={0}, role="article", CSS cursor:pointer on .pr-card / .pr-topic-row) but have no onClick/onKeyDown and lead nowhere — focusable, hover-styled elements th... |
| `apps/web/src/features/parenting/AIParentingCoach.tsx:57` | P2 | a11y | Chat message list (.pr-chat-messages, lines 57-61) has no aria-live region, so screen-reader users are not notified when the coach reply or the 'Javob yozilyapti...' (loading) message arrives. Asyn... |
| `apps/web/src/features/parenting/PreparingForParenthood.tsx:58` | P2 | state-feedback | The 'Tayyorgarlik ro'yxati' checklist (lines 16-25, rendered 58-63) is an uncontrolled set of checkboxes with no state and no persistence — toggles are lost on unmount/navigation. Presented as a pe... |
| `apps/web/src/features/parenting/parenting.css:60` | P2 | a11y | .pr-topic-row (used with tabIndex={0} across DisabledParentsHub, ParentsOfPWDHub, ParentalRightsHub, ParentCommunity) has cursor:pointer and a :hover style but NO :focus-visible style. Keyboard use... |
| `apps/web/src/features/parenting/parenting.css:67` | P2 | a11y | .pr-chat-input:focus { ... outline: none } removes the keyboard focus indicator on the coach chat input, relying only on a border-color change (var(--pr-400) light rose on white) which is a weak, l... |
| `apps/web/src/features/parenting/ParentingLanding.tsx:1` | P3 | other | Heavy inline-style usage throughout the feature (dozens of style={{...}} objects per file) instead of the project's CSS-token approach (parenting.css already defines design tokens). Hurts maintaina... |
| `apps/web/src/features/parenting/ParentingLanding.tsx:14` | P3 | i18n | Entire feature ships single-language hardcoded Uzbek-Latin strings with zero useTranslation/t() usage (confirmed: no react-i18next import anywhere in the folder). Every user-facing label, heading, ... |

## [P2] podcasts

- **Route(s):** `/dashboard/podcasts`
- **Data layer:** `mock`
- **Findings:** 19
- **Summary:** The podcasts page (/dashboard/podcasts) is a fully static UI mock with zero data layer: no Supabase imports, no useSupabase hooks, and no useAuth — all content comes from hardcoded SHOWS and FEATURED_EPISODES arrays plus fabricated stat counters, even though the live table public.podcast_episodes exists and should b...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/podcasts/PodcastsPage.tsx:17` | P1 | mock-data | SHOWS is a hardcoded inline array of 8 fake podcast shows (titles, hosts, episode counts, subscriber counts, ratings). This is the primary content of the page and is rendered directly (line 322 via... |
| `apps/web/src/features/podcasts/PodcastsPage.tsx:69` | P1 | mock-data | FEATURED_EPISODES is a hardcoded inline array of 4 fake episodes (titles, durations, play counts, publish dates, transcript/sign-language flags) rendered as 'Trendga chiqqan epizodlar' (line 339). ... |
| `apps/web/src/features/podcasts/PodcastsPage.tsx:91` | P1 | fake-control | Player Heart (favorite) and Download buttons have no onClick handler — they mutate nothing. These are actionable controls with no behavior. |
| `apps/web/src/features/podcasts/PodcastsPage.tsx:107` | P1 | fake-control | Player skip-back / skip-forward buttons (lines 107, 111) have no onClick. They appear functional but do nothing — no audio element exists. |
| `apps/web/src/features/podcasts/PodcastsPage.tsx:108` | P1 | fake-control | Play/Pause button only toggles local isPlaying state (line 78) — no audio is ever played. progress (42%) and the timestamps '18:54'/'45:00' (lines 98-102) are hardcoded display values unrelated to ... |
| `apps/web/src/features/podcasts/PodcastsPage.tsx:119` | P1 | fake-control | Player 'Transkript' and 'Ulashish' (Share) buttons have no onClick (lines 119-120). Dead controls. |
| `apps/web/src/features/podcasts/PodcastsPage.tsx:144` | P1 | fake-control | ShowCard 'Tinglash' (Listen) and 'Obuna' (Subscribe) buttons (lines 144-145) have no onClick — the two primary calls-to-action on every show card do nothing. |
| `apps/web/src/features/podcasts/PodcastsPage.tsx:156` | P1 | fake-control | EpisodeCard play button (line 156) plus Download (172) and Bookmark (173) buttons have no handlers. The play button is the core action on each episode and is inert. |
| `apps/web/src/features/podcasts/PodcastsPage.tsx:199` | P1 | fake-control | CreatorSection 'recording method' option buttons (Brauzerda yozish / Audio yuklash / Mobil yozish, lines 199-204) have no onClick. Advertised recording/upload entry points are dead. |
| `apps/web/src/features/podcasts/PodcastsPage.tsx:225` | P1 | fake-control | 'Yangi podcast yaratish' (Create new podcast) primary button has no onClick — the headline creation CTA does nothing. |
| `apps/web/src/features/podcasts/PodcastsPage.tsx:285` | P1 | fake-control | Hero 'Tinglash' and 'Podcast yaratish' buttons (lines 285-286) have no onClick. The two top-of-page primary CTAs are dead. |
| `apps/web/src/features/podcasts/PodcastsPage.tsx:91` | P2 | a11y | Numerous icon-only buttons have no accessible name: player Heart/Download (91-92), skip controls (107, 111), EpisodeCard play (156), Download/Bookmark (172-173). Screen readers announce them as unl... |
| `apps/web/src/features/podcasts/PodcastsPage.tsx:99` | P2 | a11y | The progress bar (lines 99-101) is a plain div with cursor-pointer but is not keyboard-operable and exposes no slider semantics (no role='slider', aria-valuenow/min/max, tabIndex, or key handlers).... |
| `apps/web/src/features/podcasts/PodcastsPage.tsx:245` | P2 | mock-data | DistributionSection renders a hardcoded list of platforms (Apple Podcasts, Spotify, YouTube, Google Podcasts) each statically marked 'Faol' (Active) via Badge (line 255). No real distribution statu... |
| `apps/web/src/features/podcasts/PodcastsPage.tsx:265` | P2 | state-feedback | PodcastsPage has no loading, error, or empty states anywhere — consistent with there being no async data layer. Category filtering (line 269) only filters the in-memory mock array, so an empty filt... |
| `apps/web/src/features/podcasts/PodcastsPage.tsx:294` | P2 | mock-data | Stats grid renders hardcoded counters: '200+' episodes, '14.8K' subscribers, '500K+' plays (lines 297-299). Only the shows count is derived from the (also mock) SHOWS array. These are static fabric... |
| `apps/web/src/features/podcasts/PodcastsPage.tsx:357` | P2 | a11y | Meaning is conveyed through emoji-only badges with no text alternative: episode transcript '📝' and sign-language '🤟' badges (lines 167-168) signal availability purely via emoji, and Distribution ... |
| `apps/web/src/features/podcasts/PodcastsPage.tsx:78` | P3 | a11y | The play/pause toggle keeps a single Play/Pause icon swap (lines 108-110) but provides no aria-pressed or aria-label reflecting state, and the player gives no aria-live announcement of playback cha... |
| `apps/web/src/features/podcasts/PodcastsPage.tsx:266` | P3 | i18n | useTranslation() is imported and t is destructured (line 266) but never used. Every user-facing string in the file is a hardcoded single-language (Uzbek Latin) literal — e.g. hero copy (279-283, 28... |

## [P2] research

- **Route(s):** `/dashboard/research`
- **Data layer:** `mock`
- **Findings:** 13
- **Summary:** ResearchLabPage is a single 169-line page mounted at /dashboard/research that is 100% mock: three inline hardcoded arrays (PROJECTS, PUBLICATIONS, OPPORTUNITIES) plus invented static stat counters, with zero Supabase usage despite a live public.research_projects table existing. Every actionable control is dead: the ...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/research/ResearchLabPage.tsx:15` | P1 | mock-data | PROJECTS is a hardcoded inline array of 6 fake research projects (fabricated PIs 'Dr. Sarah Thompson', funding '$120,000', participant counts, etc.) rendered as the primary content of the page. A l... |
| `apps/web/src/features/research/ResearchLabPage.tsx:61` | P1 | fake-control | Hero 'Nashrlar' (Publications) button has no onClick handler — it is a dead actionable control that does nothing when clicked. There is no anchor/scroll target wiring either. |
| `apps/web/src/features/research/ResearchLabPage.tsx:62` | P1 | fake-control | Hero 'Ishtirok etish' (Participate) button has no onClick handler — dead control, does nothing. |
| `apps/web/src/features/research/ResearchLabPage.tsx:115` | P1 | fake-control | Per-project 'Ishtirok' (Join) button (shown for recruiting projects) has no onClick handler — clicking does nothing. There is no enrollment mutation, confirmation, or feedback. |
| `apps/web/src/features/research/ResearchLabPage.tsx:138` | P1 | fake-control | Per-opportunity 'Ariza' (Apply) button has no onClick handler — dead control on a primary call-to-action. Users believe they are applying to a research study but nothing is recorded. |
| `apps/web/src/features/research/ResearchLabPage.tsx:25` | P2 | mock-data | PUBLICATIONS is a hardcoded array of 4 fake academic publications (fabricated DOIs '10.1080/xxx', citation counts, journals). No backing table exists in the live schema for publications, so this is... |
| `apps/web/src/features/research/ResearchLabPage.tsx:33` | P2 | mock-data | OPPORTUNITIES is a hardcoded array of 4 fake participation opportunities (survey/interview/focus_group/usability) with fabricated spots/filled counts and compensation. No backing table exists; the ... |
| `apps/web/src/features/research/ResearchLabPage.tsx:45` | P2 | state-feedback | No loading, error, or empty states exist anywhere — consistent with the page being fully static mock data. Once wired to Supabase, the project list (and the project-filter result) needs loading/err... |
| `apps/web/src/features/research/ResearchLabPage.tsx:71` | P2 | mock-data | Static hardcoded stat counters '12' (partner universities) and '2,800+' (research participants) presented as platform metrics. These are fabricated numbers, not derived from any query (the other tw... |
| `apps/web/src/features/research/ResearchLabPage.tsx:89` | P2 | a11y | Project status filter is a row of <button> toggles acting as a filter group with no ARIA grouping or selected state exposed to AT. The active button is signaled only by background color (bg-indigo-... |
| `apps/web/src/features/research/ResearchLabPage.tsx:135` | P2 | a11y | Opportunity capacity progress bar is a purely visual div with width:% and no ARIA role/values. The numeric '{filled}/{spots} joy' text below partially compensates, but the bar itself is not exposed... |
| `apps/web/src/features/research/ResearchLabPage.tsx:42` | P3 | i18n | useTranslation() is imported and destructured (t) but never used — every user-facing string on the page is a hardcoded literal. The page ships single-language Uzbek text exclusively. |
| `apps/web/src/features/research/ResearchLabPage.tsx:53` | P3 | i18n | Pervasive hardcoded user-facing strings not via t(): no research.json i18n namespace exists (only common.json key 'research' = 'Research Lab'). Worst offenders: hero badge 'Tadqiqot' (l.53), title ... |

## [P2] social

- **Route(s):** `/dashboard/social`
- **Data layer:** `mixed`
- **Findings:** 25
- **Summary:** The social feature (mounted at /dashboard/social) is a state-machine page wrapping volunteer-matching, campaigns, forum, and legal-aid sub-flows. Its data layer is MIXED but mostly broken: every read targets unqualified public tables (soc_volunteers, soc_campaigns, soc_community_posts, soc_assistance_requests) that ...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/social/legal/LegalAidPage.tsx:42` | P1 | state-feedback | handleSubmit: on submit_legal_question RPC error it calls setScreen('success') with comment 'Show success anyway for demo'. A failed legal-question submission shows the user 'Savol yuborildi!' with... |
| `apps/web/src/features/social/campaigns/CampaignsPage.tsx:49` | P1 | missing-backend | Campaigns list queries non-existent 'soc_campaigns' (real table: social_support.fundraising_campaigns). Query resolves to data:null so the page always shows the empty state 'Kampaniya topilmadi'. T... |
| `apps/web/src/features/social/forum/ForumPage.tsx:60` | P1 | missing-backend | Forum post list queries non-existent 'soc_community_posts' (real table: social_support.community_posts) filtered on .eq('is_moderated', true). Query resolves to data:null so the forum always shows ... |
| `apps/web/src/features/social/forum/ForumPage.tsx:94` | P1 | state-feedback | handleSubmitPost: on RPC error it calls setScreen('success') with comment 'Show success for demo'. A failed post creation deceptively shows the user a 'Mavzu yaratildi!' (Topic created) success scr... |
| `apps/web/src/features/social/socialApi.ts:114` | P1 | missing-backend | fetchVolunteers() queries unqualified table 'soc_volunteers' which does NOT exist in the live DB. The real table is social_support.volunteers (10-table social_support schema). The supabase-js clien... |
| `apps/web/src/features/social/SocialSupportPage.tsx:137` | P1 | fake-control | The 'Ko'ngilli bo'laman' (Become a volunteer) path uses onVolunteer={() => alert("Ko'ngilli ro'yxatdan o'tish tez kunda!")} — a native alert() 'Coming soon' handler. One of the two primary paths on... |
| `apps/web/src/features/social/socialApi.ts:159` | P1 | mock-data | matchVolunteers() is labeled 'AI match volunteers' but performs hardcoded client-side heuristic scoring (base 50, +25 for skill match, +10 for rating>=4.8, etc.). Comment on line 167 admits 'Client... |
| `apps/web/src/features/social/campaigns/CampaignsPage.tsx:183` | P1 | fake-control | 'Homiylik qilish' (Donate) button has no onClick handler and mutates nothing. This is the primary CTA of the campaigns feature on a money/donation flow. There is no donation RPC, no navigation, no ... |
| `apps/web/src/features/social/socialApi.ts:209` | P1 | missing-backend | fetchVolunteerStats() queries non-existent 'soc_volunteers'. It also ignores the query error entirely (destructures only { data }, no error handling) so the SocialHub stat bar (Faol ko'ngillilar / ... |
| `apps/web/src/features/social/SocialHub.tsx:49` | P2 | state-feedback | SocialHub has no loading or error state for fetchVolunteerStats(); it renders 0/0/dash on initial render and never distinguishes 'loading' from 'genuinely zero' from 'fetch failed' (error only cons... |
| `apps/web/src/features/social/SocialSupportPage.tsx:59` | P2 | security | On get_internal_user_id RPC failure the catch falls back to setInternalUserId(session.user.id) (auth uid) 'for demo'. This silently substitutes the auth UID for the internal identity.users id; if a... |
| `apps/web/src/features/social/SocialHub.tsx:68` | P2 | a11y | Module cards are clickable divs with role='button' + tabIndex=0 but only handle onKeyDown Enter, not Space (native buttons activate on Space too). Same div-as-button pattern (Enter-only) recurs acr... |
| `apps/web/src/features/social/forum/ForumPage.tsx:73` | P2 | state-feedback | handleUpvote performs an optimistic increment then fires upvote_community_post RPC with only .catch(console.error) — on failure the optimistic +1 is never rolled back, so the displayed upvote count... |
| `apps/web/src/features/social/SocialSupportPage.tsx:89` | P2 | state-feedback | handleSubmitRequest fires submitRequest() fire-and-forget with .catch(console.warn) ('non-blocking'), then proceeds to matching purely on client-side matchVolunteers. The RequestConfirmation later ... |
| `apps/web/src/features/social/volunteer/VolunteerMatchResults.tsx:177` | P2 | fake-control | 'Batafsil ko'rish' (View details) button on each volunteer card has no onClick handler — dead control. Users cannot view a volunteer's full profile before selecting them on a safety-sensitive in-pe... |
| `apps/web/src/features/social/campaigns/CampaignsPage.tsx:186` | P2 | fake-control | 'Batafsil' (Details) button has no onClick handler — dead control, navigates nowhere and opens no detail view. |
| `apps/web/src/features/social/socialApi.ts:197` | P2 | missing-backend | fetchMyRequests() queries non-existent 'soc_assistance_requests' (real table: social_support.assistance_requests). Function is currently unused by any rendered screen but is dead/broken backend acc... |
| `apps/web/src/features/social/forum/ForumPage.tsx:256` | P2 | a11y | Async loading regions across the feature lack aria-live / role='status'. Loading text 'Forumdan yuklanmoqda...' (ForumPage 256), 'Kampaniyalar yuklanmoqda...' (CampaignsPage 116), and the matching ... |
| `apps/web/src/features/social/forum/ForumPage.tsx:268` | P2 | a11y | Post cards render content but provide no way to open/read a full post — there is no post detail. The upvote control (line 271) is a div with role='button' and Enter handling but no aria-label descr... |
| `apps/web/src/features/social/campaigns/CampaignsPage.tsx:2` | P3 | other | Imported icons 'Filter' (line 2) and 'useCallback' (line 1) are unused dead imports. Filter is imported but never rendered. |
| `apps/web/src/features/social/legal/LegalAidPage.tsx:2` | P3 | other | Imported 'Loader2' icon is unused dead import. |
| `apps/web/src/features/social/SocialHub.tsx:13` | P3 | i18n | Entire feature ships hardcoded Uzbet (Latin) strings with no useTranslation()/t() usage anywhere in the social folder. Canon requires react-i18next with en/ru/uz/uz-cyrl. Every label is single-lang... |
| `apps/web/src/features/social/volunteer/RequestConfirmation.tsx:18` | P3 | state-feedback | RequestConfirmation hardcodes promises that are not backed by real systems: '2 soat ichida javob' and 'ilovada, SMS va Telegram orqali xabar beramiz' (we will notify via app, SMS and Telegram). No ... |
| `apps/web/src/features/social/volunteer/RequestDetailsForm.tsx:69` | P3 | state-feedback | Multi-step form validates only step 1 (description >= 20). Steps 2-5 always allow Next, and there is no submit-time validation feedback; the final 'So'rov yuborish' fires the parent handler with no... |
| `apps/web/src/features/social/forum/ForumPage.tsx:155` | P3 | other | Char-count shows '{newContent.length} / 3000' but there is no maxLength enforcement on the textarea, so users can exceed 3000 and the limit shown is cosmetic only. Same pattern in LegalAidPage (200... |

## [P2] speakers-bureau

- **Route(s):** `/dashboard/speakers-bureau`
- **Data layer:** `none`
- **Findings:** 24
- **Summary:** The Speakers Bureau is a fully static prototype with no data layer: none of the 6 files import any Supabase hook, the supabase client, useAuth, useTranslation, or sonner, and there is no backing table in the canonical schema for speakers/bookings/applications. Every list (featured speakers, directory, profile, revie...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/speakers-bureau/SpeakerBooking.tsx:5` | P1 | fake-control | 4-step booking wizard submits nothing. Final 'So'rov yuborish' button (line 57) only calls setStep(4) to show a fake confirmation. No mutation, no useAuth, no validation. All event details, topic, ... |
| `apps/web/src/features/speakers-bureau/SpeakerProfile.tsx:5` | P1 | mock-data | Entire profile (name, bio, fee, tabs for bio/topics/experience/media/reviews) is hardcoded for a single fictional speaker (Aziz Raximov). Reviews (line 61), experience (line 45), topics (line 35), ... |
| `apps/web/src/features/speakers-bureau/SpeakerApply.tsx:5` | P1 | fake-control | 5-step application wizard submits nothing. The final 'Arizani yuborish' button (line 47) only calls setStep(5) to show a fake success screen — there is no mutation, no validation, no useAuth, no fi... |
| `apps/web/src/features/speakers-bureau/SpeakersDirectory.tsx:8` | P1 | fake-control | Search input has no value/onChange binding and no state; typing filters nothing. Category <select> (line 9) likewise has no value/onChange and does not filter the list. Both are dead controls that ... |
| `apps/web/src/features/speakers-bureau/SpeakersBureauPage.tsx:11` | P1 | missing-backend | Entire feature has zero data layer. No imports of useSupabase hooks, '@/lib/supabase', useAuth, useTranslation, or sonner anywhere in the folder. Navigation is local useState screen switching only;... |
| `apps/web/src/features/speakers-bureau/SpeakersDirectory.tsx:13` | P1 | mock-data | Speaker catalog is a hardcoded inline array of 6 fake speakers rendered as the directory's primary data. No Supabase query, no loading/error/empty states. |
| `apps/web/src/features/speakers-bureau/SpeakersLanding.tsx:16` | P1 | mock-data | Hardcoded platform statistics ('45+' speakers, '120+' events, '15K+' listeners, '4.9' avg rating, '85%' speaker share) rendered as if real. These are static literals, not Supabase aggregates. Mirro... |
| `apps/web/src/features/speakers-bureau/SpeakersDirectory.tsx:20` | P1 | fake-control | Every speaker row uses onClick={onOpenSpeaker} which navigates to the same hardcoded Aziz Raximov profile regardless of which row is clicked — does not open the selected speaker. |
| `apps/web/src/features/speakers-bureau/SpeakersLanding.tsx:24` | P1 | mock-data | Featured speakers list is a hardcoded inline array of 4 fake speakers (Aziz Raximov, Nodira Usmonova, etc.). This is primary content of the landing screen presented as real directory data. |
| `apps/web/src/features/speakers-bureau/SpeakersLanding.tsx:29` | P1 | fake-control | Featured speaker cards have onClick={onOpenSpeaker} which always navigates to the SAME hardcoded profile (Aziz Raximov) regardless of which speaker is clicked. The control does not carry the speake... |
| `apps/web/src/features/speakers-bureau/SpeakerApply.tsx:43` | P1 | fake-control | Video upload dropzone is a static styled <div> with no <input type='file'>, no onDrop, no onChange, and no upload handler. It claims 'MP4, MOV max 500MB' but cannot accept or store any file — yet t... |
| `apps/web/src/features/speakers-bureau/SpeakersDirectory.tsx:8` | P2 | a11y | Search input has placeholder but no associated <label> or aria-label. The category <select> has no accessible label either. Speaker rows are clickable <div> without role/tabIndex/keyboard handling ... |
| `apps/web/src/features/speakers-bureau/SpeakerApply.tsx:15` | P2 | state-feedback | No validation on any step. Step 1 eligibility checkboxes (line 19) are not enforced before advancing; all text/number inputs are uncontrolled with no required/error handling. Success screen (step 5... |
| `apps/web/src/features/speakers-bureau/SpeakerProfile.tsx:22` | P2 | a11y | Tab strip (bio/topics/experience/media/reviews) uses plain buttons without role='tablist'/role='tab'/aria-selected/aria-controls and panels lack role='tabpanel'. No arrow-key navigation between tab... |
| `apps/web/src/features/speakers-bureau/SpeakerBooking.tsx:25` | P2 | fake-control | Format selector buttons (Shaxsan/Virtual/Gibrid, line 25) and payment method <select> (line 54) capture no state and feed no submission. The format buttons have no selected state, no onClick, and n... |
| `apps/web/src/features/speakers-bureau/SpeakersLanding.tsx:29` | P2 | a11y | Speaker cards are clickable <div onClick> with no role='button', tabIndex, or onKeyDown. Not keyboard operable and not announced as interactive. Same pattern on category chips (line 44). |
| `apps/web/src/features/speakers-bureau/SpeakersLanding.tsx:43` | P2 | fake-control | Category chips (Motivatsion, Accessibility, Biznes, etc.) are styled with cursor:'pointer' but are plain <span> elements with no onClick, no role, no keyboard handler. They look interactive (filter... |
| `apps/web/src/features/speakers-bureau/SpeakerBooking.tsx:46` | P2 | mock-data | Step 3 price breakdown (15,000,000 UZS fee, 2,250,000 commission, 1,000,000 travel, 18,250,000 total, 9,125,000 prepayment) is fully hardcoded and unrelated to any speaker or the event/duration/bud... |
| `apps/web/src/features/speakers-bureau/SpeakerProfile.tsx:56` | P2 | fake-control | Media tiles (TEDx video, podcast, book, interview) are styled with cursor:'pointer' but have no onClick, href, role, or keyboard handler. They imply playable/openable media but do nothing. |
| `apps/web/src/features/speakers-bureau/SpeakerBooking.tsx:1` | P3 | i18n | All booking-flow copy is hardcoded Uzbek Latin (step labels, field labels, price breakdown, confirmation text). No useTranslation. Same pattern across SpeakerApply, SpeakerProfile, SpeakersDirector... |
| `apps/web/src/features/speakers-bureau/SpeakersLanding.tsx:5` | P3 | a11y | role='banner' applied to a non-page-level decorative hero div nested inside the routed page content. Multiple banner landmarks / misuse of the banner role within DashboardLayout can confuse assisti... |
| `apps/web/src/features/speakers-bureau/SpeakersLanding.tsx:7` | P3 | i18n | All user-facing copy is hardcoded Uzbek Latin strings with emojis, no useTranslation/t(). Single-language UI shipped despite en/ru/uz/uz-cyrl locale support in packages/i18n. Worst offenders across... |
| `apps/web/src/features/speakers-bureau/SpeakerBooking.tsx:17` | P3 | a11y | Step 1 inputs (event name, org, datetime, duration, audience, budget) and step 2/3 controls use labels not associated via htmlFor/id. Accessibility-requirement checkboxes (line 38) are wrapped in l... |
| `apps/web/src/features/speakers-bureau/SpeakerApply.tsx:34` | P3 | a11y | Step 3 pricing inputs use label text not programmatically associated with inputs (no htmlFor/id). Step 1 checkboxes (line 19) labels are not tied to inputs via htmlFor/id either. The video dropzone... |

## [P2] sports

- **Route(s):** `/dashboard/sports`
- **Data layer:** `none`
- **Findings:** 29
- **Summary:** The entire sports feature is a fully-mocked UI shell: all 8 sub-screens (landing, activity discovery, trainer directory, structured programs, my-routine dashboard, team hub, paralympic pathway, nutrition) render hardcoded inline arrays with ZERO Supabase integration, no useAuth, and no loading/error/empty states — d...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/sports/SportsPage.tsx:1` | P1 | missing-backend | The entire sports feature (all 8 sub-screens) imports NO data hook from '@/hooks/useSupabase', no '@/lib/supabase' client, and no useAuth(). Every screen renders hardcoded inline arrays. The live D... |
| `apps/web/src/features/sports/StructuredPrograms.tsx:8` | P1 | mock-data | PROGRAMS is a hardcoded 8-program array (enrollment counts '234 qatnashchi', ratings, free/premium flags). Rendered as the program catalog; intended table sports.programs exists. Enrollment numbers... |
| `apps/web/src/features/sports/TeamSportsHub.tsx:8` | P1 | mock-data | TEAMS (6 teams with member counts, schedules, achievements, accepting flags) and EVENTS (5 events) are hardcoded arrays. Intended tables sports.teams, sports.team_members, sports.events exist. Memb... |
| `apps/web/src/features/sports/TrainerDirectory.tsx:9` | P1 | mock-data | TRAINERS is a hardcoded 6-trainer array (names, ratings, prices, availability slots like 'Bugun 15:00', certified flags) rendered as the trainer catalog. Intended table sports.trainers exists. Fabr... |
| `apps/web/src/features/sports/MyRoutineDashboard.tsx:9` | P1 | mock-data | STATS, WEEKLY_PLAN, and PROGRESS_DATA are all hardcoded arrays representing the authenticated user's personal fitness data (active days '12/14', workout minutes, strength +18%, mood 4.2/5, a 7-week... |
| `apps/web/src/features/sports/SportsLanding.tsx:27` | P1 | mock-data | TODAY_WORKOUT is a hardcoded array of fake workout items with static done:true/false flags. Rendered as the user's 'Today's Workouts' on the primary landing screen. Should come from sports.workout_... |
| `apps/web/src/features/sports/SportsLanding.tsx:67` | P1 | mock-data | Hero stats are hardcoded fake numbers presented as the user's real progress: '12 kun streak', '68% progress', '5 yutuq'. These static counters fabricate personal achievement data with no backing so... |
| `apps/web/src/features/sports/TeamSportsHub.tsx:69` | P1 | fake-control | 'Qo'shilish' (Join team) button on each accepting team has no onClick handler — joining a team does nothing. This is the primary action of the team hub. No mutation to sports.team_members. |
| `apps/web/src/features/sports/StructuredPrograms.tsx:73` | P1 | fake-control | Program cards are role="article" tabIndex={0} (focusable) but have NO enroll/open action anywhere on the card or screen. The catalog lets you browse programs but provides no way to enroll or view d... |
| `apps/web/src/features/sports/MyRoutineDashboard.tsx:126` | P1 | fake-control | 'Mashq qo'shish' (Add workout) primary button has no onClick handler — it mutates nothing. The core action of the personal routine dashboard (logging/adding a workout) is inert. |
| `apps/web/src/features/sports/TrainerDirectory.tsx:139` | P1 | fake-control | 'Band qilish' (Book) button on every trainer card has no onClick handler — it mutates nothing and performs no booking. This is the primary call-to-action of the screen and is completely inert (fake... |
| `apps/web/src/features/sports/ActivityDiscovery.tsx:9` | P2 | mock-data | ACTIVITIES is a hardcoded 18-item array of adapted sports rendered as the activity catalog. Intended table sports.activities exists in the live DB. |
| `apps/web/src/features/sports/SportsLanding.tsx:34` | P2 | mock-data | UPCOMING_EVENTS is a hardcoded array of fake events (dates, titles, venues) shown on the landing screen. Should come from sports.events. |
| `apps/web/src/features/sports/ParalympicPathway.tsx:35` | P2 | mock-data | ATHLETES array presents named individuals (e.g., 'Sharif Xalilov', 'Tokyo 2020 — Oltin') with specific medal claims as real Paralympic stars. These appear fabricated/unverified and are hardcoded. A... |
| `apps/web/src/features/sports/MyRoutineDashboard.tsx:71` | P2 | a11y | The weekly progress bar chart is rendered purely as styled divs with no text alternative for screen readers (no role="img"/aria-label, no table fallback). The numeric labels exist but the chart's m... |
| `apps/web/src/features/sports/SportsPage.tsx:73` | P2 | state-feedback | Navigation is local useState screen-switching, not react-router routes. All sub-screens render under the single /dashboard/sports URL, so deep-linking, browser back/forward, and refresh-to-screen a... |
| `apps/web/src/features/sports/ActivityDiscovery.tsx:89` | P2 | a11y | Activity cards declare role="button" with tabIndex={0} but have NO onClick and NO onKeyDown handler. They announce as buttons to assistive tech and are focusable, but pressing Enter/Space does noth... |
| `apps/web/src/features/sports/ParalympicPathway.tsx:93` | P2 | a11y | Sport cards (line 93) and athlete cards (line 107) use tabIndex={0} on non-interactive containers, creating redundant focus stops with no activation. |
| `apps/web/src/features/sports/NutritionGuidance.tsx:109` | P2 | a11y | Nutrition cards use tabIndex={0} role="article" — focusable but non-interactive, adding pointless keyboard tab stops on static informational cards. |
| `apps/web/src/features/sports/MyRoutineDashboard.tsx:110` | P2 | fake-control | Per-exercise items in the weekly plan render a done/checkbox visual (sp-workout-check) but there is no way to toggle completion — the check is display-only with no handler, so users cannot mark a w... |
| `apps/web/src/features/sports/TrainerDirectory.tsx:121` | P2 | a11y | Trainer cards have tabIndex={0} role="article" making the whole card focusable, while also containing a focusable Book button — produces a redundant/confusing focus stop on a non-interactive contai... |
| `apps/web/src/features/sports/SportsLanding.tsx:140` | P2 | a11y | Event cards use tabIndex={0} role="article" — focusable but non-interactive. Making static content keyboard-focusable with no action wastes tab stops and confuses keyboard/screen-reader users with ... |
| `apps/web/src/features/sports/ParalympicPathway.tsx:8` | P3 | mock-data | PATHWAY_STEPS and SPORTS_LIST (with specific class counts like 'Atletika 53 toifa') plus hero stats ('15+ sport turi', '200+ sportchi', '12 medal') are hardcoded. Static informational content but s... |
| `apps/web/src/features/sports/NutritionGuidance.tsx:8` | P3 | mock-data | NUTRITION_CARDS, MEAL_PLANS, and DISABILITY_NUTRITION are hardcoded editorial content. This is health-adjacent guidance; while a disclaimer exists (line 165), the meal plans and disability-specific... |
| `apps/web/src/features/sports/ActivityDiscovery.tsx:30` | P3 | i18n | All filter labels (FILTERS array), heading, subtitle, search placeholder, and empty-state strings are hardcoded Uzbek literals, not via t(). Worst-offender file alongside the other sub-screens. |
| `apps/web/src/features/sports/ActivityDiscovery.tsx:59` | P3 | a11y | Search inputs and filter chips across screens have no aria-live region announcing result counts after filtering; screen-reader users get no async/result feedback when the grid updates. Empty state ... |
| `apps/web/src/features/sports/TeamSportsHub.tsx:61` | P3 | other | Team member avatar stack is faked with String.fromCharCode(65+i) ('A','B','C','D') placeholder letters instead of real member identities/initials, presenting decorative fake users as if they were t... |
| `apps/web/src/features/sports/StructuredPrograms.tsx:64` | P3 | i18n | Heading, subtitle, level labels ('Boshlang'ich'/'O'rta'/'Yuqori'), 'Bepul'/'Premium', and 'qatnashchi' are hardcoded Uzbek, not via t(). |
| `apps/web/src/features/sports/SportsLanding.tsx:65` | P3 | i18n | Pervasive hardcoded Uzbug strings not routed through t(). Greeting logic ('Xayrli tong'/'Xayrli kun'/'Xayrli kech') at line 43 and the hero subtitle at line 65 are inline literals. The sports local... |

## [P2] time-bank

- **Route(s):** `/dashboard/time-bank`
- **Data layer:** `mock`
- **Findings:** 19
- **Summary:** TimeBankPage is a single-file, fully-mocked page mounted at /dashboard/time-bank with zero data layer: all account balances, offers, help requests, exchange history, and time circles are module-level hardcoded constants, despite the live tables public.time_bank_accounts and public.time_bank_transactions existing to ...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/time-bank/TimeBankPage.tsx:15` | P1 | mock-data | MY_ACCOUNT is a hardcoded object (hoursGiven 23.5, balance 10.5, rating 4.9, etc.) rendered as the user's real time-bank balance in BalanceSection. The live table public.time_bank_accounts exists a... |
| `apps/web/src/features/time-bank/TimeBankPage.tsx:32` | P1 | mock-data | OFFERS is a hardcoded array of fake users/services (Malika U., Nodir T., 'Xolida buvi', avatars as emoji) rendered as 'Faol takliflar' (Active offers). This is the primary listing of the page and i... |
| `apps/web/src/features/time-bank/TimeBankPage.tsx:42` | P1 | mock-data | REQUESTS is a hardcoded array (Ahmad K., Bobur R., Gulnora T. with fake urgency/hours) rendered as 'Yordam so'rovlari' (help requests). Core listing data is fully mocked; no backend. |
| `apps/web/src/features/time-bank/TimeBankPage.tsx:49` | P1 | mock-data | EXCHANGES is a hardcoded array of fake transactions ('Siz' <-> others, fixed dates 2026-04-xx, ratings) rendered as 'So'nggi almashuvlar — Sizning vaqt tranzaksiyalaringiz' (your time transactions)... |
| `apps/web/src/features/time-bank/TimeBankPage.tsx:111` | P1 | fake-control | OfferCard "So'rov" (Request) button has no onClick — every offer row's primary action is dead. Users cannot actually request any offered service. |
| `apps/web/src/features/time-bank/TimeBankPage.tsx:150` | P1 | missing-backend | The entire page has no Supabase data layer: no useSupabaseQuery/useUserData/useSupabaseMutation, no '@/lib/supabase' import, no useAuth. All rendered data is module-level constants. dataLayer = moc... |
| `apps/web/src/features/time-bank/TimeBankPage.tsx:169` | P1 | fake-control | Primary hero CTA 'Vaqt taklif qilish' (Offer time) has no onClick handler — it is a dead button that mutates nothing and opens no form. This is the main create-offer action of the feature. |
| `apps/web/src/features/time-bank/TimeBankPage.tsx:170` | P1 | fake-control | Secondary hero CTA 'Yordam so'rash' (Request help) has no onClick handler — dead button, no form, no mutation. |
| `apps/web/src/features/time-bank/TimeBankPage.tsx:215` | P1 | fake-control | REQUESTS 'Yordam berish' (Offer help) button has no onClick — the action to fulfill a help request is dead. Includes high-urgency requests that do nothing when clicked. |
| `apps/web/src/features/time-bank/TimeBankPage.tsx:259` | P1 | fake-control | TIME_CIRCLES "Qo'shilish" (Join) button has no onClick — joining a time circle does nothing and persists no membership. |
| `apps/web/src/features/time-bank/TimeBankPage.tsx:22` | P2 | mock-data | CATEGORIES is a static inline array with fabricated counts (e.g. '45 taklif', '56'). The category 'count' badges are presented as live offer counts but are hardcoded. |
| `apps/web/src/features/time-bank/TimeBankPage.tsx:57` | P2 | mock-data | TIME_CIRCLES is a static inline array (member counts 8/10, 6/8, meet days) rendered as joinable groups. Secondary data, fully mocked. |
| `apps/web/src/features/time-bank/TimeBankPage.tsx:102` | P2 | a11y | Mode badge conveys meaning by emoji+text but the underlying online/in_person/both distinction is also encoded via Badge color variant (info/success/warning); combined with decorative emoji this ris... |
| `apps/web/src/features/time-bank/TimeBankPage.tsx:156` | P2 | state-feedback | No loading, error, or empty states anywhere. Lists (offers/requests/exchanges/circles) render directly from constants, so when wired to Supabase there is no skeleton, no error surface, and no empty... |
| `apps/web/src/features/time-bank/TimeBankPage.tsx:187` | P2 | a11y | Category filter buttons act as a toggle/selected filter but expose no selected state to assistive tech — selection is signaled only by a visual ring (color/border). No aria-pressed / aria-current a... |
| `apps/web/src/features/time-bank/TimeBankPage.tsx:215` | P2 | state-feedback | Commitment/destructive-style actions (accepting a help request, requesting a service, joining a circle) provide no confirmation step and no success feedback. These create obligations between real u... |
| `apps/web/src/features/time-bank/TimeBankPage.tsx:240` | P2 | a11y | Exchange rating is rendered as N Star icons with no accessible text (e.g. no aria-label like '5 out of 5 stars'). Rating is conveyed visually only. |
| `apps/web/src/features/time-bank/TimeBankPage.tsx:23` | P3 | i18n | Data-constant labels/descriptions (CATEGORIES, OFFERS desc, PrinciplesSection items, TIME_CIRCLES focus/meetDay) are hardcoded Uzbek strings embedded in code rather than localized or sourced from t... |
| `apps/web/src/features/time-bank/TimeBankPage.tsx:151` | P3 | i18n | useTranslation()/t is imported and destructured but NEVER used. Every user-facing string is a hardcoded Uzbek literal: hero ('IMKON Vaqt Banki', subtitle line 164-167), CTAs ('Vaqt taklif qilish', ... |

## [P2] tourism

- **Route(s):** `/dashboard/tourism`
- **Data layer:** `mock`
- **Findings:** 13
- **Summary:** The tourism feature (single route /dashboard/tourism, 6 files, screen-state router) is entirely mock: all five sub-screens render hardcoded inline arrays (destinations, hotels, transport, guides, featured) with zero Supabase access, even though live tables tourism.destinations/hotels/transport/travel_guides/bookings...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/tourism/TravelGuides.tsx:5` | P1 | mock-data | GUIDES is a hardcoded inline array of 6 fake travel guides (title, pages, readTime, topics). Primary data of the guides screen; should come from tourism.travel_guides. |
| `apps/web/src/features/tourism/AccessibleTransport.tsx:5` | P1 | mock-data | TRANSPORT is a hardcoded inline array of 8 fake transport options with a static 'available: true' flag on every item (rendered as a green '✓ Mavjud' badge). Primary data of the transport screen; sh... |
| `apps/web/src/features/tourism/AccessibleHotels.tsx:5` | P1 | mock-data | HOTELS is a hardcoded inline array of 8 fake hotels (name, price, rating, rooms, accessibility). Primary data of the hotels screen; should be sourced from tourism.hotels. No Supabase query is perfo... |
| `apps/web/src/features/tourism/AccessibleDestinations.tsx:6` | P1 | mock-data | DESTINATIONS is a hardcoded inline array of 10 fake destinations (name, location, rating, accessibility, gradient). This is the primary data of the destinations screen and should come from the live... |
| `apps/web/src/features/tourism/TravelGuides.tsx:33` | P1 | fake-control | The 'Yuklab olish (PDF)' (Download PDF) button has no onClick handler. It promises a free downloadable PDF guide but performs no action — dead control on a core flow. |
| `apps/web/src/features/tourism/AccessibleHotels.tsx:40` | P1 | fake-control | The 'Band qilish' (Book) button has no onClick handler. It is a primary actionable CTA on a core booking flow that mutates nothing — clicking it does nothing. |
| `apps/web/src/features/tourism/TourismLanding.tsx:8` | P2 | mock-data | FEATURED is a hardcoded inline array of 4 fake featured destinations duplicated from AccessibleDestinations. Secondary/landing data that should be a real query (e.g. top-rated rows from tourism.des... |
| `apps/web/src/features/tourism/AccessibleHotels.tsx:16` | P2 | state-feedback | No loading, error, or empty states exist on any tourism screen because all data is static. When the screens are wired to Supabase there is currently no skeleton/spinner, no error message, and no 'n... |
| `apps/web/src/features/tourism/TourismLanding.tsx:23` | P2 | mock-data | Hero stat counters '30+ manzil', '50+ mehmonxona', '100% tekshirilgan' are hardcoded marketing numbers presented as platform statistics, not derived from any count of real records. |
| `apps/web/src/features/tourism/AccessibleHotels.tsx:29` | P2 | a11y | Star rating for hotels is rendered as a string of '⭐' emoji ('⭐'.repeat(...)) with no text alternative, so assistive tech cannot read the star count reliably. The numeric rating star at line 37 als... |
| `apps/web/src/features/tourism/AccessibleDestinations.tsx:46` | P2 | a11y | Accessibility capabilities are conveyed only by emoji glyphs (♿ wheelchair, 🔊 audio, 🦯 cane, 🤟 sign language, ⠿ braille, 🦽) inside tr-a11y-badge spans with no text label or aria-label. On an ac... |
| `apps/web/src/features/tourism/AccessibleHotels.tsx:1` | P3 | other | Unused lucide-react imports Wifi and Car are imported but never used. Similarly AccessibleTransport.tsx:1 imports Bus, Train, Plane, Car but renders only emoji and never uses them. Dead imports / u... |
| `apps/web/src/features/tourism/AccessibleDestinations.tsx:28` | P3 | i18n | All user-facing strings across the entire tourism feature are hardcoded single-language Uzbek-Latin literals with no useTranslation/t() usage anywhere (titles, descriptions, button labels 'Band qil... |

## [P2] voice-first

- **Route(s):** `Mounted globally via DashboardLayout (<VoiceFirstProvider>) — wraps all /dashboard/* routes. No dedicated route of its own., Settings surface: /dashboard/accessibility (voice toggle + persona/rate controls)., Page-scoped commands registered on /dashboard/education and /dashboard/employment via moduleCommands.ts (other modules register their own inline command sets).`
- **Data layer:** `none`
- **Findings:** 14
- **Summary:** voice-first is a well-typed, browser-only voice control layer (Web Speech API STT/TTS, in-memory command bus) mounted globally over /dashboard/*. Its data layer is effectively 'none': despite the live tables public.voice_sessions, public.voice_commands and accessibility.user_preferences existing (and the package shi...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/voice-first/VoiceActivationFlow.tsx:71` | P1 | fake-control | testCalibration() does not actually test speech recognition — the comment on line 72 says 'Simulate successful calibration' and it unconditionally pushes `true` into testResults (line 73). The 'Sin... |
| `apps/web/src/features/voice-first/VoiceFirstProvider.tsx:88` | P1 | missing-backend | VoiceFirstProvider takes an optional `preferences` prop, but DashboardLayout mounts it as plain `<VoiceFirstProvider>` (DashboardLayout.tsx:299) with no prop, so `prefs` always falls back to DEFAUL... |
| `apps/web/src/features/voice-first/VoiceActivationFlow.tsx:290` | P1 | missing-backend | The activation wizard collects selectedVoice (line 44), speechRate (line 45) and 'training completed' state, but onComplete (line 290 -> handleActivationComplete in VoiceFirstProvider.tsx:508) only... |
| `apps/web/src/features/voice-first/VoiceFirstProvider.tsx:355` | P1 | fake-control | Voice form submission is fake. The 'form_submit' intent calls formFillerRef.current.stop() and speaks 'Forma yuborilmoqda' (Form is being submitted), but the VoiceFormFiller has no submit logic — i... |
| `apps/web/src/features/voice-first/useVoiceCommands.ts:25` | P2 | other | The registration effect depends only on [routeScope] (line 39, with exhaustive-deps disabled), not on the commands array. If a page passes a freshly-built commands array (common with inline command... |
| `apps/web/src/features/voice-first/VoiceOverlay.tsx:26` | P2 | a11y | The whole floating overlay container is role=status aria-live=polite (lines 27-29) AND contains an inner aria-live=assertive transcript region (line 59). Nesting live regions means the entire bar (... |
| `apps/web/src/features/voice-first/NumberingOverlay.tsx:27` | P2 | a11y | Number badges are positioned with window.scrollY/scrollX captured at render time (lines 28-29). They do not reposition on scroll or resize (no scroll/resize listener, no IntersectionObserver), so a... |
| `apps/web/src/features/voice-first/moduleCommands.ts:48` | P2 | fake-control | Several declared commands have intentType 'form_fill'/'filter' with defaultTarget: null and no `action` callback (edu-enroll line 48-58, emp-apply line 88-98, emp-filter-remote line 100-110). Regis... |
| `apps/web/src/features/voice-first/VoiceActivationFlow.tsx:81` | P2 | a11y | The activation dialog (role=dialog aria-modal=true) has no focus trap and no initial-focus management — focus is not moved into the dialog on open, Tab can escape to background content, and there i... |
| `apps/web/src/features/voice-first/VoiceFirstProvider.tsx:122` | P2 | missing-backend | No telemetry/session logging despite dedicated live tables. ConversationMemory.record() is called (lines 337, 377) but only stores in-memory; nothing is written to public.voice_sessions or public.v... |
| `apps/web/src/features/voice-first/VoiceOverlay.tsx:77` | P3 | a11y | Listening waveform (lines 77-87) and the mic pulse (line 49) animate continuously with no prefers-reduced-motion guard in the component. Per the web accessibility ruleset, motion should respect red... |
| `apps/web/src/features/voice-first/VoiceFirstProvider.tsx:123` | P3 | other | STT language is hardcoded to 'uz-UZ' (line 123) and TTS persona pitch/rate offsets assume Uzbek voices; combined with no locale wiring, a Russian- or English-speaking user cannot use voice control ... |
| `apps/web/src/features/voice-first/VoiceFirstProvider.tsx:357` | P3 | i18n | Entire feature ships hardcoded Uzbek (Latin) user-facing strings with no react-i18next usage — none of the 7 files import useTranslation. Examples: spoken/UI strings at VoiceFirstProvider.tsx:357 (... |
| `apps/web/src/features/voice-first/VoiceFirstProvider.tsx:379` | P3 | state-feedback | High-confidence intents (>= CONF_HIGH, line 379) execute immediately with no confirmation even for potentially destructive/irreversible voice actions (e.g. navigation away from a half-filled form, ... |

## [P3] embed-widgets

- **Route(s):** `/dashboard/embed-widgets`
- **Data layer:** `none`
- **Findings:** 9
- **Summary:** EmbedWidgetsPage is a single-file, fully static marketing/configurator surface with no data layer (dataLayer: none) and no Supabase wiring at all. Its core value proposition is broken: the generated embed snippet points at a non-existent CDN loader (cdn.imkon.uz/widget/v1/loader.js) with no backend to serve or persi...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/embed-widgets/EmbedWidgetsPage.tsx:101` | P1 | missing-backend | generateEmbedCode() produces a <script src="https://cdn.imkon.uz/widget/v1/loader.js"> snippet for a hardcoded, non-existent CDN/loader. There is no widget delivery backend, no persisted widget con... |
| `apps/web/src/features/embed-widgets/EmbedWidgetsPage.tsx:262` | P1 | fake-control | 'Ariza topshirish' (Submit application) button to become an IMKON partner has no onClick handler and no href — it is a fully dead actionable control. It renders as a clickable button (with an Exter... |
| `apps/web/src/features/embed-widgets/EmbedWidgetsPage.tsx:278` | P1 | mock-data | Analytics panel (Ko'rishlar / Kliklar / CTR) renders hardcoded placeholder em-dashes '—' as the stat values from an inline array, never reads any real metrics. The caption 'Widget joylashtirilganda... |
| `apps/web/src/features/embed-widgets/EmbedWidgetsPage.tsx:26` | P2 | mock-data | EMBED_WIDGETS is a hardcoded inline array of 8 widgets with baked-in fake counters inside previewHtml strings: '245 ta faol muhokama' (forum, line 79), '12 ta yangi ish' (jobs, line 70), '2.3M+ imk... |
| `apps/web/src/features/embed-widgets/EmbedWidgetsPage.tsx:123` | P2 | state-feedback | copyCode() calls navigator.clipboard.writeText(embedCode) with no try/catch. clipboard access can reject (permissions, insecure context, unsupported browser); on failure the user gets no error feed... |
| `apps/web/src/features/embed-widgets/EmbedWidgetsPage.tsx:193` | P2 | a11y | Widget preview is injected via dangerouslySetInnerHTML from previewHtml. The injected markup contains interactive-looking <button> elements (e.g. 'Tekshirish ->', 'Yozilish ->') that are real focus... |
| `apps/web/src/features/embed-widgets/EmbedWidgetsPage.tsx:234` | P2 | a11y | Copy action provides only a visual label swap ('Nusxalash' -> 'Nusxalandi!') with no aria-live region, so screen-reader users get no announcement that the code was copied. The success transition is... |
| `apps/web/src/features/embed-widgets/EmbedWidgetsPage.tsx:113` | P3 | i18n | useTranslation() is imported and destructured (const { t } = useTranslation()) at line 114 but t() is never called anywhere in the file. Every user-facing string is hardcoded single-language Uzbek:... |
| `apps/web/src/features/embed-widgets/EmbedWidgetsPage.tsx:282` | P3 | a11y | Analytics stat tiles are keyed by array index (key={i}) and use emoji glyphs (eye/finger/chart) as the only visual icon with no aria-hidden and no text alternative; emoji are announced literally by... |

## [P3] gov-statistics

- **Route(s):** `/dashboard/gov-statistics`
- **Data layer:** `mock`
- **Findings:** 13
- **Summary:** GovStatisticsPage is a fully static mock: all five datasets (overview metrics, disability distribution, regional breakdown, reports, policy impact) are hardcoded inline arrays presented as authoritative government statistics, with zero Supabase queries despite the canon table public.platform_statistics (with metric_...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/gov-statistics/GovStatisticsPage.tsx:16` | P1 | mock-data | OVERVIEW_METRICS is a hardcoded inline array of fabricated platform-wide counters (24,567 registered users, 18,234 active users, +12.3% trend, '14/14 regions', etc.). This is the primary data of a ... |
| `apps/web/src/features/gov-statistics/GovStatisticsPage.tsx:26` | P1 | mock-data | DISABILITY_TYPES is a hardcoded inline array of fake disability-category distribution (counts and percentages). On a gov statistics page this is core data that must be derived from real user record... |
| `apps/web/src/features/gov-statistics/GovStatisticsPage.tsx:36` | P1 | mock-data | REGIONAL_DATA is a hardcoded inline array of 14 fabricated regional breakdowns (users/employed/education/health per viloyat). This is core dashboard data presented as authoritative government stati... |
| `apps/web/src/features/gov-statistics/GovStatisticsPage.tsx:54` | P1 | mock-data | REPORTS is a hardcoded inline array of fake report records (titles, periods, published/draft status). The reports list is rendered as a real document repository but is static. No table is queried; ... |
| `apps/web/src/features/gov-statistics/GovStatisticsPage.tsx:86` | P1 | missing-backend | Consent / statistical-participation selector (UserOptInSection) updates only local useState (setConsentLevel) and never persists the user's consent choice. This is a privacy/consent control whose s... |
| `apps/web/src/features/gov-statistics/GovStatisticsPage.tsx:276` | P1 | fake-control | Report 'Download' button has NO onClick handler — it renders a download icon but does nothing when clicked. This is a dead actionable control on the primary report list; users will expect it to exp... |
| `apps/web/src/features/gov-statistics/GovStatisticsPage.tsx:84` | P2 | a11y | Consent options are rendered as a list of <button> elements acting as a single-select group, but there is no radiogroup/radio semantics and no aria-checked / aria-pressed state. Screen reader users... |
| `apps/web/src/features/gov-statistics/GovStatisticsPage.tsx:138` | P2 | a11y | Metric trend direction is conveyed by color + a directional arrow icon only (emerald for up, red for down) with no text alternative for the direction. The arrow icons (ArrowUpRight/ArrowDownRight/M... |
| `apps/web/src/features/gov-statistics/GovStatisticsPage.tsx:176` | P2 | a11y | Disability-distribution progress bars are decorative divs with no role="progressbar"/aria-valuenow or text equivalent; the percentage is shown in an adjacent span but the bar itself is not associat... |
| `apps/web/src/features/gov-statistics/GovStatisticsPage.tsx:206` | P2 | a11y | Regional statistics <table> has no <caption> and column <th> elements lack scope="col" (and the row-header viloyat cells are <td> not <th scope="row">). Screen reader table navigation/association i... |
| `apps/web/src/features/gov-statistics/GovStatisticsPage.tsx:341` | P2 | state-feedback | Because the entire page is static constants, there are NO loading, error, or empty states anywhere. Once any of the five mock datasets is wired to Supabase (as it must be), the page has no skeleton... |
| `apps/web/src/features/gov-statistics/GovStatisticsPage.tsx:17` | P3 | other | Dynamic Tailwind color class interpolation `text-${m.color}-500` (line 135) will be purged by Tailwind's JIT (classes are not statically discoverable); the code already works around this with an in... |
| `apps/web/src/features/gov-statistics/GovStatisticsPage.tsx:337` | P3 | i18n | useTranslation() is imported and `t` is destructured (line 338) but NEVER used. Every user-facing string on the page is a hardcoded Uzbek (Latin) literal: page title 'Davlat statistikasi' (344), su... |

## [P3] landing

- **Route(s):** `/`
- **Data layer:** `none`
- **Findings:** 11
- **Summary:** The landing feature is a purely presentational marketing page (mounted at /, not /dashboard/*) with NO data layer: all content is static i18n strings plus a hardcoded MODULES config array, and impact statistics are inline literals where public.platform_statistics is the intended source. The most serious issues are f...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/landing/LandingPage.tsx:50` | P1 | dead-link | Nav link 'Help' points to in-page anchor href='#help', but no element with id='help' exists anywhere on the landing page (only #modules and #partners targets exist). Clicking it scrolls nowhere / d... |
| `apps/web/src/features/landing/LandingPage.tsx:423` | P1 | fake-control | FinalCTA 'Watch demo' button (final_cta.cta_secondary) is a <button> with NO onClick handler and no type attribute. It renders a Play icon and label but performs no action when activated. This is a... |
| `apps/web/src/features/landing/LandingPage.tsx:455` | P1 | dead-link | Footer social links (Telegram, Instagram, YouTube) all use href='#' (placeholder), accompanied by the comment 'TODO: real social links' on line 453. All three navigate nowhere and jump to top of pa... |
| `apps/web/src/features/landing/LandingPage.tsx:89` | P2 | a11y | Mobile nav menu (toggled by the hamburger at line 77) is conditionally rendered but has no focus management: opening it does not move focus into the menu, closing it does not return focus to the ha... |
| `apps/web/src/features/landing/LandingPage.tsx:161` | P2 | mock-data | ImpactStats renders hardcoded static counters: '2.5M+' people, '5' modules, '24/7' AI, '4' languages (lines 161-164). These are presented as factual platform/impact statistics but are inline litera... |
| `apps/web/src/features/landing/LandingPage.tsx:396` | P2 | mock-data | Partners section renders text-only placeholder tiles for 6 partners with the comment 'TODO: Replace with real partner logos' (line 396). Partner names come from i18n literals (partners.p1..p6). No ... |
| `apps/web/src/features/pages/_shared/DeveloperContactCard.tsx:8` | P3 | missing-backend | Developer photo is loaded from an external third-party host (https://i.ibb.co/mrBk8SGv/06-01.jpg) with a TODO (lines 5-7) to migrate to Supabase Storage bucket 'team/tolqinjon-naimov.jpg'. External... |
| `apps/web/src/features/landing/LandingPage.tsx:60` | P3 | a11y | Logo link uses a raw anchor <a href='/'> (full page reload) instead of react-router Link, inside a react-router SPA. Functionally works but discards SPA navigation (loses state, full reload). Heade... |
| `apps/web/src/features/pages/_shared/DeveloperContactCard.tsx:90` | P3 | i18n | Screen-reader-only suffix ' (yangi oynada ochiladi)' is hardcoded Uzbek text (appears at line 90 in compact variant and line 166 in full variant), not via t(). It announces 'opens in new window' in... |
| `apps/web/src/features/landing/LandingPage.tsx:214` | P3 | dead-link | ModuleCard 'Learn more' uses a raw anchor <a href={`/modules/${module.slug}`}> instead of react-router Link, causing a full page reload for an internal route that IS defined in App.tsx (/modules/ed... |
| `apps/web/src/features/landing/LandingPage.tsx:519` | P3 | i18n | Footer bottom string 'Made with ❤️ in Bukhara, Uzbekistan' is hardcoded English/literal text, not routed through t(). A locale key footer.made_in ('Made in Bukhara') already exists but is unused. T... |

## [P3] offline

- **Route(s):** `/dashboard/offline`
- **Data layer:** `none`
- **Findings:** 10
- **Summary:** OfflinePage (/dashboard/offline, single file, P2/P3 tier) is almost entirely a cosmetic shell. The only real logic is useOfflineStatus, a thin navigator.onLine wrapper. Everything the page advertises about offline capability is fabricated: storage inventory and the 30.1/100 MB usage gauge are hardcoded inline arrays...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/offline/OfflinePage.tsx:31` | P1 | mock-data | StorageCard renders a hardcoded inline array of fake cached-content records (Kurslar 12.4 MB, Tibbiy hujjatlar 8.2 MB, Xaritalar 5.1 MB, etc.) with hardcoded synced/pending badges. There is no serv... |
| `apps/web/src/features/offline/OfflinePage.tsx:57` | P1 | mock-data | Hardcoded storage usage meter '30.1 MB / 100 MB' with a static 30%-width progress bar. This is a static counter masquerading as a live storage gauge; the 100 MB quota and 30.1 MB usage are invented. |
| `apps/web/src/features/offline/OfflinePage.tsx:104` | P1 | fake-control | Pre-download 'Yuklash' (Download) buttons are fake controls: onClick only does setDownloading(pkg.id) then setTimeout(...2000) to clear it — a simulated 2s spinner with no actual download, no cachi... |
| `apps/web/src/features/offline/OfflinePage.tsx:209` | P1 | fake-control | Offline settings toggles ('Avtomatik kesh yangilash', 'Kam trafik rejimi', 'Push bildirishnomalari') are uncontrolled checkboxes using defaultChecked with no onChange handler and no persistence. To... |
| `apps/web/src/features/offline/OfflinePage.tsx:107` | P2 | state-feedback | Pre-download buttons have only a fake loading state — no success confirmation and no error path. All four buttons share disabled={downloading !== null}, so starting one download disables all others... |
| `apps/web/src/features/offline/OfflinePage.tsx:139` | P2 | a11y | The connection-status banner updates dynamically (online/offline via useOfflineStatus) but is not announced to assistive tech — no role=status/aria-live region. Screen-reader users get no feedback ... |
| `apps/web/src/features/offline/OfflinePage.tsx:175` | P2 | mock-data | Sync queue is hardcoded to '0 kutilmoqda' / 'Barcha ma'lumotlar sinxron' with no real queue source. There is no offline write queue in the app, so the queue is permanently a static empty placeholde... |
| `apps/web/src/features/offline/OfflinePage.tsx:209` | P2 | a11y | Settings checkboxes rely on hover:bg-gray-50 for affordance but have no visible focus-visible style on the label/input, and the group lacks a fieldset/legend. Color/hover-only signaling and weak ke... |
| `apps/web/src/features/offline/OfflinePage.tsx:1` | P3 | i18n | Entire page ships hardcoded Uzbek strings and never calls t(); useTranslation is imported but unused (dead import). Worst offenders: title 'Oflayn rejim' (L131), 'Internet bo'lmaganda ham platforma... |
| `apps/web/src/features/offline/OfflinePage.tsx:139` | P3 | a11y | Connection-status banner uses hardcoded bg-green-50/bg-orange-50 utility colors rather than theme tokens, while the rest of the page consistently uses var(--theme-*). Inconsistent theming means thi... |

## [P3] pages

- **Route(s):** `/legal/privacy, /legal/terms, /legal/cookies, /legal/accessibility-statement, /about, /partnership, /careers, /press, /help, /faq, /contact, /legal-aid, /modules/education, /modules/employment, /modules/health, /modules/social, /modules/accessibility`
- **Data layer:** `mock`
- **Findings:** 27
- **Summary:** The pages tier (17 public root-mounted pages: legal, organization, support, module-landing) is overwhelmingly mock/static with no real data layer — dataLayer=mock. The only DB touchpoint, FeedbackWidget, is broken: it POSTs with `?schema=content` (PostgREST ignores this; the table is in a non-public schema the anon ...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/pages/_shared/FeedbackWidget.tsx:22` | P1 | missing-backend | Page-feedback write is broken. It POSTs to `${SUPABASE_URL}/rest/v1/page_feedback?schema=content`. PostgREST does NOT select schema via a `?schema=` query param — non-default schemas require the `A... |
| `apps/web/src/features/pages/organization/PartnershipPage.tsx:30` | P1 | fake-control | Partnership application form is fake: handleSubmit does setTimeout(1500) only, with comment 'TODO: Submit to partnership-inquiry-submit Edge Function'. Live table support.partnership_inquiries exis... |
| `apps/web/src/features/pages/support/ContactPage.tsx:37` | P1 | fake-control | Contact form submit is fake: handleSubmit does `await new Promise(r => setTimeout(r, 1500))` then sets submitted=true. Comment on line 37 says 'TODO: Submit to contact-submit Edge Function'. Nothin... |
| `apps/web/src/features/pages/organization/PressPage.tsx:55` | P1 | fake-control | Press-kit download buttons ('PDF yuklab olish' line 55, 'ZIP yuklab olish' line 63) are plain <button> elements with NO onClick handler and no href — they do nothing. Presented as functional downlo... |
| `apps/web/src/features/pages/support/ContactPage.tsx:136` | P1 | fake-control | Contact form inputs are uncontrolled and have no `name` attributes, no value bindings, and no onChange capture (Input/Select/Textarea at lines 140-173). Even if a backend existed, no field values w... |
| `apps/web/src/features/pages/support/HelpCenterPage.tsx:164` | P1 | dead-link | All 18 help-article cards link to `/help/${article.slug}` (e.g. /help/parol-tiklash). App.tsx defines only `/help` (line 163) and no `/help/:slug` route. The catch-all `<Route path="*" element={<Na... |
| `apps/web/src/features/pages/_shared/DeveloperContactCard.tsx:8` | P2 | other | Hardcoded external image dependency: developer photo loads from https://i.ibb.co/mrBk8SGv/06-01.jpg with a TODO (lines 5-8) to migrate to Supabase Storage. External free-image-host URL is fragile a... |
| `apps/web/src/features/pages/support/FAQPage.tsx:11` | P2 | mock-data | FAQ_DATA is a hardcoded inline array (7 categories, ~40 Q&A). Intended table: content.faq_items. Page advertises '50+ savol' in meta (line 108) but actually ships ~40. No data-layer states. |
| `apps/web/src/features/pages/organization/PressPage.tsx:14` | P2 | mock-data | PRESS_RELEASES (6 entries) and MEDIA_COVERAGE (4 entries) are hardcoded. MEDIA_COVERAGE items all use `url: "#"` (lines 15-18) — dead external links opened with target=_blank. Intended table: conte... |
| `apps/web/src/features/pages/organization/AboutPage.tsx:14` | P2 | mock-data | TEAM is a hardcoded array of 8 fabricated team members (names, roles, bios). Presented as the real organization team. No backing table exists in the live DB; this is pure mock content asserting rea... |
| `apps/web/src/features/pages/organization/CareersPage.tsx:15` | P2 | mock-data | JOB_POSTINGS is a hardcoded array of 6 fake vacancies. Live tables support.job_postings and support.job_applications exist and are intended. 'Ochiq pozitsiyalar' count (line 203) reflects static da... |
| `apps/web/src/features/pages/_shared/FeedbackWidget.tsx:21` | P2 | security | Uses the Supabase anon key (VITE_SUPABASE_ANON_KEY) in a hand-rolled fetch with both `apikey` and `Authorization: Bearer <anon>` headers. While the anon key is publishable, this bypasses the projec... |
| `apps/web/src/features/pages/support/HelpCenterPage.tsx:25` | P2 | mock-data | HELP_ARTICLES is a hardcoded inline array of 18 fake articles (titles, excerpts, reading times). Intended table: content.help_articles. No loading/error/empty states from a data source — search/fil... |
| `apps/web/src/features/pages/support/LegalAidPage.tsx:25` | P2 | mock-data | LAWYER_PROFILES (4 fabricated lawyers with names, specialties, years of experience) and LAW_PRIMER Q&A are hardcoded. Presented as real partner lawyers ('Barcha huquqshunoslarimiz O'zbekiston advok... |
| `apps/web/src/features/pages/support/FAQPage.tsx:151` | P2 | a11y | Category tabs use role="tablist" / role="tab" with aria-selected (lines 151-162) but there is no role="tabpanel", no aria-controls linking tabs to panels, and no roving-tabindex / ArrowLeft-ArrowRi... |
| `apps/web/src/features/pages/support/LegalAidPage.tsx:156` | P2 | dead-link | Key-laws reference list renders 6 entries each with `link: "#"` (lines 156-161). These are placeholder anchors; clicking does nothing meaningful (jumps to top). Dead links presented as legal refere... |
| `apps/web/src/features/pages/organization/CareersPage.tsx:260` | P2 | a11y | Interactive nesting violation: a react-router <Link> (an <a> element) is rendered INSIDE a native <button> (the expandable job card opens at line 228, Link at line 260). Nesting an anchor inside a ... |
| `apps/web/src/features/pages/organization/CareersPage.tsx:261` | P2 | fake-control | Apply CTA links to `/contact?subject=Karyera ariza: ${job.title}`, but ContactPage never reads query params and its form is itself fake (see ContactPage findings). So 'Ariza topshirish' leads to a ... |
| `apps/web/src/features/pages/_shared/LastUpdatedBadge.tsx:13` | P3 | i18n | LastUpdatedBadge hardcodes the Uzbek label 'Oxirgi yangilanish:' directly (line 13) and does not use t(), even though a pages.last_updated key exists in the i18n bundle. Used on all legal pages. |
| `apps/web/src/features/pages/_shared/TableOfContents.tsx:23` | P3 | state-feedback | TableOfContents reads headings once on mount via querySelectorAll against a CSS selector (line 23) with no MutationObserver; if legal content renders/changes after mount (e.g., async i18n swap) the... |
| `apps/web/src/features/pages/_shared/PageLayout.tsx:41` | P3 | other | SEO meta handling mutates document.title and the description meta tag directly in an effect, appending ' \| IMKON' (line 43). Titles passed in are hardcoded Uzbek literals (see each page), so docum... |
| `apps/web/src/features/pages/legal/AccessibilityStatementPage.tsx:51` | P3 | other | Content-accuracy / overstatement risk on legal+accessibility pages: AccessibilityStatementPage asserts full WCAG 2.2 AA conformance, specific audit dates (2026-04-10), CI/CD axe-core auditing, and ... |
| `apps/web/src/features/pages/_shared/ShareButtons.tsx:57` | P3 | i18n | ShareButtons title attribute hardcodes Uzbek ('Nusxalandi!' / 'Havolani nusxalash', line 57) for the copy button tooltip even though aria-label correctly uses t(). Minor mixed-language leak; the vi... |
| `apps/web/src/features/pages/legal/PrivacyPolicyPage.tsx:62` | P3 | i18n | Systemic i18n drift across the entire pages tier. A complete `pages` i18n namespace exists with en/ru/uz/uz-cyrl translations (packages/i18n/src/locales/*/pages.json — includes titles, subtitles, f... |
| `apps/web/src/features/pages/organization/AboutPage.tsx:84` | P3 | mock-data | Impact stats are hardcoded marketing counters ('2.5M+ potential users', '5 modules', '4 languages', '100% free'). Same pattern of static stat rows appears across module pages (EducationModulePage l... |
| `apps/web/src/features/pages/legal/AccessibilityStatementPage.tsx:96` | P3 | a11y | Compliance/AT tables (also CookiePolicyPage table at line 90) use status conveyed via emoji ('✅ To'liq') and color-coded text without a text-only equivalent in some cells; emoji checkmarks are read... |
| `apps/web/src/features/pages/support/ContactPage.tsx:204` | P3 | mock-data | Map section is a static placeholder box (icon + text 'Buxoro shahri') with a link to an OpenStreetMap search, not an embedded/interactive map. Labeled in source as 'Map placeholder' (line 203). Acc... |

## [P3] search

- **Route(s):** `(no dedicated route) — SuperSearch is a modal overlay rendered by DashboardLayout (apps/web/src/layouts/DashboardLayout.tsx:312), opened from the dashboard header search button and intended for Ctrl+K; available across all /dashboard/* routes`
- **Data layer:** `mock`
- **Findings:** 12
- **Summary:** SuperSearch is the platform-wide global search modal (opened from the dashboard header, Ctrl+K) and is entirely backed by a 24-record hardcoded mock index (CONTENT_INDEX) plus a static 'trending' list — no Supabase data layer exists at all, so real courses, jobs, events and products are never searchable and there ar...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/search/SuperSearch.tsx:25` | P1 | mock-data | The entire search index (CONTENT_INDEX, lines 25-60) is a hardcoded inline array of 24 fake records — courses ('Frontend Development Basics', fake salary ranges like '5M-8M UZS'), jobs, health, eve... |
| `apps/web/src/features/search/SuperSearch.tsx:182` | P1 | fake-control | The 'Voice search' microphone button (aria-label='Voice search') has no onClick handler and performs no action — it is a dead control. It implies voice search capability (the platform has public.vo... |
| `apps/web/src/features/search/SuperSearch.tsx:143` | P2 | other | Enter-key selection navigates via `window.location.href = results[selectedIdx].path`, forcing a full-page reload inside a react-router SPA. This discards the SPA session, re-bootstraps the whole ap... |
| `apps/web/src/features/search/SuperSearch.tsx:152` | P2 | mock-data | `trending` is a hardcoded array ['VITEK tahlili', 'Frontend kurslar', 'Remote ish', 'IMKON Summit'] presented to the user as 'Trendlar' (trending). These are static placeholder strings, not real tr... |
| `apps/web/src/features/search/SuperSearch.tsx:154` | P2 | a11y | Modal dialog (role='dialog' aria-modal='true') does not trap focus. Tab can move to elements behind the overlay, and there is no focus restoration to the trigger button on close. Only Escape and ba... |
| `apps/web/src/features/search/SuperSearch.tsx:167` | P2 | a11y | Keyboard arrow navigation maintains selectedIdx (lines 133-145) and highlights a row visually (line 284), but there is no ARIA combobox/listbox wiring: the input lacks role='combobox', aria-expande... |
| `apps/web/src/features/search/SuperSearch.tsx:217` | P2 | a11y | Search results update asynchronously as the user types (results state, lines 114-130) but there is no aria-live region announcing result counts or the 'no results' message (line 255). Screen reader... |
| `apps/web/src/features/search/SuperSearch.tsx:7` | P3 | other | Unused imports: MapPin, BookOpen, ShoppingBag, Filter, Loader2 are imported (lines 6-8) but never used in the component. Loader2 in particular signals a loading state that was never implemented — c... |
| `apps/web/src/features/search/SuperSearch.tsx:62` | P3 | i18n | TYPE_CONFIG labels ('Kurslar', 'Ish joylari', "Sog'liq", 'Tadbirlar', 'Jamiyat', 'Modullar', 'Imkoniyatlar', lines 63-69) are hardcoded Uzbek constants used as category headers/filter-chip labels i... |
| `apps/web/src/features/search/SuperSearch.tsx:161` | P3 | i18n | t() calls use namespaced keys (search.title, search.placeholder, search.label, search.recent, search.trending — lines 161, 173, 175, 225, 241) but these keys do NOT exist in the i18n locale files (... |
| `apps/web/src/features/search/SuperSearch.tsx:178` | P3 | a11y | Touch-target sizing: the clear button (line 178, p-1 ~24px) and mic button (line 182, p-2 ~32px) are below the 44x44px target the rest of the app enforces (cf. DashboardLayout search button uses mi... |
| `apps/web/src/features/search/SuperSearch.tsx:259` | P3 | i18n | Numerous user-facing strings are hardcoded Uzbek with no t() at all: empty-results headline `"{query}" bo'yicha natija topilmadi` (259) and subtext `Boshqa so'z bilan urinib ko'ring` (262); result ... |

## [P3] themes

- **Route(s):** `/dashboard/theme-settings`
- **Data layer:** `none`
- **Findings:** 7
- **Summary:** ThemeSettingsPage is a genuine, functional preference UI (theme gallery, auto-switching by system/time, day/night scheduling) backed by the useTheme hook. All controls are wired to real state mutations and the THEME_PREVIEWS data is legitimate static design tokens, not mock records that should come from Supabase — s...

| file:line | Sev | Category | Description |
|---|---|---|---|
| `apps/web/src/features/themes/ThemeSettingsPage.tsx:73` | P2 | state-feedback | No success/confirmation feedback (e.g. sonner toast or aria-live announcement) when a theme or auto-mode is changed. The only confirmation is the visual Check icon and the live restyle. For screen-... |
| `apps/web/src/hooks/useTheme.ts:76` | P2 | missing-backend | Theme preferences persist ONLY to localStorage (saveConfig -> localStorage.setItem) and cross-tab BroadcastChannel. They are never written to Supabase. The codebase canon defines accessibility.user... |
| `apps/web/src/features/themes/ThemeSettingsPage.tsx:122` | P2 | a11y | The three auto-mode selector buttons (Manual / System / Time-based) are toggle controls whose selected state is conveyed only visually (Tailwind 'ring-2 ring-blue-400' + background color swap via c... |
| `apps/web/src/features/themes/theme-settings.css:18` | P3 | a11y | Theme preview cards animate transform: translateY(-2px) on :hover with no prefers-reduced-motion guard. Minor, but the project ships an accessibility platform; motion-sensitive users get unrequeste... |
| `apps/web/src/features/themes/ThemeSettingsPage.tsx:36` | P3 | i18n | Accessible name for each theme preview button is built as `${t(meta.nameKey)} theme` with the literal English word 'theme' concatenated, so the aria-label is partly untranslated for ru/uz/uz-cyrl u... |
| `apps/web/src/features/themes/ThemeSettingsPage.tsx:83` | P3 | i18n | Pattern: every t() call passes a hardcoded Uzbek string as the default/fallback (e.g. t('themes.settings', 'Mavzu sozlamalari'), line 83; 'Platformaning ko'rinishini...' line 87; 'Standartga qaytar... |
| `apps/web/src/features/themes/ThemeSettingsPage.tsx:253` | P3 | state-feedback | Reset button immediately resets theme to 'light' and autoMode to 'off' with no confirmation and no undo/toast. Low-severity because the action is non-destructive and instantly reversible by re-sele... |

