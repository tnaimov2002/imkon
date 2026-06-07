import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Check, Sparkles, RefreshCw, UserCog, PenTool, Send, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useAuth } from '@/features/auth/AuthProvider';
import { FormField } from './FormField';
import { ProfileDataForm } from './ProfileDataForm';
import {
  fetchTemplateById,
  fetchProfileData,
  buildPrefill,
  buildFormSchema,
  submitForm,
  recordFormAnalytics,
  localize,
  type DocTemplate,
  type DocUserProfileData,
  type TemplateField,
} from './documentsApi';

interface Props { onBack: () => void; templateId: string | null; onViewForms?: () => void; }

type StepKey = 'review' | 'documents' | 'submit' | 'done';
const STEP_KEYS: StepKey[] = ['review', 'documents', 'submit', 'done'];

interface SubmittedInfo { reference: string; method: string; expectedBy: string | null; }

export function FormFillFlow({ onBack, templateId, onViewForms }: Props) {
  const { t, i18n } = useTranslation('documents');
  const lang = i18n.language;
  const { user } = useAuth();

  const [template, setTemplate] = useState<DocTemplate | null>(null);
  const [, setProfile] = useState<DocUserProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [prefilledIds, setPrefilledIds] = useState<Set<string>>(new Set());
  const [editedIds, setEditedIds] = useState<Set<string>>(new Set());
  const [showProfileForm, setShowProfileForm] = useState(false);

  const [step, setStep] = useState<StepKey>('review');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<SubmittedInfo | null>(null);
  const [submissionMethod, setSubmissionMethod] = useState<string>('');
  const startedAtRef = useRef<number>(Date.now());

  const fields = useMemo<TemplateField[]>(() => template?.form_structure?.fields ?? [], [template]);

  async function load() {
    if (!templateId) {
      setLoadError('not_found');
      setLoading(false);
      return;
    }
    setLoading(true);
    setLoadError(null);
    const [{ data: tpl, error: tplErr }, profileRes] = await Promise.all([
      fetchTemplateById(templateId),
      user?.id ? fetchProfileData(user.id) : Promise.resolve({ data: null, error: null }),
    ]);
    if (tplErr || !tpl) {
      setLoadError(tplErr ?? 'not_found');
      setLoading(false);
      return;
    }
    const prof = profileRes.data ?? null;
    const prefill = buildPrefill(tpl, prof);
    setTemplate(tpl);
    setProfile(prof);
    setValues(prefill);
    setPrefilledIds(new Set(Object.keys(prefill)));
    setEditedIds(new Set());
    setSubmissionMethod((tpl.submission_methods ?? [])[0] ?? 'my.gov.uz');
    startedAtRef.current = Date.now();
    setLoading(false);
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [templateId, user?.id]);

  function setField(id: string, value: string) {
    setValues((prev) => ({ ...prev, [id]: value }));
    setEditedIds((prev) => new Set(prev).add(id));
    setErrors((prev) => {
      if (!prev[id]) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }

  function handleProfileSaved(updated: DocUserProfileData) {
    setProfile(updated);
    setShowProfileForm(false);
    if (template) {
      const prefill = buildPrefill(template, updated);
      // Only fill fields the user has not already edited manually.
      setValues((prev) => {
        const next = { ...prev };
        for (const [k, v] of Object.entries(prefill)) {
          if (!editedIds.has(k)) next[k] = v;
        }
        return next;
      });
      setPrefilledIds((prev) => {
        const next = new Set(prev);
        Object.keys(prefill).forEach((k) => { if (!editedIds.has(k)) next.add(k); });
        return next;
      });
    }
  }

  function validateAll(): boolean {
    if (!template) return false;
    const schema = buildFormSchema(fields);
    const result = schema.safeParse(values);
    if (result.success) {
      setErrors({});
      return true;
    }
    const nextErrors: Record<string, string> = {};
    for (const issue of result.error.issues) {
      const key = String(issue.path[0] ?? '');
      if (key && !nextErrors[key]) nextErrors[key] = issue.message;
    }
    setErrors(nextErrors);
    return false;
  }

  async function handleSubmit() {
    if (!user?.id) {
      toast.error(t('common.signInRequired'));
      return;
    }
    if (!template) return;
    if (!validateAll()) {
      toast.error(t('fill.fixErrors'));
      setStep('review');
      return;
    }
    setSubmitting(true);
    const toastId = toast.loading(t('fill.submitting'));
    const { data, error } = await submitForm({
      userId: user.id,
      template,
      filledData: values,
      submissionMethod,
    });
    setSubmitting(false);
    if (error || !data) {
      toast.error(t('fill.submitError'), { id: toastId });
      return;
    }
    toast.success(t('fill.submitSuccess'), { id: toastId });
    setSubmitted({
      reference: data.submission_reference ?? '',
      method: data.submission_method ?? submissionMethod,
      expectedBy: data.expected_response_by,
    });
    setStep('done');
    void recordFormAnalytics({
      userId: user.id,
      templateId: template.id,
      timeToCompleteSeconds: Math.round((Date.now() - startedAtRef.current) / 1000),
      fieldsEditedCount: editedIds.size,
      aiPrefillAccuracy: fields.length > 0 ? Number((prefilledIds.size / fields.length).toFixed(2)) : 0,
      abandoned: false,
    });
  }

  const currentStepIndex = STEP_KEYS.indexOf(step);
  const templateName = template ? localize(template.name, lang, template.slug) : '';

  /* ── Loading / error gates ── */
  if (loading) {
    return (
      <div>
        <button className="doc-back" onClick={onBack}><ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}</button>
        {[0, 1, 2, 3].map((n) => <div key={n} className="doc-skel" style={{ height: 64, marginBottom: '0.75rem' }} aria-hidden="true" />)}
      </div>
    );
  }

  if (loadError || !template) {
    return (
      <div>
        <button className="doc-back" onClick={onBack}><ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}</button>
        <div className="doc-state doc-state-error" role="alert">
          <div className="doc-state-icon" aria-hidden="true">⚠️</div>
          <div className="doc-state-title">{t('common.errorTitle')}</div>
          <p style={{ fontSize: '0.8rem', marginBottom: '0.75rem' }}>{t('common.errorBody')}</p>
          <button className="doc-btn doc-btn-primary" onClick={() => void load()}>
            <RefreshCw size={14} aria-hidden="true" /> {t('common.retry')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <button className="doc-back" onClick={onBack}><ArrowLeft size={16} aria-hidden="true" /> {t('library.title')}</button>
      <h1 className="doc-section-title" style={{ fontSize: '1.2rem', marginBottom: '0.25rem' }}>📝 {templateName}</h1>
      <p style={{ color: '#6b7280', fontSize: '0.78rem', marginBottom: '1rem' }}>
        {template.source_agency}
        {template.is_verified_official && ` · ${t('common.official')}`}
        {template.processing_time_days != null && ` · ${t('common.processingDays', { count: template.processing_time_days })}`}
      </p>

      {/* Stepper */}
      <ol className="doc-stepper" style={{ listStyle: 'none', padding: 0, margin: '0 0 0.5rem' }} aria-label={t('fill.stepperLabel')}>
        {STEP_KEYS.map((key, i) => (
          <li
            key={key}
            className={`doc-step ${i < currentStepIndex ? 'done' : i === currentStepIndex ? 'active' : ''}`}
            aria-current={i === currentStepIndex ? 'step' : undefined}
          />
        ))}
      </ol>
      <div aria-live="polite" style={{ fontSize: '0.72rem', color: '#4338ca', fontWeight: 600, marginBottom: '1.25rem' }}>
        {t('fill.stepStatus', { current: currentStepIndex + 1, total: STEP_KEYS.length, name: t(`fill.steps.${step}`) })}
      </div>

      {/* ── Step: review (dynamic fields + prefill) ── */}
      {step === 'review' && (
        <div>
          <div style={{ background: '#eef2ff', borderRadius: '12px', padding: '0.75rem 1rem', fontSize: '0.78rem', color: '#4338ca', marginBottom: '1rem', display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <Sparkles size={14} aria-hidden="true" />
            {prefilledIds.size > 0
              ? t('fill.prefillSummary', { filled: prefilledIds.size, total: fields.length })
              : t('fill.noProfile')}
            <button className="doc-btn doc-btn-outline" style={{ fontSize: '0.72rem', padding: '0.3rem 0.6rem', minHeight: 36, marginLeft: 'auto' }} onClick={() => setShowProfileForm((v) => !v)} aria-expanded={showProfileForm}>
              <UserCog size={13} aria-hidden="true" /> {showProfileForm ? t('common.cancel') : t('fill.editProfile')}
            </button>
          </div>

          {showProfileForm ? (
            <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #c7d2fe', marginBottom: '1rem' }}>
              <ProfileDataForm onSaved={handleProfileSaved} onCancel={() => setShowProfileForm(false)} />
            </div>
          ) : (
            <>
              {prefilledIds.size > 0 && (
                <div style={{ background: '#d1fae5', borderRadius: '10px', padding: '0.5rem 0.75rem', fontSize: '0.75rem', color: '#065f46', marginBottom: '1rem', display: 'flex', gap: '0.3rem', alignItems: 'center' }}>
                  <Check size={14} aria-hidden="true" /> {t('fill.reviewHint')}
                </div>
              )}
              {fields.map((field) => (
                <FormField
                  key={field.id}
                  field={field}
                  value={values[field.id] ?? ''}
                  error={errors[field.id] ?? null}
                  prefilled={prefilledIds.has(field.id) && !editedIds.has(field.id)}
                  onChange={(v) => setField(field.id, v)}
                />
              ))}
              <button className="doc-btn doc-btn-primary" style={{ width: '100%', marginTop: '0.5rem' }} onClick={() => { if (validateAll()) setStep('documents'); else toast.error(t('fill.fixErrors')); }}>
                {t('fill.continueDocuments')}
              </button>
            </>
          )}
        </div>
      )}

      {/* ── Step: documents (honest required-docs checklist) ── */}
      {step === 'documents' && (
        <div>
          <h2 style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.5rem' }}>{t('fill.requiredDocsTitle')}</h2>
          <p style={{ fontSize: '0.78rem', color: '#6b7280', marginBottom: '0.75rem' }}>{t('fill.requiredDocsHint')}</p>
          {(template.required_documents ?? []).length === 0 ? (
            <p style={{ fontSize: '0.82rem', color: '#6b7280' }}>{t('fill.noRequiredDocs')}</p>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {(template.required_documents ?? []).map((doc) => (
                <li key={doc} style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', fontSize: '0.84rem', color: '#374151', marginBottom: '0.4rem' }}>
                  <span aria-hidden="true">📎</span> {t(`docs.${doc}`, { defaultValue: doc })}
                </li>
              ))}
            </ul>
          )}
          <div className="doc-notice" style={{ marginTop: '1rem' }} role="note">
            <PenTool size={16} aria-hidden="true" />
            <span>
              {t('fill.signNotice')}{' '}
              <Link to="/dashboard/e-imzo" className="doc-prefill-tag" style={{ textDecoration: 'underline' }}>
                {t('fill.signLink')} <ExternalLink size={11} aria-hidden="true" style={{ display: 'inline', verticalAlign: '-1px' }} />
              </Link>
            </span>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
            <button className="doc-btn doc-btn-outline" onClick={() => setStep('review')}>{t('common.back')}</button>
            <button className="doc-btn doc-btn-primary" style={{ flex: 1 }} onClick={() => setStep('submit')}>{t('fill.continueSubmit')}</button>
          </div>
        </div>
      )}

      {/* ── Step: submit (choose method + real persistence) ── */}
      {step === 'submit' && (
        <div>
          <h2 style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.5rem' }}>{t('fill.submitTitle')}</h2>
          <p style={{ fontSize: '0.78rem', color: '#6b7280', marginBottom: '0.75rem' }}>{t('fill.submitHint')}</p>

          <div className="doc-field-group">
            <label htmlFor="doc-submission-method">{t('fill.methodLabel')}</label>
            <select id="doc-submission-method" className="doc-select" value={submissionMethod} onChange={(e) => setSubmissionMethod(e.target.value)}>
              {(template.submission_methods ?? ['my.gov.uz']).map((m) => (
                <option key={m} value={m}>{t(`methods.${m}`, { defaultValue: m })}</option>
              ))}
            </select>
          </div>

          <div className="doc-notice" role="note">
            <span aria-hidden="true">ℹ️</span>
            <span>{t('fill.submitDisclaimer')}</span>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
            <button className="doc-btn doc-btn-outline" onClick={() => setStep('documents')} disabled={submitting}>{t('common.back')}</button>
            <button className="doc-btn doc-btn-primary" style={{ flex: 1 }} onClick={() => void handleSubmit()} disabled={submitting} aria-busy={submitting}>
              <Send size={14} aria-hidden="true" /> {submitting ? t('fill.submitting') : t('fill.submitButton')}
            </button>
          </div>
        </div>
      )}

      {/* ── Step: done (REAL persisted result) ── */}
      {step === 'done' && submitted && (
        <div style={{ textAlign: 'center', padding: '1.5rem 0' }} aria-live="polite">
          <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }} aria-hidden="true">📨</div>
          <h2 style={{ fontWeight: 800, fontSize: '1.1rem', color: '#111827', marginBottom: '0.25rem' }}>{t('fill.doneTitle')}</h2>
          <p style={{ color: '#6b7280', fontSize: '0.85rem', marginBottom: '1rem' }}>{t('fill.doneBody')}</p>
          <div style={{ background: 'white', borderRadius: '14px', padding: '1rem', border: '1.5px solid #c7d2fe', maxWidth: 420, margin: '0 auto 1rem', textAlign: 'left' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.35rem 0', fontSize: '0.82rem' }}>
              <span style={{ color: '#6b7280' }}>{t('fill.refLabel')}</span>
              <span style={{ fontWeight: 700, color: '#111827' }}>{submitted.reference}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.35rem 0', fontSize: '0.82rem' }}>
              <span style={{ color: '#6b7280' }}>{t('fill.methodLabel')}</span>
              <span style={{ fontWeight: 600, color: '#111827' }}>{t(`methods.${submitted.method}`, { defaultValue: submitted.method })}</span>
            </div>
            {submitted.expectedBy && (
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.35rem 0', fontSize: '0.82rem' }}>
                <span style={{ color: '#6b7280' }}>{t('fill.expectedByLabel')}</span>
                <span style={{ fontWeight: 600, color: '#111827' }}>{submitted.expectedBy}</span>
              </div>
            )}
          </div>
          <div className="doc-notice" style={{ maxWidth: 420, margin: '0 auto 1rem', textAlign: 'left' }} role="note">
            <span aria-hidden="true">ℹ️</span>
            <span>{t('fill.doneDisclaimer')}</span>
          </div>
          <div style={{ display: 'grid', gap: '0.5rem', maxWidth: 420, margin: '0 auto' }}>
            {onViewForms && <button className="doc-btn doc-btn-primary" onClick={onViewForms}>{t('fill.viewMyForms')}</button>}
            <button className="doc-btn doc-btn-outline" onClick={onBack}>{t('fill.backToTemplates')}</button>
          </div>
        </div>
      )}
    </div>
  );
}
