/**
 * ChildProfiles — CRUD for the signed-in parent's children (children_profiles).
 *
 * Add / edit children and remove with a confirm Dialog. All writes go through
 * bolalarApi (zod-validated, parent-scoped RLS). Honest loading / error / empty
 * states; success & failure surfaced via sonner toasts and aria-live.
 */
import { useCallback, useState, type ChangeEvent, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowLeft, Plus, Pencil, Trash2, Baby, School, Stethoscope, AlertCircle } from 'lucide-react';
import { Dialog } from '@/components/ui/Dialog';
import { useAuth } from '@/features/auth/AuthProvider';
import { useChildren } from './useBolalarData';
import {
  createChild,
  updateChild,
  deleteChild,
  type ChildProfileRow,
  type ChildInput,
} from './bolalarApi';

interface ChildProfilesProps {
  onBack: () => void;
}

interface FormState {
  name: string;
  birth_date: string;
  disability_type: string;
  school_name: string;
  therapist_name: string;
  notes: string;
}

const EMPTY_FORM: FormState = {
  name: '',
  birth_date: '',
  disability_type: '',
  school_name: '',
  therapist_name: '',
  notes: '',
};

function toForm(child: ChildProfileRow): FormState {
  return {
    name: child.name ?? '',
    birth_date: child.birth_date ?? '',
    disability_type: child.disability_type ?? '',
    school_name: child.school_name ?? '',
    therapist_name: child.therapist_name ?? '',
    notes: child.notes ?? '',
  };
}

