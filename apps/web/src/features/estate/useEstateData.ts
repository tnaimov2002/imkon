/**
 * Estate planning data hooks.
 *
 * - useEstateProgress: loads the user's checklist+notes, exposes helpers to
 *   toggle a checklist key, set a stored choice, and save notes — each persists
 *   via a server-side merge so independent sections never clobber each other.
 * - useEstateDocuments: loads the user's document records and exposes create /
 *   update / delete / upload mutations with sonner feedback.
 *
 * All writes require auth (useAuth); unauthenticated users get honest sign-in
 * prompts and read paths return empty state rather than fabricated data.
 */

import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { toast } from 'sonner';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  fetchProgress,
  saveProgressPatch,
  saveNotes,
  fetchDocuments,
  createDocument,
  updateDocument,
  deleteDocument,
  uploadDocumentFile,
  signedUrl,
  type Checklist,
  type ChecklistValue,
  type DocumentRow,
  type CreateDocumentPayload,
  type UpdateDocumentPayload,
} from './estateApi';

/* ── Progress ── */

export interface EstateProgressState {
  checklist: Checklist;
  notes: string;
  loading: boolean;
  error: string | null;
  saving: boolean;
  isSignedIn: boolean;
  setValue: (key: string, value: ChecklistValue) => Promise<boolean>;
  toggle: (key: string) => Promise<boolean>;
  setNotes: (value: string) => Promise<boolean>;
  refetch: () => Promise<void>;
}

export function useEstateProgress(): EstateProgressState {
  const { user } = useAuth();
  const { t } = useTranslation('estate');
  const [checklist, setChecklist] = useState<Checklist>({});
  const [notes, setNotesState] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    if (!user?.id) {
      setChecklist({});
      setNotesState('');
      setError(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const result = await fetchProgress(user.id);
    setChecklist(result.data?.checklist ?? {});
    setNotesState(result.data?.notes ?? '');
    setError(result.error);
    setLoading(false);
  }, [user?.id]);

  useEffect(() => {
    void load();
  }, [load]);

  const setValue = useCallback(
    async (key: string, value: ChecklistValue): Promise<boolean> => {
      if (!user?.id) {
        toast.error(t('errors.sign_in_required', 'Davom etish uchun tizimga kiring'));
        return false;
      }
      const snapshot = checklist;
      setChecklist((prev) => ({ ...prev, [key]: value }));
      setSaving(true);
      const result = await saveProgressPatch(user.id, { [key]: value });
      setSaving(false);
      if (!result.data) {
        setChecklist(snapshot);
        toast.error(result.error ?? t('errors.save_failed', 'Saqlashda xatolik yuz berdi'));
        return false;
      }
      setChecklist(result.data.checklist ?? {});
      toast.success(t('toasts.saved', 'Saqlandi'));
      return true;
    },
    [user?.id, checklist, t],
  );

  const toggle = useCallback(
    (key: string): Promise<boolean> => setValue(key, !checklist[key]),
    [setValue, checklist],
  );

  const setNotes = useCallback(
    async (value: string): Promise<boolean> => {
      if (!user?.id) {
        toast.error(t('errors.sign_in_required', 'Davom etish uchun tizimga kiring'));
        return false;
      }
      setSaving(true);
      const result = await saveNotes(user.id, value);
      setSaving(false);
      if (!result.data) {
        toast.error(
          result.error === 'notes_too_long'
            ? t('errors.notes_too_long', 'Eslatma juda uzun')
            : result.error ?? t('errors.save_failed', 'Saqlashda xatolik yuz berdi'),
        );
        return false;
      }
      setNotesState(result.data.notes ?? '');
      toast.success(t('toasts.notes_saved', 'Eslatma saqlandi'));
      return true;
    },
    [user?.id, t],
  );

  return {
    checklist,
    notes,
    loading,
    error,
    saving,
    isSignedIn: Boolean(user?.id),
    setValue,
    toggle,
    setNotes,
    refetch: load,
  };
}

