import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface Props { onBack: () => void; }

const TOPICS: { emoji: string; key: string; color: string }[] = [
  { emoji: '😔', key: 'depression', color: '#dbeafe' },
  { emoji: '😰', key: 'anxiety', color: '#fef3c7' },
  { emoji: '💔', key: 'ptsd', color: '#fce7f3' },
  { emoji: '🔄', key: 'bipolar', color: '#ede9fe' },
  { emoji: '🧩', key: 'ocd', color: '#ccfbf1' },
  { emoji: '♿', key: 'disabilityGrief', color: '#f0fdf4' },
  { emoji: '🧠', key: 'neurodivergent', color: '#dbeafe' },
  { emoji: '😴', key: 'sleep', color: '#fce7f3' },
  { emoji: '💪', key: 'resilience', color: '#ede9fe' },
  { emoji: '🌟', key: 'hope', color: '#f0fdf4' },
];

export function PsychoeducationHub({ onBack }: Props) {
  const { t } = useTranslation('mental-health');
  return (
    <div>
      <button className="mh-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>
      <h1 className="mh-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>{t('psychoed.title')}</h1>
      <p style={{ color: '#6b7280', fontSize: '0.85rem', marginBottom: '1.5rem' }}>{t('psychoed.subtitle')}</p>

      <div className="mh-grid">
        {TOPICS.map((topic) => (
          <div key={topic.key} className="mh-card mh-card-static" role="group" aria-label={t(`psychoed.${topic.key}`)}>
            <div className="mh-card-banner" style={{ background: topic.color }} aria-hidden="true">{topic.emoji}</div>
            <div className="mh-card-body">
              <div className="mh-card-title">{t(`psychoed.${topic.key}`)}</div>
              <div className="mh-card-desc">{t(`psychoed.${topic.key}Desc`)}</div>
              <span className="mh-badge mh-badge-amber" aria-disabled="true">{t('library.comingSoon')}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
