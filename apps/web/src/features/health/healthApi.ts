/**
 * Health Module — API Layer
 * Centralized data access for all health sub-features.
 *
 * Reaches the live `health.*` schema through public `hlth_*` bridge views
 * (security_invoker, RLS-scoped) via the untyped supabaseAny escape hatch —
 * the same established pattern used across the codebase. Every read/write
 * FEATURE-DETECTS a missing bridge view (PostgREST PGRST205) and surfaces an
 * honest unavailable result instead of fabricating success.
 *
 * SAFETY-CRITICAL: this module never synthesizes medical analysis content.
 * Analysis rows come only from the ai-analyze-vitek edge function persisting
 * to health.vitek_analyses; the client merely reads/polls them.
 */
import { supabase, supabaseAny } from '@/lib/supabase';

// Untyped helper for bridge views not present in generated types.
const db = supabaseAny;

/* ═══ Error helpers ═══ */

/** PostgREST code for "relation does not exist" (missing table/view). */
const PGRST_TABLE_MISSING = 'PGRST205';
/** PostgREST code for "function does not exist" (missing RPC). */
const PGRST_FN_MISSING = 'PGRST202';

interface PgErrorLike {
  code?: string;
  message?: string;
}

/** True when the error means the bridge view / RPC has not been deployed yet. */
export function isBackendMissing(error: unknown): boolean {
  const e = error as PgErrorLike | null;
  if (!e) return false;
  if (e.code === PGRST_TABLE_MISSING || e.code === PGRST_FN_MISSING) return true;
  const msg = (e.message ?? '').toLowerCase();
  return (
    msg.includes('could not find the table') ||
    msg.includes('does not exist') ||
    msg.includes('schema cache')
  );
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  const e = error as PgErrorLike | null;
  if (e?.message) return e.message;
  return 'Unexpected error';
}

/* ═══ Cryptographic hashing (consent + file integrity) ═══ */

/** Real SHA-256 hex digest of a string via Web Crypto. */
export async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/** Real SHA-256 hex digest of a file's bytes via Web Crypto. */
export async function sha256File(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const digest = await crypto.subtle.digest('SHA-256', buffer);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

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
  fileHash?: string; // SHA-256 hex, computed at upload time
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
 * Upload a single medical document to the private `medical-documents` bucket.
 *
 * - Path is ALWAYS prefixed with the auth user id folder (`${userId}/...`) so
 *   storage RLS path-prefix enforcement scopes it to the owner.
 * - Computes a real SHA-256 of the file bytes for integrity (returned via
 *   fileEntry.fileHash mutation-free copy is not possible on File, so the hash
 *   is returned and the caller threads it into the DB record).
 * - Keeps real per-byte progress via XHR (the supabase-js client does not
 *   surface upload progress), but uses x-upsert:false to reject overwrites.
 *
 * Returns the storage path + the computed file hash, or an honest error.
 */
export async function uploadMedicalDocument(
  userId: string,
  fileEntry: UploadFileEntry,
  onProgress?: (progress: UploadProgress) => void,
): Promise<{ path: string; fileHash: string; error?: string }> {
  const { file, id: fileId } = fileEntry;
  const ext = (file.name.split('.').pop() || 'bin').toLowerCase();
  // Owner-scoped path — never trust a client-supplied folder.
  const storagePath = `${userId}/${fileId}.${ext}`;

  if (!userId) {
    const err = 'Not authenticated';
    onProgress?.({ fileId, progress: 0, bytesUploaded: 0, totalBytes: file.size, status: 'error', error: err });
    return { path: '', fileHash: '', error: err };
  }

  onProgress?.({
    fileId,
    progress: 0,
    bytesUploaded: 0,
    totalBytes: file.size,
    status: 'uploading',
  });

  const startTime = Date.now();

  try {
    // Compute integrity hash before transfer (cheap, deterministic).
    const fileHash = await sha256File(file);

    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData?.session?.access_token;
    if (!token) throw new Error('Not authenticated');

    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    // POST to the owner-scoped path; x-upsert:false prevents overwriting another
    // object at the same path (defence-in-depth on top of storage RLS).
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
          let detail = `Upload failed: ${xhr.status}`;
          try {
            const parsed = JSON.parse(xhr.responseText) as { message?: string };
            if (parsed.message) detail = parsed.message;
          } catch { /* non-JSON body */ }
          reject(new Error(detail));
        }
      });

      xhr.addEventListener('error', () => reject(new Error('Network error')));
      xhr.addEventListener('abort', () => reject(new Error('Upload cancelled')));

      xhr.open('POST', bucketUrl);
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      xhr.setRequestHeader('x-upsert', 'false');
      if (file.type) xhr.setRequestHeader('Content-Type', file.type);
      xhr.send(file);
    });

    return { path: storagePath, fileHash };
  } catch (err) {
    const errorMsg = getErrorMessage(err) || 'Upload failed';
    onProgress?.({
      fileId,
      progress: 0,
      bytesUploaded: 0,
      totalBytes: file.size,
      status: 'error',
      error: errorMsg,
    });
    return { path: '', fileHash: '', error: errorMsg };
  }
}

