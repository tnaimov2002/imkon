/**
 * FamilyResources — family documents backed by real Supabase Storage objects
 * under `campaign-documents/${user.id}/family/<category>/`.
 *
 * - Real upload (file picker → storage.upload), real listing (storage.list),
 *   real download/open via short-lived signed URLs, and confirmed delete.
 * - Category filter chips expose aria-pressed and a non-colour affordance.
 * - Honest loading / error / empty states; no mock rows, no dead controls.
 *
 * NOTE: file metadata (title/description/category) currently lives only in the
 * object path. A dedicated `family_resources` metadata table and a
 * `family-documents` bucket are requested in audit/raw (see shared-requests /
 * db-requests drafts) for richer descriptions and per-file sharing.
 */
import { useCallback, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  ArrowLeft,
  FileText,
  Download,
  Upload,
  Search,
  ExternalLink,
  Trash2,
  AlertTriangle,
  Loader2,
  Check,
} from 'lucide-react';
import { useAuth } from '@/features/auth/AuthProvider';
import { OilaDialog } from './OilaDialog';
import { useFamilyResources } from './useOilaData';
import {
  uploadResource,
  getResourceSignedUrl,
  removeResource,
  type FamilyResourceItem,
} from './oilaApi';

interface FamilyResourcesProps {
  onBack: () => void;
}

const CATEGORIES = ['document', 'benefit', 'guide', 'contact', 'other'] as const;
type ResourceCategory = (typeof CATEGORIES)[number];

const CATEGORY_ICON: Record<string, string> = {
  document: '📄',
  benefit: '💰',
  guide: '📖',
  contact: '📞',
  other: '📌',
};

