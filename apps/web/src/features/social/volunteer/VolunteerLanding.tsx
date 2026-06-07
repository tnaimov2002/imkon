import { useTranslation } from 'react-i18next';
import { HandHeart, Heart, ArrowLeft } from 'lucide-react';
import '../social.css';

interface Props {
  onRequestHelp: () => void;
  onVolunteer: () => void;
  onBack: () => void;
}

export function VolunteerLanding({ onRequestHelp, onVolunteer, onBack }: Props) {
  const { t } = useTranslation('social');

  return (
    <div className="soc-landing">
      <div style={{ marginBottom: '1rem' }}>
        <button type="button" className="soc-types__back" onClick={onBack} aria-label={t('common.back')}>
          <ArrowLeft style={{ width: 18, height: 18 }} aria-hidden="true" />
        </button>
      </div>

      <h1 className="soc-landing__title">{t('landing.title')}</h1>
      <p className="soc-landing__subtitle">{t('landing.subtitle')}</p>

      <div className="soc-landing__split">
        <button
          type="button"
          className="soc-card-button soc-path-card soc-path-card--request"
          onClick={onRequestHelp}
        >
          <span className="soc-path-card__icon"><HandHeart aria-hidden="true" /></span>
          <span className="soc-path-card__title">{t('landing.request_help.title')}</span>
          <span className="soc-path-card__desc">{t('landing.request_help.desc')}</span>
        </button>

        <button
          type="button"
          className="soc-card-button soc-path-card soc-path-card--volunteer"
          onClick={onVolunteer}
        >
          <span className="soc-path-card__icon"><Heart aria-hidden="true" /></span>
          <span className="soc-path-card__title">{t('landing.become_volunteer.title')}</span>
          <span className="soc-path-card__desc">{t('landing.become_volunteer.desc')}</span>
        </button>
      </div>

      <div
        style={{
          background: '#fffbeb', border: '1px solid #fef3c7',
          borderRadius: '12px', padding: '1rem 1.25rem',
          fontSize: '0.8125rem', color: '#92400e', lineHeight: 1.6,
        }}
        dangerouslySetInnerHTML={{ __html: t('landing.safety_note') }}
      />
    </div>
  );
}
