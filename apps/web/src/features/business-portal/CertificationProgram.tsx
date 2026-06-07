import { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { BackButton, LoadingState, ErrorState, CompanyOnboarding } from './components';
import { useCompany } from './useCompany';
import {
  fetchCertificationStatus,
  type CertificationLevel,
  type CertificationStatus,
} from './businessApi';

interface Props {
  onBack: () => void;
  onGoAudit: () => void;
  onGoTraining: () => void;
}

const TIERS: { level: CertificationLevel; emoji: string; color: string }[] = [
  { level: 'bronze', emoji: '🥉', color: '#CD7F32' },
  { level: 'silver', emoji: '🥈', color: '#C0C0C0' },
  { level: 'gold', emoji: '🥇', color: '#FFD700' },
  { level: 'platinum', emoji: '💎', color: '#9333ea' },
];

export function CertificationProgram({ onBack, onGoAudit, onGoTraining }: Props) {
  const { t } = useTranslation('business-portal');
  const { company, loading, error, needsOnboarding, refetch } = useCompany();

  const [status, setStatus] = useState<CertificationStatus | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!company) return;
    setLoadingStatus(true);
    setStatusError(null);
    const res = await fetchCertificationStatus(company.id);
    if (res.error) setStatusError(res.error);
    else setStatus(res.data);
    setLoadingStatus(false);
  }, [company]);

  useEffect(() => {
    if (company) load();
  }, [company, load]);

  if (loading) return (<div><BackButton onBack={onBack} /><LoadingState label={t('common.loading')} /></div>);
  if (error) return (<div><BackButton onBack={onBack} /><ErrorState message={error} onRetry={refetch} /></div>);
  if (needsOnboarding) return (<div><BackButton onBack={onBack} /><CompanyOnboarding onCreated={refetch} /></div>);

  return (
    <div>
      <BackButton onBack={onBack} />
      <h1 className="biz-page-title">🏅 {t('cert.title')}</h1>

      <div className="biz-cert-grid">
        {TIERS.map((tier) => {
          const isCurrent = status?.level === tier.level;
          return (
            <div
              key={tier.level}
              className={`biz-cert-tile ${isCurrent ? 'biz-cert-tile-current' : ''}`}
            >
              <div style={{ fontSize: '1.5rem' }} aria-hidden="true">{tier.emoji}</div>
              <div className="biz-cert-name" style={{ color: tier.color }}>
                {t(`cert.levels.${tier.level}`)}
              </div>
              <div className="biz-cert-req">{t(`cert.req.${tier.level}`)}</div>
              {isCurrent && <span className="biz-badge biz-badge-green">{t('cert.current')}</span>}
            </div>
          );
        })}
      </div>

      {loadingStatus && <LoadingState label={t('common.loading')} />}
      {!loadingStatus && statusError && <ErrorState message={statusError} onRetry={load} />}

      {!loadingStatus && !statusError && status && (
        <section className="biz-callout" aria-live="polite" aria-labelledby="biz-cert-status">
          <h2 id="biz-cert-status" className="biz-callout-title">{t('cert.yourStatus')}</h2>
          {status.level === null ? (
            <>
              <p className="biz-callout-meta">{t('cert.notAssessed')}</p>
              <Button size="sm" variant="outline" style={{ marginTop: '0.5rem' }} onClick={onGoAudit}>
                {t('cert.startAudit')}
              </Button>
            </>
          ) : (
            <>
              <p className="biz-callout-value" style={{ fontSize: '1.1rem' }}>
                {t(`cert.levels.${status.level}`)}
              </p>
              <ul className="biz-fineprint" style={{ margin: '0.5rem 0', listStyle: 'none', padding: 0 }}>
                <li>{t('cert.signalAudit', { score: status.auditScore ?? 0 })}</li>
                <li>{t('cert.signalCourses', { count: status.completedCourses })}</li>
                <li>{t('cert.signalPwd', { count: status.pwdEmployeeCount })}</li>
              </ul>
              {status.nextLevel && (
                <>
                  <p className="biz-fineprint">
                    {t('cert.nextTier', { level: t(`cert.levels.${status.nextLevel}`) })}
                  </p>
                  <div className="biz-form-row" style={{ marginTop: '0.5rem' }}>
                    <Button size="sm" variant="outline" onClick={onGoAudit}>{t('nav.audit')}</Button>
                    <Button size="sm" variant="outline" onClick={onGoTraining}>{t('nav.training')}</Button>
                  </div>
                </>
              )}
            </>
          )}
        </section>
      )}

      <section className="biz-section" aria-labelledby="biz-cert-benefits">
        <h2 id="biz-cert-benefits" className="biz-section-title" style={{ fontSize: '0.95rem' }}>
          ✨ {t('cert.benefitsTitle')}
        </h2>
        <ul className="biz-list" style={{ listStyle: 'none', padding: 0 }}>
          {['badge', 'directory', 'pr', 'network', 'government'].map((b) => (
            <li key={b} className="biz-row" style={{ fontSize: '0.85rem' }}>
              {t(`cert.benefits.${b}`)}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
