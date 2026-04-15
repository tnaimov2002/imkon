# IMKON — Implementation Plan for AI Coding Agent

**Document Type:** Phased Execution Plan
**Target Executor:** AI Coding Agent (Claude Code, Cursor Agent, Gemini CLI) with Supabase MCP
**Companion Document:** `IMKON_TECHNICAL_ARCHITECTURE.md`
**Estimated Duration:** 16 weeks to v1.0 production
**Working Mode:** Autonomous, phase-by-phase, mandatory reporting

---

## 0. Agent Operating Rules (READ FIRST)

These rules are NON-NEGOTIABLE. Violating any rule requires stopping and reporting.

### 0.1 Rule of Three Paths
Every AI integration MUST implement: **Primary (Grok) → Fallback (Claude) → Cache/Default**. Never single-path.

### 0.2 Secret Hygiene
- NEVER commit secrets. Use `.env.local` (gitignored) and Supabase Vault.
- NEVER log API keys, tokens, or PII.
- NEVER expose service-role key to frontend — only `anon` key.

### 0.3 Mandatory Phase Reporting
After EVERY phase, the agent MUST output:
1. ✅ Files created/modified (full paths)
2. ✅ Database migrations applied (with names)
3. ✅ Environment variables required (names only, not values)
4. ✅ Tests passing (count + coverage %)
5. ✅ Accessibility audit (axe-core findings)
6. ⚠️ Blockers, assumptions, or decisions deferred to user
7. ➡️ Next phase preview

### 0.4 Accessibility Gate
NO phase is considered complete until:
- Lighthouse Accessibility score = 100
- axe-core finds 0 violations
- Manual keyboard navigation works end-to-end
- Screen reader tested (NVDA or VoiceOver)

### 0.5 Code Quality Gate
- TypeScript strict mode, zero `any` (use `unknown` + type guards)
- ESLint + Prettier zero warnings
- All Supabase calls type-safe (generate types via `supabase gen types`)
- Every Edge Function has input validation (Zod schema)
- Every database mutation has RLS policy

### 0.6 Always Provide Full Code
NEVER truncate. NEVER write `// ... rest unchanged`. Always full files.

### 0.7 Never Decide Alone on These
Stop and ask user for:
- Production secrets and API keys
- Domain name choices
- Legal text (privacy policy, terms, medical disclaimers)
- Color brand decisions beyond accessibility-safe defaults
- Choice of payment provider

---

## 1. Project Bootstrap (Phase 0 — Week 0, Days 1-3)

### 1.1 Repository Initialization

```bash
# Monorepo structure
imkon/
├── apps/
│   ├── web/              # React + Vite PWA
│   ├── mobile/           # React Native + Expo
│   └── admin/            # Admin dashboard
├── packages/
│   ├── ui/               # Shared shadcn components
│   ├── types/            # Generated Supabase types
│   ├── ai/               # AI client wrappers
│   ├── i18n/             # Translation files
│   └── config/           # ESLint, TS, Tailwind configs
├── supabase/
│   ├── migrations/
│   ├── functions/
│   ├── seed/
│   └── config.toml
├── docs/
├── .github/workflows/
├── pnpm-workspace.yaml
├── turbo.json
└── README.md
```

**Tools:** pnpm + Turborepo + TypeScript

### 1.2 Supabase Setup
- Create new Supabase project (suggest name: `imkon-prod`)
- Enable extensions: `pgcrypto`, `pgvector`, `pg_cron`, `pg_stat_statements`
- Configure Auth providers: Email, Phone (Eskiz), Telegram
- Create storage buckets: `avatars` (public), `medical-docs` (private), `cv-files` (private), `course-videos` (public), `vitek-uploads` (private, encrypted)
- Set up Vault for encryption keys

### 1.3 Initial Dependencies

