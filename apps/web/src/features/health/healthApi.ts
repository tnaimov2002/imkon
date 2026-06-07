/**
 * Health Module — API Layer
 * Centralized data access for all health sub-features.
 * Uses public hlth_ views to bypass strict type-checking
 * (same pattern as employmentApi).
 */
import { supabase } from '@/lib/supabase';

// Untyped helper for views not in generated types
const db = supabase as any;

/* ═══ Types ═══ */

export interface MedicalDocument {
  id: string;
  user_id: string;
  document_type: string;
  file_url: string;
  file_hash: string | null;
  file_name: string | null;
  file_size: number | null;
  file_type: string | null;
  category: string;
  upload_status: string;
  analysis_id: string | null;
  ocr_text_encrypted: string | null;
  ocr_confidence: number | null;
  uploaded_at: string;
  document_date: string | null;
  issuing_institution: string | null;
  is_verified_by_doctor: boolean;
}

export interface IdentifiedCondition {
  name_user_friendly: string;
  medical_name: string;
  icd11_code: string;
  severity_level: 'mild' | 'moderate' | 'severe';
  is_potentially_reversible: boolean | 'partially';
  recovery_potential: 'high' | 'medium' | 'low' | 'unknown';
  explanation_for_user: string;
}

export interface TreatmentStage {
  stage_number: number;
  name: string;
  duration_estimate: string;
  goals: string[];
  specialist_types_to_consult: string[];
  non_pharmacological_interventions: string[];
  medication_categories_to_discuss: string[];
  lifestyle_recommendations: string[];
  expected_outcomes_cautious: string;
}

export interface SpecialistRecommendation {
  type: string;
  urgency: 'immediate' | 'soon' | 'routine';
  reason: string;
}

export interface VitekAnalysis {
  id: string;
  user_id: string;
  document_id: string | null;
  status: string;
  stage: string | null;
  stage_progress: number;
  classification: 'A' | 'B' | 'C' | null;
  summary: string | null;
  identified_conditions: IdentifiedCondition[] | null;
  treatment_pathway: {
    classification: string;
    stages: TreatmentStage[];
  } | null;
  specialist_recommendations: SpecialistRecommendation[] | null;
  questions_for_doctor: string[] | null;
  warning_signs: string[] | null;
  confidence_level: number | null;
  safety_validation_passed: boolean | null;
  ai_models_used: string[] | null;
  processing_started_at: string | null;
  processing_completed_at: string | null;
  created_at: string;
}

export interface ShareLink {
  id: string;
  analysis_id: string;
  share_token: string;
  expires_at: string;
  recipient_email: string | null;
  recipient_name: string | null;
  revoked: boolean;
  created_at: string;
}

/* ═══ Medical Safety Validation ═══ */

// LEGAL-REVIEW-REQUIRED before production
const DOSAGE_PATTERN = /\d+\s*(mg|ml|g|mcg|IU|ME|мг|мл|г|мкг)/gi;
const FORBIDDEN_WORDS = [
  'definitively', 'cured', '100%', 'guaranteed',
  'kafolatlangan', 'aniq tashxis', 'butunlay davolanadi',
  'полностью вылечено', 'гарантировано',
];

export function validateMedicalOutput(text: string): { valid: boolean; reason?: string } {
  if (DOSAGE_PATTERN.test(text)) {
    return { valid: false, reason: 'Contains specific dosage information' };
  }
  for (const word of FORBIDDEN_WORDS) {
    if (text.toLowerCase().includes(word.toLowerCase())) {
      return { valid: false, reason: `Contains forbidden term: ${word}` };
    }
  }
  return { valid: true };
}

/* ═══ Document Upload ═══ */

export interface UploadFileEntry {
  file: File;
  category: string;
  id: string; // client-generated UUID
}

export interface UploadProgress {
  fileId: string;
  progress: number; // 0-100
  bytesUploaded: number;
  totalBytes: number;
  status: 'pending' | 'uploading' | 'done' | 'error';
  error?: string;
  speed?: number; // bytes/sec
}

