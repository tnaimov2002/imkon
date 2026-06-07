import { useTranslation } from 'react-i18next';
import { CheckCircle, Clock, Bell, ArrowLeft } from 'lucide-react';
import type { Volunteer } from '../socialApi';
import '../social.css';

interface Props {
  volunteer: Volunteer;
  onBackToHub: () => void;
}

export function RequestConfirmation({ volunteer, onBackToHub }: Props) {
  const { t } = useTranslation('social');

  return (
    <div className="soc-confirm" aria-live="polite">
      <div className="soc-confirm__icon">
        <CheckCircle aria-hidden="true" />
      </div>
      <h2 className="soc-confirm__title">{t('confirm.title')}</h2>
      <p
        className="soc-confirm__desc"
        dangerouslySetInnerHTML={{ __html: t('confirm.desc', { name: escapeHtml(volunteer.full_name) }) }}
      />

      <div className="soc-confirm__detail">
        <div className="soc-confirm__detail-row">
          <span className="soc-confirm__detail-label">{t('confirm.volunteer')}</span>
          <span className="soc-confirm__detail-value">{volunteer.full_name}</span>
        </div>
        <div className="soc-confirm__detail-row">
          <span className="soc-confirm__detail-label">{t('confirm.occupation')}</span>
          <span className="soc-confirm__detail-value">{volunteer.occupation ?? t('confirm.default_occupation')}</span>
        </div>
        <div className="soc-confirm__detail-row">
          <span className="soc-confirm__detail-label">{t('confirm.rating')}</span>
          <span className="soc-confirm__detail-value">
            ⭐ {t('confirm.rating_value', { rating: volunteer.rating, count: volunteer.review_count })}
          </span>
        </div>
        <div className="soc-confirm__detail-row">
          <span className="soc-confirm__detail-label">{t('confirm.response_time')}</span>
          <span className="soc-confirm__detail-value">{t('confirm.response_time_value', { count: volunteer.response_time_avg_minutes })}</span>
        </div>
        <div className="soc-confirm__detail-row">
          <span className="soc-confirm__detail-label">{t('confirm.status')}</span>
          <span className="soc-confirm__detail-value" style={{ color: '#f59e0b' }}>
            <Clock style={{ width: 14, height: 14, display: 'inline', marginRight: 4 }} aria-hidden="true" />
            {t('confirm.status_pending')}
          </span>
        </div>
      </div>

      <div style={{
        background: '#eef2ff', border: '1px solid #e0e7ff',
        borderRadius: '12px', padding: '1rem', marginBottom: '1.5rem',
        textAlign: 'left', fontSize: '0.8125rem', color: '#3730a3',
        display: 'flex', gap: '0.75rem', alignItems: 'flex-start',
      }}>
        <Bell style={{ width: 20, height: 20, flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
        <div>
          <strong>{t('confirm.notify_title')}</strong>
          <br />
          {t('confirm.notify_desc')}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.75rem' }}>
        <button type="button" className="soc-btn soc-btn--primary" onClick={onBackToHub} style={{ flex: 1 }}>
          <ArrowLeft style={{ width: 16, height: 16 }} aria-hidden="true" />
          {t('common.back_to_hub')}
        </button>
      </div>
    </div>
  );
}

/* Minimal HTML escape for interpolating a user-controlled name into the
 * translator-owned markup string (which contains <strong>). */
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