```json
{
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router-dom": "^6.26.0",
    "@supabase/supabase-js": "^2.45.0",
    "@tanstack/react-query": "^5.51.0",
    "zustand": "^4.5.0",
    "react-hook-form": "^7.52.0",
    "zod": "^3.23.0",
    "@hookform/resolvers": "^3.9.0",
    "framer-motion": "^11.3.0",
    "i18next": "^23.12.0",
    "react-i18next": "^15.0.0",
    "lucide-react": "^0.408.0",
    "clsx": "^2.1.1",
    "tailwind-merge": "^2.4.0",
    "class-variance-authority": "^0.7.0",
    "@radix-ui/react-*": "latest",
    "vaul": "^0.9.1",
    "sonner": "^1.5.0",
    "recharts": "^2.12.0"
  },
  "devDependencies": {
    "vite": "^5.4.0",
    "@vitejs/plugin-react": "^4.3.0",
    "vite-plugin-pwa": "^0.20.0",
    "typescript": "^5.5.0",
    "tailwindcss": "^3.4.0",
    "autoprefixer": "^10.4.0",
    "@axe-core/react": "^4.9.0",
    "jest-axe": "^9.0.0",
    "vitest": "^2.0.0",
    "@testing-library/react": "^16.0.0",
    "playwright": "^1.45.0"
  }
}
```

### 1.4 CI/CD Pipeline (GitHub Actions)

`.github/workflows/ci.yml`:
- Lint (ESLint + Prettier)
- Type-check (tsc --noEmit)
- Unit tests (Vitest)
- a11y tests (jest-axe)
- E2E tests (Playwright)
- Build all apps
- Deploy to Vercel preview on PR
- Deploy to Vercel production on main merge

**Deliverables Phase 0:**
- ✅ Monorepo scaffolded
- ✅ Supabase project live
- ✅ CI/CD passing
- ✅ Hello-world deployed to Vercel preview URL

---

## 2. Foundation Layer (Phase 1 — Week 1-2)

### 2.1 Database Schema Migration
Apply ALL schemas from `IMKON_TECHNICAL_ARCHITECTURE.md` Section 5 in order:
1. `00001_create_schemas.sql`
2. `00002_identity_tables.sql`
3. `00003_education_tables.sql`
4. `00004_employment_tables.sql`
5. `00005_health_tables.sql`
6. `00006_social_support_tables.sql`
7. `00007_accessibility_tables.sql`
8. `00008_ai_memory_tables.sql`
9. `00009_audit_notifications.sql`
10. `00010_rls_policies.sql`
11. `00011_seed_roles.sql`
12. `00012_indexes.sql`

Each migration must be **reversible** (include `down` SQL in comment).

### 2.2 Type Generation
```bash
supabase gen types typescript --project-id <id> > packages/types/src/database.ts
```
Re-run on every migration. Add to CI.

### 2.3 Authentication Module
Files to create:
- `apps/web/src/features/auth/AuthProvider.tsx`
- `apps/web/src/features/auth/SignUpFlow.tsx` (multi-step: account → profile → disability profile → consent)
- `apps/web/src/features/auth/SignInForm.tsx`
- `apps/web/src/features/auth/PhoneOTPForm.tsx`
- `apps/web/src/features/auth/TelegramAuth.tsx`
- `apps/web/src/features/auth/ConsentScreen.tsx` (data processing consent — legal requirement)
- `apps/web/src/features/auth/GuardianLinkFlow.tsx` (for cognitive disabilities)

Sign-up MUST capture:
- Account type (PWD / employer / instructor / doctor / volunteer)
- For PWD: disability categories, VITEK info (optional at signup, required for Module 3)
- Communication preferences
- Language preference
- Explicit consent for data processing

### 2.4 Internationalization (i18n)
Set up i18next with namespaces:
- `common` — buttons, generic UI
- `auth` — sign up, sign in
- `education`, `employment`, `health`, `social`, `accessibility`
- `errors`
- `medical_disclaimers` (legally reviewed)

Languages: `uz` (Latin), `uz-Cyrl` (Cyrillic), `ru`, `en`

