# Shared Requests — predictive-health

Route: `/dashboard/predictive-health` · i18n namespace: `predictive-health` (already registered in `packages/i18n/src/index.ts`, no index edit needed).
Project: `dlvcdapagepotuzwhzzr`.

The feature was wired to the 7 public `ph_*` bridge views (security_invoker=true, updatable_bits=28 → INSERT/UPDATE/DELETE all work, RLS `auth.uid()=user_id` enforced on the underlying `predictive_health.*` tables). No DB change was required for the core CRUD. The items below are NOT blocking — the feature degrades honestly without them.

## 1. AI symptom triage model (external integration — needs credentials)
`SymptomChecker` now PERSISTS each reported session to `ph_symptom_sessions` with
`severity_assessment='pending'` and `ai_results=null`, and surfaces an HONEST
"AI triage pending configuration" state (role="status"). It never fabricates a
diagnosis or probability.

Request: deploy an edge function (e.g. `ph-symptom-triage`) that:
- accepts `{ session_id }` (or `body_part` + `selected_symptoms`),
- calls the medical-triage model,
- writes `ai_results` jsonb + `severity_assessment` back to the row,
- returns a triage status.
The frontend already stores the unprocessed session and will display real results once `ai_results` is non-null (small follow-up render branch can be added then). Until deployed, the pending state is correct and safe.

## 2. Risk assessment producer (model/edge function)
`HealthRiskScore` now renders ONLY from real `ph_risk_assessments` rows
(`overall_score`, `category_scores` jsonb, `recommendations[]`), with an honest
"no assessments yet" empty state. All fabricated per-disease percentages were removed.

Request: a server-side producer (edge function or scheduled job) that computes a
real `risk_assessments` row from the user's vitals/medical history and inserts it.
No client change needed to consume it — the screen reads the latest row.

## 3. Wearable live-sync integration (external SDK/credentials)
`WearableSync` registers devices into `ph_wearable_devices` with
`connection_status='pending'`, `battery_level=null`, `last_sync_at=null`, and shows
"sync integration pending" — never fake battery/last-sync data.

Request: a sync service (Web Bluetooth bridge or vendor cloud webhook) that updates
`connection_status`, `battery_level`, `last_sync_at`, and writes
`ph_vital_records` rows with `source='wearable'` + `device_id`. The dashboard already
renders wearable-sourced vitals identically to manual ones.

## 4. Provider directory (optional, nice-to-have)
`AppointmentScheduler` lets the user free-type doctor/specialty/location and books
into `ph_appointments`. There is no provider/facility directory table scoped to
predictive_health, so booking is self-entered.

Request (optional): expose a read-only providers view (or reuse `hlth_facilities`)
so users can pick from a real directory instead of typing. The booking write path is
already real and would just gain a picker.

## Notes
- No migrations were touched (DB managed centrally).
- No routes/App.tsx/shared hooks/components were modified.
- Screen state moved to the `view` URL search param (linkable, back-button works);
  this is internal to the feature and required no router config change.