/**
 * Create a medical document record via the hlth_medical_documents bridge view.
 * Includes the real SHA-256 file hash. Surfaces backend-missing explicitly so
 * the upload flow can refuse to continue rather than fake a record id.
 */
export async function createDocumentRecord(
  userId: string,
  fileEntry: UploadFileEntry,
  storagePath: string,
  fileHash: string,
): Promise<{ id: string; error?: string; backendMissing?: boolean }> {
  const { data, error } = await db
    .from('hlth_medical_documents')
    .insert({
      id: fileEntry.id,
      user_id: userId,
      document_type: 'vitek',
      file_url: storagePath,
      file_hash: fileHash,
      file_name: fileEntry.file.name,
      file_size: fileEntry.file.size,
      file_type: fileEntry.file.type,
      category: fileEntry.category,
      upload_status: 'completed',
    })
    .select('id')
    .single();

  if (error) {
    return { id: '', error: getErrorMessage(error), backendMissing: isBackendMissing(error) };
  }
  return { id: data.id };
}

/**
 * Create a short-lived SIGNED URL for previewing a private medical document.
 * Never uses getPublicUrl — the bucket is private.
 */
export async function getDocumentSignedUrl(
  storagePath: string,
  expiresInSeconds = 300,
): Promise<{ url: string; error?: string }> {
  try {
    const { data, error } = await supabase.storage
      .from('medical-documents')
      .createSignedUrl(storagePath, expiresInSeconds);
    if (error || !data?.signedUrl) {
      return { url: '', error: error ? getErrorMessage(error) : 'No signed URL returned' };
    }
    return { url: data.signedUrl };
  } catch (err) {
    return { url: '', error: getErrorMessage(err) };
  }
}

/* ═══ VITEK Analysis ═══ */

export interface StartAnalysisResult {
  analysisId: string;
  /** True when the edge function persisted a durable analysis row. When false,
   *  the result is NOT pollable and the UI must show an honest unavailable state. */
  persisted: boolean;
  /** True when the edge function call itself failed (network/5xx/missing fn). */
  error?: string;
}

/**
 * Start VITEK analysis by invoking the ai-analyze-vitek edge function.
 *
 * The function persists a row into health.vitek_analyses (service-role) and
 * returns its analysis_id. We do NOT fabricate analysis content here — the
 * client subsequently polls hlth_vitek_analyses by id for the real status.
 * On any invoke failure we return an honest error so the UI can offer retry.
 */
export async function startVitekAnalysis(
  documentIds: string[],
): Promise<StartAnalysisResult> {
  try {
    const { data, error } = await supabase.functions.invoke('ai-analyze-vitek', {
      body: { document_ids: documentIds },
    });

    if (error) {
      return { analysisId: '', persisted: false, error: getErrorMessage(error) };
    }
    const payload = (data ?? {}) as { analysis_id?: string; persisted?: boolean; error?: string };
    if (payload.error) {
      return { analysisId: '', persisted: false, error: payload.error };
    }
    if (!payload.analysis_id) {
      return { analysisId: '', persisted: false, error: 'Analysis service did not return an id' };
    }
    return { analysisId: payload.analysis_id, persisted: payload.persisted === true };
  } catch (err) {
    return { analysisId: '', persisted: false, error: getErrorMessage(err) };
  }
}

