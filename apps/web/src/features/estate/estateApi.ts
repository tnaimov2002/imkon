/**
 * Estate planning data layer.
 *
 * Two user-scoped backends, both RLS-enforced (auth.uid() = user_id):
 *  - estate_progress   (PK user_id; checklist jsonb + notes) — load/merge/save
 *                       the per-step / per-section completion + free-text notes.
 *  - estate_documents  (CRUD)  — will / directive / trust records with optional
 *                       file_url. Files live in the private `cv-files` bucket
 *                       under `${user.id}/estate/...` (storage RLS requires the
 *                       first path segment to equal auth.uid()).
 *
 * Uses the sanctioned `supabaseAny` escape hatch (these tables are not in the
 * generated public-schema types) plus the typed client for storage signing.
 *
 * Honesty constraints:
 *  - No fabricated documents/progress/contacts. Empty states are surfaced by UI.
 *  - "Legal review" choice is persisted into progress.checklist but the page
 *    states plainly that the partner-lawyer network is not yet live (no booking
 *    or payment is implied). Crisis line is a real tel: link rendered by the UI.
 */

import { z } from 'zod';
import { supabase, supabaseAny } from '@/lib/supabase';

/* ── Result envelope ── */

export interface Result<T> {
  data: T;
  error: string | null;
}

function errMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  return 'Unexpected error';
}

export const ESTATE_BUCKET = 'cv-files';
const SIGNED_URL_TTL = 60 * 10; // 10 minutes

/* ── Progress (checklist jsonb + notes) ── */

/**
 * Checklist is a free-form record of boolean / string flags keyed by a stable
 * step or section id (e.g. "will.step.3" or "legal_review.choice"). We merge
 * rather than replace so independent sections never clobber each other.
 */
export type ChecklistValue = boolean | string | number | null;
export type Checklist = Record<string, ChecklistValue>;

export interface ProgressRow {
  user_id: string;
  checklist: Checklist;
  notes: string | null;
  updated_at: string;
}

export async function fetchProgress(userId: string): Promise<Result<ProgressRow | null>> {
  try {
    const { data, error } = await supabaseAny
      .from('estate_progress')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();
    if (error) return { data: null, error: error.message };
    return { data: (data as ProgressRow) ?? null, error: null };
  } catch (e) {
    return { data: null, error: errMessage(e) };
  }
}

const checklistKeySchema = z.string().trim().min(1).max(120);

/**
 * Merges a partial checklist patch into the stored checklist and upserts the row
 * (PK = user_id). Loading the current row first keeps merges race-light for the
 * single-user case and avoids dropping sibling keys. Optional `notes` override.
 */
export async function saveProgressPatch(
  userId: string,
  patch: Checklist,
  notes?: string,
): Promise<Result<ProgressRow | null>> {
  // Validate keys defensively (values are constrained by ChecklistValue typing).
  for (const key of Object.keys(patch)) {
    if (!checklistKeySchema.safeParse(key).success) {
      return { data: null, error: 'invalid_checklist_key' };
    }
  }
  try {
    const current = await fetchProgress(userId);
    const mergedChecklist: Checklist = {
      ...(current.data?.checklist ?? {}),
      ...patch,
    };
    const row: Record<string, unknown> = {
      user_id: userId,
      checklist: mergedChecklist,
    };
    if (notes !== undefined) row.notes = notes;
    else if (current.data?.notes !== undefined) row.notes = current.data?.notes ?? null;

    const { data, error } = await supabaseAny
      .from('estate_progress')
      .upsert(row, { onConflict: 'user_id' })
      .select()
      .single();
    if (error) return { data: null, error: error.message };
    return { data: (data as ProgressRow) ?? null, error: null };
  } catch (e) {
    return { data: null, error: errMessage(e) };
  }
}

export async function saveNotes(
  userId: string,
  notes: string,
): Promise<Result<ProgressRow | null>> {
  const parsed = z.string().trim().max(5000).safeParse(notes);
  if (!parsed.success) return { data: null, error: 'notes_too_long' };
  return saveProgressPatch(userId, {}, parsed.data);
}

/* ── Documents (CRUD) ── */