/**
 * Upload a single medical document to Supabase Storage.
 * Returns the file path in the bucket.
 */
export async function uploadMedicalDocument(
  userId: string,
  fileEntry: UploadFileEntry,
  onProgress?: (progress: UploadProgress) => void,
): Promise<{ path: string; error?: string }> {
  const { file, category, id: fileId } = fileEntry;
  const ext = file.name.split('.').pop() || 'bin';
  const storagePath = `${userId}/${fileId}.${ext}`;

  onProgress?.({
    fileId,
    progress: 0,
    bytesUploaded: 0,
    totalBytes: file.size,
    status: 'uploading',
  });

  // Use XMLHttpRequest for real progress tracking
  const startTime = Date.now();

  try {
    // Get upload URL from Supabase
    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData?.session?.access_token;
    if (!token) throw new Error('Not authenticated');

    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const bucketUrl = `${supabaseUrl}/storage/v1/object/medical-documents/${storagePath}`;

    await new Promise<void>((resolve, reject) => {
      const xhr = new XMLHttpRequest();

      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const elapsed = (Date.now() - startTime) / 1000;
          const speed = elapsed > 0 ? e.loaded / elapsed : 0;
          onProgress?.({
            fileId,
            progress: Math.round((e.loaded / e.total) * 100),
            bytesUploaded: e.loaded,
            totalBytes: e.total,
            status: 'uploading',
            speed,
          });
        }
      });

      xhr.addEventListener('load', () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          onProgress?.({
            fileId,
            progress: 100,
            bytesUploaded: file.size,
            totalBytes: file.size,
            status: 'done',
          });
          resolve();
        } else {
          reject(new Error(`Upload failed: ${xhr.status}`));
        }
      });

      xhr.addEventListener('error', () => reject(new Error('Network error')));
      xhr.addEventListener('abort', () => reject(new Error('Upload cancelled')));

      xhr.open('POST', bucketUrl);
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      xhr.setRequestHeader('x-upsert', 'true');
      xhr.send(file);
    });

    return { path: storagePath };
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : 'Upload failed';
    onProgress?.({
      fileId,
      progress: 0,
      bytesUploaded: 0,
      totalBytes: file.size,
      status: 'error',
      error: errorMsg,
    });
    return { path: '', error: errorMsg };
  }
}

/**
 * Create a medical document record in the database.
 */
export async function createDocumentRecord(
  userId: string,
  fileEntry: UploadFileEntry,
  storagePath: string,
): Promise<{ id: string; error?: string }> {
  const { data, error } = await db
    .from('hlth_medical_documents')
    .insert({
      id: fileEntry.id,
      user_id: userId,
      document_type: 'vitek',
      file_url: storagePath,
      file_name: fileEntry.file.name,
      file_size: fileEntry.file.size,
      file_type: fileEntry.file.type,
      category: fileEntry.category,
      upload_status: 'completed',
    })
    .select('id')
    .single();

  if (error) return { id: '', error: error.message };
  return { id: data.id };
}

/* ═══ VITEK Analysis ═══ */

/**
 * Start VITEK analysis by calling the edge function.
 */
export async function startVitekAnalysis(
  documentIds: string[],
  accessToken: string,
): Promise<{ analysisId: string; error?: string }> {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;

  const response = await fetch(`${supabaseUrl}/functions/v1/ai-analyze-vitek`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ document_ids: documentIds }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    return { analysisId: '', error: err.error || `Server error: ${response.status}` };
  }

  const data = await response.json();
  return { analysisId: data.analysis_id || '', ...data };
}

/**
 * Fetch a VITEK analysis by ID.
 */
export async function getVitekAnalysis(analysisId: string): Promise<VitekAnalysis | null> {
  const { data, error } = await db
    .from('hlth_vitek_analyses')
    .select('*')
    .eq('id', analysisId)
    .single();

  if (error) return null;
  return data as VitekAnalysis;
}

