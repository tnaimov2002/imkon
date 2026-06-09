# IMKON — GitHub Push & Cloudflare Workers Deployment Report

**Date:** 2026-06-09
**Engineer role:** Senior platform / release engineer
**Posture:** Additive, non-destructive. Vercel (`imkon-hazel.vercel.app`) remains the
live production target and was **not touched**. Cloudflare is a new, parallel,
verified target.

---

## 0. Executive summary

- **Code is on GitHub**, non-destructively: pushed to a **new branch**
  `audit/full-remediation` (tip `baba9da`). `main` was **not** modified.
- **App is deployed to Cloudflare Workers** and verified live:
  **https://imkon.tnaimov2002.workers.dev**
- **Secret hygiene: clean.** No `.env`/key/secret was ever committed or exists in
  history; the production bundle contains **no** privileged secret.
- **Two items need your decision/action** (details in §7 OWNER ACTIONS):
  1. The GitHub branch **cannot be opened as a PR automatically** because it has
     *no common git history* with `main` (GitHub rejects the PR). Choose how to
     reconcile.
  2. Add the new Workers URL to **Supabase Auth** Site/Redirect URLs to enable
     redirect-based auth (OAuth / magic-link / email-confirm) on the new domain.

---

## 1. Important correction to the brief: this app is a **Vite SPA, not Next.js**

The directive specified deploying via the **OpenNext** adapter (`@opennextjs/cloudflare`).
OpenNext is a **Next.js-only** server adapter. IMKON's web app is a **Vite + React
SPA** (`apps/web`, `"build": "vite build"` → static `apps/web/dist`; `vercel.json`
has `framework: null` + SPA rewrite). OpenNext does not apply.

The correct, current, and strictly-**safer** path for a static SPA is
**Cloudflare Workers Static Assets** (verified against live Cloudflare docs):
serve `dist` as assets with a single-page-application fallback. This is simpler
than OpenNext, requires **no server runtime / `nodejs_compat`**, and — because
there is no server — **removes the entire class of runtime-secret exposure**. Per
the directive's "reversible best-practice → proceed and document" rule, this path
was taken and is documented here. No app feature was removed to fit the runtime.

---

## 2. Phase A — GitHub push (non-destructive)

### Secret hygiene (gate passed before any push)
| Check | Result |
|---|---|
| `.env` / `.env.local` / keys git-tracked? | **No** — only `.env.example` (placeholders) is tracked; `.gitignore` excludes the rest. |
| Any env/secret/key file **ever** in history? | **None** (full `git log --diff-filter=A` scan). |
| Hardcoded service-role / Eskiz / Cloudflare token in tracked source? | **None** (the only `service_role` hits are documentation warnings). |
| Real `.env` (CLOUDFLARE_API_TOKEN, SUPABASE_SERVICE_ROLE_KEY, AI keys) | Untracked + gitignored; **never** printed or committed. |
| Low-severity note | `apps/mobile/src/lib/supabase.ts` hardcodes a **public anon** fallback for a **stale, different** project ref (`lmqrbbfsavcteigdsqku`). Anon keys are public-by-design; not a leak. Optional cleanup in §7. |

### What was pushed
- Remote `origin` → `https://github.com/tnaimov2002/imkon.git`.
- Local branch `master` (33 commits: 58-feature audit remediation, P0 safety
  verification, emergency-response system, + this deploy config) pushed to a **new**
  remote branch **`audit/full-remediation`**. `main` untouched.
- Tip commit: `baba9da` *chore(deploy): add Cloudflare Workers static-assets config*.

### PR status — blocked by unrelated histories (decision required)
The local lineage and remote `main` (52 commits: Expo mobile, CI/CD, payments,
realtime, AI-safety tests) **share no common ancestor** — the local tree began as a
ZIP export of `main`, re-initialised as a fresh git repo. GitHub refuses to open a
PR across unrelated histories:

> `422 — The audit/full-remediation branch has no history in common with main.`

The branch is safely on GitHub for diffing/reference, but turning it into a
mergeable PR requires an owner decision (§7).

---

## 3. Phase B — Cloudflare Workers deployment