export interface FetchAnalysisResult {
  analysis: VitekAnalysis | null;
  /** True when the bridge view itself is not deployed (PGRST205). */
  backendMissing: boolean;
  error?: string;
}

/**
 * Fetch a VITEK analysis by ID from the bridge view.
 * Distinguishes "row not ready yet" (analysis=null, no error) from
 * "bridge view missing" (backendMissing=true) so the poller can stop honestly.
 */
export async function getVitekAnalysis(analysisId: string): Promise<FetchAnalysisResult> {
  const { data, error } = await db
    .from('hlth_vitek_analyses')
    .select('*')
    .eq('id', analysisId)
    .maybeSingle();

  if (error) {
    return { analysis: null, backendMissing: isBackendMissing(error), error: getErrorMessage(error) };
  }
  return { analysis: (data as VitekAnalysis | null) ?? null, backendMissing: false };
}

/** A persisted analysis is terminal when it is no longer processing. */
export function isTerminalStatus(status: string | null | undefined): boolean {
  return status === 'completed' || status === 'failed' || status === 'error';
}

/**
 * Poll hlth_vitek_analyses until the row reaches a terminal status, the bridge
 * view is found missing, the deadline passes, or the caller aborts.
 * Drives the REAL progress UI — there is no timer simulation.
 */
export async function pollVitekAnalysis(
  analysisId: string,
  opts: {
    intervalMs?: number;
    timeoutMs?: number;
    signal?: AbortSignal;
    onTick?: (analysis: VitekAnalysis) => void;
  } = {},
): Promise<FetchAnalysisResult> {
  const intervalMs = opts.intervalMs ?? 2500;
  const timeoutMs = opts.timeoutMs ?? 5 * 60 * 1000;
  const deadline = Date.now() + timeoutMs;
  let last: FetchAnalysisResult = { analysis: null, backendMissing: false };

  while (Date.now() < deadline) {
    if (opts.signal?.aborted) {
      return { analysis: null, backendMissing: false, error: 'aborted' };
    }
    last = await getVitekAnalysis(analysisId);
    if (last.backendMissing) return last;
    if (last.analysis) {
      opts.onTick?.(last.analysis);
      if (isTerminalStatus(last.analysis.status)) return last;
    }
    await new Promise<void>((resolve) => setTimeout(resolve, intervalMs));
  }

  return { analysis: last.analysis, backendMissing: false, error: 'timeout' };
}

export interface SaveAnalysisResult {
  ok: boolean;
  backendMissing: boolean;
  error?: string;
}

/**
 * Mark a VITEK analysis as saved to the user's health record (sets saved_at on
 * the persisted row via the bridge view). Returns a structured result so the UI
 * never claims success when nothing was written.
 */
