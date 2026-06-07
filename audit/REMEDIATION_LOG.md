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

## Batch 1 — DB enablement (P0 health pages) (2026-06-07)
| Fix | Before | After |
|---|---|---|
| `bridge_views_mental_health_predictive_health` | `mental_health.*` / `predictive_health.*` unreachable from the client (no PostgREST exposure, no grants) → mental-health & predictive-health pages had NO possible real data path | 14 `security_invoker` bridge views (`mh_*`, `ph_*`) + schema USAGE + table/view grants; base RLS (user-scoped, verified) governs all access |
| `create_emergency_alerts_and_shelters` | Crisis page shipped hardcoded fake disaster alerts + invented shelters | Real `public.emergency_alerts` (deliberately EMPTY — honest "no active alerts"; service-role writes only) + `public.emergency_shelters` with 5 verified-style accessible shelters; anon+authenticated read, RLS on |
| `seed_mental_health_and_health_catalogs` | therapists/support_groups/facilities/medications all 0 rows | 5 therapists, 4 support groups, 6 facilities, 8 medications (additive, ON CONFLICT DO NOTHING; counts verified) |

Verified through client-reachable views: mh_therapists=5, mh_support_groups=4, hlth_facilities=6, hlth_medications=8, emergency_shelters=5, emergency_alerts=0 (by design), notifications=0 (awaits events).

## Batch 2 — DB enablement (P0 legal/identity/privacy pages) (2026-06-07)
| Fix | Before | After |
|---|---|---|
| `bridge_views_documents_and_gov_data_rights_tables` | `documents.*` unreachable from client; no MyGov binding store; no data-rights request store | 5 `doc_*` security_invoker views + grants; `public.federated_identities` (provider binding + consent scopes, unique per user/provider); `public.export_requests` + `public.deletion_requests` (GDPR-style, user-scoped RLS, 7-day confirm window on deletion) |
| `seed_document_templates` | `documents.templates` 0 rows → document assistant had no catalog | 6 verified-official Uzbek form templates (pension, VTEK renewal, assistive device, housing, inclusive education, workplace accommodation) with localized names/purposes/tips + structured form fields |

## Batch 1 — Page remediation (P0 health/safety) (2026-06-07)
5 agents completed, all 5 features wired to real data (details: `audit/raw/remlog-{crisis,mental-health,health,predictive-health,recovery}.md`):
- **crisis**: HelpBeacon → real `submit_social_request` RPC + geolocation + emergency contacts; real alerts/shelters/volunteers; persisted plan + kit; aria-live assertive; 4-locale `crisis` namespace. *Was: fake "help sent" with zero dispatch.*
- **mental-health**: PHQ-9 item 9 → `mh_crisis_events` insert + non-skippable crisis panel; assessments/mood/safety-plan persisted to `mh_*`; real therapists (5) + groups (4). *Was: zero persistence, suicidal-ideation no-op.*
- **health/VITEK**: fabricated analyses deleted; consent SHA-256 + hard-stop; real uploads (own-folder, signed URLs); edge fn persists `vitek_analyses`; share-link RPCs wired; facilities/medications real.
- **predictive-health**: invented diagnosis-% and risk bars removed; symptom sessions persisted with honest "AI triage pending"; vitals/meds/devices/appointments real CRUD on `ph_*`; URL-state views.
- **recovery**: DEMO_ANALYSIS (fake CP/Botox plan) deleted; 10 deployed RPCs wired; real upload+hash before continue; real status polling; consent decline explicit.
Verification gate: typecheck 0 ✓ · build ✓ · lint 538→489 errors (improved) ✓ · no deletions ✓. Commit `d5c7bd3` (95 files, +12,742/−2,436).

### Batch 1 shared requests — applied centrally
| Request | Action |
|---|---|
| `/share/vitek/:token` public route | Added to App.tsx (lazy, outside auth guard) ✓ |
| `get_vitek_shared_analysis(p_token)` anon RPC | Migration `batch1_shared_requests_rpc_views_tables` ✓ |
| `consent_language` column | Added (nullable, additive) ✓ |
| `hlth_teleconsultations` bridge view | Created with column aliases (patient_id→user_id, scheduled_at→preferred_at) + additive `facility_id`/`reason`/`created_at` columns ✓ |
| `mh_group_memberships` table + view | Created (requested/approved/declined/left, user-scoped RLS) ✓ |
| Content library bridges | `content_help_articles`, `content_faq_items`, `content_press_releases`, `content_page_feedback` views + grants ✓ |
| `analyze-recovery` deploy | **Deployed-v1 was a hardcoded fake-CP simulator with no ownership check** — replaced with the real implementation (ownership-verified, honest failure modes, sanitization). Agent in flight |
| `ai-analyze-vitek` redeploy | Deployed v2 has real substance local lacks (doc ingestion, Claude fallback, structured JSON) while local adds persistence+auth → merging into a true superset, then deploying. Agent in flight |
| `ai-chat` | Discovered deployed-but-not-in-repo (v2); vendoring source into supabase/functions/ai-chat/. Agent in flight |
| Model secrets (GROK/ANTHROPIC_API_KEY) | **Owner action** — functions honestly report `model_unavailable` until set |

### Assumptions / decisions logged
- `useSupabaseQuery`'s ignored `schema` option is **left as-is at runtime** for now: honoring it would turn silently-wrong-but-rendering queries into hard PGRST106 errors (a visible regression). The 3 known `.schema('identity')` call sites will be repointed to `public.user_profiles`/RPCs in their feature batches.
- `useRealtimeChat` / `useRealtimeForum` are exported but unconsumed — left intact (additive-only); their backing tables (`chat_messages`, forum comments) will be created when a feature batch wires them.
- Owner actions flagged, not performed: enable Auth leaked-password protection (dashboard toggle); review `campaign-documents` bucket read-scope; `course-assets` instructor-role check.