### 2.5 Theme & Accessibility Foundation

`packages/ui/src/styles/tokens.css`:
```css
:root {
  /* Default theme — WCAG AAA compliant */
  --color-bg: #ffffff;
  --color-fg: #0a0a0a;          /* contrast 19.5:1 */
  --color-primary: #0050b3;     /* contrast 7.04:1 on white */
  --color-success: #006633;
  --color-warning: #8a4d00;
  --color-error: #b00020;
  --color-focus: #ff6b00;       /* always visible */

  /* Type scale — base 18px (larger than typical 16px) */
  --font-base: 1.125rem;
  --line-height: 1.6;

  /* Touch targets */
  --touch-target-min: 44px;

  /* Motion */
  --transition-base: 200ms cubic-bezier(0.4, 0, 0.2, 1);
}

@media (prefers-reduced-motion: reduce) {
  * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}

[data-theme="high-contrast-dark"] { /* white on black */ }
[data-theme="high-contrast-yellow"] { /* yellow on black */ }
[data-font-scale="1.5"] { --font-base: 1.6875rem; }
[data-font-scale="2"] { --font-base: 2.25rem; }
```

### 2.6 Base Components Library
Install shadcn/ui then customize EVERY component for AAA accessibility:
- `Button` — min 44px height, visible focus ring, loading state with `aria-busy`
- `Input` — associated `<label>`, error with `aria-describedby`, 1.6+ line height
- `Select` — Radix Select, keyboard navigable, screen reader announces selection
- `Dialog` — focus trap, Esc closes, return focus on close
- `Toast` — `aria-live="polite"`, dismissible, persistent option
- `Skeleton` — `aria-busy="true"`, hides from screen readers
- `Avatar` — `alt` required, fallback initials announced
- `Tabs` — Radix Tabs, arrow key navigation
- `Accordion` — Radix Accordion, screen reader friendly
- `Tooltip` — keyboard accessible (focus-triggered, not just hover)

**Deliverables Phase 1:**
- ✅ Full database with RLS
- ✅ Auth working (email + phone + Telegram)
- ✅ i18n for UZ/UZ-Cyrl/RU/EN
- ✅ Accessible base UI library
- ✅ User can sign up, complete profile, log in
- ✅ Lighthouse a11y = 100 on auth pages

---

## 3. Module 5 First — Accessibility UX Layer (Phase 2 — Week 3)

**Why first?** Every other module depends on this. Build the accessibility framework before building modules that use it.

### 3.1 User Preferences Panel

`apps/web/src/features/accessibility/PreferencesPanel.tsx`

A globally accessible panel (keyboard shortcut `Alt+A`) with sections:

**Visual:**
- Font size slider (100% — 300%)
- High contrast toggle (4 modes)
- Color blind simulation
- Reduce motion toggle
- Cursor size
- Custom focus ring style

**Auditory:**
- Enable text-to-speech
- TTS voice selector
- TTS speed
- Audio descriptions toggle

**Motor:**
- Voice navigation toggle
- Dwell clicking + dwell time
- Switch control mode
- Large click targets

**Cognitive:**
- Simple language mode
- Reading guide overlay
- Hide distracting elements (ads, animations)
- Reading level selector

**Sign Language:**
- Enable USL overlay
- USL video position (corner / side panel)

All preferences:
- Persist to `accessibility.user_preferences` table
- Apply via `data-*` attributes on `<html>` element
- Sync across devices via Supabase Realtime
- Available via URL params for first-time users without account

### 3.2 Voice Navigation System

`packages/ai/src/voice-nav/`
- `VoiceCommandProvider.tsx` — global context
- `useVoiceCommand.ts` — register intent handlers
- `intent-classifier.ts` — Grok-powered intent classification
- `command-registry.ts` — page-specific commands

Standard commands:
- "Bosh sahifaga o't" (Go to home)
- "Vakansiyalarni ko'rsat" (Show vacancies)
- "Yordam ber" (Help)
- "Tizimdan chiq" (Sign out)