function formatBytes(bytes: number | null): string | null {
  if (bytes === null) return null;
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function FamilyResources({ onBack }: FamilyResourcesProps) {
  const { t } = useTranslation('oila');
  const { user } = useAuth();
  const { data: resources, loading, error, refetch } = useFamilyResources();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<ResourceCategory | null>(null);
  const [uploadCategory, setUploadCategory] = useState<ResourceCategory>('document');
  const [uploading, setUploading] = useState(false);
  const [busyPath, setBusyPath] = useState<string | null>(null);
  const [pendingRemove, setPendingRemove] = useState<FamilyResourceItem | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(
    () =>
      resources
        .filter((r) => !activeFilter || r.category === activeFilter)
        .filter((r) => !searchQuery || r.name.toLowerCase().includes(searchQuery.toLowerCase())),
    [resources, activeFilter, searchQuery],
  );

  const handlePickFile = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileSelected = useCallback(
    async (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = ''; // allow re-selecting the same file
      if (!file) return;
      if (!user?.id) {
        toast.error(t('common.signInRequired'));
        return;
      }
      setUploading(true);
      const res = await uploadResource({ userId: user.id, category: uploadCategory, file });
      setUploading(false);
      if (res.error || !res.data) {
        const msg =
          res.error === 'file_too_large'
            ? t('resources.tooLarge')
            : res.error === 'empty_file'
              ? t('resources.emptyFile')
              : t('resources.uploadError');
        toast.error(msg);
        return;
      }
      toast.success(t('resources.uploaded'));
      await refetch();
    },
    [user?.id, uploadCategory, t, refetch],
  );

  const handleDownload = useCallback(
    async (item: FamilyResourceItem, openInTab: boolean) => {
      setBusyPath(item.path);
      const res = await getResourceSignedUrl(item.path);
      setBusyPath(null);
      if (res.error || !res.data) {
        toast.error(t('resources.urlError'));
        return;
      }
      if (openInTab) {
        window.open(res.data, '_blank', 'noopener,noreferrer');
      } else {
        const a = document.createElement('a');
        a.href = res.data;
        a.download = item.name;
        a.rel = 'noopener';
        document.body.appendChild(a);
        a.click();
        a.remove();
      }
    },
    [t],
  );

  const handleConfirmRemove = useCallback(async () => {
    if (!pendingRemove) return;
    setBusyPath(pendingRemove.path);
    const res = await removeResource(pendingRemove.path);
    setBusyPath(null);
    if (!res.data) {
      toast.error(t('resources.removeError'));
      return;
    }
    toast.success(t('resources.removed'));
    setPendingRemove(null);
    await refetch();
  }, [pendingRemove, t, refetch]);

  return (
    <div className="oila-resources">
      <div className="oila-section-header">
        <button className="oila-back-btn" onClick={onBack} aria-label={t('common.back')}>
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <div>
          <h1 className="oila-section-title">{t('resources.title')}</h1>
          <p className="oila-section-subtitle">{t('resources.count', { count: resources.length })}</p>
        </div>
        <div className="oila-section-actions">
          <label htmlFor="oila-upload-category" className="oila-visually-hidden">
            {t('resources.uploadCategoryLabel')}
          </label>
          <select
            id="oila-upload-category"
            className="oila-input oila-input--inline"
            value={uploadCategory}
            onChange={(e) => setUploadCategory(e.target.value as ResourceCategory)}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_ICON[c]} {t(`resources.category.${c}`)}
              </option>
            ))}
          </select>
          <button
            className="oila-btn oila-btn--primary"
            onClick={handlePickFile}
            disabled={uploading}
            aria-busy={uploading}
          >
            {uploading ? (
              <Loader2 className="h-4 w-4 oila-spin" aria-hidden="true" />
            ) : (
              <Upload className="h-4 w-4" aria-hidden="true" />
            )}
            {uploading ? t('resources.uploading') : t('resources.uploadCta')}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            className="oila-visually-hidden"
            onChange={(e) => void handleFileSelected(e)}
            aria-hidden="true"
            tabIndex={-1}
          />
        </div>
      </div>

      {/* Search & filter */}
      <div className="oila-resources__toolbar">
        <div className="oila-search">
          <Search className="h-4 w-4 oila-search__icon" aria-hidden="true" />
          <label htmlFor="oila-resource-search" className="oila-visually-hidden">
            {t('resources.searchLabel')}
          </label>
          <input
            id="oila-resource-search"
            type="text"
            className="oila-search__input"
            placeholder={t('resources.searchPlaceholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="oila-filter-chips" role="group" aria-label={t('resources.filterLabel')}>
          <button
            type="button"
            className={`oila-filter-chip ${!activeFilter ? 'oila-filter-chip--active' : ''}`}
            onClick={() => setActiveFilter(null)}
            aria-pressed={!activeFilter}
          >
            {!activeFilter && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
            {t('resources.allFilter')}
          </button>
          {CATEGORIES.map((c) => {
            const active = activeFilter === c;
            return (
              <button
                key={c}
                type="button"
                className={`oila-filter-chip ${active ? 'oila-filter-chip--active' : ''}`}
                onClick={() => setActiveFilter(active ? null : c)}
                aria-pressed={active}
              >
                {active && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                <span aria-hidden="true">{CATEGORY_ICON[c]}</span> {t(`resources.category.${c}`)}
              </button>
            );
          })}
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="oila-resources__list" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="oila-resource-row oila-skeleton" aria-hidden="true">
              <div className="oila-skeleton__icon" />
              <div className="oila-skeleton__grow">
                <div className="oila-skeleton__line" />
                <div className="oila-skeleton__line oila-skeleton__line--short" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="oila-state oila-state--error" role="alert">
          <AlertTriangle className="h-8 w-8" aria-hidden="true" />
          <p>{t('common.loadError')}</p>
          <button className="oila-btn oila-btn--outline" onClick={() => void refetch()}>
            {t('common.retry')}
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="oila-state oila-state--empty">
          <FileText className="h-8 w-8" aria-hidden="true" />
          <p>{resources.length === 0 ? t('resources.empty') : t('resources.noMatch')}</p>
          {resources.length === 0 && (
            <button className="oila-btn oila-btn--primary" onClick={handlePickFile} disabled={uploading}>
              <Upload className="h-4 w-4" aria-hidden="true" />
              {t('resources.uploadCta')}
            </button>
          )}
        </div>
      ) : (
        <ul className="oila-resources__list">
          {filtered.map((res) => {
            const size = formatBytes(res.size);
            const isBusy = busyPath === res.path;
            return (
              <li key={res.path} className="oila-resource-row">
                <div
                  className="oila-resource-row__icon"
                  style={{ backgroundColor: 'var(--oila-primary-light)', color: 'var(--oila-primary)' }}
                  aria-hidden="true"
                >
                  {CATEGORY_ICON[res.category] ?? '📄'}
                </div>
                <div className="oila-resource-row__content">
                  <h3 className="oila-resource-row__title">{res.name}</h3>
                  <div className="oila-resource-row__meta">
                    <span>{t(`resources.category.${res.category}`)}</span>
                    {size && <span>{size}</span>}
                  </div>
                </div>
                <div className="oila-resource-row__actions">
                  <button
                    className="oila-btn oila-btn--icon"
                    onClick={() => void handleDownload(res, false)}
                    aria-label={t('resources.downloadAria', { name: res.name })}
                    disabled={isBusy}
                  >
                    {isBusy ? (
                      <Loader2 className="h-4 w-4 oila-spin" aria-hidden="true" />
                    ) : (
                      <Download className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    className="oila-btn oila-btn--icon"
                    onClick={() => void handleDownload(res, true)}
                    aria-label={t('resources.openAria', { name: res.name })}
                    disabled={isBusy}
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    className="oila-btn oila-btn--icon oila-btn--icon-danger"
                    onClick={() => setPendingRemove(res)}
                    aria-label={t('resources.removeAria', { name: res.name })}
                    disabled={isBusy}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Remove confirmation dialog */}
      <OilaDialog
        open={pendingRemove !== null}
        title={t('resources.removeTitle')}
        onClose={() => setPendingRemove(null)}
        closeLabel={t('common.close')}
        footer={
          <>
            <button className="oila-btn oila-btn--outline" onClick={() => setPendingRemove(null)}>
              {t('common.cancel')}
            </button>
            <button
              className="oila-btn oila-btn--danger"
              onClick={() => void handleConfirmRemove()}
              disabled={busyPath === pendingRemove?.path}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              {t('common.remove')}
            </button>
          </>
        }
      >
        <div className="oila-confirm">
          <FileText className="h-8 w-8" style={{ color: 'var(--oila-red)' }} aria-hidden="true" />
          <p>{t('resources.removeConfirm', { name: pendingRemove?.name ?? '' })}</p>
        </div>
      </OilaDialog>
    </div>
  );
}