/* ── Documents ── */

function mapDocError(t: TFunction, code: string): string {
  switch (code) {
    case 'title_too_short':
      return t('errors.doc_title_short', 'Sarlavha juda qisqa');
    case 'title_too_long':
      return t('errors.doc_title_long', 'Sarlavha juda uzun');
    case 'file_too_large':
      return t('errors.file_too_large', 'Fayl juda katta (maks. 15 MB)');
    case 'file_type_unsupported':
      return t('errors.file_type', 'Fayl turi qoʻllab-quvvatlanmaydi');
    default:
      return t('errors.doc_failed', 'Amalni bajarib boʻlmadi');
  }
}

export interface EstateDocumentsState {
  documents: DocumentRow[];
  loading: boolean;
  error: string | null;
  busy: boolean;
  isSignedIn: boolean;
  create: (input: Omit<CreateDocumentPayload, 'user_id'>, file?: File | null) => Promise<boolean>;
  update: (id: string, updates: UpdateDocumentPayload) => Promise<boolean>;
  remove: (id: string) => Promise<boolean>;
  openFile: (path: string) => Promise<void>;
  refetch: () => Promise<void>;
}

export function useEstateDocuments(): EstateDocumentsState {
  const { user } = useAuth();
  const { t } = useTranslation('estate');
  const [documents, setDocuments] = useState<DocumentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!user?.id) {
      setDocuments([]);
      setError(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const result = await fetchDocuments(user.id);
    setDocuments(result.data);
    setError(result.error);
    setLoading(false);
  }, [user?.id]);

  useEffect(() => {
    void load();
  }, [load]);

  const create = useCallback(
    async (input: Omit<CreateDocumentPayload, 'user_id'>, file?: File | null): Promise<boolean> => {
      if (!user?.id) {
        toast.error(t('errors.sign_in_required', 'Davom etish uchun tizimga kiring'));
        return false;
      }
      setBusy(true);
      let filePath: string | undefined;
      if (file) {
        const up = await uploadDocumentFile(user.id, file);
        if (!up.data) {
          setBusy(false);
          toast.error(mapDocError(t, up.error ?? ''));
          return false;
        }
        filePath = up.data;
      }
      const result = await createDocument({ ...input, user_id: user.id, file_url: filePath });
      setBusy(false);
      if (!result.data) {
        toast.error(mapDocError(t, result.error ?? ''));
        return false;
      }
      toast.success(t('toasts.doc_created', 'Hujjat saqlandi'));
      await load();
      return true;
    },
    [user?.id, t, load],
  );

  const update = useCallback(
    async (id: string, updates: UpdateDocumentPayload): Promise<boolean> => {
      setBusy(true);
      const result = await updateDocument(id, updates);
      setBusy(false);
      if (!result.data) {
        toast.error(mapDocError(t, result.error ?? ''));
        return false;
      }
      toast.success(t('toasts.doc_updated', 'Hujjat yangilandi'));
      await load();
      return true;
    },
    [t, load],
  );

  const remove = useCallback(
    async (id: string): Promise<boolean> => {
      setBusy(true);
      const result = await deleteDocument(id);
      setBusy(false);
      if (!result.data) {
        toast.error(result.error ?? t('errors.doc_failed', 'Amalni bajarib boʻlmadi'));
        return false;
      }
      toast.success(t('toasts.doc_deleted', 'Hujjat oʻchirildi'));
      await load();
      return true;
    },
    [t, load],
  );

  const openFile = useCallback(
    async (path: string): Promise<void> => {
      const result = await signedUrl(path);
      if (!result.data) {
        toast.error(result.error ?? t('errors.file_open', 'Faylni ochib boʻlmadi'));
        return;
      }
      window.open(result.data, '_blank', 'noopener,noreferrer');
    },
    [t],
  );

  return {
    documents,
    loading,
    error,
    busy,
    isSignedIn: Boolean(user?.id),
    create,
    update,
    remove,
    openFile,
    refetch: load,
  };
}
