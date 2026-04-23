CREATE SCHEMA IF NOT EXISTS predictive_health;

-- Vital signs records
CREATE TABLE IF NOT EXISTS predictive_health.vital_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  vital_type TEXT NOT NULL, -- 'heart_rate', 'blood_pressure', 'oxygen', 'temperature', 'weight', 'glucose'
  value DECIMAL(8,2) NOT NULL,
  unit TEXT NOT NULL,
  secondary_value DECIMAL(8,2), -- for blood pressure diastolic
  source TEXT DEFAULT 'manual', -- 'manual', 'wearable', 'device'
  device_id UUID,
  recorded_at TIMESTAMPTZ DEFAULT NOW()
);

-- Symptom check sessions
CREATE TABLE IF NOT EXISTS predictive_health.symptom_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  body_part TEXT,
  selected_symptoms TEXT[],
  ai_results JSONB,
  severity_assessment TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Medications
CREATE TABLE IF NOT EXISTS predictive_health.medications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  dosage TEXT,
  frequency TEXT,
  schedule_times TEXT[],
  start_date DATE,
  end_date DATE,
  is_active BOOLEAN DEFAULT TRUE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Medication log (taken/missed)
CREATE TABLE IF NOT EXISTS predictive_health.medication_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  medication_id UUID REFERENCES predictive_health.medications(id),
  user_id UUID NOT NULL,
  scheduled_time TIMESTAMPTZ,
  taken_at TIMESTAMPTZ,
  status TEXT DEFAULT 'pending', -- 'taken', 'missed', 'skipped', 'pending'
  notes TEXT
);

-- Wearable devices
CREATE TABLE IF NOT EXISTS predictive_health.wearable_devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  device_name TEXT NOT NULL,
  device_type TEXT,
  brand TEXT,
  connection_status TEXT DEFAULT 'disconnected',
  battery_level INT,
  data_types TEXT[],
  last_sync_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Health risk assessments
CREATE TABLE IF NOT EXISTS predictive_health.risk_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  overall_score INT,
  category_scores JSONB,
  risk_factors JSONB,
  recommendations TEXT[],
  assessed_at TIMESTAMPTZ DEFAULT NOW()
);

-- Appointments
CREATE TABLE IF NOT EXISTS predictive_health.appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  doctor_name TEXT NOT NULL,
  specialty TEXT,
  appointment_date TIMESTAMPTZ,
  location TEXT,
  status TEXT DEFAULT 'pending', -- 'pending', 'confirmed', 'completed', 'cancelled'
  a11y_features TEXT[],
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS
ALTER TABLE predictive_health.vital_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE predictive_health.symptom_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE predictive_health.medications ENABLE ROW LEVEL SECURITY;
ALTER TABLE predictive_health.medication_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE predictive_health.wearable_devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE predictive_health.risk_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE predictive_health.appointments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users own vitals" ON predictive_health.vital_records FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users own symptoms" ON predictive_health.symptom_sessions FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users own medications" ON predictive_health.medications FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users own medication log" ON predictive_health.medication_log FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users own devices" ON predictive_health.wearable_devices FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users own risk scores" ON predictive_health.risk_assessments FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users own appointments" ON predictive_health.appointments FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_ph_vitals_user ON predictive_health.vital_records(user_id);
CREATE INDEX IF NOT EXISTS idx_ph_vitals_type ON predictive_health.vital_records(vital_type, recorded_at);
CREATE INDEX IF NOT EXISTS idx_ph_symptoms_user ON predictive_health.symptom_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_ph_meds_user ON predictive_health.medications(user_id) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_ph_med_log_user ON predictive_health.medication_log(user_id, status);
CREATE INDEX IF NOT EXISTS idx_ph_devices_user ON predictive_health.wearable_devices(user_id);
CREATE INDEX IF NOT EXISTS idx_ph_risk_user ON predictive_health.risk_assessments(user_id);
CREATE INDEX IF NOT EXISTS idx_ph_appts_user ON predictive_health.appointments(user_id, status);
