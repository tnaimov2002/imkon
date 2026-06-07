import { type RefObject } from 'react';
import { useTranslation } from 'react-i18next';

const NS = 'enterprise';

interface Props {
  headingRef?: RefObject<HTMLHeadingElement>;
  onGoDashboard: () => void;
  onGoWhiteLabel: () => void;
  onGoCompliance: () => void;
  onGoAPI: () => void;
}

export function EnterpriseLanding({
  headingRef,
  onGoDashboard,
  onGoWhiteLabel,
  onGoCompliance,
  onGoAPI,
}: Props) {
  const { t } = useTranslation(NS);

  const features = [
    { emoji: '📊', key: 'dashboard', handler: onGoDashboard, color: 'var(--ent-gradient)' },
    { emoji: '🎨', key: 'whitelabel', handler: onGoWhiteLabel, color: 'linear-gradient(135deg, #6366f1, #818cf8)' },
    { emoji: '📋', key: 'compliance', handler: onGoCompliance, color: 'linear-gradient(135deg, #10b981, #34d399)' },
    { emoji: '🔌', key: 'api', handler: onGoAPI, color: 'linear-gradient(135deg, #f97316, #fb923c)' },
  ] as const;

  const plans = ['government', 'university', 'enterprise'] as const;
  const planEmoji: Record<(typeof plans)[number], string> = {
    government: '🏛️',
    university: '🎓',
    enterprise: '🏢',
  };

  return (
    <div>
      {/* Hero is a labelled section, NOT a duplicate banner landmark
          (the dashboard shell <header> already provides the page banner). */}
      <section className="ent-hero" aria-labelledby="ent-hero-heading">
        <div className="ent-hero-badge">
          <span aria-hidden="true">🏛️ </span>
          {t('landing.badge')}
        </div>
        <h1 id="ent-hero-heading" ref={headingRef} tabIndex={-1} className="ent-hero-title" style={{ outline: 'none' }}>
          {t('landing.title')} <span aria-hidden="true">🏢</span>
        </h1>
        <p className="ent-hero-sub">{t('landing.subtitle')}</p>
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
          <button
            className="ent-btn"
            onClick={onGoDashboard}
            type="button"
            style={{ background: 'rgba(255,255,255,0.2)', color: 'white', border: '1.5px solid rgba(255,255,255,0.3)' }}
          >
            <span aria-hidden="true">📊 </span>
            {t('landing.openDashboard')}
          </button>
          <button
            className="ent-btn"
            onClick={onGoWhiteLabel}
            type="button"
            style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1.5px solid rgba(255,255,255,0.2)' }}
          >
            <span aria-hidden="true">🎨 </span>
            {t('landing.openWhiteLabel')}
          </button>
        </div>
      </section>

      <section className="ent-section" aria-labelledby="ent-features-heading">
        <h2 id="ent-features-heading" className="ent-section-title">
          <span aria-hidden="true">🎯 </span>
          {t('landing.featuresTitle')}
        </h2>
        <div className="ent-grid">
          {features.map((f) => (
            <button
              key={f.key}
              className="ent-card"
              onClick={f.handler}
              type="button"
              aria-label={t(`nav.${f.key}`)}
            >
              <div className="ent-card-banner" style={{ background: f.color }} aria-hidden="true">
                {f.emoji}
              </div>
              <div className="ent-card-body">
                <div className="ent-card-title">{t(`nav.${f.key}`)}</div>
                <div className="ent-card-desc">{t(`landing.features.${f.key}`)}</div>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section aria-labelledby="ent-plans-heading">
        <h2 id="ent-plans-heading" className="ent-section-title" style={{ fontSize: '1rem' }}>
          {t('landing.plansTitle')}
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
            gap: '0.75rem',
            marginBottom: '0.75rem',
          }}
        >
          {plans.map((p) => (
            <div
              key={p}
              style={{ background: 'white', borderRadius: '16px', padding: '1rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}
            >
              <div style={{ fontSize: '1.3rem', marginBottom: '0.1rem' }} aria-hidden="true">
                {planEmoji[p]}
              </div>
              <div style={{ fontWeight: 800, fontSize: '0.85rem', marginBottom: '0.1rem' }}>
                {t(`landing.plans.${p}.name`)}
              </div>
              <div style={{ fontSize: '0.72rem', color: '#6b7280', marginBottom: '0.2rem' }}>
                {t(`landing.plans.${p}.desc`)}
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#334155' }}>
                {t(`landing.plans.${p}.price`)}
              </div>
            </div>
          ))}
        </div>
        <p style={{ fontSize: '0.72rem', color: '#94a3b8', textAlign: 'center' }}>{t('landing.plansNote')}</p>
      </section>
    </div>
  );
}
