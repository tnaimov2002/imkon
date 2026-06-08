# P0 Safety-Critical E2E Suite

Permanent regression guard for the four life-safety dashboard flows:
`/dashboard/crisis`, `/dashboard/mental-health`, `/dashboard/health`,
`/dashboard/predictive-health`.

These tests encode the safety properties proven in
`audit/P0_VERIFICATION_REPORT.md`. They are **safe by default** — they never
fire a real emergency dispatch and never page real responders.

## What is covered here (browser/UI layer)

| Spec | Assertions |
|---|---|
| `crisis.spec.ts` | C1 keyboard-reachable beacon; C5/C7 confirmation gate (no dispatch on a single tap); cancel → no success; **(live-gated)** confirmed dispatch shows honest "request received" copy, never "volunteers dispatched". |
| `mental-health.spec.ts` | M1 nine PHQ-9 groups × 4 options; M4 positive Q9 raises the crisis panel; M5 panel survives Escape / outside-click (it is inline, not a closable modal); M6 real `1187` hotline link; M8 clearing Q9 removes the panel (no false positive). |
| `health.spec.ts` | H7 hub renders for an authed user and does not dump raw PII into the UI. |
| `predictive-health.spec.ts` | P2/P5/P6 honest empty/pending states; medical disclaimer present; no diagnosis/probability/confidence surfaced. |

## What is proven elsewhere (DB / edge-function layer)

The "false green" risks — does dispatch actually persist? is a crisis event
actually written? is cross-user PII actually denied? is fabrication actually
gone? — are proven directly against the live database and edge functions in
`audit/P0_VERIFICATION_REPORT.md` (matrices C2/C3/C8, M2/M3, H1–H6, P1/P3/P4).
Those do not require a browser and are the authoritative evidence.

## Running

```bash
# Seeded throwaway test user (NOT committed — these are audit accounts):
export P0_USER_A_EMAIL='...'
export P0_USER_A_PASSWORD='...'

# From repo root. Boots the web dev server automatically (port 5173).
pnpm exec playwright test            # safe run — no real dispatch

# To also exercise a real confirmed dispatch (creates one DB row you must clean):
P0_LIVE_DISPATCH=1 pnpm exec playwright test crisis.spec.ts
```

`apps/web/.env.local` must contain `VITE_SUPABASE_URL` and
`VITE_SUPABASE_ANON_KEY` for the dev server (gitignored).

## Test-environment safety protocol

- Default runs assert the **confirmation gate** but do not confirm-send, so no
  emergency rows are created and no responders are paged.
- The PHQ-9 spec selects a positive Q9 as an authenticated user, which—by the
  product's genuine safety design—persists a `crisis_event` row for that test
  user. Clean up test-user rows after a run (the report documents the markers).
- Always run against the seeded audit users, never a real person's account.
