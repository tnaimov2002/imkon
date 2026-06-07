import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';
import { REQUEST_TYPES } from '../socialApi';
import '../social.css';

interface Props {
  selected: string | null;
  onSelect: (type: string) => void;
  onBack: () => void;
  onNext: () => void;
}

export function RequestTypeSelector({ selected, onSelect, onBack, onNext }: Props) {
  const { t } = useTranslation('social');

  return (
    <div className="soc-types">
      <div className="soc-types__header">
        <button type="button" className="soc-types__back" onClick={onBack} aria-label={t('common.back')}>
          <ArrowLeft style={{ width: 18, height: 18 }} aria-hidden="true" />
        </button>
        <h2 className="soc-types__title">{t('types.title')}</h2>
      </div>

      <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '1.25rem' }}>
        {t('types.subtitle')}
      </p>

      <div className="soc-types__grid" role="radiogroup" aria-label={t('types.title')}>
        {REQUEST_TYPES.map((rt) => (
          <button
            key={rt.value}
            type="button"
            role="radio"
            aria-checked={selected === rt.value}
            className={`soc-card-button soc-type-card ${selected === rt.value ? 'soc-type-card--selected' : ''}`}
            onClick={() => onSelect(rt.value)}
          >
            <span className="soc-type-card__emoji" aria-hidden="true">{rt.emoji}</span>
            <span className="soc-type-card__label">{t(`types.${rt.value}.label`)}</span>
          </button>
        ))}
      </div>

      <div className="soc-form__actions" style={{ marginTop: '1.5rem' }}>
        <button type="button" className="soc-btn soc-btn--secondary" onClick={onBack}>
          {t('common.back')}
        </button>
        <button
          type="button"
          className="soc-btn soc-btn--primary"
          onClick={onNext}
          disabled={!selected}
          style={{ flex: 1 }}
        >
          {t('common.next')}
        </button>
      </div>
    </div>
  );
}
