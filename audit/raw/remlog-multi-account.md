# Remediation log — multi-account

Route: `/dashboard/multi-account`
Namespace: `multi-account` (i18n: uz, uz-cyrl, ru, en — 172 keys each, parity verified)
Live DB: `public.account_delegations`, `public.family_members`, `public.ent_tenant_users`,
`public.id_user_roles` + `public.id_roles`, `public.notifications` (audit surface).

## Architecture (new files)

- `lib/multiAccountApi.ts` — typed real data layer: both-direction delegation reads,
  family/tenant/role reads (roles joined client-side), create/revoke/decide mutations,
  `recordAuditEvent`/`fetchAuditEvents` (notifications type 'system'),
  `reauthenticateWithPassword` (signInWithPassword identity check), `isSensitiveScope`,
  `backendMissing` feature-detect on every call.
- `components/`: AccountSwitcher, RelationshipsSection, IncomingDelegationsSection,
  AddRelationshipDialog, ReauthDialog, BusinessMembersSection, FamilyMembersSection,
  RolesSection, PermissionsMatrix, LegacyPlanningSection, AuditLogSection.
- `MultiAccountPage.tsx` — rewritten orchestrator (export name preserved → route intact).

## Findings → before → after

### F1 (P1, line 38) MOCK_RELATIONSHIPS hardcoded array
- Before: `MOCK_RELATIONSHIPS` constant rendered as the primary relationship data.
- After: removed. `RelationshipsSection` reads outgoing rows from
  `account_delegations` (grantor_id = me) via `fetchOutgoingDelegations`; skeleton /
  error-retry / empty / pending-config states.

### F2 (P1, line 43) MOCK_DELEGATIONS fake medical consent request
- Before: hardcoded "Dr. Karimova" pending medical-access request.
- After: removed. `IncomingDelegationsSection` reads real incoming rows
  (grantee_id = me) via `fetchIncomingDelegations`; no fabricated consent ever.

### F3 (P2, line 47) SWITCH_HISTORY fake activity
- Before: hardcoded `SWITCH_HISTORY` array ("2 soat oldin", …).
- After: removed. Context switches are recorded to `notifications` (type 'system')
  via `recordAuditEvent` and surfaced honestly in `AuditLogSection`.

### F4 (P1, line 217) "Qabul qilish" (Accept) had no onClick
- Before: dead primary button on a medical-access request.
- After: real `decideDelegation(id,'accepted')` (RLS-permitted), behind a
  confirmation Dialog; medical/financial/full additionally require a real re-auth
  (ReauthDialog → signInWithPassword) before the grant is written. Toasts on
  success/error.

### F5 (P1, line 218) "Rad etish" (Decline) had no onClick
- Before: dead button.
- After: real `decideDelegation(id,'declined')` with confirmation Dialog + toast.

### F6 (P1, line 250) Business "Qo'shish" (Add member) dead button
- Before: dead button implying member add.
- After: replaced with honest instruction (admin/portal-managed) — no fabricated
  add flow. `BusinessMembersSection` shows real tenant memberships + co-members.

### F7 (P2, line 233) Fake org members (@company.uz)
- Before: hardcoded `roles` array of fake members.
- After: removed. Real `ent_tenant_users` for the user's tenants + co-members,
  with loading/error/empty/pending-config states (members shown by short id; see
  shared-requests item 2 re: name resolution).

### F8 (P1, line 291) "Aloqa qo'shish" legacy-contact dead button
### F9 (P1, line 296) "Sozlash" memorial dead button
### F10 (P1, line 301) "Belgilash" data-disposition dead button
- Before: three dead buttons claiming estate actions.
- After: `LegacyPlanningSection` honestly explains the three concerns and links
  in-app to `/dashboard/estate` (real route) where they are actually managed.

### F11 (P1, line 434) Four "add relationship" cards were dead <button>s
- Before: card cluster (child / guardian / caregiver / business) mutated nothing.
- After: each card opens `AddRelationshipDialog` (RHF + zod) preset to its
  relationship; submitting inserts a real `pending` `account_delegations` row via
  `createDelegation`. Scope picker shows plain-language consequence text; sensitive
  scopes show a re-auth warning. Validation + toasts + pending-config handling.

