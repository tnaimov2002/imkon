# Remediation Log — Enterprise feature

Route: `/dashboard/enterprise` · Namespace: `enterprise` · Owner folder:
`apps/web/src/features/enterprise/` + `packages/i18n/src/locales/{uz,uz-cyrl,ru,en}/enterprise.json`

## Data-access architecture (verified against live DB)

The `enterprise.*` tables live outside the `public` schema, so the canon
`supabaseAny.from(...)` cannot reach them directly. A prior phase already created
public **bridge views** `ent_tenants`, `ent_tenant_users`, `ent_api_keys`,
`ent_webhooks`, `ent_compliance_reports`:

- `relkind = 'v'` (views), each `reloptions = ['security_invoker=true']` →
  base-table RLS on `enterprise.*` (RLS enabled, owner-scoped
  `auth.uid() = owner_id`) **is enforced through the views**.
- Simple single-base-table views → auto-updatable; `INSERT/UPDATE/DELETE`
  granted to `authenticated` propagate to the base tables (base defaults like
  `gen_random_uuid()` / `NOW()` apply).

Conclusion: no new migration was required from this batch. All reads/writes go
through `ent_*` via the new `enterpriseApi.ts` service layer, with PostgREST
PGRST205 feature-detection (`isBackendMissing`) for an honest "backend
unavailable" state if the views are ever absent.

## New files

- `enterpriseApi.ts` — typed service layer (zod write-path validation,
  Web-Crypto SHA-256 + CSPRNG key generation, feature-detect, KPI aggregation).
- `enterpriseShared.tsx` — `useTenants` hook + reusable Loading/Error-retry/
  Empty/Pending state components, `BackButton`, focusable `ScreenHeading`,
  `TenantPicker`.

## Findings → before / after

### EnterpriseDashboard.tsx
- **KPI tiles "2,450 / 18 / 99.8% / 3" (P1, mock-data)**
  - Before: hardcoded inline array of fabricated aggregates.
  - After: `computeDashboardStats(tenants)` derives Users (Σ `current_users`),
    Active modules (distinct `enabled_modules`), Active tenants, Tenant count
    from real `ent_tenants` rows. Skeleton/error-retry/empty states added.
- **Tenant list (Mehnat Vazirligi 850, TDU 1200, UzAuto 400) (P1, mock-data)**
  - Before: hardcoded inline array.
  - After: real `loadTenants()` query (RLS owner-scoped), rendered as a `<ul>`
    with per-tenant real user count + module count + active status badge.
- **Monthly revenue "$12,500 / MRR +15%" (P2, mock-data)**
  - Before: fabricated financial figure presented as real.
  - After: REMOVED. No backing billing source exists, so no financial metric is
    shown (no fabrication). Honest derived KPIs replace it.
- **No loading/error/empty states (P2)**
  - After: `LoadingBlock`, `ErrorBlock` (retry), `EmptyTenants`
    ("no tenants yet — create your first") all wired.
- **New: tenant creation wizard** — `Plus → Dialog` form (name/slug/domain/plan),
  zod-validated (`createTenantSchema`), `createTenant(user.id, …)` insert with
  `owner_id` set for RLS WITH CHECK, sonner success/error, refetch on success.
  Auto-slugify from name. `useAuth` gated.

### WhiteLabelConfig.tsx
- **"Saqlash va deploy qilish" dead submit (P1, fake-control)**
  - Before: button with no handler; nothing persisted.
  - After: real `<form onSubmit>` → `saveWhiteLabel(tenantId, …)` updates the
    tenant row (`name`, `domain`, `logo_url`, `branding`, `color_scheme`,
    `enabled_modules`); zod-validated; sonner toasts; refetch reflects saved
    state.
- **Hardcoded defaultValue branding (P2, mock-data)**
  - Before: uncontrolled inputs with fabricated defaults.
  - After: controlled inputs hydrated from the selected tenant
    (`tenantToForm`); `TenantPicker` switches tenants.
- **Fake module "checkboxes" = styled divs (P2, fake-control/a11y)**
  - Before: non-interactive `<div>`s, no state, not keyboard-operable.
  - After: real `<input type="checkbox">` inside a `<fieldset>`/`<legend>`,
    labelled, keyboard-operable, persisted to `enabled_modules`.
- Color scheme: real `<input type="color">` swatches bound to `color_scheme`.

