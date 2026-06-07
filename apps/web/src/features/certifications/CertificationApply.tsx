/**
 * CertificationApply — certification application wizard (real submit).
 *
 * Replaces the previous fake wizard (every "next" just advanced a step and the
 * final screen claimed "Application accepted!" without writing anything). Now:
 *  - Program is preselected from the catalogue (single source of truth).
 *  - Personal details are validated with zod + react-hook-form.
 *  - Submission requires authentication (useAuth) and writes a real, durable
 *    record via certificationsApi.submitApplication (the user's own notifications
 *    row — see certificationsApi header for why biz_applications is not used).
 *  - The outcome is honest: the application is QUEUED FOR REVIEW, not approved.
 *
 * Documents: there is no application-document table/column today, so files are
 * not silently dropped into a fake pipeline. The wizard records the document
 * names the applicant intends to provide and states plainly that the actual
 * files will be requested during review. A dedicated table is noted in the
 * shared/db request drafts.
 */
import { useState, type ChangeEvent } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, CheckCircle2, FileText, LogIn } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/features/auth/AuthProvider';
import { getProgram } from './programCatalog';
import { submitApplication } from './certificationsApi';

interface Props {
  onBack: () => void;
  /** Stable program id chosen on the catalogue screen. */
  programId: string | null;
}

const applicantSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(20),
  email: z.string().trim().email(),
  occupation: z.string().trim().max(120).optional().or(z.literal('')),
  experienceYears: z.string().trim().max(10).optional().or(z.literal('')),
  notes: z.string().trim().max(1000).optional().or(z.literal('')),
});

type ApplicantForm = z.infer<typeof applicantSchema>;

type WizardStep = 'details' | 'documents' | 'done';

