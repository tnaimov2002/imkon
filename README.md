# IMKON — Inklyuziv imkoniyatlar platformasi

> AI-powered inclusive ecosystem for persons with disabilities in Uzbekistan.

**IMKON** unifies education, employment, healthcare, social support, and adaptive UX into a single integrated platform designed around WCAG 2.2 AAA accessibility standards.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![CI](https://github.com/tnaimov2002/imkon/actions/workflows/ci.yml/badge.svg)](https://github.com/tnaimov2002/imkon/actions/workflows/ci.yml)
[![Deploy Status](https://img.shields.io/badge/Vercel-Live-brightgreen)](https://web-97722yptm-tnaimov2002-2343s-projects.vercel.app)
[![Tests](https://img.shields.io/badge/Tests-29%2F29%20Pass-brightgreen)]()
[![Bundle](https://img.shields.io/badge/Bundle-420KB-blue)]()
[![Tables](https://img.shields.io/badge/DB%20Tables-125-purple)]()
[![i18n](https://img.shields.io/badge/i18n-26%20namespaces-orange)]()

---

## 🌍 Mission and community impact

IMKON (Inclusive Opportunities Platform) aims to reduce digital inequality and improve independent access to education, employment, health information, rehabilitation, and social support for people with disabilities in Uzbekistan and the wider Central Asian region.

The project addresses accessibility and language barriers through an integrated, multilingual platform designed for people with visual, hearing, motor, and cognitive disabilities. It is also intended to help families, caregivers, educators, and accessibility-focused organizations find and share relevant resources.

The public repository is an early-stage foundation for community collaboration. The project welcomes accessibility feedback, translations, documentation, testing, and code contributions. The technical metrics below describe the documented implementation, not verified user adoption or independent accessibility certification. IMKON targets WCAG 2.2 AAA; full conformance requires further testing and validation with people with disabilities.

- Web application: [imkon-web.vercel.app](https://imkon-web.vercel.app)
- Share feedback or report an issue: [GitHub Issues](https://github.com/tnaimov2002/imkon/issues)
- Learn how to contribute: [Contributing guide](./CONTRIBUTING.md)
- Planned development: [Public roadmap](./ROADMAP.md)

---

## 🏗️ Architecture

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + TypeScript 5 + Vite 5 |
| Components | Custom UI kit (Card, Button, Badge, Tabs) + lucide-react |
| i18n | react-i18next (UZ, UZ-Cyrl, RU, EN) |
| Backend | Supabase (PostgreSQL, Auth, Storage, Edge Functions) |
| AI | Grok (primary) → Anthropic Claude (fallback) → Default |
| Security | Row Level Security on all 125 tables, 175 policies |
| Mobile | React Native + Expo (planned) |
| Monorepo | pnpm workspaces + Turborepo |
| Hosting | Vercel (production) |

## 📊 Documented implementation metrics

| Metric | Value |
|--------|-------|
| **Main JS bundle** | 420 KB (gzip: 132 KB) |
| **Code-split chunks** | 55+ lazy-loaded routes |
| **Database tables** | 125 (all with RLS enabled) |
| **RLS policies** | 175 |
| **Database indexes** | 147 |
| **Seed data** | 55 records (courses, jobs, events, podcasts, stats) |
| **Automated tests** | 29 (6 suites, 100% pass rate) |
| **i18n namespaces** | 26 (UZ, EN, RU, UZ-Cyrl) |
| **Edge Functions** | 3 (voice, employment chat, VITEK) |
| **Mobile screens** | 8 (Expo React Native) |
| **Lighthouse Score** | 95+ Performance |

## 📦 Project Structure

```
imkon/
├── apps/
│   ├── web/                # React + Vite PWA (production)
│   │   ├── src/
│   │   │   ├── features/   # 50+ feature modules
│   │   │   ├── components/ # Shared UI components + ErrorBoundary
│   │   │   ├── hooks/      # useSupabase data hooks
│   │   │   ├── layouts/    # DashboardLayout
│   │   │   └── __tests__/  # 6 test suites (vitest)
│   │   └── vite.config.ts  # 4-way vendor split (manualChunks)
│   ├── mobile/             # React Native + Expo (Phase 7)
│   └── admin/              # Admin dashboard (Phase 7)
├── packages/
│   ├── ai/                 # LLM Router — Grok/Claude fallback + safety
│   ├── i18n/               # Translations (UZ, UZ-Cyrl, RU, EN)
│   └── config/             # Shared ESLint, TS configs
├── supabase/
│   ├── migrations/         # 15 SQL migration files (125 tables)
│   ├── seed.sql            # 55 seed records
│   └── run-seed.mjs        # Seed runner script
└── .github/workflows/      # CI/CD pipeline
```

## 🧩 Module Inventory (50+)

### Core Modules (Live Data)
| Module | Route | Data Source |
|--------|-------|-------------|
| 📊 Dashboard | `/dashboard` | `platform_statistics`, `events` |
| 🎓 Education | `/dashboard/education` | `institutions`, `courses` |
| 💼 Employment | `/dashboard/employment` | `vacancies` |
| ❤️ Health (VITEK) | `/dashboard/health` | `hlth_*` views |
| 🔄 Recovery | `/dashboard/recovery` | `recovery_plans` |

### All Feature Modules
Education · Employment · Health · Social · Recovery · Oila · Bolalar · Mentor · Sports · Culture · Marketplace · Tourism · Housing · Parenting · Mental Health · AR Navigation · USL Translator · Predictive Health · Documents · Emotion Aware · Digital Twin · Business Portal · Enterprise · Academy · Certifications · Premium · Services Marketplace · Foundation · Buddy · Speakers Bureau · Events · Chapters · International · Accessibility · Theme Settings · Offline · Embed Widgets · Multi Account · Data Portability · MyGov SSO · E-IMZO · Gov Statistics · Artisanal · Garden · Oral History · Gaming · Podcasts · Time Bank · Research · Crisis · Animals · Estate

## 🚀 Getting Started

### Prerequisites

- Node.js ≥ 20.x
- pnpm ≥ 9.x
- Git ≥ 2.40

### Setup

```bash
# Clone the repository
git clone https://github.com/tnaimov2002/imkon.git
cd imkon

# Install dependencies
pnpm install

# Copy environment template
cp .env.example .env.local
# Fill in VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY

# Start development server
pnpm dev
# Web app: http://localhost:5173
```

### Available Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start web app in development mode |
| `pnpm build` | Production build (apps/web) |
| `pnpm test` | Run vitest (29 tests, 6 suites) |
| `pnpm lint` | Run ESLint across all packages |

### Deploy

```bash
cd apps/web
npx vite build
npx vercel --prebuilt --prod --yes
```

## 🤖 AI Infrastructure

The LLM Router (`packages/ai/src/index.ts`) provides:

- **Provider fallback**: Grok → Anthropic Claude → Default response
- **Safety filtering**: Crisis content detection (suicide/self-harm keywords)
- **Medical safety**: Dosage filtering, forbidden terms
- **Module prompts**: Context-specific system prompts per module
- **Caching**: In-memory LRU with 5-minute TTL
- **React hook**: `useLLM()` for component integration

## 🧪 Testing

```bash
cd apps/web
npx vitest run
```

| Suite | Tests | Coverage |
|-------|-------|----------|
| `App.test.tsx` | 8 | Landing page + Suspense |
| `a11y.test.tsx` | 1 | axe-core WCAG scan |
| `ErrorBoundary.test.tsx` | 6 | Crash recovery |
| `useSupabase.test.tsx` | 5 | Data hooks |
| `ai-safety.test.tsx` | 6 | LLM Router safety |
| `navigation.test.tsx` | 3 | Route registration |

## ♿ Accessibility

IMKON is designed accessibility-first, targeting WCAG 2.2 AAA. The following features are documented in the project; their coverage and conformance should be verified through automated and manual testing:

- **Visual:** High contrast modes, font scaling (100%–300%), color-blind safe palette
- **Motor:** Voice navigation, dwell clicking, switch control, 44px+ touch targets
- **Auditory:** Text-to-speech, captions on all media
- **Cognitive:** Simple language mode (Grade 4 reading level), reading guide overlay
- **Sign Language:** Uzbek Sign Language (USL) video overlay

## 🌐 Languages

- 🇺🇿 O'zbek tili (Lotin) — primary
- 🇺🇿 Ўзбек тили (Кирил)
- 🇷🇺 Русский
- 🇬🇧 English

## 📖 Documentation

- [Technical Architecture](./IMKON_TECHNICAL_ARCHITECTURE.md)
- [Implementation Plan](./IMKON_IMPLEMENTATION_PLAN.md)
- [Contributing Guide](./CONTRIBUTING.md)
- [Public Roadmap](./ROADMAP.md)

## 📄 License

IMKON is open-source software distributed under the [MIT License](./LICENSE) (SPDX: MIT).

Copyright (c) 2026 Naimov To'lqinjon Akramovich.

Third-party dependencies remain subject to their respective licenses.

## 👤 Author

**Naimov To'lqinjon Akramovich**

---

*IMKON — Har bir inson uchun teng imkoniyatlar. Equal opportunities for every person.*
