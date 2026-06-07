import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface Props {
  onBack: () => void;
}

export function USLAbout({ onBack }: Props) {
  const { t } = useTranslation('usl-translator');

  const sections = [
    { key: 'history', emoji: '📜' },
    { key: 'structure', emoji: '🤲' },
    { key: 'law', emoji: '⚖️' },
    { key: 'education', emoji: '🏫' },
    { key: 'ai', emoji: '🧠' },
    { key: 'community', emoji: '🤝' },
  ];

  return (
    <div>
      <button className="usl-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('back')}
      </button>
      <h1 className="usl-screen-title">ℹ️ {t('aboutScreen.title')}</h1>
      <p className="usl-screen-sub">{t('aboutScreen.subtitle')}</p>
      <p className="usl-source-note" role="note">{t('aboutScreen.sourceNote')}</p>

      <div className="usl-section usl-mt">
        {sections.map((item) => (
          <article key={item.key} className="usl-about-card">
            <div className="usl-about-emoji" aria-hidden="true">{item.emoji}</div>
            <div>
              <h2 className="usl-about-title">{t(`aboutScreen.${item.key}.title`)}</h2>
              <p className="usl-about-body">{t(`aboutScreen.${item.key}.body`)}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