### APIManagement.tsx
- **API key list (P1, mock-data) + security (P3)**
  - Before: hardcoded fabricated masked keys.
  - After: real `loadApiKeys(tenantId)`; renders DB `key_prefix` (masked),
    environment, created date, active/revoked status. Full secrets are NEVER
    listed.
- **"Yangi kalit yaratish" dead button (P1, fake-control)**
  - Before: no handler.
  - After: `Dialog` form → `createApiKey()` generates a CSPRNG secret
    client-side (`crypto.getRandomValues`), persists ONLY a masked prefix +
    `sha256Hex(fullSecret)` to `ent_api_keys`, and returns the plaintext secret
    exactly once. Reveal dialog shows it in a `user-select:all` box with an
    `aria-live="assertive"` copy confirmation; secret is never logged, never
    re-read. Revoke (set `is_active=false`) and Delete each behind a
    confirmation `Dialog`.
- **Usage stats "145K / 23ms / 99.9%" (P2, mock-data)**
  - Before: fabricated telemetry.
  - After: replaced with an honest `PendingBlock` — "telemetry not connected
    yet"; no fabricated metrics shown.
- **Webhook list (P2, mock-data) + no CRUD**
  - Before: hardcoded inline array; no controls.
  - After: real `loadWebhooks(tenantId)`; create form with **URL zod
    validation** (`createWebhookSchema`, `z.string().url()`) + event-checkbox
    multiselect; per-webhook active toggle and delete-with-confirmation. A
    signing secret is generated and only its SHA-256 hash is stored
    (`secret_hash`).

### ComplianceReporting.tsx
- **Compliance score 92/100 + category breakdown (P1, mock-data, materially
  misleading)**
  - Before: hardcoded fabricated legal/regulatory figures.
  - After: real `loadLatestComplianceReport(tenantId)`; overall score, category
    breakdown (from `categories` jsonb), and recommendations all come from the
    DB. Honest empty state ("no compliance report yet — no fabricated scores")
    when none exists.
- **"Hisobotni yuklab olish (PDF)" dead button (P1, fake-control)**
  - Before: no handler.
  - After: when a real report exists → builds a print-only `.ent-print` view
    strictly from the fetched data and calls `window.print()` (user saves as
    PDF). When no report exists → the button is `aria-disabled`/`disabled` with
    a visible reason. No fake PDF is ever produced.

### EnterpriseLanding.tsx
- **`role="banner"` on hero (P3, a11y duplicate landmark)**
  - Before: hero `<div role="banner">` duplicated the shell `<header>` banner.
  - After: `<section aria-labelledby="ent-hero-heading">`; single banner remains
    the dashboard shell header.
- Pricing tiers moved to i18n (`landing.plans.*`) with an honest "prices are
  indicative" note.

### EnterprisePage.tsx
- **No focus management / announcement on screen change (P2, a11y)**
  - Before: bare `useState` switch, no focus move, no announcement.
  - After: on sub-screen change, focus moves to the new screen's `tabIndex={-1}`
    heading (`headingRef`) via `requestAnimationFrame`, and a polite
    `aria-live` region announces the new screen title. Initial mount is skipped.

### i18n (P3)
- Before: 4 keys total in `enterprise.json`, components shipped hardcoded Uzbek.
- After: 177-key namespace fully populated and verified at **exact parity**
  across `uz`, `uz-cyrl` (Cyrillic of uz), `ru`, `en`. Every rendered string
  uses `t('enterprise.*')`.

## a11y (WCAG 2.2 AAA)
- Focus management on screen change; visible focus rings (`:focus-visible`
  3px outline); 44px min targets (kept `.ent-btn`/`.ent-back`, checkboxes 20px in
  44px rows); real labelled form controls; `fieldset`/`legend` groups; `aria-live`
  for screen change + one-time secret copy; no color-only status (text labels +
  color); `prefers-reduced-motion` disables transitions; destructive actions
  (revoke/delete key, delete webhook) gated behind confirmation Dialogs with
  focus trap + restore (reused `@/components/ui/Dialog`).

## Verification
- `tsc --noEmit`: **0 errors in enterprise files** (own gate clean; no new
  errors introduced in App.tsx or imports).
- `eslint src/features/enterprise/`: **clean** (fixed `React.FormEvent` →
  imported `FormEvent`; removed `autoFocus` flagged by `jsx-a11y/no-autofocus`).
- All 4 locale JSON files parse and have identical key sets (177 each).
- No `console.*` anywhere in the feature; key material never logged.

## Not done / out of scope
- No git operations. No edge function needed (all CRUD via RLS-scoped views).
- No deployment performed.
