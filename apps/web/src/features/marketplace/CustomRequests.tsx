/**
 * CustomRequests — Request custom adaptive equipment.
 *
 * The form is a real react-hook-form + zod form that inserts into
 * mk_custom_requests. File attachments upload to the private campaign-documents
 * bucket under ${user.id}/marketplace/ with a graceful "upload unavailable"
 * fallback (the request text still submits). "My requests" lists the current
 * user's real requests; nothing is hardcoded.
 */
import { useState, useEffect, useCallback, useRef, type ReactNode, type ChangeEvent } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowLeft, Send, Paperclip, Clock, CheckCircle, AlertCircle, Truck, X, Loader2 } from 'lucide-react';
import { useAuth } from '@/features/auth/AuthProvider';
import * as api from './marketplaceApi';
import type { Category, CustomRequest, UploadResult } from './marketplaceApi';
import { formatDate, localeFor } from './format';
import { MarketError, MarketEmpty } from './MarketState';

interface Props {
  onBack: () => void;
}

const requestSchema = z.object({
  title: z.string().trim().min(3).max(200),
  categoryId: z.string().optional(),
  description: z.string().trim().max(2000).optional(),
});
type RequestForm = z.infer<typeof requestSchema>;

const STATUS_META: Record<string, { color: string; icon: ReactNode }> = {
  pending: { color: '#f59e0b', icon: <Clock size={14} aria-hidden="true" /> },
  reviewing: { color: '#3b82f6', icon: <AlertCircle size={14} aria-hidden="true" /> },
  in_progress: { color: '#3b82f6', icon: <AlertCircle size={14} aria-hidden="true" /> },
  approved: { color: '#059669', icon: <CheckCircle size={14} aria-hidden="true" /> },
  delivered: { color: '#059669', icon: <Truck size={14} aria-hidden="true" /> },
  rejected: { color: '#b00020', icon: <X size={14} aria-hidden="true" /> },
};

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

