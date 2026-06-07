import { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import {
  BackButton,
  LoadingState,
  ErrorState,
  EmptyState,
  CompanyOnboarding,
  StatTile,
} from './components';
import { useCompany } from './useCompany';
import { fetchDashboardMetrics, type DashboardMetrics } from './businessApi';

interface Props {
  onBack: () => void;
  onGoVacancies: () => void;
  onGoTax: () => void;
}

function formatUzs(value: number): string {
  return new Intl.NumberFormat('uz-UZ').format(value);
}

export function BusinessDashboard({ onBack, onGoVacancies, onGoTax }: Props) {
  const { t } = useTranslation('business-portal');
  const { company, loading: companyLoading, error: companyError, needsOnboarding, refetch } =
    useCompany();
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!company) return;
    setLoading(true);
    setError(null);
    const res = await fetchDashboardMetrics(company.id);
    if (res.error) setError(res.error);
    else setMetrics(res.data);
    setLoading(false);
  }, [company]);

  useEffect(() => {
    if (company) load();
  }, [company, load]);

  if (companyLoading) {
    return (
      <div>
        <BackButton onBack={onBack} />
        <LoadingState label={t('common.loading')} />
      </div>
    );
  }

  if (companyError) {
    return (
      <div>
        <BackButton onBack={onBack} />
        <ErrorState message={companyError} onRetry={refetch} />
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
      <h1 className="biz-page-title">📊 {t('dashboard.title')}</h1>
      <p className="biz-page-sub">{company?.name}</p>

      {loading && <LoadingState label={t('common.loading')} />}
      {!loading && error && <ErrorState message={error} onRetry={load} />}

      {!loading && !error && metrics && (
        <>
          <div className="biz-stat-grid" role="group" aria-label={t('dashboard.kpiLabel')}>
            <StatTile value={String(metrics.activeVacancies)} label={t('dashboard.activeVacancies')} color="#b45309" />
            <StatTile value={String(metrics.totalApplications)} label={t('dashboard.totalApplications')} color="#0ea5e9" />
            <StatTile value={String(metrics.acceptedApplications)} label={t('dashboard.accepted')} color="#10b981" />
            <StatTile
              value={metrics.inclusivityScore !== null ? `${metrics.inclusivityScore}%` : '—'}
              label={t('dashboard.inclusivityScore')}
              color="#8b5cf6"
            />
          </div>
          {metrics.inclusivityScore === null && (
            <p className="biz-fineprint">{t('dashboard.inclusivityNote')}</p>
          )}

          <section className="biz-section" aria-labelledby="biz-dash-vac">
            <h2 id="biz-dash-vac" className="biz-section-title" style={{ fontSize: '0.95rem' }}>
              📋 {t('dashboard.activeVacancies')}
            </h2>
            {metrics.vacancies.length === 0 ? (
              <EmptyState
                title={t('dashboard.noVacanciesTitle')}
                description={t('dashboard.noVacanciesDesc')}
                action={
                  <Button size="sm" className="biz-btn-primary" onClick={onGoVacancies}>
                    📤 {t('nav.vacancies')}
                  </Button>
                }
              />
            ) : (
              <ul className="biz-list">
                {metrics.vacancies.map((v) => (
                  <li key={v.id} className="biz-row">
                    <div className="biz-row-icon" aria-hidden="true">💼</div>
                    <div style={{ flex: 1 }}>
                      <div className="biz-row-title">{v.title}</div>
                      <div className="biz-row-meta">
                        {t('dashboard.applicationsCount', { count: v.applications_count ?? 0 })}
                      </div>
                    </div>
                    <span className={`biz-badge ${v.status === 'published' ? 'biz-badge-green' : 'biz-badge-amber'}`}>
                      {t(`status.${v.status ?? 'draft'}`, { defaultValue: v.status ?? '' })}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="biz-callout" aria-labelledby="biz-dash-tax">
            <h2 id="biz-dash-tax" className="biz-callout-title">💰 {t('dashboard.taxSavingTitle')}</h2>
            {metrics.latestTax && typeof metrics.latestTax.total_annual_savings === 'number' ? (
              <>
                <div className="biz-callout-value">
                  {formatUzs(metrics.latestTax.total_annual_savings)} UZS
                </div>
                <div className="biz-callout-meta">{t('dashboard.taxSavingMeta')}</div>
              </>
            ) : (
              <>
                <div className="biz-callout-meta">{t('dashboard.taxSavingEmpty')}</div>
                <Button size="sm" variant="outline" onClick={onGoTax} style={{ marginTop: '0.5rem' }}>
                  {t('nav.tax')}
                </Button>
              </>
            )}
          </section>
        </>
      )}
    </div>
  );
}
