/**
 * Recovery API — Supabase service layer for the Recovery module
 *
 * All database interactions for the recovery flow are centralized here.
 * Components import functions from this module instead of calling
 * supabase directly.
 *
 * Privacy: this layer never logs PHI. Errors are surfaced to callers (which
 * render honest UI states); only non-sensitive, redacted context is logged.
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

export type AnalysisStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface AnalysisResult {
  id: string;
  status: AnalysisStatus;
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

export interface ConsentItem {
  key: string;
  text: string;
  checked: boolean;
  checked_at: string;
}

/** Result of attempting to kick off the analysis edge function. */
export interface StartAnalysisResult {
  analysisId: string;
  /** true when the edge function acknowledged the request without an invoke error. */
  invoked: boolean;
  /** Set when the edge function reported a terminal failure (e.g. 'model_unavailable'). */
  invokeError?: string;
}

// ── Internal helpers ──

/** Compute a SHA-256 content hash (hex) for integrity / dedupe. */
async function sha256Hex(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const digest = await crypto.subtle.digest('SHA-256', buffer);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/** Sanitize a filename for use inside a storage key (no path traversal). */
function safeFileName(name: string): string {
  return name.replace(/[^\w.-]+/g, '_').slice(0, 120) || 'document';
}

// ── API Functions ──

/** Get current recovery journey status */
export async function getRecoveryStatus(): Promise<RecoveryStatus> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase.rpc as any)('get_recovery_status');
  if (error) throw error;
  return data as RecoveryStatus;
}

/**
 * Record informed consent (and optional emotional-readiness assessment) in one
 * call. Persisting readiness alongside consent matches the deployed RPC
 * signature and avoids a second round-trip.
 */
export async function recordConsent(
  consentItems: ConsentItem[],
  readinessScore?: number,
  readinessAnswers?: Record<string, number>,
  consentVersion = '1.0',
): Promise<string> {
  const args: Record<string, unknown> = {
    p_consent_items: consentItems,
    p_consent_version: consentVersion,
  };
  if (typeof readinessScore === 'number') args.p_emotional_readiness_score = readinessScore;
  if (readinessAnswers) args.p_emotional_readiness_answers = readinessAnswers;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase.rpc as any)('record_recovery_consent', args);
  if (error) throw error;
  return data as string;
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

/**
 * Upload a medical document to the PRIVATE storage bucket and register it.
 *
 * - Stores under `${auth.uid}/recovery/${category}/...` (first segment must be
 *   the auth uid to satisfy the bucket's RLS policy).
 * - Persists the storage PATH (not a public URL) so PHI is only ever served via
 *   short-lived signed URLs resolved on demand.
 * - Computes a real SHA-256 content hash for integrity / dedupe.
 */
export async function uploadMedicalDocument(category: string, file: File): Promise<string> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const fileHash = await sha256Hex(file);
  const filePath = `${user.id}/recovery/${category}/${Date.now()}_${safeFileName(file.name)}`;

  const { error: uploadError } = await supabase.storage
    .from('medical-documents')
    .upload(filePath, file, {
      contentType: file.type || 'application/octet-stream',
      upsert: false,
    });
  if (uploadError) throw uploadError;

  // Register the storage PATH (private). Signed URLs are derived on demand.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error: dbError } = await (supabase.rpc as any)('submit_recovery_document', {
    p_category: category,
    p_file_url: filePath,
    p_file_name: file.name,
    p_file_size: file.size,
    p_file_hash: fileHash,
    p_mime_type: file.type || null,
  });
  if (dbError) {
    // Best-effort cleanup of the orphaned object so storage doesn't drift.
    await supabase.storage.from('medical-documents').remove([filePath]).catch(() => undefined);
    throw dbError;
  }
  return data as string;
}

/** Resolve a short-lived signed URL for a stored medical-document path. */
export async function getDocumentSignedUrl(path: string, ttlSeconds = 300): Promise<string> {
  const { data, error } = await supabase.storage
    .from('medical-documents')
    .createSignedUrl(path, ttlSeconds);
  if (error) throw error;
  return data.signedUrl;
}

/**
 * Start the AI analysis.
 *
 * 1. Creates the pending analysis row (start_recovery_analysis RPC).
 * 2. AWAITS the analyze-recovery edge function so invocation failures are
 *    surfaced honestly to the caller — never fire-and-forget.
 *
 * The returned `invoked`/`invokeError` let the UI show an accurate state: the
 * row exists regardless, but the user is told if the analysis could not start.
 */
export async function startAnalysis(): Promise<StartAnalysisResult> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase.rpc as any)('start_recovery_analysis');
  if (error) throw error;

  const analysisId = data as string;

  try {
    const { data: fnData, error: fnError } = await supabase.functions.invoke('analyze-recovery', {
      body: { analysis_id: analysisId },
    });
    if (fnError) {
      return { analysisId, invoked: false, invokeError: fnError.message };
    }
    const reported = (fnData as { status?: string; error?: string } | null) ?? null;
    if (reported?.status === 'failed') {
      return { analysisId, invoked: false, invokeError: reported.error ?? 'failed' };
    }
    return { analysisId, invoked: true };
  } catch (err) {
    return {
      analysisId,
      invoked: false,
      invokeError: err instanceof Error ? err.message : 'invoke_failed',
    };
  }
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