export interface DocumentRow {
  id: string;
  user_id: string;
  document_type: string | null;
  title: string;
  content: string | null;
  file_url: string | null;
  is_notarized: boolean | null;
  status: string | null;
  valid_from: string | null;
  valid_until: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export const DOCUMENT_TYPES = [
  'will',
  'advance_directive',
  'trust',
  'power_of_attorney',
  'guardianship',
  'digital_legacy',
  'funeral_wishes',
  'other',
] as const;
export type DocumentType = (typeof DOCUMENT_TYPES)[number];

export const DOCUMENT_STATUSES = ['draft', 'in_review', 'final'] as const;
export type DocumentStatus = (typeof DOCUMENT_STATUSES)[number];

export async function fetchDocuments(userId: string): Promise<Result<DocumentRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('estate_documents')
      .select('*')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });
    if (error) return { data: [], error: error.message };
    return { data: (data as DocumentRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

const createDocumentSchema = z.object({
  user_id: z.string().uuid(),
  document_type: z.enum(DOCUMENT_TYPES),
  title: z.string().trim().min(2, 'title_too_short').max(160, 'title_too_long'),
  content: z.string().trim().max(20000).optional(),
  status: z.enum(DOCUMENT_STATUSES).default('draft'),
  file_url: z.string().trim().max(500).optional(),
});

export type CreateDocumentPayload = z.infer<typeof createDocumentSchema>;

export async function createDocument(
  payload: CreateDocumentPayload,
): Promise<Result<DocumentRow | null>> {
  const parsed = createDocumentSchema.safeParse(payload);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0]?.message ?? 'invalid_document' };
  }
  try {
    const { data, error } = await supabaseAny
      .from('estate_documents')
      .insert({
        user_id: parsed.data.user_id,
        document_type: parsed.data.document_type,
        title: parsed.data.title,
        content: parsed.data.content ?? null,
        status: parsed.data.status,
        file_url: parsed.data.file_url ?? null,
      })
      .select()
      .single();
    if (error) return { data: null, error: error.message };
    return { data: (data as DocumentRow) ?? null, error: null };
  } catch (e) {
    return { data: null, error: errMessage(e) };
  }
}

const updateDocumentSchema = z.object({
  title: z.string().trim().min(2).max(160).optional(),
  content: z.string().trim().max(20000).optional(),
  status: z.enum(DOCUMENT_STATUSES).optional(),
  document_type: z.enum(DOCUMENT_TYPES).optional(),
  file_url: z.string().trim().max(500).nullable().optional(),
});

export type UpdateDocumentPayload = z.infer<typeof updateDocumentSchema>;

export async function updateDocument(
  id: string,
  updates: UpdateDocumentPayload,
): Promise<Result<DocumentRow | null>> {
  const parsed = updateDocumentSchema.safeParse(updates);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0]?.message ?? 'invalid_document' };
  }
  try {
    const { data, error } = await supabaseAny
      .from('estate_documents')
      .update({ ...parsed.data, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .maybeSingle();
    if (error) return { data: null, error: error.message };
    return { data: (data as DocumentRow) ?? null, error: null };
  } catch (e) {
    return { data: null, error: errMessage(e) };
  }
}

export async function deleteDocument(id: string): Promise<Result<boolean>> {
  try {
    const { error } = await supabaseAny.from('estate_documents').delete().eq('id', id);
    return { data: !error, error: error?.message ?? null };
  } catch (e) {
    return { data: false, error: errMessage(e) };
  }
}

/* ── File upload (private cv-files bucket) ── */

const MAX_FILE_BYTES = 15 * 1024 * 1024; // 15 MB
const ALLOWED_MIME = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

function sanitizeFilename(name: string): string {
  const dot = name.lastIndexOf('.');
  const ext = dot >= 0 ? name.slice(dot).toLowerCase().replace(/[^.a-z0-9]/g, '') : '';
  const base = (dot >= 0 ? name.slice(0, dot) : name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'file';
  return `${base}${ext}`;
}

/**
 * Uploads to `${userId}/estate/${timestamp}-${safeName}` in the private
 * cv-files bucket and returns the stored object path (not a public URL — the
 * bucket is private; use `signedUrl` to render/download). Validates size + MIME.
 */
export async function uploadDocumentFile(
  userId: string,
  file: File,
): Promise<Result<string | null>> {
  if (file.size > MAX_FILE_BYTES) return { data: null, error: 'file_too_large' };
  if (!ALLOWED_MIME.has(file.type)) return { data: null, error: 'file_type_unsupported' };
  const path = `${userId}/estate/${Date.now()}-${sanitizeFilename(file.name)}`;
  try {
    const { error } = await supabase.storage
      .from(ESTATE_BUCKET)
      .upload(path, file, { upsert: false, contentType: file.type });
    if (error) return { data: null, error: error.message };
    return { data: path, error: null };
  } catch (e) {
    return { data: null, error: errMessage(e) };
  }
}

export async function signedUrl(path: string): Promise<Result<string | null>> {
  try {
    const { data, error } = await supabase.storage
      .from(ESTATE_BUCKET)
      .createSignedUrl(path, SIGNED_URL_TTL);
    if (error) return { data: null, error: error.message };
    return { data: data?.signedUrl ?? null, error: null };
  } catch (e) {
    return { data: null, error: errMessage(e) };
  }
}
