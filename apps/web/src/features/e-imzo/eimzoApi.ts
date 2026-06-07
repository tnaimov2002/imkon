/**
 * E-Imzo Module — API Layer
 *
 * Real data access for the legally-binding e-signature surface. All reads are
 * user-scoped; all writes set user_id = auth uid and validate with zod at the
 * boundary. NOTHING here fabricates a signature, certificate, or "synced" state.
 *
 * Tables (public schema, reachable via supabaseAny.from()):
 *   - doc_certificates  (id,user_id,name,issuer,cert_type,issued_at,verified,
 *                        file_url,qr_code_url,metadata,created_at)
 *   - doc_user_forms    (…,attachments jsonb,status,submission_method,…)
 *
 * Signing: the ai/eimzo-sign edge function computes nothing it can fake — the
 * REAL SHA-256 is computed client-side here and the function relays a government
 * signature ONLY when EIMZO_API_KEY is configured, otherwise it reports
 * { configured:false } and we surface an honest 'pending accreditation' state.
 *
 * NOTE (security): at audit time doc_certificates / doc_user_forms had RLS
 * DISABLED on the live DB. Every query here therefore ALSO filters by user_id
 * explicitly as defence-in-depth, and the RLS gap is flagged in
 * audit/raw/shared-requests-e-imzo.md. Do not rely on the client filter alone —
 * RLS must be enabled server-side.
 */
import { supabase, supabaseAny } from '@/lib/supabase';
import { z } from 'zod';

const db = supabaseAny;

/* ═══ Storage ═══ */
// User owns ${user.id}/... in cv-files. We namespace e-imzo uploads under
// ${user.id}/eimzo/. A dedicated 'user-documents' bucket is requested in
// shared-requests; until then cv-files (owner-scoped) is used.
export const EIMZO_BUCKET = 'cv-files';
export const EIMZO_PREFIX = 'eimzo';

/* ═══ Error helpers ═══ */

const PGRST_TABLE_MISSING = 'PGRST205';
const PGRST_FN_MISSING = 'PGRST202';

interface PgErrorLike {
  code?: string;
  message?: string;
}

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

/* ═══ Cryptographic hashing (REAL SHA-256 via Web Crypto) ═══ */

