/**
 * VolunteerDetailDialog — full real profile of a matched volunteer.
 *
 * Lets a requester review a volunteer's verified profile before selecting them
 * on a safety-sensitive in-person help flow. All values come from the real
 * soc_volunteers row; nothing is fabricated.
 */
import { useTranslation } from 'react-i18next';
import { Star, BadgeCheck, ShieldCheck, MapPin } from 'lucide-react';
import { Dialog } from '@/components/ui/Dialog';
import type { ScoredVolunteer } from '../socialApi';
import '../social.css';

interface Props {
  volunteer: ScoredVolunteer | null;
  isOpen: boolean;
  onClose: () => void;
  onSelect: (v: ScoredVolunteer) => void;
}

function Stars({ rating }: { rating: number }) {
  const full = Math.floor(rating);
  return (
    <span className="soc-stars" aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          style={{ width: 14, height: 14 }}
          className={i < full ? 'soc-star' : 'soc-star--empty'}
          fill={i < full ? 'currentColor' : 'none'}
        />
      ))}
    </span>
  );
}

export function VolunteerDetailDialog({ volunteer, isOpen, onClose, onSelect }: Props) {
  const { t } = useTranslation('social');
  if (!volunteer) return null;

  const v = volunteer;
  const rows: { label: string; value: string }[] = [
    { label: t('volunteer_detail.occupation'), value: v.occupation ?? t('volunteer_detail.default_occupation') },
    { label: t('volunteer_detail.completed'), value: String(v.requests_completed) },
    { label: t('volunteer_detail.completion_rate'), value: `${v.completion_rate}%` },
    { label: t('volunteer_detail.response_rate'), value: `${v.response_rate}%` },
    { label: t('volunteer_detail.response_time'), value: t('volunteer_detail.minutes', { count: v.response_time_avg_minutes }) },
  ];

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title={t('volunteer_detail.title')} size="md">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
        <div className="soc-vol-card__name" style={{ fontSize: '1.125rem' }}>{v.full_name}</div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
        <Stars rating={v.rating} />
        <strong>{v.rating}</strong>
        <span style={{ fontSize: '0.8125rem', color: 'var(--soc-gray-500)' }}>
          ({v.review_count})
        </span>
      </div>

      <div className="soc-vol-card__badges" style={{ marginBottom: '0.75rem' }}>
        {v.id_verified && (
          <span className="soc-badge soc-badge--verified"><BadgeCheck aria-hidden="true" /> {t('volunteer_detail.verified')}</span>
        )}
        {v.background_check_status === 'cleared' && (
          <span className="soc-badge soc-badge--bg-check"><ShieldCheck aria-hidden="true" /> {t('volunteer_detail.bg_checked')}</span>
        )}
        {v.region && (
          <span className="soc-badge soc-badge--skill"><MapPin aria-hidden="true" /> {v.district}, {v.region}</span>
        )}
      </div>

      <div className="soc-confirm__detail">
        {rows.map((r) => (
          <div key={r.label} className="soc-confirm__detail-row">
            <span className="soc-confirm__detail-label">{r.label}</span>
            <span className="soc-confirm__detail-value">{r.value}</span>
          </div>
        ))}
      </div>

      {v.languages.length > 0 && (
        <div style={{ marginBottom: '0.75rem' }}>
          <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--soc-gray-700)', marginBottom: '0.25rem' }}>
            {t('volunteer_detail.languages')}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
            {v.languages.map((l) => (
              <span key={l} className="soc-badge soc-badge--skill">{l}</span>
            ))}
          </div>
        </div>
      )}

      {v.skills.length > 0 && (
        <div style={{ marginBottom: '0.75rem' }}>
          <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--soc-gray-700)', marginBottom: '0.25rem' }}>
            {t('volunteer_detail.skills')}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
            {v.skills.map((s) => (
              <span key={s} className="soc-badge soc-badge--skill">{t(`types.${s}.label`, { defaultValue: s })}</span>
            ))}
          </div>
        </div>
      )}

      {v.motivation && (
        <div style={{ marginBottom: '1rem' }}>
          <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--soc-gray-700)', marginBottom: '0.25rem' }}>
            {t('volunteer_detail.motivation')}
          </div>
          <p style={{ fontSize: '0.875rem', color: 'var(--soc-gray-600)', lineHeight: 1.6 }}>{v.motivation}</p>
        </div>
      )}

      <button
        type="button"
        className="soc-btn soc-btn--primary"
        style={{ width: '100%' }}
        onClick={() => onSelect(v)}
      >
        {t('volunteer_detail.select')}
      </button>
    </Dialog>
  );
}