### F12 (P2, line 113/132) Account switcher was a cosmetic local label
- Before: `setActiveAccount` only changed a header string; never persisted/audited.
- After: real account-context state lifted to the page; managed accounts are the
  user's ACCEPTED incoming delegations (genuine grants). Switching records an
  honest audit entry in `notifications` and the banner states explicitly that
  switching changes the view only and grants no new permission.

### F13 (P2, line 471) Fake audit log entries
- Before: hardcoded access events ("Profil ko'rildi" by Zulfiya, …).
- After: `AuditLogSection` reads `notifications` (type 'system') for the user;
  empty log → honest empty state. An info note explains what the log records.
  (audit.* not PostgREST-exposed — see shared-requests item 1.)

### F14 (P3, line 311) PermissionsMatrix presented as live policy
- Before: static boolean table styled like live policy, no sourcing.
- After: `PermissionsMatrix` reflects the honest scope→action mapping the backend
  enforces and carries an explicit "informational guide" note. Proper table
  semantics (scope="col"/"row", caption).

### F15 (C, line 1) No data layer / no states
- Before: zero Supabase usage; everything synchronous from constants.
- After: every section uses `multiAccountApi` with explicit loading (Skeleton),
  error-with-retry, empty, and pending-configuration states.

### F16 (P3, line 379) useTranslation imported but unused; hardcoded Uzbek
- Before: `t` destructured but never used; all strings hardcoded Uzbek.
- After: all user-facing strings via `useTranslation('multi-account')`; 4 locales
  populated (uz, uz-cyrl, ru, en) with real translations, 172-key parity.

### F17 (P2, line 217) No confirmation / re-auth for consequential actions
- Before: accept/decline/switch had no confirmation.
- After: revoke + accept/decline gated by confirmation Dialog; medical/financial/full
  accept additionally gated by password re-auth before the write.

### F18 (P2, line 105) Impersonation banner not announced to AT
- Before: amber banner appeared with no aria-live/role.
- After: banner wrapped in `aria-live="assertive"` + `role="alert"`; the security-
  relevant context change is announced.

### F19 (P2, line 360) Permissions matrix color/icon-only
- Before: green check / red X with no text alternative.
- After: each cell is `role="img"` with a full aria-label
  ("<action> — <scope>: Allowed/Not allowed") plus visually-hidden text; icons
  aria-hidden; allow=check, deny=neutral minus (not color-only).

### F20 (P3, line 478) Audit-row icons decorative & icon-only
- Before: bare lucide icons, no aria-hidden, type conveyed only by icon.
- After: icons aria-hidden; event type/detail conveyed in visible + accessible
  title/body text; timestamp uses `<time dateTime>`.

### F21 (P3, line 6/79) Dead imports + unused isOpen state
- Before: many unused icon imports; `isOpen/setIsOpen` declared, never used.
- After: full rewrite; only used imports remain (ESLint clean, no unused vars).

## Verification

- Type-check (`tsc --noEmit`): zero errors in any `multi-account` file. (Pre-existing
  errors exist only in other agents' folders — premium, services-marketplace,
  marketplace, enterprise, etc. — none introduced by this work.)
- ESLint on `src/features/multi-account/**/*.{ts,tsx}`: 0 errors, 0 warnings.
- i18n: 4 locales parse; 172 keys each; parity confirmed by script.
- Additive-only: `MultiAccountPage` export + route preserved; no working
  exports/routes/files deleted.

## Honest gaps (see shared-requests-multi-account.md)

1. No PostgREST audit surface → notifications used as honest mirror.
2. No public user-name-by-id resolution → ids shown for counterparties/members.
3. Pending email-only invites need server-side grantee_id linking + expiry job
   to be fully visible/end-to-end.
4. ent_tenant_users / id_user_roles / id_roles have RLS disabled (reference tables).
