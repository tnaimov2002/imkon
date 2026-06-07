/**
 * Predictive Health — shared row types for the public `ph_*` bridge views.
 *
 * These mirror the security_invoker, RLS-scoped views over the
 * predictive_health.* tables (see migration 202604220000900). All rows are
 * scoped to auth.uid() = user_id by RLS, so client code filters by user_id and
 * never sees other users' data.
 */

export type VitalType =
  | 'heart_rate'
  | 'blood_pressure'
  | 'oxygen'
  | 'temperature'
  | 'weight'
  | 'glucose';

export interface VitalRecord {
  id: string;
  user_id: string;
  vital_type: string;
  value: number;
  unit: string;
  secondary_value: number | null;
  source: string | null;
  device_id: string | null;
  recorded_at: string;
}

export interface SymptomSession {
  id: string;
  user_id: string;
  body_part: string | null;
  selected_symptoms: string[] | null;
  ai_results: Record<string, unknown> | null;
  severity_assessment: string | null;
  created_at: string;
}

export interface Medication {
  id: string;
  user_id: string;
  name: string;
  dosage: string | null;
  frequency: string | null;
  schedule_times: string[] | null;
  start_date: string | null;
  end_date: string | null;
  is_active: boolean;
  notes: string | null;
  created_at: string;
}

export interface MedicationLog {
  id: string;
  medication_id: string | null;
  user_id: string;
  scheduled_time: string | null;
  taken_at: string | null;
  status: string;
  notes: string | null;
}

export interface WearableDevice {
  id: string;
  user_id: string;
  device_name: string;
  device_type: string | null;
  brand: string | null;
  connection_status: string;
  battery_level: number | null;
  data_types: string[] | null;
  last_sync_at: string | null;
  created_at: string;
}

export interface RiskAssessment {
  id: string;
  user_id: string;
  overall_score: number | null;
  category_scores: Record<string, unknown> | null;
  risk_factors: Record<string, unknown> | null;
  recommendations: string[] | null;
  assessed_at: string;
}

export interface Appointment {
  id: string;
  user_id: string;
  doctor_name: string;
  specialty: string | null;
  appointment_date: string | null;
  location: string | null;
  status: string;
  a11y_features: string[] | null;
  notes: string | null;
  created_at: string;
}

/** Public bridge view names (PostgREST exposes only public). */
export const PH_VIEWS = {
  vitals: 'ph_vital_records',
  symptoms: 'ph_symptom_sessions',
  medications: 'ph_medications',
  medicationLog: 'ph_medication_log',
  devices: 'ph_wearable_devices',
  risk: 'ph_risk_assessments',
  appointments: 'ph_appointments',
} as const;
