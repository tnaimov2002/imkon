import { useEffect, useState, useCallback, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { BackButton, LoadingState, ErrorState, CompanyOnboarding } from './components';
import { useCompany } from './useCompany';
import {
  computeTax,
  fetchLatestTax,
  saveTaxCalculation,
  taxFormSchema,
  DEFAULT_TAX_RELIEF_RATE,
  type BizTaxCalculation,
  type TaxComputation,
  type TaxFormInput,
} from './businessApi';
import { z } from 'zod';

interface Props {
  onBack: () => void;
}

function formatUzs(value: number): string {
  return new Intl.NumberFormat('uz-UZ').format(value);
}

export function TaxBenefits({ onBack }: Props) {
  const { t } = useTranslation('business-portal');
  const { company, loading, error, needsOnboarding, refetch } = useCompany();

  const [values, setValues] = useState<TaxFormInput>({
    pwd_employee_count: '',
    avg_annual_salary: '',
    relief_rate: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<TaxComputation | null>(null);
  const [saving, setSaving] = useState(false);
  const [latest, setLatest] = useState<BizTaxCalculation | null>(null);
  const [loadingLatest, setLoadingLatest] = useState(false);

  const loadLatest = useCallback(async () => {
    if (!company) return;
    setLoadingLatest(true);
    const res = await fetchLatestTax(company.id);
    if (!res.error) setLatest(res.data);
    setLoadingLatest(false);
  }, [company]);

  useEffect(() => {
    if (company) loadLatest();
  }, [company, loadLatest]);

  const setField = (key: keyof TaxFormInput, value: string) =>
    setValues((prev) => ({ ...prev, [key]: value }));

  const onCompute = (e: FormEvent) => {
    e.preventDefault();
    const parsed = taxFormSchema.safeParse(values);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of (parsed.error as z.ZodError).issues) {
        const key = issue.path[0]?.toString() ?? 'form';
        if (!fieldErrors[key]) fieldErrors[key] = t(`errors.${issue.message}`, { defaultValue: issue.message });
      }
      setErrors(fieldErrors);
      setResult(null);
      return;
    }
    setErrors({});
    setResult(computeTax(parsed.data));
  };

  const onSave = async () => {
    if (!company || !result) return;
    setSaving(true);
    const res = await saveTaxCalculation(company.id, values, result);
    setSaving(false);
    if (res.error || !res.data) {
      toast.error(t('tax.saveError'));
      return;
    }
    toast.success(t('tax.saveSuccess'));
    setLatest(res.data);
  };

  if (loading) return (<div><BackButton onBack={onBack} /><LoadingState label={t('common.loading')} /></div>);
  if (error) return (<div><BackButton onBack={onBack} /><ErrorState message={error} onRetry={refetch} /></div>);
  if (needsOnboarding) return (<div><BackButton onBack={onBack} /><CompanyOnboarding onCreated={refetch} /></div>);

  return (
    <div>
      <BackButton onBack={onBack} />
      <h1 className="biz-page-title">💰 {t('tax.title')}</h1>
      <p className="biz-fineprint">{t('tax.assumptions', { rate: Math.round(DEFAULT_TAX_RELIEF_RATE * 100) })}</p>

      <form onSubmit={onCompute} noValidate className="biz-form">
        <Input
          label={t('tax.pwdCount')}
          required
          value={values.pwd_employee_count}
          onChange={(e) => setField('pwd_employee_count', e.target.value)}
          error={errors['pwd_employee_count']}
          inputMode="numeric"
          placeholder="3"
        />
        <Input
          label={t('tax.avgSalary')}
          required
          value={values.avg_annual_salary}
          onChange={(e) => setField('avg_annual_salary', e.target.value)}
          error={errors['avg_annual_salary']}
          inputMode="numeric"
          placeholder="72000000"
          helperText={t('tax.avgSalaryHelp')}
        />
        <Input
          label={t('tax.reliefRate')}
          value={values.relief_rate ?? ''}
          onChange={(e) => setField('relief_rate', e.target.value)}
          error={errors['relief_rate']}
          inputMode="decimal"
          placeholder={String(DEFAULT_TAX_RELIEF_RATE)}
          helperText={t('tax.reliefRateHelp')}
        />
        <Button type="submit" className="biz-btn-primary" style={{ width: '100%' }}>
          {t('tax.compute')}
        </Button>
      </form>

      <div aria-live="polite">
        {result && (
          <>
            <div className="biz-callout" style={{ marginTop: '1.25rem', textAlign: 'center' }}>
              <div className="biz-callout-meta">{t('tax.annualSaving')}</div>
              <div className="biz-callout-value" style={{ fontSize: '1.8rem' }}>
                {formatUzs(result.annualSavings)} UZS
              </div>
              <div className="biz-fineprint">
                {t('tax.basis', {
                  count: result.pwdEmployeeCount,
                  rate: Math.round(result.reliefRate * 100),
                })}
              </div>
            </div>

            <section className="biz-section" aria-labelledby="biz-tax-proj">
              <h2 id="biz-tax-proj" className="biz-section-title" style={{ fontSize: '0.95rem' }}>
                📊 {t('tax.projection')}
              </h2>
              <ul className="biz-list">
                {result.projection.map((p) => (
                  <li key={p.year} className="biz-cat-row">
                    <span>📈 {p.year}</span>
                    <span style={{ fontWeight: 700 }}>{formatUzs(p.cumulative)} UZS</span>
                  </li>
                ))}
              </ul>
              <p className="biz-fineprint">{t('tax.projectionNote')}</p>
            </section>

            <Button className="biz-btn-primary" style={{ width: '100%' }} isLoading={saving} onClick={onSave}>
              {t('tax.save')}
            </Button>
          </>
        )}
      </div>

      {!result && !loadingLatest && latest && typeof latest.total_annual_savings === 'number' && (
        <div className="biz-callout" style={{ marginTop: '1.25rem' }}>
          <div className="biz-callout-title">{t('tax.lastSaved')}</div>
          <div className="biz-callout-value">{formatUzs(latest.total_annual_savings)} UZS</div>
          <div className="biz-fineprint">
            {latest.calculation_date ? new Date(latest.calculation_date).toLocaleDateString() : ''}
          </div>
        </div>
      )}
    </div>
  );
}