### Method: Workers Static Assets (assets-only Worker, no server runtime)
Committed, secret-free config (`wrangler.jsonc`):
```jsonc
{
  "name": "imkon",
  "compatibility_date": "2026-06-09",
  "assets": {
    "directory": "./apps/web/dist",
    "not_found_handling": "single-page-application"
  }
}
```
- `wrangler@^4.97.0` added as a dev dependency (pinned in `pnpm-lock.yaml`).
- Root scripts: `cf:deploy` (`build && wrangler deploy`), `cf:dev`.
- `apps/web/public/.assetsignore` (`*.map`) is copied into `dist` by Vite each
  build and tells wrangler to **exclude source maps** from the public upload
  (no secrets in maps, but they expose proprietary source). Build/Vercel unaffected.
- Auth: wrangler authenticates from `CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID`
  read from the untracked local `.env` (never printed; never committed).

### Result
| Field | Value |
|---|---|
| Live URL | **https://imkon.tnaimov2002.workers.dev** |
| Worker | `imkon` |
| Version ID | `f96389a4-156e-4f25-b763-d92a55d9e966` |
| Assets uploaded | 149 (source maps excluded) |

---

## 4. Runtime environment variables (names only — none are secrets)

A static SPA has **no server runtime on Cloudflare**, so **no runtime secrets are
provisioned on the Worker** (nothing to attach them to). The only configuration is
**build-time**, baked into the bundle by Vite:

| Variable | Where | Sensitivity |
|---|---|---|
| `VITE_SUPABASE_URL` | baked at build (from `apps/web/.env.local`) | public (project URL) |
| `VITE_SUPABASE_ANON_KEY` | baked at build | **public by design** (anon key; RLS enforces access) |

**Privileged keys never reach the browser bundle** — Vite only exposes
`VITE_`-prefixed vars. `SUPABASE_SERVICE_ROLE_KEY`, `ESKIZ_*`, `GROK/ANTHROPIC/OPENAI`
keys, and `CLOUDFLARE_*` stay server-side (Supabase Edge Functions) and were
**confirmed absent** from `dist` by a direct bundle scan (§6). The Supabase Edge
Functions (`emergency-dispatch`, analysis functions, etc.) remain on Supabase and
were **out of scope** / untouched.

---

## 5. Phase C — Supabase Auth & connectivity

- **Data connectivity: working.** `https://dlvcdapagepotuzwhzzr.supabase.co/auth/v1/health`
  → 200; the live app boots with the anon Supabase client and **0 console errors**
  (Supabase's data API accepts the anon key from any origin; RLS continues to enforce
  access — proven in `audit/P0_VERIFICATION_REPORT.md`).
- **Redirect-based auth needs one owner action.** OAuth (mygov-SSO), magic-link, and
  email-confirmation flows redirect back to the app's origin, so the new origin must be
  allow-listed in **Supabase → Authentication → URL Configuration**. This is platform
  config (GoTrue) and is **not** settable via SQL/migration or the available MCP tools
  → **owner action** (§7). **Email/password sign-in already works** without it.

---

## 6. Phase D — Verification evidence (redacted)

| # | Check | Result |
|---|---|---|
| V1 | `GET /` | **200**, `text/html`, `<title>IMKON …</title>`, `<div id="root">`, hashed entry script present |
| V2 | Deep route `GET /dashboard/crisis` | **200** — SPA fallback serves the app (client routing) |
| V3 | JS asset `GET /assets/index-*.js` | **200**, `text/javascript` |
| V4 | CSS asset `GET /assets/index-*.css` | **200** |
| V5 | Source map `GET /assets/index-*.js.map` | **excluded** — returns the `text/html` SPA fallback, not map JSON (confirmed by content-type + body) |
| V6 | Bundle secret scan (`service_role`/Eskiz/AI keys/CF token/stale ref) | **clean** — only the public anon key for the correct project (`dlvcdapagepotuzwhzzr`); JWT-decode found **no** service-role token baked |
| V7 | Headless browser boot of live URL | **React mounted**, real landing page rendered (skip-link, nav, language switcher, login/register, hero), **0 real console errors** |
| V8 | Supabase reachability | `auth/v1/health` → **200** |
| V9 | **Vercel still live & untouched** | `imkon-hazel.vercel.app` → **200** |

