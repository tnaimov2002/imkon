import { useTranslation } from 'react-i18next';

interface Props {
  onGoDashboard: () => void;
  onGoVacancies: () => void;
  onGoAudit: () => void;
  onGoTraining: () => void;
  onGoTax: () => void;
  onGoCert: () => void;
}

export function BusinessLanding({
  onGoDashboard,
  onGoVacancies,
  onGoAudit,
  onGoTraining,
  onGoTax,
  onGoCert,
}: Props) {
  const { t } = useTranslation('business-portal');

  // Policy facts — labelled as legal constants, NOT live platform metrics.
  const policyFacts = [
    { num: '3%', label: t('landing.factQuota') },
    { num: '50%', label: t('landing.factTaxRelief') },
    { num: '4', label: t('landing.factCertLevels') },
  ];

  const features = [
    { emoji: '📊', key: 'dashboard', handler: onGoDashboard, color: 'var(--biz-gradient)' },
    { emoji: '📋', key: 'vacancies', handler: onGoVacancies, color: 'linear-gradient(135deg, #0ea5e9, #38bdf8)' },
    { emoji: '🔍', key: 'audit', handler: onGoAudit, color: 'linear-gradient(135deg, #10b981, #34d399)' },
    { emoji: '📚', key: 'training', handler: onGoTraining, color: 'linear-gradient(135deg, #8b5cf6, #a78bfa)' },
    { emoji: '💰', key: 'tax', handler: onGoTax, color: 'linear-gradient(135deg, #10b981, #059669)' },
    { emoji: '🏅', key: 'certification', handler: onGoCert, color: 'linear-gradient(135deg, #ec4899, #f472b6)' },
  ] as const;

  const tiers = ['free', 'standard', 'premium', 'enterprise'] as const;

  return (
    <div>
      <section className="biz-hero" aria-labelledby="biz-hero-heading">
        <div className="biz-hero-badge">🏢 {t('landing.badge')}</div>
        <h1 id="biz-hero-heading" className="biz-hero-title">
          {t('landing.heroTitle')} 🤝
        </h1>
        <p className="biz-hero-sub">{t('landing.heroSub')}</p>
        <div className="biz-hero-actions">
          <button className="biz-btn biz-hero-btn-primary" onClick={onGoDashboard}>
            📊 {t('nav.dashboard')}
          </button>
          <button className="biz-btn biz-hero-btn-secondary" onClick={onGoVacancies}>
            📋 {t('nav.vacancies')}
          </button>
        </div>
      </section>

      {/* Policy facts — legal constants, clearly not live data */}
      <section aria-labelledby="biz-facts-heading" className="biz-section">
        <h2 id="biz-facts-heading" className="biz-section-title" style={{ fontSize: '0.95rem' }}>
          {t('landing.factsTitle')}
        </h2>
        <div className="biz-stat-grid">
          {policyFacts.map((s) => (
            <div key={s.label} className="biz-stat-tile">
              <div className="biz-stat-value">{s.num}</div>
              <div className="biz-stat-label">{s.label}</div>
            </div>
          ))}
        </div>
        <p className="biz-fineprint">{t('landing.factsNote')}</p>
      </section>

      <section aria-labelledby="biz-features-heading" className="biz-section">
        <h2 id="biz-features-heading" className="biz-section-title">
          🎯 {t('landing.featuresTitle')}
        </h2>
        <div className="biz-grid">
          {features.map((f) => (
            <button
              key={f.key}
              className="biz-card"
              onClick={f.handler}
              aria-label={t(`features.${f.key}.title`)}
            >
              <div className="biz-card-banner" style={{ background: f.color }} aria-hidden="true">
                {f.emoji}
              </div>
              <div className="biz-card-body">
                <div className="biz-card-title">{t(`features.${f.key}.title`)}</div>
                <div className="biz-card-desc">{t(`features.${f.key}.desc`)}</div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Pricing — informational only (no checkout wired yet) */}
      <section aria-labelledby="biz-pricing-heading" className="biz-pricing">
        <h2 id="biz-pricing-heading" className="biz-pricing-title">
          💳 {t('landing.pricingTitle')}
        </h2>
        <div className="biz-pricing-grid">
          {tiers.map((p) => (
            <div key={p} className="biz-pricing-tile">
              <div className="biz-pricing-name">{t(`pricing.${p}.name`)}</div>
              <div className="biz-pricing-price">{t(`pricing.${p}.price`)}</div>
              <div className="biz-pricing-feat">{t(`pricing.${p}.features`)}</div>
            </div>
          ))}
        </div>
        <p className="biz-fineprint">{t('landing.pricingNote')}</p>
      </section>
    </div>
  );
}
