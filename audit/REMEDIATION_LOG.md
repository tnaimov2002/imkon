# IMKON — Remediation Log

> Every fix and enhancement, with before/after. Newest batches at the bottom.
> Severity refs point to `audit/AUDIT_FINDINGS.md` and `audit/SUPABASE_AUDIT.md`.

## Batch 0 — Shared infrastructure (2026-06-07)

### DB (migrations, all additive/reversible — see SUPABASE_AUDIT.md §4 for verification)
| Fix | Before | After |
|---|---|---|
| `secure_views_security_invoker_and_grants` | 24 public bridge views (emp_*/hlth_*/soc_*) were SECURITY DEFINER with no user filter → any authenticated user could read all users' medical documents, CVs, assistance requests | Views run as invoker; base-table RLS applies; 8 missing SELECT grants added so legitimate flows keep working. Advisors: 24 ERROR → 0 |
| `pin_function_search_paths` | 26 SECURITY DEFINER RPCs with mutable search_path | Pinned to `public, extensions, pg_temp` (today's effective value — zero behavior change) |
| `rls_audit_partition_and_volunteer_references_policies` | `audit.log_2026` RLS off; `volunteer_references` RLS-on/zero-policies (dead) | RLS on partition; 3 scoped policies added |
| `revoke_anon_user_rpcs_and_audit_partition_policy` | 31 user-scoped RPCs executable by `anon` | Revoked (catalog RPCs keep anon for pre-login browsing) |
| `scope_pii_select_policies_add_safe_profile_rpc` | `identity.users` + `public.user_profiles` PII (DOB, phone, **disability_category**, address) readable by every authenticated user | Broad SELECT policies dropped (self-scoped policies already existed); column-safe `get_public_profiles(uuid[])` RPC added for directory needs |
| `handle_new_user_also_creates_public_profile` | Signup created `identity.users` but never `public.user_profiles` (profile pages read it; 15 users / 0 profiles) | Trigger extended (additive INSERT, `ON CONFLICT DO NOTHING`); 15 existing users backfilled → 15/15 |
| `create_public_notifications_for_realtime_bell` | `public.notifications` didn't exist; NotificationBell (every dashboard page) silently empty | Table + user-scoped RLS + indexes + realtime publication + REPLICA IDENTITY FULL |

### Data incident (logged for transparency)
Seed run duplicated rows in 6 public catalog tables (`list_tables` row counts are planner estimates and showed 0 while data existed; tables lack unique constraints so `ON CONFLICT` couldn't dedupe). Duplicates identified via `created_at` window / exact-match and removed same-session. **Final counts verified identical to pre-run state.**

### Web (code)
| File | Before | After |
|---|---|---|
| `packages/ui/package.json`, `packages/i18n/package.json`, `packages/voice-first/package.json` | No `@types/react` declared → pnpm resolved the mobile graph's `@types/react@19.1.17` for shared-package compilation | `@types/react@^18.3.12` devDependency added (additive) |
| `apps/web/tsconfig.json` | `lucide-react`/`react-router` d.ts resolved react types from the pnpm virtual-store fallback (v19) → 500+ cascading JSX errors | `paths` pin: `react`, `react/jsx-runtime`, `react-dom` → app-local @types (web-scoped, additive) |
| typecheck status | 500+ errors (all JSX/ReactNode noise) | 82 real errors remain → dispatched to build-error-resolver (in flight) |

### Assumptions / decisions logged
- `useSupabaseQuery`'s ignored `schema` option is **left as-is at runtime** for now: honoring it would turn silently-wrong-but-rendering queries into hard PGRST106 errors (a visible regression). The 3 known `.schema('identity')` call sites will be repointed to `public.user_profiles`/RPCs in their feature batches.
- `useRealtimeChat` / `useRealtimeForum` are exported but unconsumed — left intact (additive-only); their backing tables (`chat_messages`, forum comments) will be created when a feature batch wires them.
- Owner actions flagged, not performed: enable Auth leaked-password protection (dashboard toggle); review `campaign-documents` bucket read-scope; `course-assets` instructor-role check.