**Not verifiable headlessly (owner step):** the authenticated render of
`/dashboard/crisis` (Tier-0 call-first numbers) on the *live* origin requires a real
login — the P0/emergency test users were deleted to zero residue, and live auth needs
the Supabase redirect URL (§7). The crisis route loads (V2) and its chunk deployed
successfully; functional render is the same bundle proven booting in V7.

---

## 7. OWNER ACTIONS

### A. GitHub — choose how to reconcile the branch (PR is blocked by unrelated histories)
The work is on `audit/full-remediation`; `main` is untouched. Pick one:

1. **Keep as a reference branch** (no further action). Diff locally:
   `git fetch origin && git diff origin/main origin/audit/full-remediation`.
2. **Make the remediated lineage the new `main`** *(destructive to main's history —
   only if local is your source of truth)*. Safe sequence (back up first):
   ```
   git push origin origin/main:refs/heads/main-legacy-backup   # preserve current main
   git push --force-with-lease origin audit/full-remediation:main
   ```
3. **One-time unrelated-history merge you drive** (keeps both lineages; expect many
   conflicts to resolve by hand):
   ```
   git checkout main && git merge --allow-unrelated-histories audit/full-remediation
   ```
   This was **not** done automatically — it is a large, judgement-heavy reconciliation.

### B. Supabase Auth — enable redirect auth on the new domain
Supabase Dashboard → **Authentication → URL Configuration**:
- **Site URL** (or additional): `https://imkon.tnaimov2002.workers.dev`
- **Redirect URLs**: add `https://imkon.tnaimov2002.workers.dev/**`
(Without this, email/password works but OAuth/magic-link/email-confirm fail on the
Workers domain. Vercel's existing URLs are unaffected.)

### C. Optional
- **Custom domain:** map an IMKON domain via Workers → the `imkon` Worker → Custom
  Domains (then add that URL to Supabase Auth too).
- **Continuous deploy:** connect the GitHub repo via **Cloudflare Workers Builds**, or
  a **GitHub Actions** workflow running `wrangler deploy` with `CLOUDFLARE_API_TOKEN` /
  `CLOUDFLARE_ACCOUNT_ID` stored as **GitHub Actions secrets** (never in the workflow file).
- **Secret rotation:** **none required** — no secret was exposed. (Optional hygiene:
  drop the hardcoded stale anon-key fallback in `apps/mobile/src/lib/supabase.ts`.)
- **Performance follow-up:** the main entry chunk is ~2.1 MB (609 KB gzip). Consider
  route-level code-splitting / `manualChunks` to cut first-load JS.

---

## 8. Definition of Done

- [x] Secret hygiene verified: secrets gitignored, untracked, absent from history.
- [x] Code pushed to `github.com/tnaimov2002/imkon` on a **new branch**; `main` not
  force-pushed/overwritten. *(PR auto-creation blocked by unrelated histories →
  owner decision in §7A.)*
- [x] App deployed to **Cloudflare Workers** (Static Assets; correct path for a Vite
  SPA — OpenNext is Next-only and inapplicable). Valid `compatibility_date`; no
  server runtime, so `nodejs_compat` is N/A.
- [x] No runtime secrets on the Worker; nothing secret committed; bundle scan clean.
- [~] Supabase Auth Site/Redirect URLs — **flagged with exact values** (§7B); not
  settable via available tooling.
- [x] Deployed URL verified: loads, SPA routing, assets, app boots with 0 console
  errors, Supabase reachable.
- [x] **Vercel deployment still live and untouched**; zero regressions; nothing deleted.
- [x] This report delivered with the live URL and OWNER ACTIONS.

**Bottom line:** IMKON now runs on Cloudflare Workers at
**https://imkon.tnaimov2002.workers.dev** — secret-free, verified booting, with Vercel
still live as the fallback. Two owner decisions remain: how to reconcile the GitHub
branch (PR is blocked by unrelated histories), and adding the new origin to Supabase
Auth for redirect-based sign-in.