export function CustomRequests({ onBack }: Props) {
  const { t, i18n } = useTranslation('marketplace');
  const locale = localeFor(i18n.language);
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [categories, setCategories] = useState<Category[]>([]);
  const [requests, setRequests] = useState<CustomRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [attachment, setAttachment] = useState<UploadResult | null>(null);
  const [uploading, setUploading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting, errors },
  } = useForm<RequestForm>({
    resolver: zodResolver(requestSchema),
    defaultValues: { title: '', categoryId: '', description: '' },
  });

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const [cats, reqs] = await Promise.all([
        api.listCategories(),
        user?.id ? api.listCustomRequests(user.id) : Promise.resolve([] as CustomRequest[]),
      ]);
      setCategories(cats);
      setRequests(reqs);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleFilePick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow re-selecting the same file
    if (!file) return;
    if (!user?.id) {
      toast.error(t('errors.sign_in_required'));
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      toast.error(t('requests.file_too_large'));
      return;
    }
    setUploading(true);
    try {
      const result = await api.uploadAttachment(user.id, file);
      if (result) {
        setAttachment(result);
        toast.success(t('requests.file_attached'));
      } else {
        // Honest fallback — feature unavailable, request can still be submitted.
        toast.warning(t('requests.upload_unavailable'));
      }
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (values: RequestForm) => {
    if (!user?.id) {
      toast.error(t('errors.sign_in_required'));
      return;
    }
    try {
      const created = await api.createCustomRequest({
        userId: user.id,
        title: values.title,
        categoryId: values.categoryId || undefined,
        description: values.description || undefined,
        attachments: attachment ? [attachment] : undefined,
      });
      setRequests((prev) => [created, ...prev]);
      reset({ title: '', categoryId: '', description: '' });
      setAttachment(null);
      toast.success(t('requests.submitted'));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t('errors.request'));
    }
  };

  return (
    <div>
      <button type="button" className="mk-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('back')}
      </button>
      <h1 className="mk-section-title" style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>
        📝 {t('requests.title')}
      </h1>
      <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '1.5rem' }}>{t('requests.subtitle')}</p>

      {/* New request form */}
      <form
        className="mk-request-card"
        style={{ background: 'var(--mk-50)', border: '1.5px solid var(--mk-200)', marginBottom: '2rem' }}
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#111827', marginBottom: '1rem' }}>
          📋 {t('requests.new')}
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '0.75rem', marginBottom: '1rem' }}>
          <div className="mk-field">
            <label htmlFor="mk-req-title" className="mk-label">
              {t('requests.product_name')} <span aria-hidden="true">*</span>
            </label>
            <input
              id="mk-req-title"
              className="mk-input"
              type="text"
              placeholder={t('requests.product_placeholder')}
              aria-required="true"
              aria-invalid={errors.title ? 'true' : undefined}
              {...register('title')}
            />
            {errors.title && (
              <p className="mk-error" role="alert">
                {t('requests.title_error')}
              </p>
            )}
          </div>

          <div className="mk-field">
            <label htmlFor="mk-req-cat" className="mk-label">
              {t('requests.category')}
            </label>
            <select id="mk-req-cat" className="mk-input" {...register('categoryId')}>
              <option value="">{t('requests.category_placeholder')}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.emoji ? `${c.emoji} ` : ''}
                  {api.localize(c.name, i18n.language)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mk-field" style={{ marginBottom: '1rem' }}>
          <label htmlFor="mk-req-desc" className="mk-label">
            {t('requests.requirements')}
          </label>
          <textarea
            id="mk-req-desc"
            className="mk-input"
            rows={3}
            placeholder={t('requests.requirements_placeholder')}
            {...register('description')}
          />
        </div>

        {attachment && (
          <div className="mk-attachment" role="status">
            <Paperclip size={14} aria-hidden="true" />
            <span className="mk-attachment-name">{attachment.name}</span>
            <button
              type="button"
              className="mk-attachment-remove"
              aria-label={t('requests.remove_file')}
              onClick={() => setAttachment(null)}
            >
              <X size={14} aria-hidden="true" />
            </button>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          className="mk-sr-only"
          aria-hidden="true"
          tabIndex={-1}
          accept="image/*,.pdf,.doc,.docx"
          onChange={handleFilePick}
        />

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button type="submit" className="mk-btn mk-btn-primary" disabled={isSubmitting}>
            {isSubmitting ? <Loader2 size={14} className="mk-spin" aria-hidden="true" /> : <Send size={14} aria-hidden="true" />}
            {t('requests.submit')}
          </button>
          <button
            type="button"
            className="mk-btn mk-btn-outline"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
          >
            {uploading ? <Loader2 size={14} className="mk-spin" aria-hidden="true" /> : <Paperclip size={14} aria-hidden="true" />}
            {t('requests.attach_file')}
          </button>
        </div>
      </form>

      {/* My requests */}
      <section className="mk-section" aria-labelledby="mk-myreq-heading">
        <h2 className="mk-section-title" id="mk-myreq-heading" style={{ marginBottom: '1rem' }}>
          📦 {t('requests.my_requests')}
        </h2>

        <div aria-live="polite">
          {!user ? (
            <MarketEmpty title={t('requests.sign_in_to_view')} />
          ) : loading ? (
            <div aria-hidden="true">
              {Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="mk-request-card mk-skel-card">
                  <div className="mk-skel mk-skel-line" style={{ width: '50%' }} />
                  <div className="mk-skel mk-skel-line" style={{ width: '30%' }} />
                </div>
              ))}
            </div>
          ) : error ? (
            <MarketError
              title={t('errors.load_title')}
              message={t('errors.requests')}
              retryLabel={t('retry')}
              onRetry={load}
            />
          ) : requests.length === 0 ? (
            <MarketEmpty title={t('requests.empty_title')} message={t('requests.empty_msg')} />
          ) : (
            requests.map((r) => {
              const meta = STATUS_META[r.status] ?? STATUS_META['pending']!;
              const catName = api.localize(categories.find((c) => c.id === r.category_id)?.name, i18n.language);
              return (
                <article key={r.id} className="mk-request-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem', gap: '0.5rem' }}>
                    <div>
                      <div style={{ fontSize: '0.7rem', fontWeight: 600, color: '#9ca3af', marginBottom: '0.15rem' }}>
                        #{r.id.slice(0, 8)} · {formatDate(r.created_at, locale)}
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#111827' }}>{r.title}</div>
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.3rem',
                        padding: '0.3rem 0.6rem',
                        borderRadius: '8px',
                        background: `${meta.color}15`,
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        color: meta.color,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {meta.icon}
                      {t(`requests.status.${r.status}`, { defaultValue: r.status })}
                    </div>
                  </div>
                  {(catName || r.description) && (
                    <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                      {catName && <span className="mk-badge mk-badge-amber" style={{ marginRight: '0.5rem' }}>{catName}</span>}
                      {r.description}
                    </div>
                  )}
                  {r.attachments && r.attachments.length > 0 && (
                    <div style={{ marginTop: '0.4rem', fontSize: '0.75rem', color: '#6b7280', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Paperclip size={12} aria-hidden="true" /> {r.attachments[0]?.name}
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      </section>

      {/* Help info */}
      <div
        style={{
          background: 'linear-gradient(135deg, #fffbeb, #fef3c7)',
          borderRadius: '16px',
          padding: '1.5rem',
          border: '1.5px solid #fde68a',
          marginBottom: '2rem',
        }}
      >
        <h3 style={{ fontWeight: 700, fontSize: '0.95rem', color: '#92400e', marginBottom: '0.5rem' }}>💡 {t('requests.process_title')}</h3>
        <ol style={{ fontSize: '0.8rem', color: '#78350f', lineHeight: 1.8, paddingLeft: '1.25rem' }}>
          <li>{t('requests.step1')}</li>
          <li>{t('requests.step2')}</li>
          <li>{t('requests.step3')}</li>
          <li>{t('requests.step4')}</li>
          <li>{t('requests.step5')}</li>
        </ol>
      </div>
    </div>
  );
}
