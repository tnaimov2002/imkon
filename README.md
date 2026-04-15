# IMKON — Inklyuziv imkoniyatlar platformasi

> AI-powered inclusive ecosystem for persons with disabilities in Uzbekistan.

**IMKON** unifies education, employment, healthcare, social support, and adaptive UX into a single integrated platform designed around WCAG 2.2 AAA accessibility standards.

---

## 🏗️ Architecture

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + TypeScript 5 + Vite + Tailwind CSS |
| Components | shadcn/ui + Radix UI (ARIA-first) |
| State | TanStack Query v5 + Zustand |
| Backend | Supabase (PostgreSQL, Auth, Storage, Edge Functions, pgvector) |
| AI | Grok (primary) → Claude (fallback) → Redis cache |
| Mobile | React Native + Expo SDK 51 |
| Monorepo | pnpm workspaces + Turborepo |

## 📦 Project Structure

```
imkon/
├── apps/
│   ├── web/              # React + Vite PWA
│   ├── mobile/           # React Native + Expo (Phase 7)
│   └── admin/            # Admin dashboard (Phase 7)
├── packages/
│   ├── ui/               # Shared accessible components
│   ├── types/            # Generated Supabase types
│   ├── ai/               # AI client wrappers + LLM router
│   ├── i18n/             # Translations (UZ, UZ-Cyrl, RU, EN)
│   └── config/           # Shared ESLint, TS, Tailwind configs
├── supabase/
│   ├── migrations/       # Database migrations
│   ├── functions/        # Edge Functions
│   └── seed/             # Development seed data
├── docs/                 # Architecture & user guides
└── .github/workflows/    # CI/CD pipeline
```

## 🚀 Getting Started

### Prerequisites

- Node.js ≥ 20.x
- pnpm ≥ 9.x
- Git ≥ 2.40
- Supabase CLI ≥ 1.180

### Setup

```bash
# Clone the repository
git clone https://github.com/tnaimov/imkon.git
cd imkon

# Install dependencies
pnpm install

# Copy environment template
cp .env.example .env.local
# Fill in your API keys in .env.local

# Start development server
pnpm dev
```

### Available Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start all apps in development mode |
| `pnpm build` | Build all apps and packages |
| `pnpm lint` | Run ESLint across all packages |
| `pnpm type-check` | TypeScript type checking |
| `pnpm test` | Run unit tests |
| `pnpm test:a11y` | Run accessibility tests |
| `pnpm test:e2e` | Run Playwright E2E tests |
| `pnpm format` | Format code with Prettier |

## ♿ Accessibility

IMKON is designed accessibility-first for WCAG 2.2 AAA compliance:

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
- [Agent Master Prompt](./IMKON_AGENT_MASTER_PROMPT.md)

## 📄 License

License pending — see [LICENSE](./LICENSE) file.

## 👤 Author

**Naimov To'lqinjon Akramovich**

---

*IMKON — Har bir inson uchun teng imkoniyatlar. Equal opportunities for every person.*
