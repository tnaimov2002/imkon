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
  return (
    <div className="soc-types">
      <div className="soc-types__header">
        <button className="soc-types__back" onClick={onBack} aria-label="Orqaga">
          <ArrowLeft style={{ width: 18, height: 18 }} />
        </button>
        <h2 className="soc-types__title">Qanday yordam kerak?</h2>
      </div>

      <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '1.25rem' }}>
        Yordam turini tanlang — biz sizga mos ko'ngillilarni topamiz
      </p>

      <div className="soc-types__grid">
        {REQUEST_TYPES.map((t) => (
          <div
            key={t.value}
            className={`soc-type-card ${selected === t.value ? 'soc-type-card--selected' : ''}`}
            role="button"
            tabIndex={0}
            onClick={() => onSelect(t.value)}
            onKeyDown={(e) => e.key === 'Enter' && onSelect(t.value)}
            aria-pressed={selected === t.value}
          >
            <div className="soc-type-card__emoji">{t.emoji}</div>
            <div className="soc-type-card__label">{t.label}</div>
          </div>
        ))}
      </div>

      <div className="soc-form__actions" style={{ marginTop: '1.5rem' }}>
        <button className="soc-btn soc-btn--secondary" onClick={onBack}>
          ← Orqaga
        </button>
        <button
          className="soc-btn soc-btn--primary"
          onClick={onNext}
          disabled={!selected}
          style={{ flex: 1 }}
        >
          Keyingi →
        </button>
      </div>
    </div>
  );
}
