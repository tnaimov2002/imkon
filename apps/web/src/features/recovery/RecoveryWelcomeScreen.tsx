/**
 * RecoveryWelcomeScreen — Screen 1 of the Recovery Pathway
 *
 * PRE-LAUNCH LEGAL REVIEW REQUIRED: All user-facing text in this
 * component must be reviewed by a licensed medical lawyer before
 * production deployment.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Sparkles, ShieldAlert, ArrowRight, Info, Compass } from 'lucide-react';
import { Dialog } from '@/components/ui';

interface RecoveryWelcomeScreenProps {
  onStart: () => void;
}

export function RecoveryWelcomeScreen({ onStart }: RecoveryWelcomeScreenProps) {
  const { t } = useTranslation('recovery');
  const [showLearnMore, setShowLearnMore] = useState(false);

  const learnMorePoints = [
    t('welcome.learn_point_1'),
    t('welcome.learn_point_2'),
    t('welcome.learn_point_3'),
    t('welcome.learn_point_4'),
  ];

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
          type="button"
          className="recovery-btn recovery-btn--primary"
          onClick={onStart}
        >
          {t('welcome.cta_start')}
          <ArrowRight size={18} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="recovery-btn recovery-btn--secondary"
          onClick={() => setShowLearnMore(true)}
        >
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

      {/* Learn more dialog */}
      <Dialog
        isOpen={showLearnMore}
        onClose={() => setShowLearnMore(false)}
        title={t('welcome.learn_title')}
        description={t('welcome.learn_intro')}
        size="lg"
      >
        <ul style={{ display: 'flex', flexDirection: 'column', gap: 12, listStyle: 'none', padding: 0, margin: 0 }}>
          {learnMorePoints.map((point, i) => (
            <li key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <ArrowRight size={16} style={{ color: 'var(--recovery-primary)', flexShrink: 0, marginTop: 3 }} aria-hidden="true" />
              <span style={{ fontSize: '0.9375rem', color: 'var(--recovery-fg)', lineHeight: 1.6 }}>{point}</span>
            </li>
          ))}
        </ul>
        <p className="recovery-disclaimer" role="note" style={{ marginTop: 20 }}>
          {t('disclaimer')}
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
          <button
            type="button"
            className="recovery-btn recovery-btn--primary"
            onClick={() => { setShowLearnMore(false); onStart(); }}
          >
            {t('welcome.cta_start')}
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
      </Dialog>
    </div>
  );
}