/** Real SHA-256 hex digest of a file's bytes. */
export async function sha256File(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const digest = await crypto.subtle.digest('SHA-256', buffer);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/* ═══ Types ═══ */

export type CertType = 'eimzo' | 'cloud' | 'token';

export interface EimzoCertificate {
  id: string;
  user_id: string;
  name: string;
  issuer: string | null;
  cert_type: string | null;
  issued_at: string | null;
  verified: boolean;
  file_url: string | null;
  qr_code_url: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

export type SigningStatus =
  | 'pending_accreditation'
  | 'signed'
  | 'failed'
  | 'fully_signed'
  | 'pending_signatures';

export interface SignatureAttachment {
  kind?: string;
  document_hash?: string;
  hash_algorithm?: string;
  certificate_ref?: string | null;
  file_name?: string | null;
  file_path?: string | null;
  status?: string;
  configured?: boolean;
  signature_hash?: string | null;
  requested_at?: string;
}

export interface SignedDocument {
  id: string;
  user_id: string;
  title: string;
  status: string;
  submission_method: string | null;
  signatories: string[];
  documentHash: string | null;
  filePath: string | null;
  signedAt: string | null;
  created_at: string;
}

export interface ListResult<T> {
  items: T[];
  backendMissing: boolean;
  error?: string;
}

/* ═══ Certificates ═══ */

/** Fetch the user's E-Imzo certificates (owner-scoped). */
export async function getCertificates(userId: string): Promise<ListResult<EimzoCertificate>> {
  if (!userId) return { items: [], backendMissing: false, error: 'Not authenticated' };
  const { data, error } = await db
    .from('doc_certificates')
    .select('*')
    .eq('user_id', userId)
    .eq('cert_type', 'eimzo')
    .order('created_at', { ascending: false });

  if (error) {
    return { items: [], backendMissing: isBackendMissing(error), error: getErrorMessage(error) };
  }
  return { items: (data ?? []) as EimzoCertificate[], backendMissing: false };
}

export const addCertificateSchema = z.object({
  name: z.string().trim().min(1).max(160),
  issuer: z.string().trim().min(1).max(160),
  cert_type: z.enum(['eimzo', 'cloud', 'token']),
  issued_at: z.string().trim().min(1),
  fingerprint: z.string().trim().max(256).optional(),
});

export type AddCertificateInput = z.infer<typeof addCertificateSchema>;

export interface MutationResult<T> {
  data: T | null;
  backendMissing: boolean;
  error?: string;
}

/**
 * Persist a new certificate. ALWAYS verified=false (no client may self-assert a
 * verified PKI cert) — the UI shows an honest "unverified" badge. cert_type is
 * stored as 'eimzo' (table category) with the specific kind in metadata.kind.
 */
export async function addCertificate(
  userId: string,
  input: AddCertificateInput,
): Promise<MutationResult<EimzoCertificate>> {
  if (!userId) return { data: null, backendMissing: false, error: 'Not authenticated' };

  const { data, error } = await db
    .from('doc_certificates')
    .insert({
      user_id: userId,
      name: input.name,
      issuer: input.issuer,
      cert_type: 'eimzo',
      issued_at: input.issued_at,
      verified: false,
      metadata: {
        kind: input.cert_type,
        fingerprint: input.fingerprint || null,
        source: 'user_entered',
      },
    })
    .select('*')
    .single();

  if (error) {
    return { data: null, backendMissing: isBackendMissing(error), error: getErrorMessage(error) };
  }
  return { data: data as EimzoCertificate, backendMissing: false };
}

/** Remove a certificate (owner-scoped, destructive — caller must confirm). */
export async function removeCertificate(
  userId: string,
  certId: string,
): Promise<{ ok: boolean; error?: string }> {
  if (!userId) return { ok: false, error: 'Not authenticated' };
  const { error } = await db
    .from('doc_certificates')
    .delete()
    .eq('id', certId)
    .eq('user_id', userId);
  if (error) return { ok: false, error: getErrorMessage(error) };
  return { ok: true };
}

/* ═══ Signed-document vault (doc_user_forms with eimzo signature attachments) ═══ */

interface RawForm {
  id: string;
  user_id: string;
  status: string;
  submission_method: string | null;
  filled_data: Record<string, unknown> | null;
  attachments: unknown;
  created_at: string;
}

function extractSignature(attachments: unknown): SignatureAttachment | null {
  if (!Array.isArray(attachments)) return null;
  const sigs = attachments.filter(
    (a): a is SignatureAttachment =>
      typeof a === 'object' && a !== null && (a as SignatureAttachment).kind === 'eimzo_signature',
  );
  if (sigs.length === 0) return null;
  // Latest signature attempt wins.
  return sigs[sigs.length - 1] ?? null;
}

function toSignedDocument(row: RawForm): SignedDocument {
  const sig = extractSignature(row.attachments);
  const filled = row.filled_data ?? {};
  const title =
    sig?.file_name ||
    (typeof filled.eimzo_document === 'string' ? filled.eimzo_document : null) ||
    'Hujjat';
  return {
    id: row.id,
    user_id: row.user_id,
    title,
    status: sig?.status || row.status,
    submission_method: row.submission_method,
    signatories: [],
    documentHash: sig?.document_hash ?? null,
    filePath: sig?.file_path ?? null,
    signedAt: sig?.requested_at ?? row.created_at,
    created_at: row.created_at,
  };
}

/** Fetch the user's e-imzo signed/pending documents. */
export async function getSignedDocuments(userId: string): Promise<ListResult<SignedDocument>> {
  if (!userId) return { items: [], backendMissing: false, error: 'Not authenticated' };
  const { data, error } = await db
    .from('doc_user_forms')
    .select('id,user_id,status,submission_method,filled_data,attachments,created_at')
    .eq('user_id', userId)
    .eq('submission_method', 'eimzo')
    .order('created_at', { ascending: false });

  if (error) {
    return { items: [], backendMissing: isBackendMissing(error), error: getErrorMessage(error) };
  }
  const items = ((data ?? []) as RawForm[]).map(toSignedDocument);
  return { items, backendMissing: false };
}

/* ═══ File upload ═══ */

const ACCEPTED_SIGN_EXT = /\.(pdf|docx?|xml)$/i;
export const MAX_SIGN_FILE_SIZE = 25 * 1024 * 1024; // 25 MB

export interface UploadResult {
  path: string | null;
  fileHash: string | null;
  error?: string;
}

/** Validate a document chosen for signing. Returns an i18n error key or null. */
export function validateSignFile(file: File): 'errType' | 'errTooLarge' | 'errEmpty' | null {
  if (!ACCEPTED_SIGN_EXT.test(file.name)) return 'errType';
  if (file.size > MAX_SIGN_FILE_SIZE) return 'errTooLarge';
  if (file.size === 0) return 'errEmpty';
  return null;
}

/**
 * Upload the document to the owner-scoped cv-files/${userId}/eimzo/ folder and
 * compute its REAL SHA-256. Blocks the signing flow until this succeeds.
 */
export async function uploadSignDocument(userId: string, file: File): Promise<UploadResult> {
  if (!userId) return { path: null, fileHash: null, error: 'Not authenticated' };
  try {
    const fileHash = await sha256File(file);
    const ext = (file.name.split('.').pop() || 'bin').toLowerCase();
    const path = `${userId}/${EIMZO_PREFIX}/${fileHash}.${ext}`;
    const uploadOptions = file.type
      ? { upsert: true, contentType: file.type }
      : { upsert: true };
    const { error } = await supabase.storage
      .from(EIMZO_BUCKET)
      .upload(path, file, uploadOptions);
    if (error) {
      return { path: null, fileHash, error: getErrorMessage(error) };
    }
    return { path, fileHash };
  } catch (err) {
    return { path: null, fileHash: null, error: getErrorMessage(err) };
  }
}

/** Short-lived signed URL for a private signing document (never getPublicUrl). */
export async function getSignedDocumentUrl(
  path: string,
  expiresInSeconds = 300,
): Promise<{ url: string | null; error?: string }> {
  try {
    const { data, error } = await supabase.storage
      .from(EIMZO_BUCKET)
      .createSignedUrl(path, expiresInSeconds);
    if (error || !data?.signedUrl) {
      return { url: null, error: error ? getErrorMessage(error) : 'No signed URL returned' };
    }
    return { url: data.signedUrl };
  } catch (err) {
    return { url: null, error: getErrorMessage(err) };
  }
}

/* ═══ Signing (edge function) ═══ */

export interface SignRequestInput {
  documentHash: string;
  certificateRef?: string;
  fileName?: string;
  filePath?: string;
  formId?: string;
}

export interface SignResult {
  /** True only when the government E-IMZO service is connected AND signed. */
  configured: boolean;
  status: SigningStatus;
  documentHash: string;
  signatureHash: string | null;
  signedAt: string | null;
  formId: string | null;
  persisted: boolean;
  message?: string;
  error?: string;
}

/**
 * Invoke the eimzo-sign edge function with the REAL document hash. Returns an
 * honest result: when unconfigured, configured=false + status
 * 'pending_accreditation'. NEVER returns a fabricated signature.
 */
export async function requestSignature(input: SignRequestInput): Promise<SignResult> {
  const base: SignResult = {
    configured: false,
    status: 'pending_accreditation',
    documentHash: input.documentHash,
    signatureHash: null,
    signedAt: null,
    formId: null,
    persisted: false,
  };
  try {
    const { data, error } = await supabase.functions.invoke('eimzo-sign', {
      body: {
        documentHash: input.documentHash,
        certificateRef: input.certificateRef ?? '',
        fileName: input.fileName ?? '',
        filePath: input.filePath ?? '',
        formId: input.formId ?? '',
      },
    });
    if (error) {
      return { ...base, error: getErrorMessage(error) };
    }
    const p = (data ?? {}) as Partial<SignResult> & { error?: string };
    if (p.error && !p.status) {
      return { ...base, error: p.error };
    }
    return {
      configured: p.configured === true,
      status: (p.status as SigningStatus) ?? 'pending_accreditation',
      documentHash: p.documentHash ?? input.documentHash,
      signatureHash: p.signatureHash ?? null,
      signedAt: p.signedAt ?? null,
      formId: p.formId ?? null,
      persisted: p.persisted === true,
      ...(p.message ? { message: p.message } : {}),
      ...(p.error ? { error: p.error } : {}),
    };
  } catch (err) {
    return { ...base, error: getErrorMessage(err) };
  }
}

/* ═══ Public verification (by document hash) ═══ */

export interface VerifyResult {
  state: 'found' | 'not_found' | 'error';
  status?: string;
  signedAt?: string | null;
  documentHash?: string;
  error?: string;
}

const HEX64_RE = /^[0-9a-f]{64}$/i;

/** Normalize user input ("SHA256:abc…" / spaces) into a bare 64-char hex hash. */
export function normalizeHashInput(raw: string): string {
  return raw
    .trim()
    .replace(/^sha-?256:?/i, '')
    .replace(/\s+/g, '')
    .toLowerCase();
}

/**
 * Public verification: resolve a document hash against persisted signature
 * attachments. Uses a JSONB containment query over doc_user_forms.attachments.
 * If nothing matches, says so honestly. (RLS-permitting; for a fully public
 * cross-user verifier a SECURITY DEFINER RPC is requested in shared-requests.)
 */
export async function verifyByHash(rawHash: string): Promise<VerifyResult> {
  const documentHash = normalizeHashInput(rawHash);
  if (!HEX64_RE.test(documentHash)) {
    return { state: 'error', error: 'invalid_hash' };
  }
  try {
    const { data, error } = await db
      .from('doc_user_forms')
      .select('attachments,created_at,status')
      .contains('attachments', [{ kind: 'eimzo_signature', document_hash: documentHash }])
      .limit(1);

    if (error) {
      return { state: 'error', error: getErrorMessage(error) };
    }
    const rows = (data ?? []) as RawForm[];
    if (rows.length === 0) {
      return { state: 'not_found', documentHash };
    }
    const sig = extractSignature(rows[0]!.attachments);
    return {
      state: 'found',
      documentHash,
      status: sig?.status ?? rows[0]!.status,
      signedAt: sig?.requested_at ?? rows[0]!.created_at,
    };
  } catch (err) {
    return { state: 'error', error: getErrorMessage(err) };
  }
}

/* ═══ Helpers ═══ */

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Short hash for compact display (first 12 hex + ellipsis). */
export function shortHash(hash: string | null | undefined): string {
  if (!hash) return '—';
  return hash.length > 16 ? `${hash.slice(0, 12)}…` : hash;
}
