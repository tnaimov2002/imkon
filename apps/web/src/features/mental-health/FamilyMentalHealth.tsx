import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface Props { onBack: () => void; }

interface RowItem { emoji: string; titleKey: string; descKey: string }

const FOR_FAMILY: RowItem[] = [
  { emoji: '🤝', titleKey: 'understand', descKey: 'understandDesc' },
  { emoji: '💬', titleKey: 'talk', descKey: 'talkDesc' },
  { emoji: '⚖️', titleKey: 'support', descKey: 'supportDesc' },
  { emoji: '🆘', titleKey: 'crisis', descKey: 'crisisDesc' },
  { emoji: '💆', titleKey: 'selfCare', descKey: 'selfCareDesc' },
  { emoji: '👪', titleKey: 'familyTherapy', descKey: 'familyTherapyDesc' },
];

const DUAL_CARE: RowItem[] = [
  { emoji: '♿', titleKey: 'twoConditions', descKey: 'twoConditionsDesc' },
  { emoji: '🚫', titleKey: 'stigma', descKey: 'stigmaDesc' },
  { emoji: '👩‍⚕️', titleKey: 'dualCarePath', descKey: 'dualCarePathDesc' },
  { emoji: '🏥', titleKey: 'navigate', descKey: 'navigateDesc' },
];

const FOR_CHILDREN: RowItem[] = [
  { emoji: '👧', titleKey: 'explainToChild', descKey: 'explainToChildDesc' },
  { emoji: '💝', titleKey: 'childWellbeing', descKey: 'childWellbeingDesc' },
  { emoji: '👩‍⚕️', titleKey: 'childHelp', descKey: 'childHelpDesc' },
];

function Section({ title, items }: { title: string; items: RowItem[] }) {
  const { t } = useTranslation('mental-health');
  return (
    <div className="mh-section">
      <h2 className="mh-section-title">{title}</h2>
      {items.map((item) => (
        <div key={item.titleKey} className="mh-topic-row mh-topic-row-static" role="group" aria-label={t(`family.${item.titleKey}`)}>
          <div aria-hidden="true" style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--mh-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', flexShrink: 0 }}>{item.emoji}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#111827' }}>{t(`family.${item.titleKey}`)}</div>
            <div style={{ fontSize: '0.78rem', color: '#6b7280' }}>{t(`family.${item.descKey}`)}</div>
          </div>
          <span className="mh-badge mh-badge-amber" aria-disabled="true">{t('library.comingSoon')}</span>
        </div>
      ))}
    </div>
  );
}

export function FamilyMentalHealth({ onBack }: Props) {
  const { t } = useTranslation('mental-health');
  return (
    <div>
      <button className="mh-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>
      <h1 className="mh-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>{t('family.title')}</h1>
      <p style={{ color: '#6b7280', fontSize: '0.85rem', marginBottom: '1.5rem' }}>{t('family.subtitle')}</p>

      <Section title={t('family.forFamily')} items={FOR_FAMILY} />
      <Section title={t('family.dualCare')} items={DUAL_CARE} />
      <Section title={t('family.forChildren')} items={FOR_CHILDREN} />
    </div>
  );
}