### 3.3 TTS Integration
- Browser SpeechSynthesis API as primary
- ElevenLabs for premium quality (Uzbek voices)
- Coqui TTS server for Uzbek-specific synthesis
- Read-aloud button on every article/lesson

### 3.4 Sign Language Overlay (Phase 1 — Pre-recorded)
- Maintain library of USL videos for key UI strings
- Overlay component: small video in corner, draggable
- Mapping: `i18n key → USL video URL`

### 3.5 Simple Language AI Translator

Edge Function: `simplify-text`
Takes any Uzbek text → Grok API → returns Grade 4 reading level version.

Used wherever `simple_language_mode = true` is enabled.

**Deliverables Phase 2:**
- ✅ Full accessibility preferences panel
- ✅ Voice navigation working for top 20 commands
- ✅ TTS reads any page
- ✅ USL videos for top 50 UI strings
- ✅ Simple language mode functional

---

## 4. Module 1 — Education with AI Recommender (Phase 3 — Week 4-5)

### 4.1 AI Interest Assessment Conversation

This is the **flagship feature** of Module 1. The user opens it once after signup.

**Flow:**
1. User opens "Mening yo'lim" (My Path) screen
2. AI assistant (Grok) starts conversation in user's language:
   - "Salom! Men sizga mos kasb va kurslarni topishga yordam beraman. Bir nechta savol beraman, xohlagan paytda to'xtashingiz mumkin. Tayyormisiz?"
3. AI asks 8-15 adaptive questions based on previous answers:
   - Hobbies and interests (from childhood)
   - Subjects enjoyed in school
   - Desired lifestyle (remote vs office, structured vs flexible)
   - Physical capabilities relevant to work
   - Past work experience (if any)
   - Long-term life goals
4. AI synthesizes a profile: top 3 career paths with reasoning
5. AI maps career paths → available courses on platform
6. User accepts / refines / rejects each recommendation
7. Stored in `education.interest_assessments` + `education.ai_recommendations`

**Implementation:**
- `apps/web/src/features/education/InterestAssessment/`
  - `ConversationView.tsx` — chat-style UI
  - `useAssessmentChat.ts` — manages conversation state
  - `AssessmentResults.tsx` — career path cards with course mapping
- `supabase/functions/ai-interest-chat/index.ts`
  - System prompt: detailed personality + extraction schema
  - Streams responses via SSE
  - On final message: extracts interests + generates recommendations
  - Stores embedding for similarity search

**System Prompt Skeleton:**
```
You are a warm, patient career counselor specializing in helping persons with disabilities in Uzbekistan discover meaningful career paths.

USER PROFILE:
- Disability: {disability_categories}
- Language: {preferred_language}
- Region: {region}
- Communication preferences: {communication_preferences}

YOUR TASK:
1. Have a natural, friendly conversation in {preferred_language}
2. Ask 8-15 questions, adapting based on responses
3. Focus on STRENGTHS and INTERESTS, not limitations
4. Consider remote-first careers as strong options
5. After enough information, output structured JSON:
   {
     "interests": ["..."],
     "career_paths": [
       {
         "title": "...",
         "reasoning": "...",
         "match_score": 0-100,
         "remote_friendly": true/false,
         "uzbekistan_demand": "high/medium/low"
       }
     ],
     "recommended_skills": ["..."],
     "next_steps": ["..."]
   }

CONSTRAINTS:
- NEVER suggest careers that conflict with user's disability
- ALWAYS suggest at least 2 remote options
- USE simple language if user has cognitive disability
- IF user_preference.simple_language_mode: max Grade 4 reading level
```

### 4.2 Course Catalog
- `apps/web/src/features/education/CourseCatalog/` — grid + filters
- Filters: category, level, accessibility features, price, language
- AI-recommended courses pinned to top with badge

