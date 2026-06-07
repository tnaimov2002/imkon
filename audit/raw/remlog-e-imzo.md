# Remediation Log — e-imzo (P0 trust-critical e-signature)

Route: `/dashboard/e-imzo`. Namespace: `e-imzo` (4 locales filled, 138 keys each,
full parity). The single 359-line mock file was rewritten into a real, modular,
honest implementation.

## Files

NEW (feature folder):
- `apps/web/src/features/e-imzo/eimzoApi.ts` — service layer (reads/writes/SHA-256/
  invoke/signed-URL/verify; zod schemas; explicit user_id filtering as defence
  while RLS is off).
- `apps/web/src/features/e-imzo/CertificateManagement.tsx`
- `apps/web/src/features/e-imzo/AddCertificateDialog.tsx`
- `apps/web/src/features/e-imzo/SigningFlow.tsx`
- `apps/web/src/features/e-imzo/DocumentVault.tsx`
- `apps/web/src/features/e-imzo/PublicVerification.tsx`

REWRITTEN:
- `apps/web/src/features/e-imzo/EImzoPage.tsx` — now a thin orchestrator (same
  export name + route preserved).

NEW (edge function, unique name):
- `supabase/functions/eimzo-sign/index.ts` — real flow shape; honest
  `configured:false` when government secrets absent; persists attempt + audit row.

i18n (4 locales, were `{}` skeletons):
- `packages/i18n/src/locales/{uz,uz-cyrl,ru,en}/e-imzo.json`

Audit deliverables:
- `audit/raw/shared-requests-e-imzo.md`
- `audit/raw/remlog-e-imzo.md` (this file)

---

## Findings → resolution

### P0 — MOCK_CERTIFICATES (was EImzoPage.tsx:16)
BEFORE: hardcoded inline "Faol" cloud certificate the user does not own.
AFTER: `CertificateManagement.tsx` reads `doc_certificates` per-user
(`getCertificates(user.id)` filtered `cert_type='eimzo'`), with loading skeleton,
error+retry, and honest empty state "no certificates linked yet"
(`certificates.empty`). Real add/remove. → `CertificateManagement.tsx:55-115`,
`eimzoApi.ts:getCertificates`.

### P0 — MOCK_DOCUMENTS with fake SHA256 (was EImzoPage.tsx:31)
BEFORE: 5 fabricated "fully_signed" legal docs with fake hashes (`SHA256:a1b2c3d4…`).
AFTER: `DocumentVault.tsx` reads the user's real `doc_user_forms`
(`submission_method='eimzo'`), extracting the persisted signature attachment;
real status badges, real recorded SHA-256 (revealable), real signed timestamp.
Loading/error/empty states. No fabricated hashes anywhere. →
`DocumentVault.tsx`, `eimzoApi.ts:getSignedDocuments / toSignedDocument`.

### P0 — Counterfeit signing wizard (was EImzoPage.tsx:99)
BEFORE: `useState(step)` wizard; step 2 fake spinner + "Davom etish (demo)".
AFTER: `SigningFlow.tsx` real pipeline: (0) pick + upload file → REAL SHA-256 via
`crypto.subtle` (`sha256File`), (1) select a real certificate, (2) invoke the
`eimzo-sign` edge function, (3) HONEST result. No demo button. →
`SigningFlow.tsx`, `eimzoApi.ts:uploadSignDocument / requestSignature`.

### P0 — Fake "Muvaffaqiyatli imzolandi!" + hardcoded `SHA256:q7r8s9…` (was :173-181)
BEFORE: hardcoded fake hash + client `new Date()` claimed a successful legal signature.
AFTER: `ResultView` renders ONLY real facts — the actual computed document hash,
a status badge, and the server timestamp when present. When the government service
is not configured it shows "Imzo davlat akkreditatsiyasini kutmoqda" / "pending
government accreditation" (`signing.pendingTitle/pendingBody`) — never a fake
"signed". 'signed' appears only when `result.configured && status==='signed'`
from the real edge response. → `SigningFlow.tsx:ResultView`. Fake hash removed.

### P0 — Dead Download/QR buttons post-sign + per-row (was :186, :249-251)
BEFORE: handler-less buttons on a legal vault.
AFTER: Download uses a real short-lived signed URL
(`getSignedDocumentUrl` → `createSignedUrl`, private bucket, never getPublicUrl);
the "show hash" toggle reveals the real SHA-256; QR is honestly removed from the
result screen (replaced by "new document"); public QR scan is honestly labeled
"coming soon" (disabled, aria-disabled) rather than a fake "demo verify". →
`DocumentVault.tsx:handleDownload`, `PublicVerification.tsx`.