/**
 * Fetch user's latest VITEK analysis.
 */
export async function getLatestAnalysis(userId: string): Promise<VitekAnalysis | null> {
  const { data, error } = await db
    .from('hlth_vitek_analyses')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (error) return null;
  return data as VitekAnalysis;
}

/**
 * Fetch all user's medical documents.
 */
export async function getUserDocuments(userId: string): Promise<MedicalDocument[]> {
  const { data, error } = await db
    .from('hlth_medical_documents')
    .select('*')
    .eq('user_id', userId)
    .order('uploaded_at', { ascending: false });

  if (error) return [];
  return data as MedicalDocument[];
}

/* ═══ Share Links ═══ */

/**
 * Create a share link for an analysis.
 */
export async function createShareLink(
  userId: string,
  analysisId: string,
  expiryDays: number,
  recipientEmail?: string,
  recipientName?: string,
): Promise<ShareLink | null> {
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + expiryDays);

  const { data, error } = await db
    .from('hlth_vitek_share_links')
    .insert({
      user_id: userId,
      analysis_id: analysisId,
      expires_at: expiresAt.toISOString(),
      recipient_email: recipientEmail || null,
      recipient_name: recipientName || null,
    })
    .select('*')
    .single();

  if (error) return null;
  return data as ShareLink;
}

/* ═══ Consent Audit ═══ */

/**
 * Log consent to audit table.
 */
export async function logConsent(
  userId: string,
  consentItems: string[],
): Promise<boolean> {
  // Hash each consent item for audit purposes
  const hashes = consentItems.map((item) => {
    // Simple hash for audit — in production use crypto.subtle
    let hash = 0;
    for (let i = 0; i < item.length; i++) {
      const char = item.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash |= 0;
    }
    return hash.toString(16);
  });

  const { error } = await db
    .from('hlth_consent_audit')
    .insert({
      user_id: userId,
      action: 'vitek_analysis_consent',
      consent_items: consentItems,
      consent_hashes: hashes,
      user_agent: navigator.userAgent,
    });

  return !error;
}

/* ═══ Helpers ═══ */

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatSpeed(bytesPerSec: number): string {
  if (bytesPerSec < 1024) return `${bytesPerSec.toFixed(0)} B/s`;
  if (bytesPerSec < 1024 * 1024) return `${(bytesPerSec / 1024).toFixed(0)} KB/s`;
  return `${(bytesPerSec / (1024 * 1024)).toFixed(1)} MB/s`;
}

// LEGAL-REVIEW-REQUIRED before production
export const MANDATORY_DISCLAIMER_UZ = 
  "Bu tahlil AI tomonidan yaratilgan va tibbiy tashxis emas. " +
  "Yakuniy qarorlar uchun litsenziyali shifokorga murojaat qiling. " +
  "IMKON tibbiy maslahat bermaydi va shifokor o'rnini bosa olmaydi.";

export const MANDATORY_DISCLAIMER_RU = 
  "Этот анализ создан ИИ и не является медицинским диагнозом. " +
  "Для окончательных решений обратитесь к лицензированному врачу. " +
  "IMKON не предоставляет медицинских консультаций.";

export const MANDATORY_DISCLAIMER_EN = 
  "This analysis is AI-generated and is not a medical diagnosis. " +
  "For final decisions, consult a licensed physician. " +
  "IMKON does not provide medical advice and cannot replace a doctor.";

export const FILE_CATEGORIES = [
  { value: 'vitek_certificate', label: 'VITEK sertifikati' },
  { value: 'diagnosis', label: 'Tashxis' },
  { value: 'lab_result', label: 'Tahlil natijasi' },
  { value: 'imaging', label: 'Tasvirlash (MRT, KT, Rentgen)' },
  { value: 'surgery', label: 'Operatsiya' },
  { value: 'other', label: 'Boshqa' },
] as const;