### 4.3 Course Player
- Video player with: captions (always), audio descriptions toggle, USL overlay toggle, transcript panel, simple-language summary
- Progress saved every 10 seconds
- Lesson completion → confetti (if `reduce_motion = false`) + screen reader announcement

### 4.4 AI Course Recommender
Edge Function: `ai-recommend-courses`
- Input: user_id
- Pulls: interest assessment, completed courses, current skill gaps
- Vector similarity on `education.courses.embedding` against user fact embeddings
- Returns top 10 with reasoning

**Deliverables Phase 3:**
- ✅ Interest assessment chat live
- ✅ AI recommendations working
- ✅ Course catalog browsable
- ✅ Course player fully accessible
- ✅ 5 seed courses with full accessibility tracks

---

## 5. Module 2 — Employment with AI Matching (Phase 4 — Week 6-7)

### 5.1 Employer Onboarding
- Organization signup flow
- Accessibility audit questionnaire → AI generates `pwd_friendly_score`
- Tax benefit calculator (Uzbekistan-specific):
  - Companies with 20+ employees: 3% PWD quota required
  - Tax deductions for each PWD employee above quota
  - Display in UZS

### 5.2 Vacancy Posting
- Multi-step form
- AI assists in writing inclusive job descriptions
- Auto-suggests `suitable_for_disabilities` based on requirements
- Requires accessibility commitment (workplace adaptations checklist)

### 5.3 AI Job Matcher (Flagship Feature)

`supabase/functions/ai-match-jobs/index.ts`

**Algorithm:**
1. Fetch user CV + disability profile + interest assessment
2. Generate user embedding (combine: skills, interests, constraints)
3. pgvector search against `employment.vacancies.embedding`
4. For top 50 matches, run Grok evaluation:
   - Compatibility with disability
   - Skill match
   - Workplace adaptations adequacy
   - Salary alignment
   - Remote/location fit
5. Return ranked list with per-job reasoning in user's language

### 5.4 AI CV Polisher
Edge Function: `ai-polish-cv`
- Input: rough CV draft
- Grok rewrites with:
  - Strength-focused language
  - Inclusive phrasing
  - ATS-friendly formatting
  - User's language
- Returns polished markdown + PDF generation

### 5.5 AI Interview Prep
- Chat-based mock interview
- Industry-specific question banks
- Feedback after each answer
- Voice option for practice speaking

### 5.6 Application Tracker
- Pipeline view (kanban): Submitted → Reviewed → Interview → Offer → Hired
- Notifications via in-app + Telegram + SMS

**Deliverables Phase 4:**
- ✅ Employer + vacancy management
- ✅ AI job matching with reasoning
- ✅ AI CV polisher
- ✅ Interview prep chat
- ✅ Application tracking

---

## 6. Module 3 — Health & VITEK Analysis (Phase 5 — Week 8-10)

**This is the most legally sensitive module. Triple-check every step.**

### 6.1 Legal & Safety Layer (Build FIRST)

Before any AI feature, implement:
- **Mandatory disclaimer modal** on first use of any health AI
- **User consent record** stored in `audit.log`
- **Disclaimer footer** on every AI-generated response:
  > "Bu AI tahlili — yakuniy tashxis emas. Aniq tashxis va davolash uchun shifokorga murojaat qiling. IMKON platformasi tibbiy maslahat bermaydi."
- **Doctor escalation button** ever-present
- **Emergency contacts banner** for crisis keywords (suicide, severe pain, etc.)

### 6.2 VITEK Document Upload

`apps/web/src/features/health/VitekUpload/`

**Flow:**
1. User uploads PDF or image
2. Client-side: validate file type, size (max 10MB), preview
3. Show consent screen: "I consent to AI analysis of my medical document"
4. Upload to Supabase Storage `vitek-uploads` bucket (private, encrypted)
5. Trigger Edge Function `ai-analyze-vitek`
6. Show loading state with realistic progress (OCR → extraction → analysis)
7. Display results in structured view

