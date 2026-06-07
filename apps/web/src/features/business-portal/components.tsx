/**
 * Shared presentational building blocks for the Business Portal.
 * Real loading / error-retry / empty states, an accessible back button, a real
 * keyboard-operable checkbox, and the company-onboarding form. All WCAG 2.2 AAA:
 * 44px targets, label associations, aria-live status, visible focus, no
 * color-only signalling.
 */
import { useState, type ReactNode, type FormEvent } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { useCompany } from './useCompany';
import { companyFormSchema, type CompanyFormInput } from './businessApi';
import { z } from 'zod';

export function BackButton({ onBack }: { onBack: () => void }) {
  const { t } = useTranslation('business-portal');
  return (
    <button type="button" className="biz-back" onClick={onBack}>
      <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
    </button>
  );
}

export function LoadingState({ label }: { label: string }) {
  return (
    <div role="status" aria-live="polite" className="biz-section" aria-label={label}>
      <Skeleton className="h-8 w-1/2 mb-4" label={label} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '0.75rem' }}>
        <Skeleton className="h-20" label={label} />
        <Skeleton className="h-20" label={label} />
        <Skeleton className="h-20" label={label} />
        <Skeleton className="h-20" label={label} />
      </div>
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  const { t } = useTranslation('business-portal');
  return (
    <div role="alert" className="biz-state biz-state-error">
      <p style={{ fontWeight: 600, marginBottom: '0.5rem' }}>{t('common.errorTitle')}</p>
      <p style={{ fontSize: '0.85rem', color: '#6b7280', marginBottom: '0.75rem' }}>{message}</p>
      <Button variant="outline" size="sm" onClick={onRetry}>
        {t('common.retry')}
      </Button>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="biz-state biz-state-empty" role="status">
      <p style={{ fontWeight: 700, marginBottom: '0.35rem' }}>{title}</p>
      <p style={{ fontSize: '0.85rem', color: '#6b7280', marginBottom: action ? '0.85rem' : 0 }}>
        {description}
      </p>
      {action}
    </div>
  );
}

/**
 * Real, keyboard-operable checkbox bound to form state. Uses a native
 * <input type="checkbox"> with an associated <label> for full AT support.
 */
export function AccessibilityCheckbox({
  id,
  label,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label htmlFor={id} className="biz-check">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="biz-check-input"
      />
      <span>{label}</span>
    </label>
  );
}

const onboardingResolverSchema = companyFormSchema;

/**
 * Company onboarding / load-or-create form. Shown when the authenticated owner
 * has no biz_companies row yet. Persists a real row on submit.
 */
export function CompanyOnboarding({
  onCreated,
}: {
  onCreated: () => void;
}) {
  const { t } = useTranslation('business-portal');
  const { create } = useCompany();
  const [values, setValues] = useState<CompanyFormInput>({
    name: '',
    inn: '',
    sector: '',
    employee_count: '',
    pwd_employee_count: '',
    website: '',
    address: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const setField = (key: keyof CompanyFormInput, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);
    const parsed = onboardingResolverSchema.safeParse(values);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of (parsed.error as z.ZodError).issues) {
        const key = issue.path[0]?.toString() ?? 'form';
        if (!fieldErrors[key]) fieldErrors[key] = t(`errors.${issue.message}`, { defaultValue: issue.message });
      }
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    setSubmitting(true);
    const res = await create(parsed.data);
    setSubmitting(false);
    if (!res.ok) {
      setServerError(t(`errors.${res.error}`, { defaultValue: res.error ?? 'create_failed' }));
      return;
    }
    onCreated();
  };

  return (
    <div>
      <h1 className="biz-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>
        {t('onboarding.title')}
      </h1>
      <p style={{ color: '#6b7280', fontSize: '0.85rem', marginBottom: '1rem' }}>
        {t('onboarding.subtitle')}
      </p>
      <form onSubmit={onSubmit} noValidate className="biz-form">
        <Input
          label={t('onboarding.name')}
          required
          value={values.name}
          onChange={(e) => setField('name', e.target.value)}
          error={errors['name']}
          placeholder={t('onboarding.namePlaceholder')}
        />
        <Input
          label={t('onboarding.inn')}
          value={values.inn ?? ''}
          onChange={(e) => setField('inn', e.target.value)}
          error={errors['inn']}
          inputMode="numeric"
          placeholder={t('onboarding.innPlaceholder')}
        />
        <Input
          label={t('onboarding.sector')}
          value={values.sector ?? ''}
          onChange={(e) => setField('sector', e.target.value)}
          error={errors['sector']}
          placeholder={t('onboarding.sectorPlaceholder')}
        />
        <div className="biz-form-row">
          <Input
            label={t('onboarding.employeeCount')}
            value={values.employee_count ?? ''}
            onChange={(e) => setField('employee_count', e.target.value)}
            error={errors['employee_count']}
            inputMode="numeric"
          />
          <Input
            label={t('onboarding.pwdEmployeeCount')}
            value={values.pwd_employee_count ?? ''}
            onChange={(e) => setField('pwd_employee_count', e.target.value)}
            error={errors['pwd_employee_count']}
            inputMode="numeric"
          />
        </div>
        <Input
          label={t('onboarding.website')}
          value={values.website ?? ''}
          onChange={(e) => setField('website', e.target.value)}
          error={errors['website']}
          placeholder="https://"
        />
        <Input
          label={t('onboarding.address')}
          value={values.address ?? ''}
          onChange={(e) => setField('address', e.target.value)}
          error={errors['address']}
        />
        {serverError && (
          <p role="alert" className="text-sm text-[#b00020]">
            {serverError}
          </p>
        )}
        <Button type="submit" isLoading={submitting} className="biz-btn-primary" style={{ width: '100%' }}>
          {t('onboarding.submit')}
        </Button>
      </form>
    </div>
  );
}

/** Localized stat tile (real value or honest dash). */
export function StatTile({ value, label, color }: { value: string; label: string; color?: string }) {
  return (
    <div className="biz-stat-tile">
      <div className="biz-stat-value" style={color ? { color } : undefined}>
        {value}
      </div>
      <div className="biz-stat-label">{label}</div>
    </div>
  );
}