export function ChildProfiles({ onBack }: ChildProfilesProps) {
  const { t } = useTranslation('bolalar');
  const { user } = useAuth();
  const { data: children, loading, error, refetch } = useChildren();

  const [editing, setEditing] = useState<ChildProfileRow | null>(null);
  const [isFormOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [nameError, setNameError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState<ChildProfileRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const openAdd = useCallback(() => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setNameError(null);
    setFormOpen(true);
  }, []);

  const openEdit = useCallback((child: ChildProfileRow) => {
    setEditing(child);
    setForm(toForm(child));
    setNameError(null);
    setFormOpen(true);
  }, []);

  const closeForm = useCallback(() => {
    if (saving) return;
    setFormOpen(false);
  }, [saving]);

  const handleField = useCallback(
    (field: keyof FormState) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
      if (field === 'name') setNameError(null);
    },
    [],
  );

  const handleSubmit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      if (!user?.id) {
        toast.error(t('common.signInRequired'));
        return;
      }
      if (!form.name.trim()) {
        setNameError(t('profiles.form.nameRequired'));
        return;
      }
      setSaving(true);
      const payload: ChildInput = {
        parent_id: user.id,
        name: form.name,
        birth_date: form.birth_date,
        disability_type: form.disability_type,
        school_name: form.school_name,
        therapist_name: form.therapist_name,
        notes: form.notes,
      };
      const result = editing
        ? await updateChild(editing.id, payload)
        : await createChild(payload);
      setSaving(false);
      if (result.error || !result.data) {
        toast.error(editing ? t('profiles.toast.updateFailed') : t('profiles.toast.createFailed'));
        return;
      }
      toast.success(editing ? t('profiles.toast.updated') : t('profiles.toast.created'));
      setFormOpen(false);
      await refetch();
    },
    [user?.id, form, editing, refetch, t],
  );

  const confirmDelete = useCallback(async () => {
    if (!toDelete) return;
    setDeleting(true);
    const result = await deleteChild(toDelete.id);
    setDeleting(false);
    if (!result.data) {
      toast.error(t('profiles.toast.deleteFailed'));
      return;
    }
    toast.success(t('profiles.toast.deleted'));
    setToDelete(null);
    await refetch();
  }, [toDelete, refetch, t]);

  return (
    <div className="bolalar-profiles">
      <div className="bolalar-section-header">
        <button className="bolalar-back-btn" onClick={onBack} aria-label={t('common.back')}>
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <div className="bolalar-section-header__text">
          <h1 className="bolalar-section-title">{t('profiles.title')}</h1>
          <p className="bolalar-section-subtitle">{t('profiles.subtitle')}</p>
        </div>
        <button className="bolalar-btn bolalar-btn--primary bolalar-header-action" onClick={openAdd}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          {t('profiles.add')}
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="bolalar-card-grid" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="bolalar-skeleton-card" />
          ))}
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="bolalar-state bolalar-state--error" role="alert">
          <AlertCircle className="h-8 w-8" aria-hidden="true" />
          <p>{t('common.error')}</p>
          <button className="bolalar-btn bolalar-btn--outline bolalar-btn--sm" onClick={() => void refetch()}>
            {t('common.retry')}
          </button>
        </div>
      )}

      {/* Empty */}
      {!loading && !error && children.length === 0 && (
        <div className="bolalar-state bolalar-state--empty">
          <Baby className="h-10 w-10" aria-hidden="true" />
          <h2 className="bolalar-state__title">{t('profiles.emptyTitle')}</h2>
          <p className="bolalar-state__desc">{t('profiles.emptyDesc')}</p>
          <button className="bolalar-btn bolalar-btn--primary" onClick={openAdd}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            {t('profiles.add')}
          </button>
        </div>
      )}

      {/* List */}
      {!loading && !error && children.length > 0 && (
        <ul className="bolalar-child-list">
          {children.map((child) => (
            <li key={child.id} className="bolalar-child-card">
              <div className="bolalar-child-card__avatar" aria-hidden="true">
                {child.name.charAt(0).toUpperCase()}
              </div>
              <div className="bolalar-child-card__body">
                <h3 className="bolalar-child-card__name">{child.name}</h3>
                <div className="bolalar-child-card__meta">
                  {child.birth_date && (
                    <span>
                      🎂 {child.birth_date}
                    </span>
                  )}
                  {child.disability_type && (
                    <span className="bolalar-child-card__tag">{child.disability_type}</span>
                  )}
                  {child.school_name && (
                    <span>
                      <School className="h-3.5 w-3.5" aria-hidden="true" /> {child.school_name}
                    </span>
                  )}
                  {child.therapist_name && (
                    <span>
                      <Stethoscope className="h-3.5 w-3.5" aria-hidden="true" /> {child.therapist_name}
                    </span>
                  )}
                </div>
                {child.notes && <p className="bolalar-child-card__notes">{child.notes}</p>}
              </div>
              <div className="bolalar-child-card__actions">
                <button
                  className="bolalar-icon-btn"
                  onClick={() => openEdit(child)}
                  aria-label={t('profiles.editAria', { name: child.name })}
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  className="bolalar-icon-btn bolalar-icon-btn--danger"
                  onClick={() => setToDelete(child)}
                  aria-label={t('profiles.deleteAria', { name: child.name })}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Add / Edit dialog */}
      <Dialog
        isOpen={isFormOpen}
        onClose={closeForm}
        title={editing ? t('profiles.editTitle') : t('profiles.addTitle')}
        size="md"
      >
        <form onSubmit={handleSubmit} className="bolalar-form">
          <div className="bolalar-field">
            <label htmlFor="bolalar-child-name" className="bolalar-label">
              {t('profiles.form.name')} <span aria-hidden="true">*</span>
            </label>
            <input
              id="bolalar-child-name"
              className="bolalar-input"
              type="text"
              value={form.name}
              onChange={handleField('name')}
              required
              maxLength={120}
              aria-invalid={nameError ? 'true' : undefined}
              aria-describedby={nameError ? 'bolalar-child-name-error' : undefined}
            />
            {nameError && (
              <p id="bolalar-child-name-error" className="bolalar-field-error" role="alert">
                {nameError}
              </p>
            )}
          </div>

          <div className="bolalar-field">
            <label htmlFor="bolalar-child-birth" className="bolalar-label">
              {t('profiles.form.birthDate')}
            </label>
            <input
              id="bolalar-child-birth"
              className="bolalar-input"
              type="date"
              value={form.birth_date}
              onChange={handleField('birth_date')}
            />
          </div>

          <div className="bolalar-field">
            <label htmlFor="bolalar-child-disability" className="bolalar-label">
              {t('profiles.form.disabilityType')}
            </label>
            <input
              id="bolalar-child-disability"
              className="bolalar-input"
              type="text"
              value={form.disability_type}
              onChange={handleField('disability_type')}
              maxLength={120}
              placeholder={t('profiles.form.disabilityPlaceholder')}
            />
          </div>

          <div className="bolalar-field">
            <label htmlFor="bolalar-child-school" className="bolalar-label">
              {t('profiles.form.school')}
            </label>
            <input
              id="bolalar-child-school"
              className="bolalar-input"
              type="text"
              value={form.school_name}
              onChange={handleField('school_name')}
              maxLength={200}
            />
          </div>

          <div className="bolalar-field">
            <label htmlFor="bolalar-child-therapist" className="bolalar-label">
              {t('profiles.form.therapist')}
            </label>
            <input
              id="bolalar-child-therapist"
              className="bolalar-input"
              type="text"
              value={form.therapist_name}
              onChange={handleField('therapist_name')}
              maxLength={200}
            />
          </div>

          <div className="bolalar-field">
            <label htmlFor="bolalar-child-notes" className="bolalar-label">
              {t('profiles.form.notes')}
            </label>
            <textarea
              id="bolalar-child-notes"
              className="bolalar-input bolalar-textarea"
              value={form.notes}
              onChange={handleField('notes')}
              maxLength={2000}
              rows={3}
            />
          </div>

          <div className="bolalar-form__actions">
            <button
              type="button"
              className="bolalar-btn bolalar-btn--outline"
              onClick={closeForm}
              disabled={saving}
            >
              {t('common.cancel')}
            </button>
            <button type="submit" className="bolalar-btn bolalar-btn--primary" disabled={saving}>
              {saving ? t('common.saving') : t('common.save')}
            </button>
          </div>
        </form>
      </Dialog>

      {/* Delete confirm dialog */}
      <Dialog
        isOpen={toDelete !== null}
        onClose={() => (deleting ? undefined : setToDelete(null))}
        title={t('profiles.deleteTitle')}
        description={toDelete ? t('profiles.deleteConfirm', { name: toDelete.name }) : ''}
        size="sm"
      >
        <div className="bolalar-form__actions">
          <button
            type="button"
            className="bolalar-btn bolalar-btn--outline"
            onClick={() => setToDelete(null)}
            disabled={deleting}
          >
            {t('common.cancel')}
          </button>
          <button
            type="button"
            className="bolalar-btn bolalar-btn--danger"
            onClick={() => void confirmDelete()}
            disabled={deleting}
          >
            {deleting ? t('common.deleting') : t('profiles.deleteAction')}
          </button>
        </div>
      </Dialog>
    </div>
  );
}