export async function saveAnalysisToRecord(analysisId: string): Promise<SaveAnalysisResult> {
  const { error } = await db
    .from('hlth_vitek_analyses')
    .update({ saved_at: new Date().toISOString() })
    .eq('id', analysisId);

  if (error) {
    return { ok: false, backendMissing: isBackendMissing(error), error: getErrorMessage(error) };
  }
  return { ok: true, backendMissing: false };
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
    .maybeSingle();

  if (error) return null;
  return (data as VitekAnalysis | null) ?? null;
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

export interface CreateShareResult {
  link: ShareLink | null;
  backendMissing: boolean;
  error?: string;
}

/** Generate a URL-safe random token client-side (server may override). */
function generateShareToken(): string {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Create a share link for a VITEK analysis, persisted to the
 * hlth_vitek_share_links bridge view. Surfaces backend-missing explicitly so
 * the UI never claims success when nothing was stored.
 *
 * NOTE: the recovery-family RPC create_doctor_share_link is FK-bound to
 * recovery.analyses, not health.vitek_analyses, so it cannot be reused for
 * VITEK links — we persist through the VITEK bridge view instead.
 */
export async function createShareLink(
  userId: string,
  analysisId: string,
  expiryDays: number,
  recipientEmail?: string,
  recipientName?: string,
): Promise<CreateShareResult> {
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + expiryDays);

  const { data, error } = await db
    .from('hlth_vitek_share_links')
    .insert({
      user_id: userId,
      analysis_id: analysisId,
      share_token: generateShareToken(),
      expires_at: expiresAt.toISOString(),
      recipient_email: recipientEmail || null,
      recipient_name: recipientName || null,
    })
    .select('*')
    .single();

  if (error) {
    return { link: null, backendMissing: isBackendMissing(error), error: getErrorMessage(error) };
  }
  return { link: data as ShareLink, backendMissing: false };
}

/** Fetch active + revoked share links for an analysis. */
export async function getShareLinks(analysisId: string): Promise<ShareLink[]> {
  const { data, error } = await db
    .from('hlth_vitek_share_links')
    .select('*')
    .eq('analysis_id', analysisId)
    .order('created_at', { ascending: false });

  if (error) return [];
  return (data ?? []) as ShareLink[];
}

/** Revoke a share link by id. Returns true on success. */
export async function revokeShareLink(linkId: string): Promise<{ ok: boolean; error?: string }> {
  const { error } = await db
    .from('hlth_vitek_share_links')
    .update({ revoked: true })
    .eq('id', linkId);

  if (error) return { ok: false, error: getErrorMessage(error) };
  return { ok: true };
}

/* ═══ Public share viewer (token resolution) ═══ */

export interface SharedAnalysisResult {
  analysis: VitekAnalysis | null;
  expiresAt: string | null;
  /** 'not_found' | 'expired' | 'unavailable' (viewer backend not deployed) */
  state: 'ok' | 'not_found' | 'expired' | 'unavailable';
}

/**
 * Resolve a VITEK analysis by share token for the PUBLIC viewer.
 * Prefers a SECURITY DEFINER RPC (get_vitek_shared_analysis) granted to anon;
 * falls back to an honest 'unavailable' state if the RPC is not deployed.
 */
export async function getSharedAnalysis(token: string): Promise<SharedAnalysisResult> {
  try {
    const { data, error } = await db.rpc('get_vitek_shared_analysis', { p_token: token });
    if (error) {
      if (isBackendMissing(error)) {
        return { analysis: null, expiresAt: null, state: 'unavailable' };
      }
      return { analysis: null, expiresAt: null, state: 'not_found' };
    }
    const payload = (data ?? {}) as {
      error?: string;
      analysis?: VitekAnalysis;
      expires_at?: string;
    };
    if (payload.error === 'not_found_or_expired' || !payload.analysis) {
      return { analysis: null, expiresAt: null, state: 'not_found' };
    }
    return { analysis: payload.analysis, expiresAt: payload.expires_at ?? null, state: 'ok' };
  } catch (err) {
    if (isBackendMissing(err)) {
      return { analysis: null, expiresAt: null, state: 'unavailable' };
    }
    return { analysis: null, expiresAt: null, state: 'not_found' };
  }
}

/* ═══ Consent Audit ═══ */

export interface LogConsentResult {
  ok: boolean;
  backendMissing: boolean;
  error?: string;
}

/**
 * Log medico-legal consent to the hlth_consent_audit bridge view with a real
 * SHA-256 hash per item (tamper-evidence). Records the resolved UI language so
 * the exact consent text shown to the user is auditable.
 *
 * Returns a structured result — the caller MUST hard-stop the flow if !ok.
 */
export async function logConsent(
  userId: string,
  consentItems: string[],
  language: string,
): Promise<LogConsentResult> {
  if (!userId) {
    return { ok: false, backendMissing: false, error: 'Not authenticated' };
  }

  let hashes: string[];
  try {
    hashes = await Promise.all(consentItems.map((item) => sha256Hex(`${language}:${item}`)));
  } catch (err) {
    return { ok: false, backendMissing: false, error: getErrorMessage(err) };
  }

  const { error } = await db
    .from('hlth_consent_audit')
    .insert({
      user_id: userId,
      action: 'vitek_analysis_consent',
      consent_items: consentItems,
      consent_hashes: hashes,
      consent_language: language,
      user_agent: navigator.userAgent,
    });

  if (error) {
    return { ok: false, backendMissing: isBackendMissing(error), error: getErrorMessage(error) };
  }
  return { ok: true, backendMissing: false };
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

/** Pick the legally-mandated disclaimer for the active UI language. */
export function getMandatoryDisclaimer(language: string): string {
  if (language.startsWith('ru')) return MANDATORY_DISCLAIMER_RU;
  if (language.startsWith('en')) return MANDATORY_DISCLAIMER_EN;
  return MANDATORY_DISCLAIMER_UZ; // uz + uz-cyrl
}

/** File category values; human labels come from i18n (vitek.upload.categories.*). */
export const FILE_CATEGORY_VALUES = [
  'vitek_certificate',
  'diagnosis',
  'lab_result',
  'imaging',
  'surgery',
  'other',
] as const;

export type FileCategoryValue = (typeof FILE_CATEGORY_VALUES)[number];

/* ═══ Internal user id ═══ */

/**
 * Resolve the internal user id via the deployed get_internal_user_id RPC
 * (reachable from the client). Falls back to the auth uid when the RPC is
 * unavailable. The health.* tables key user_id on auth.uid() directly, so the
 * auth uid is a safe default.
 */
export async function resolveInternalUserId(authUserId: string): Promise<string> {
  try {
    const { data, error } = await db.rpc('get_internal_user_id');
    if (!error && typeof data === 'string' && data) return data;
  } catch { /* RPC unavailable — fall through */ }
  return authUserId;
}

/* ═══ Facilities & Medications (read-only reference data) ═══ */

export interface HealthFacility {
  id: string;
  name: string | null;
  type: string | null;
  address: string | null;
  city: string | null;
  phone: string | null;
  is_accessible: boolean | null;
}

export interface HealthMedication {
  id: string;
  name: string | null;
  generic_name: string | null;
  category: string | null;
  is_subsidized: boolean | null;
  subsidy_percent: number | null;
  description: string | null;
}

export interface ListResult<T> {
  items: T[];
  backendMissing: boolean;
  error?: string;
}

/** Fetch medical facilities from the hlth_facilities bridge view. */
export async function getFacilities(): Promise<ListResult<HealthFacility>> {
  const { data, error } = await db
    .from('hlth_facilities')
    .select('*')
    .order('name', { ascending: true });

  if (error) {
    return { items: [], backendMissing: isBackendMissing(error), error: getErrorMessage(error) };
  }
  return { items: (data ?? []) as HealthFacility[], backendMissing: false };
}

/** Fetch subsidized medications from the hlth_medications bridge view. */
export async function getMedications(): Promise<ListResult<HealthMedication>> {
  const { data, error } = await db
    .from('hlth_medications')
    .select('*')
    .order('name', { ascending: true });

  if (error) {
    return { items: [], backendMissing: isBackendMissing(error), error: getErrorMessage(error) };
  }
  return { items: (data ?? []) as HealthMedication[], backendMissing: false };
}

/* ═══ Telemedicine booking (feature-detected) ═══ */

export interface BookTeleconsultResult {
  ok: boolean;
  backendMissing: boolean;
  error?: string;
}

/**
 * Attempt to book a telemedicine consultation via the hlth_teleconsultations
 * bridge view. If the view is not deployed (PGRST205) this returns
 * backendMissing=true so the UI shows an honest "unavailable" state rather than
 * faking a booking.
 */
export async function bookTeleconsultation(
  userId: string,
  input: { facilityId?: string | null; preferredAt: string; reason: string },
): Promise<BookTeleconsultResult> {
  if (!userId) return { ok: false, backendMissing: false, error: 'Not authenticated' };

  const { error } = await db
    .from('hlth_teleconsultations')
    .insert({
      user_id: userId,
      facility_id: input.facilityId ?? null,
      preferred_at: input.preferredAt,
      reason: input.reason,
      status: 'requested',
    });

  if (error) {
    return { ok: false, backendMissing: isBackendMissing(error), error: getErrorMessage(error) };
  }
  return { ok: true, backendMissing: false };
}
