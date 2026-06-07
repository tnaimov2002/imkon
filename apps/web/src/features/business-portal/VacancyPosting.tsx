import { useState, type FormEvent } from 'react';
import { Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import {
  BackButton,
  LoadingState,
  ErrorState,
  CompanyOnboarding,
  AccessibilityCheckbox,
} from './components';
import { useCompany } from './useCompany';
import {
  ACCOMMODATION_OPTIONS,
  checkInclusiveLanguage,
  createVacancy,
  vacancyFormSchema,
  type AccommodationOption,
  type VacancyFormInput,
} from './businessApi';
import { z } from 'zod';

interface Props {
  onBack: () => void;
}

export function VacancyPosting({ onBack }: Props) {
  const { t, i18n } = useTranslation('business-portal');
  const { company, loading, error, needsOnboarding, refetch } = useCompany();

  const [values, setValues] = useState<VacancyFormInput>({
    title: '',
    description: '',
    salary_min: '',
    salary_max: '',
    accommodations: [],
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  // AI inclusive-language check state
  const [aiChecking, setAiChecking] = useState(false);
  const [aiFeedback, setAiFeedback] = useState<string | null>(null);
  const [aiUnavailable, setAiUnavailable] = useState(false);

  const setField = (key: keyof VacancyFormInput, value: string) =>
    setValues((prev) => ({ ...prev, [key]: value }));

  const toggleAccommodation = (option: AccommodationOption, checked: boolean) => {
    setValues((prev) => ({
      ...prev,
      accommodations: checked
        ? [...prev.accommodations, option]
        : prev.accommodations.filter((a) => a !== option),
    }));
  };

  const runAiCheck = async () => {
    setAiChecking(true);
    setAiFeedback(null);
    setAiUnavailable(false);
    const res = await checkInclusiveLanguage(values.title, values.description ?? '', i18n.language);
    setAiChecking(false);
    if (res.data?.available) {
      setAiFeedback(res.data.feedback);
    } else {
      setAiUnavailable(true);
    }
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!company) return;
    const parsed = vacancyFormSchema.safeParse(values);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of (parsed.error as z.ZodError).issues) {
        const key = issue.path[0]?.toString() ?? 'form';
        if (!fieldErrors[key]) fieldErrors[key] = t(`errors.${issue.message}`, { defaultValue: issue.message });
      }
      setErrors(fieldErrors);
      toast.error(t('vacancy.validationError'));
      return;
    }
    setErrors({});
    setSubmitting(true);
    const res = await createVacancy({ companyId: company.id, input: parsed.data });
    setSubmitting(false);
    if (res.error || !res.data) {
      toast.error(t('vacancy.submitError'));
      return;
    }
    toast.success(t('vacancy.submitSuccess'));
    setValues({ title: '', description: '', salary_min: '', salary_max: '', accommodations: [] });
    setAiFeedback(null);
    setAiUnavailable(false);
  };

  if (loading) {
    return (
      <div>
        <BackButton onBack={onBack} />
        <LoadingState label={t('common.loading')} />
      </div>
    );
  }
  if (error) {
    return (
      <div>
        <BackButton onBack={onBack} />
        <ErrorState message={error} onRetry={refetch} />
      </div>
    );
  }
  if (needsOnboarding) {
    return (
      <div>
        <BackButton onBack={onBack} />
        <CompanyOnboarding onCreated={refetch} />
      </div>
    );
  }

  return (
    <div>
      <BackButton onBack={onBack} />
      <h1 className="biz-page-title">📋 {t('vacancy.title')}</h1>
      <p className="biz-page-sub">{t('vacancy.subtitle')}</p>

      <form onSubmit={onSubmit} noValidate className="biz-form">
        <Input
          label={t('vacancy.fieldTitle')}
          required
          value={values.title}
          onChange={(e) => setField('title', e.target.value)}
          error={errors['title']}
          placeholder={t('vacancy.fieldTitlePlaceholder')}
        />
        <div className="biz-form-row">
          <Input
            label={t('vacancy.salaryMin')}
            value={values.salary_min ?? ''}
            onChange={(e) => setField('salary_min', e.target.value)}
            error={errors['salary_min']}
            inputMode="numeric"
            placeholder="5000000"
          />
          <Input
            label={t('vacancy.salaryMax')}
            value={values.salary_max ?? ''}
            onChange={(e) => setField('salary_max', e.target.value)}
            error={errors['salary_max']}
            inputMode="numeric"
            placeholder="8000000"
          />
        </div>
        <Textarea
          label={t('vacancy.description')}
          value={values.description ?? ''}
          onChange={(e) => setField('description', e.target.value)}
          error={errors['description']}
          placeholder={t('vacancy.descriptionPlaceholder')}
          rows={5}
        />

        {/* Real AI inclusive-language check (ai-chat fn, honest fallback) */}
        <div className="biz-ai-box">
          <div className="biz-ai-head">
            <Sparkles size={16} aria-hidden="true" />
            <span>{t('vacancy.aiTitle')}</span>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            isLoading={aiChecking}
            onClick={runAiCheck}
            disabled={values.title.trim().length < 2 && (values.description ?? '').trim().length < 3}
          >
            {t('vacancy.aiCheck')}
          </Button>
          <div aria-live="polite" className="biz-ai-result">
            {aiChecking && <span className="biz-fineprint">{t('vacancy.aiChecking')}</span>}
            {!aiChecking && aiUnavailable && (
              <p role="status" className="biz-fineprint">
                {t('vacancy.aiUnavailable')}
              </p>
            )}
            {!aiChecking && aiFeedback && (
              <div className="biz-ai-feedback">{aiFeedback}</div>
            )}
          </div>
        </div>

        <fieldset className="biz-fieldset">
          <legend className="biz-legend">♿ {t('vacancy.accommodationsTitle')}</legend>
          {ACCOMMODATION_OPTIONS.map((option) => (
            <AccessibilityCheckbox
              key={option}
              id={`acc-${option}`}
              label={t(`accommodations.${option}`)}
              checked={values.accommodations.includes(option)}
              onChange={(checked) => toggleAccommodation(option, checked)}
            />
          ))}
        </fieldset>

        <Button type="submit" isLoading={submitting} className="biz-btn-primary" style={{ width: '100%' }}>
          📤 {t('vacancy.submit')}
        </Button>
      </form>
    </div>
  );
}