export function CertificationApply({ onBack, programId }: Props) {
  const { t } = useTranslation('certifications');
  const { user } = useAuth();
  const [step, setStep] = useState<WizardStep>('details');
  const [submitting, setSubmitting] = useState(false);
  const [docFiles, setDocFiles] = useState<string[]>([]);

  const program = programId ? getProgram(programId) : undefined;
  const programTitle = program ? t(`programs.items.${program.titleKey}.title`) : '';

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<ApplicantForm>({
    resolver: zodResolver(applicantSchema),
    defaultValues: { email: user?.email ?? '' },
  });

  const steps: { key: WizardStep; label: string }[] = [
    { key: 'details', label: t('apply.steps.details') },
    { key: 'documents', label: t('apply.steps.documents') },
    { key: 'done', label: t('apply.steps.done') },
  ];
  const stepIndex = steps.findIndex((s) => s.key === step);

  const onDetailsValid = () => setStep('documents');

  const handleFilePick = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    setDocFiles((prev) => [...prev, ...Array.from(files).map((f) => f.name)]);
    // Reset the input so the same file can be re-selected if removed.
    e.target.value = '';
  };

  const removeFile = (name: string) =>
    setDocFiles((prev) => prev.filter((f) => f !== name));

  const handleFinalSubmit = async () => {
    if (!user?.id) {
      toast.error(t('apply.signInRequired'));
      return;
    }
    if (!program) {
      toast.error(t('apply.noProgram'));
      return;
    }
    const v = getValues();
    setSubmitting(true);
    const notes = [
      v.notes,
      docFiles.length > 0 ? `${t('apply.documents.intendLabel')}: ${docFiles.join(', ')}` : '',
    ].filter(Boolean).join('\n');

    const res = await submitApplication({
      userId: user.id,
      programId: program.id,
      programTitle,
      fullName: v.fullName,
      phone: v.phone,
      email: v.email,
      occupation: v.occupation || undefined,
      experienceYears: v.experienceYears || undefined,
      notes: notes || undefined,
    });
    setSubmitting(false);

    if (res.error) {
      toast.error(t('apply.submitError'));
      return;
    }
    toast.success(t('apply.submitSuccess'));
    setStep('done');
  };

  return (
    <div>
      <button className="cert-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>
      <h1 className="cert-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.5rem' }}>
        {t('apply.title')}
      </h1>
      {programTitle && (
        <p style={{ fontSize: '0.85rem', color: 'var(--cert-700)', fontWeight: 600, marginBottom: '1rem' }}>
          {t('apply.selectedProgram', { name: programTitle })}
        </p>
      )}

      {/* Progress (real wizard steps) */}
      <ol style={{ display: 'flex', gap: '0.25rem', marginBottom: '1.5rem', listStyle: 'none', padding: 0 }} aria-label={t('apply.progressLabel')}>
        {steps.map((s, i) => (
          <li key={s.key} style={{ flex: 1, textAlign: 'center' }} aria-current={i === stepIndex ? 'step' : undefined}>
            <div style={{ width: 28, height: 28, borderRadius: '50%', margin: '0 auto 0.2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.72rem', fontWeight: 700, background: i <= stepIndex ? 'var(--cert-gradient)' : 'var(--theme-surface-2)', color: i <= stepIndex ? 'white' : 'var(--theme-text-muted)' }}>{i + 1}</div>
            <div style={{ fontSize: '0.64rem', color: i <= stepIndex ? 'var(--cert-700)' : 'var(--theme-text-muted)', fontWeight: i === stepIndex ? 700 : 400 }}>{s.label}</div>
          </li>
        ))}
      </ol>

      {/* Not signed in — honest gate */}
      {!user?.id && step !== 'done' && (
        <div role="status" style={{ background: '#eff6ff', border: '1.5px solid #3b82f6', borderRadius: '12px', padding: '0.85rem 1rem', marginBottom: '1rem', display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
          <LogIn size={18} color="#1e40af" aria-hidden="true" />
          <span style={{ fontSize: '0.82rem', color: '#1e40af' }}>{t('apply.signInNote')}</span>
        </div>
      )}

      {/* Step 1: details */}
      {step === 'details' && (
        <form onSubmit={handleSubmit(onDetailsValid)} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxWidth: 480 }}>
          <Input
            label={t('apply.fields.fullName')}
            required
            error={errors.fullName ? t('apply.validation.fullName') : undefined}
            {...register('fullName')}
          />
          <Input
            label={t('apply.fields.phone')}
            type="tel"
            required
            error={errors.phone ? t('apply.validation.phone') : undefined}
            {...register('phone')}
          />
          <Input
            label={t('apply.fields.email')}
            type="email"
            required
            error={errors.email ? t('apply.validation.email') : undefined}
            {...register('email')}
          />
          <Input label={t('apply.fields.occupation')} {...register('occupation')} />
          <Input label={t('apply.fields.experience')} type="number" min={0} {...register('experienceYears')} />
          <Button type="submit" style={{ marginTop: '0.25rem', alignSelf: 'flex-start' }}>
            {t('apply.next')}
          </Button>
        </form>
      )}

      {/* Step 2: documents (honest intent, no fake upload pipeline) */}
      {step === 'documents' && (
        <div style={{ maxWidth: 480 }}>
          <h3 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.4rem', color: 'var(--theme-text)' }}>
            {t('apply.documents.title')}
          </h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--theme-text-secondary)', marginBottom: '0.75rem', lineHeight: 1.5 }}>
            {t('apply.documents.note')}
          </p>

          <label
            htmlFor="cert-doc-input"
            style={{ display: 'block', background: 'var(--cert-50)', borderRadius: '12px', padding: '1rem', border: '1.5px dashed var(--cert-300)', textAlign: 'center', cursor: 'pointer', marginBottom: '0.75rem' }}
          >
            <FileText size={22} style={{ margin: '0 auto 0.3rem', color: 'var(--cert-700)' }} aria-hidden="true" />
            <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--cert-700)' }}>{t('apply.documents.pick')}</div>
            <div style={{ fontSize: '0.68rem', color: 'var(--theme-text-muted)' }}>{t('apply.documents.formats')}</div>
            <input
              id="cert-doc-input"
              type="file"
              multiple
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleFilePick}
              style={{ position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0,0,0,0)', whiteSpace: 'nowrap', border: 0 }}
            />
          </label>

          {docFiles.length > 0 && (
            <ul style={{ listStyle: 'none', margin: '0 0 0.75rem', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.3rem' }} aria-label={t('apply.documents.listLabel')}>
              {docFiles.map((name) => (
                <li key={name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', background: 'var(--theme-surface)', border: '1.5px solid var(--theme-border)', borderRadius: '10px', padding: '0.4rem 0.6rem' }}>
                  <span style={{ fontSize: '0.78rem', color: 'var(--theme-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>📎 {name}</span>
                  <button type="button" onClick={() => removeFile(name)} style={{ background: 'none', border: 'none', color: '#b00020', cursor: 'pointer', fontSize: '0.72rem', fontWeight: 600, minHeight: 32, minWidth: 32 }} aria-label={t('apply.documents.remove', { name })}>✕</button>
                </li>
              ))}
            </ul>
          )}

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <Button variant="outline" onClick={() => setStep('details')}>{t('apply.backStep')}</Button>
            <Button onClick={handleFinalSubmit} isLoading={submitting} disabled={!user?.id}>
              {t('apply.submit')}
            </Button>
          </div>
        </div>
      )}

      {/* Step 3: done — honest "queued for review" */}
      {step === 'done' && (
        <div style={{ textAlign: 'center', padding: '2rem', maxWidth: 480, margin: '0 auto' }}>
          <CheckCircle2 size={48} color="#10b981" style={{ margin: '0 auto 0.5rem' }} aria-hidden="true" />
          <h3 style={{ fontWeight: 800, fontSize: '1.1rem', marginBottom: '0.4rem', color: 'var(--theme-text)' }}>
            {t('apply.done.title')}
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--theme-text-secondary)', marginBottom: '1.25rem', lineHeight: 1.5 }}>
            {t('apply.done.body')}
          </p>
          <Button variant="outline" onClick={onBack}>{t('apply.done.back')}</Button>
        </div>
      )}
    </div>
  );
}