### P1 — Dead "Qo'shish" / "Sertifikat qo'shish" (was :52, :89)
BEFORE: no onClick.
AFTER: open `AddCertificateDialog` — react-hook-form + zod
(`addCertificateSchema`), auth guard, persists a real `doc_certificates` row with
`verified=false` and an honest "unverified" badge + note. Loading + success/error
toasts. → `AddCertificateDialog.tsx`, `CertificateManagement.tsx`,
`eimzoApi.ts:addCertificate`.

### P1 — Fake upload (no input) + step advances without a file (was :132, :134)
BEFORE: dashed dropzone with no `<input>`; "Keyingi" advanced regardless.
AFTER: real hidden `<input type=file accept=.pdf,.doc,.docx,.xml>`,
`validateSignFile` (type + 25 MB cap + non-empty), upload to owner-scoped bucket;
"Next" is `disabled` until a file is uploaded. → `SigningFlow.tsx` step 0,
`eimzoApi.ts:validateSignFile / MAX_SIGN_FILE_SIZE`.

### P1 — Non-functional public verification (was :280, :287, :293)
BEFORE: handler-less QR + hash inputs verified nothing.
AFTER: `PublicVerification.tsx` real hash lookup (`verifyByHash` →
`doc_user_forms.attachments @> [{kind,document_hash}]`), `normalizeHashInput`
(strips "SHA256:" prefix/whitespace, validates 64-hex), with loading, found,
honest not-found, and error states announced via aria-live. → `PublicVerification.tsx`,
`eimzoApi.ts:verifyByHash`.

### P2 — DocumentVault: no loading/error/empty (was :199)
AFTER: explicit skeletons, error+retry, genuine empty state. → `DocumentVault.tsx`.

### P2 — Unlabeled SHA256 input (was :287)
AFTER: `Input` with `label={t('verify.hashInputLabel')}` (visually hidden via
hideLabel but exposed to AT), proper error association. → `PublicVerification.tsx`.

### P2 — Unnamed icon-only buttons (was :249-251, :186-187)
AFTER: every icon-only `Button` has `size="icon"` (44px) + `aria-label`
(viewHash/download/qr); all decorative icons `aria-hidden`. → `DocumentVault.tsx`.

### P2 — No aria-live on signing status (was :161)
AFTER: signing step + result wrapped in `role="status" aria-live="polite"`; a
hidden flow-level aria-live region announces uploading/submitting; step list uses
`<ol>` + `aria-current="step"` and a number/check (non-color) cue. →
`SigningFlow.tsx`.

### P3 — Color-only step cue + no reduced-motion (was :117, :163)
AFTER: steps convey state via number → check glyph + aria-current (not color
alone); the spinner uses `motion-safe:animate-spin` (respects
prefers-reduced-motion). → `SigningFlow.tsx`.

### P3 — useTranslation unused; all strings hardcoded uz (was :304 + everywhere)
AFTER: every user-facing string uses `t()` from the `e-imzo` namespace; 4 locale
files filled (uz, uz-cyrl Cyrillic transliteration, ru + en real translations),
138 keys each, verified key-parity. → all components + `locales/*/e-imzo.json`.

### P3 — Dead lucide imports (was :1)
AFTER: each small component imports only the icons it uses; no unused imports
(eslint clean). → all components.

---

## Honesty guarantees (no fabrication)
- No fake signature, hash, certificate, or "signed" state is ever rendered.
- The only SHA-256 shown is the REAL `crypto.subtle.digest` of the uploaded bytes.
- When `EIMZO_API_KEY`/`EIMZO_API_URL` are unset, the edge function returns
  `configured:false` and the UI shows an honest "pending government accreditation".
- New certificates are always `verified=false` (honest "unverified" badge) — no
  client may assert a verified PKI cert.

## Verification
- `pnpm -F @imkon/web type-check`: ZERO errors in any e-imzo/eimzo file (confirmed
  by filtering tsc output). The overall run still exits non-zero ONLY due to
  pre-existing/concurrent errors in `documents/` and `employment/` (other agents'
  in-flight folders) — none are in this feature's ownership.
- `pnpm -F @imkon/web exec eslint src/features/e-imzo/**`: clean (0 problems).
- All 4 locale JSONs parse and have identical 138-key structure.

## Open items (see shared-requests-e-imzo.md)
1. CRITICAL: enable RLS + owner policies on `doc_certificates` / `doc_user_forms`
   (currently DISABLED live). Client filters by user_id defensively meanwhile, but
   that is NOT sufficient — RLS must be enabled server-side.
2. Deploy `eimzo-sign` edge function (verify_jwt=true); set government secrets
   `EIMZO_API_KEY` / `EIMZO_API_URL` when accreditation is granted.
3. Provision a dedicated private `user-documents` bucket (uploads use owner-scoped
   `cv-files/${uid}/eimzo/` until then).
4. Optional `verify_eimzo_hash` SECURITY DEFINER RPC for truly public (cross-user,
   unauthenticated) verification once RLS is on.
5. Optional `log_audit_event` RPC for client-side audit of cert add/remove (signing
   audit already covered server-side by the edge function).
