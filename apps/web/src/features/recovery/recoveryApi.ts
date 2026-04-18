/**
 * Recovery API — Supabase service layer for the Recovery module
 *
 * All database interactions for the recovery flow are centralized here.
 * Components import functions from this module instead of calling
 * supabase directly.
 *
 * PRE-LAUNCH: Add error telemetry + retry logic.
 */
import { supabase } from '@/lib/supabase';

// ── Types ──

export interface RecoveryStatus {
  has_consent: boolean;
  has_history: boolean;
  has_draft_history: boolean;
  has_documents: boolean;
  has_analysis: boolean;
  has_pending_analysis: boolean;
  document_count: number;
  latest_classification: string | null;
  latest_analysis_id: string | null;
  progress_entries_count: number;
}

export interface AnalysisResult {
  id: string;
  status: string;
  classification: 'A' | 'B' | 'C' | null;
  classification_confidence: number | null;
  identified_conditions: Array<{ name: string; severity: string; notes: string }> | null;
  recovery_potential_assessment: {
    overall_score: number;
    areas: Array<{ area: string; potential: string; description: string }>;
  } | null;
  treatment_plan: Array<{ step: number; title: string; description: string; timeline: string }> | null;
  specialist_recommendations: Array<{ type: string; reason: string; priority: string }> | null;
  facility_recommendations: Array<{ name: string; type: string; location: string }> | null;
  questions_for_doctor: string[] | null;
  warning_signs: string[] | null;
  mandatory_disclaimer: string | null;
  total_processing_ms: number | null;
  created_at: string;
  completed_at: string | null;
  error_message: string | null;
}

export interface ShareLink {
  id: string;
  token: string;
  doctor_name: string;
  doctor_email?: string;
  expires_at: string;
  revoked: boolean;
  created_at: string;
}

export interface ProgressEntry {
  id: string;
  mood_score: number;
  plan_items_completed: string[];
  notes: string;
  recorded_at: string;
}

// ── API Functions ──

/** Get current recovery journey status */
export async function getRecoveryStatus(): Promise<RecoveryStatus> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase.rpc as any)('get_recovery_status');
  if (error) throw error;
  return data as RecoveryStatus;
}

/** Save or update medical history */
export async function saveMedicalHistory(
  structuredSummary: Record<string, unknown>,
  topicsCovered: string[],
  isDraft = false
): Promise<string> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase.rpc as any)('save_medical_history', {
    p_structured_summary: structuredSummary,
    p_topics_covered: topicsCovered,
    p_is_draft: isDraft,
  });
  if (error) throw error;
  return data as string;
}

/** Upload a medical document to storage + register in DB */
export async function uploadMedicalDocument(
  category: string,
  file: File
): Promise<string> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  // Generate file hash from name + size (simplified; use crypto in production)
  const fileHash = `${file.name}-${file.size}-${Date.now()}`;
  const filePath = `${user.id}/${category}/${Date.now()}_${file.name}`;

  // Upload to storage
  const { error: uploadError } = await supabase.storage
    .from('medical-documents')
    .upload(filePath, file, {
      contentType: file.type,
      upsert: false,
    });
  if (uploadError) throw uploadError;

  // Get public URL
  const { data: urlData } = supabase.storage
    .from('medical-documents')
    .getPublicUrl(filePath);

  // Register in DB
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error: dbError } = await (supabase.rpc as any)('submit_recovery_document', {
    p_category: category,
    p_file_url: urlData.publicUrl,
    p_file_name: file.name,
    p_file_size: file.size,
    p_file_hash: fileHash,
    p_mime_type: file.type || null,
  });
  if (dbError) throw dbError;
  return data as string;
}

/** Start the AI analysis */
export async function startAnalysis(): Promise<string> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase.rpc as any)('start_recovery_analysis');
  if (error) throw error;

  const analysisId = data as string;

  // Fire the Edge Function asynchronously (don't await — it runs in background)
  supabase.functions.invoke('analyze-recovery', {
    body: { analysis_id: analysisId },
  }).catch(err => {
    console.error('Edge Function invocation failed:', err);
  });

  return analysisId;
}

/** Poll analysis status */
export async function getAnalysisStatus(analysisId: string): Promise<AnalysisResult> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase.rpc as any)('get_analysis_status', {
    p_analysis_id: analysisId,
  });
  if (error) throw error;
  return data as AnalysisResult;
}

/** Create a doctor share link */
export async function createShareLink(
  analysisId: string,
  doctorName: string,
  doctorEmail?: string,
  expiresHours = 72
): Promise<{ id: string; token: string; expires_at: string }> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase.rpc as any)('create_doctor_share_link', {
    p_analysis_id: analysisId,
    p_doctor_name: doctorName,
    ...(doctorEmail ? { p_doctor_email: doctorEmail } : {}),
    p_expires_hours: expiresHours,
  });
  if (error) throw error;
  return data as { id: string; token: string; expires_at: string };
}

/** Revoke a share link */
export async function revokeShareLink(linkId: string): Promise<void> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.rpc as any)('revoke_share_link', {
    p_link_id: linkId,
  });
  if (error) throw error;
}

/** Get share links for an analysis */
export async function getShareLinks(analysisId: string): Promise<ShareLink[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase.rpc as any)('get_share_links', {
    p_analysis_id: analysisId,
  });
  if (error) throw error;
  return (data ?? []) as ShareLink[];
}

/** Save a progress entry */
export async function saveProgressEntry(
  analysisId: string,
  moodScore: number,
  planItemsCompleted: string[],
  notes = ''
): Promise<string> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase.rpc as any)('save_progress_entry', {
    p_analysis_id: analysisId,
    p_mood_score: moodScore,
    p_plan_items_completed: planItemsCompleted,
    p_notes: notes,
  });
  if (error) throw error;
  return data as string;
}

/** Get progress entries for an analysis */
export async function getProgressEntries(analysisId: string): Promise<ProgressEntry[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase.rpc as any)('get_progress_entries', {
    p_analysis_id: analysisId,
  });
  if (error) throw error;
  return (data ?? []) as ProgressEntry[];
}