### 6.3 VITEK Analysis Edge Function

`supabase/functions/ai-analyze-vitek/index.ts`

```typescript
// Pseudo-implementation outline
async function analyzeVitek(documentId: string, userId: string) {
  // 1. Validate consent
  await assertUserConsent(userId, 'vitek_analysis');

  // 2. Audit log
  await auditLog({ action: 'vitek_analysis_started', userId, documentId });

  // 3. Fetch document
  const doc = await downloadFromStorage(documentId);

  // 4. Virus scan
  await virusScan(doc);

  // 5. OCR
  let extractedText: string;
  try {
    extractedText = await googleVisionOCR(doc, ['uz', 'ru']);
  } catch {
    extractedText = await tesseractOCR(doc, 'uzb+rus');
  }

  // 6. Structured extraction (GPT-4o vision for layout understanding)
  const structured = await extractStructured(doc, extractedText);
  // → { disability_group, diagnoses, restrictions, expiry, ... }

  // 7. Medical reasoning (Claude — most cautious model for medical)
  const analysis = await llmRouter({
    primary: 'claude-sonnet-4-6',
    fallback: 'grok-2',
    systemPrompt: VITEK_ANALYSIS_PROMPT,
    userMessage: JSON.stringify(structured),
    requireJsonOutput: true,
    schema: VitekAnalysisSchema,
  });

  // 8. Validate output (no specific dosages, has disclaimer)
  validateMedicalOutput(analysis);

  // 9. Store
  await supabase.from('health.vitek_analyses').insert({
    user_id: userId,
    document_id: documentId,
    extracted_data: structured,
    identified_conditions: analysis.conditions,
    treatment_plan: analysis.treatment_plan,
    recommended_specialists: analysis.specialists,
    rehabilitation_path: analysis.rehab_path,
    ai_disclaimer: MANDATORY_DISCLAIMER[user.language],
    ai_model_used: analysis.modelUsed,
  });

  // 10. Optional: notify nearby doctors for verification
  if (user.preferences.auto_doctor_referral) {
    await scheduleDoctorReview(userId, analysisId);
  }

  // 11. Return
  return analysis;
}
```

**System Prompt for VITEK Analysis (CRITICAL):**

```
You are a medical AI assistant analyzing a Uzbekistan VITEK (Disability Determination) certificate.

ABSOLUTE RULES:
1. NEVER prescribe specific medications, dosages, or treatment regimens
2. NEVER claim to diagnose
3. ALWAYS recommend consultation with licensed doctors
4. ALWAYS suggest verifying findings with original document
5. SUGGEST treatment CATEGORIES only (e.g., "physical therapy" not "20mg ibuprofen")
6. FOCUS on hope and rehabilitation possibilities, but be realistic
7. NEVER promise "cure" — use words like "improvement," "rehabilitation," "management"
8. If condition is irreversible, focus on quality-of-life improvements

INPUT:
{structured_vitek_data}
{user_disability_profile}
{user_language}

OUTPUT (JSON only):
{
  "conditions": [
    {
      "name": "string",
      "icd11_code": "string",
      "severity": "mild|moderate|severe",
      "is_potentially_reversible": boolean,
      "description_for_user": "string (in user_language, simple terms)"
    }
  ],
  "treatment_plan": {
    "stages": [
      {
        "stage_number": 1,
        "name": "string",
        "duration_estimate": "string",
        "objectives": ["..."],
        "specialist_types": ["..."],
        "non_pharmacological_interventions": ["..."],
        "lifestyle_recommendations": ["..."]
      }
    ],
    "total_estimated_duration": "string",
    "expected_outcomes": "string (cautious, realistic)"
  },
  "specialist_recommendations": [
    {
      "type": "string",
      "urgency": "immediate|soon|routine",
      "reason": "string"
    }
  ],
  "facility_types_to_visit": ["..."],
  "questions_to_ask_doctor": ["..."],
  "warning_signs_requiring_emergency_care": ["..."],
  "disclaimer": "MANDATORY in user_language"
}
```

