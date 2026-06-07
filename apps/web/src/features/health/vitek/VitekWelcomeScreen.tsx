import { useTranslation } from 'react-i18next';
import {
  FileText, CheckCircle, XCircle, AlertTriangle,
  Clock, ArrowLeft, Shield, Sparkles,
} from 'lucide-react';

interface VitekWelcomeScreenProps {
  onStart: () => void;
  onBack: () => void;
}

/**
 * VITEK Welcome Screen — explains what the analysis does,
 * what AI can/cannot do, the mandatory disclaimer, and the CTA.
 * Fully localized via the 'health' namespace.
 */
export function VitekWelcomeScreen({ onStart, onBack }: VitekWelcomeScreenProps) {
  const { t } = useTranslation('health');

  return (
    <div className="hlth-welcome">
      <div className="hlth-welcome__icon" aria-hidden="true">
        <FileText />
      </div>

      <h1 className="hlth-welcome__title">{t('vitek.welcome.title')}</h1>
      <p className="hlth-welcome__desc">{t('vitek.welcome.desc')}</p>

      <div className="hlth-welcome__features">
        <div className="hlth-feature-card hlth-feature-card--can">
          <div className="hlth-feature-card__title">
            <CheckCircle style={{ color: '#059669' }} aria-hidden="true" />
            {t('vitek.welcome.can_title')}
          </div>
          <p className="hlth-feature-card__desc">{t('vitek.welcome.can_desc')}</p>
        </div>

        <div className="hlth-feature-card hlth-feature-card--cant">
          <div className="hlth-feature-card__title">
            <XCircle style={{ color: '#d97706' }} aria-hidden="true" />
            {t('vitek.welcome.cant_title')}
          </div>
          <p className="hlth-feature-card__desc">{t('vitek.welcome.cant_desc')}</p>
        </div>

        <div className="hlth-feature-card hlth-feature-card--can">
          <div className="hlth-feature-card__title">
            <Shield style={{ color: '#059669' }} aria-hidden="true" />
            {t('vitek.welcome.security_title')}
          </div>
          <p className="hlth-feature-card__desc">{t('vitek.welcome.security_desc')}</p>
        </div>

        <div className="hlth-feature-card hlth-feature-card--can">
          <div className="hlth-feature-card__title">
            <Sparkles style={{ color: '#059669' }} aria-hidden="true" />
            {t('vitek.welcome.results_title')}
          </div>
          <p className="hlth-feature-card__desc">{t('vitek.welcome.results_desc')}</p>
        </div>
      </div>

      {/* Mandatory disclaimer — LEGAL-REVIEW-REQUIRED before production */}
      <div className="hlth-welcome__disclaimer" role="note">
        <AlertTriangle aria-hidden="true" />
        <p>
          <strong>{t('vitek.welcome.disclaimer_strong')}</strong> {t('vitek.welcome.disclaimer_text')}
        </p>
      </div>

      <div className="hlth-welcome__actions">
        <button className="hlth-btn hlth-btn--secondary" onClick={onBack}>
          <ArrowLeft aria-hidden="true" />
          {t('vitek.welcome.back')}
        </button>
        <button className="hlth-btn hlth-btn--primary hlth-btn--lg" onClick={onStart} style={{ width: 'auto' }}>
          <FileText aria-hidden="true" />
          {t('vitek.welcome.start')}
        </button>
      </div>

      <p className="hlth-welcome__time">
        <Clock style={{ display: 'inline', width: 14, height: 14, verticalAlign: 'middle', marginRight: 4 }} aria-hidden="true" />
        {t('vitek.welcome.duration')}
      </p>
    </div>
  );
}
