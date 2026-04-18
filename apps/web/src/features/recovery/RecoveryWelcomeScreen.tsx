/**
 * RecoveryWelcomeScreen — Screen 1 of the Recovery Pathway
 *
 * PRE-LAUNCH LEGAL REVIEW REQUIRED: All user-facing text in this
 * component must be reviewed by a licensed medical lawyer before
 * production deployment.
 */
import { useTranslation } from 'react-i18next';
import { Sparkles, ShieldAlert, ArrowRight, Info, Compass } from 'lucide-react';

interface RecoveryWelcomeScreenProps {
  onStart: () => void;
}

export function RecoveryWelcomeScreen({ onStart }: RecoveryWelcomeScreenProps) {
  const { t } = useTranslation('recovery');

  return (
    <div className="recovery-welcome">
      {/* Hero */}
      <div className="recovery-welcome__hero" role="banner">
        <Compass
          size={48}
          style={{ color: 'var(--recovery-primary)', marginBottom: 16, opacity: 0.7 }}
          aria-hidden="true"
        />
        <h1 className="recovery-welcome__headline">{t('welcome.headline')}</h1>
        <p className="recovery-welcome__sub">{t('welcome.sub')}</p>
      </div>

      {/* Three expectation cards */}
      <div className="recovery-cards" role="list" aria-label={t('welcome.headline')}>
        {/* Card 1: What to expect */}
        <div className="recovery-card" role="listitem">
          <div className="recovery-card__icon recovery-card__icon--expect">
            <Sparkles size={20} aria-hidden="true" />
          </div>
          <h2 className="recovery-card__title">{t('welcome.card1_title')}</h2>
          <p className="recovery-card__desc">{t('welcome.card1_desc')}</p>
        </div>

        {/* Card 2: What we cannot do */}
        <div className="recovery-card" role="listitem">
          <div className="recovery-card__icon recovery-card__icon--cannot">
            <ShieldAlert size={20} aria-hidden="true" />
          </div>
          <h2 className="recovery-card__title">{t('welcome.card2_title')}</h2>
          <p className="recovery-card__desc">{t('welcome.card2_desc')}</p>
        </div>

        {/* Card 3: Next steps */}
        <div className="recovery-card" role="listitem">
          <div className="recovery-card__icon recovery-card__icon--next">
            <ArrowRight size={20} aria-hidden="true" />
          </div>
          <h2 className="recovery-card__title">{t('welcome.card3_title')}</h2>
          <p className="recovery-card__desc">{t('welcome.card3_desc')}</p>
        </div>
      </div>

      {/* CTAs */}
      <div className="recovery-ctas">
        <button
          className="recovery-btn recovery-btn--primary"
          onClick={onStart}
          aria-label={t('welcome.cta_start')}
        >
          {t('welcome.cta_start')}
          <ArrowRight size={18} aria-hidden="true" />
        </button>
        <button className="recovery-btn recovery-btn--secondary" aria-label={t('welcome.cta_learn_more')}>
          <Info size={18} aria-hidden="true" />
          {t('welcome.cta_learn_more')}
        </button>
      </div>

      {/* Crisis support banner — always visible */}
      <div className="recovery-crisis-banner" role="complementary" aria-label={t('crisis_banner_aria')}>
        <ShieldAlert size={18} className="recovery-crisis-banner__icon" aria-hidden="true" />
        <span>{t('crisis_banner')}</span>
      </div>

      {/* Disclaimer */}
      <p className="recovery-disclaimer" role="note">
        {/* PRE-LAUNCH LEGAL REVIEW REQUIRED */}
        {t('disclaimer')}
      </p>
    </div>
  );
}