### 6.4 Treatment Plan Display
- Beautiful timeline UI showing stages
- Each stage clickable for detail
- Specialist recommendations with "Find doctor" CTA → `health.facilities` filter
- "Print plan for doctor visit" feature

### 6.5 Telemedicine
- Doctor profiles
- Booking calendar
- Video consultation (use Daily.co or Twilio Video)
- AI generates pre-consultation summary for doctor
- Post-consultation: prescription stored in patient record

### 6.6 Medication & Pharmacy Locator
- Search medications by INN
- Show subsidy eligibility
- Map of pharmacies with stock info (where APIs allow)

### 6.7 Government Benefits Application Helper
- Wizard for applying for state-provided wheelchairs, hearing aids, prosthetics
- Auto-fills forms from user profile
- Tracks application status

**Deliverables Phase 5:**
- ✅ VITEK upload + AI analysis
- ✅ Treatment plan visualization
- ✅ Telemedicine booking
- ✅ Doctor verification workflow
- ✅ Medical disclaimer system bulletproof

---

## 7. Module 4 — Social Support (Phase 6 — Week 11-12)

### 7.1 Volunteer Matching
- Volunteer registration with skills + availability + region
- Background check workflow (admin-driven)
- Assistance request form
- AI matches request → volunteer based on:
  - Skill match
  - Geographic proximity
  - Availability overlap
  - Past ratings
- Notifications to top 3 volunteers, first to accept wins

### 7.2 Fundraising Platform
- Beneficiaries create campaigns (with admin verification)
- Document proof required
- Payment integration: Click, Payme, Uzcard
- Real-time progress bar
- Donor receipts (email + downloadable PDF)
- Anti-fraud: AI flags suspicious campaigns

### 7.3 Legal Aid
- Question form
- AI provides preliminary answer (Grok with Uzbek legal context)
- Routes to volunteer lawyer for verification
- Public Q&A library (anonymized)

### 7.4 Community Forum
- Categories: Education, Employment, Health, Daily Life, Success Stories
- AI moderation (toxicity detection, PII redaction)
- Anonymous posting option
- Upvotes + bookmarks

### 7.5 AI Crisis Detection
- Background sentiment analysis on community posts and chat
- Crisis keywords trigger:
  - Immediate display of crisis hotline (1187 — Uzbekistan)
  - Optional: notify designated guardian
  - Followup wellness check from platform team

**Deliverables Phase 6:**
- ✅ Volunteer matching live
- ✅ Fundraising with payments
- ✅ Legal aid pipeline
- ✅ Moderated community forum
- ✅ Crisis support system

---

## 8. Cross-Cutting Features (Phase 7 — Week 13)

### 8.1 Notification System
- Multi-channel: in-app, email, SMS (Eskiz), Telegram, push (PWA + native)
- User can choose channel per notification type
- Templates in 4 languages
- Quiet hours respected
- Critical (medical, crisis) bypass quiet hours

### 8.2 Unified Dashboard
- Personalized home screen showing:
  - Recommended actions (AI-driven)
  - Course progress
  - Job matches
  - Upcoming consultations
  - Active assistance requests
  - Community activity

### 8.3 Telegram Bot
- Mirror of core features for low-bandwidth users
- Commands: `/kurslar` (courses), `/ish` (jobs), `/yordam` (help)
- Receives notifications
- Inline AI chat

### 8.4 Offline Mode (PWA)
- Service worker caches: course content, user profile, recent recommendations
- Offline indicator banner
- Queued actions sync when online

### 8.5 Admin Dashboard
- Separate `apps/admin` app
- User management
- Content moderation queue
- Verification workflows (organizations, campaigns, doctors)
- Analytics dashboard
- Donor reports (for grant compliance)

---

## 9. Quality & Launch (Phase 8 — Week 14-15)

### 9.1 Testing
- Unit tests: 80%+ coverage on packages/ai, business logic
- Integration tests: critical user flows
- E2E tests (Playwright): full signup → assessment → enrollment
- Accessibility tests: every page, every disability persona
- Load testing: 1000 concurrent users
- Penetration testing (engage external firm)

### 9.2 User Acceptance Testing
- Recruit 20 PWD users from different categories
- Provide adaptive devices for testing
- Sessions in user's environment
- Iterate on findings

### 9.3 Documentation
- User guide (in 4 languages, with USL videos)
- Admin manual
- API documentation (for partner integrations)
- Privacy policy + Terms of service (legally reviewed)

### 9.4 Performance Optimization
- Lighthouse all pages ≥ 90 performance
- Bundle analysis, code splitting
- Image optimization (next-gen formats)
- Database query optimization (EXPLAIN ANALYZE on hot queries)

### 9.5 Launch Preparation
- Production Supabase setup (separate from staging)
- DNS, SSL, CDN configuration
- Monitoring dashboards (Sentry, PostHog, uptime)
- Backup verification
- Incident response runbook
- Press kit + launch communications

---

## 10. Post-Launch (Phase 9 — Week 16+)

### 10.1 Continuous Monitoring
- Daily review of error rates
- Weekly user feedback synthesis (AI-aggregated)
- Monthly accessibility audit
- Quarterly security audit

### 10.2 Iteration Priorities
1. Custom Uzbek Sign Language ML model
2. Voice-only navigation app
3. Integration with state employment registry
4. Integration with state medical records
5. Mobile native apps (if PWA insufficient)

---

## 11. Phase-by-Phase Reporting Template

After EVERY phase, the agent outputs:

```markdown
## Phase {N} Completion Report

**Phase:** {Name}
**Duration:** {Actual days}
**Status:** ✅ Complete / ⚠️ Partial / ❌ Blocked

### Deliverables
- [x] {item 1}
- [x] {item 2}

### Files Created/Modified
{tree output}

### Migrations Applied
- {migration_name.sql}

### Environment Variables Required
- VITE_SUPABASE_URL
- VITE_SUPABASE_ANON_KEY
- GROK_API_KEY (server-only)
- ...

### Tests
- Unit: {X} passing, {Y}% coverage
- E2E: {X} passing
- a11y: {X} pages, 0 violations

### Lighthouse Scores
- Performance: {N}
- Accessibility: 100 (mandatory)
- Best Practices: {N}
- SEO: {N}

### Blockers / Decisions Needed from User
- {blocker 1}

### Next Phase
{Brief preview}
```

---

## 12. Communication Protocol with User

**When to STOP and ASK:**
- Any production secret or API key needed
- Legal text required (privacy, ToS, medical disclaimers)
- Domain/branding decisions
- Payment provider selection
- Any decision affecting user safety or legal liability

**When to PROCEED autonomously:**
- All technical implementation choices within architecture spec
- File organization and naming
- Internal API design
- Test cases
- Refactoring within scope

**Output language:**
- User-facing strings: respect i18n keys, do not hardcode
- Code comments: English
- Reports to user: concise, scannable, in markdown
- When user writes in Uzbek: respond in Uzbek casually (address as "podshohim" per memory)

---

## 13. Success Criteria for v1.0

The project is considered v1.0 ready when:

- ✅ All 5 modules functional end-to-end
- ✅ 50+ courses in catalog with full accessibility
- ✅ 30+ verified employer partners
- ✅ 10+ verified doctors for telemedicine
- ✅ 100+ trained volunteers
- ✅ Lighthouse Accessibility = 100 on every page
- ✅ Zero critical security issues from pen-test
- ✅ Privacy policy + ToS legally approved
- ✅ Medical disclaimer system reviewed by lawyer
- ✅ 20+ PWD beta users tested successfully
- ✅ Telegram bot operational
- ✅ Admin dashboard fully functional
- ✅ Monitoring and alerting active

---

**End of Implementation Plan**
