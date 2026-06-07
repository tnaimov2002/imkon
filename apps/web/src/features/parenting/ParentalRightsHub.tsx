import { useEffect, useRef } from 'react';
import { ArrowLeft, AlertTriangle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface Props { onBack: () => void; }

const FOR_DISABLED = [
  { key: 'rDp1', emoji: '⚖️' },
  { key: 'rDp2', emoji: '🏛️' },
  { key: 'rDp3', emoji: '🛡️' },
  { key: 'rDp4', emoji: '📋' },
  { key: 'rDp5', emoji: '🏡' },
  { key: 'rDp6', emoji: '💊' },
] as const;

const FOR_PWD = [
  { key: 'rPwd1', emoji: '📚' },
  { key: 'rPwd2', emoji: '🏥' },
  { key: 'rPwd3', emoji: '📋' },
  { key: 'rPwd4', emoji: '🛡️' },
  { key: 'rPwd5', emoji: '⚖️' },
  { key: 'rPwd6', emoji: '💰' },
] as const;

const LAWS = ['law1', 'law2', 'law3', 'law4'] as const;

export function ParentalRightsHub({ onBack }: Props) {
  const { t } = useTranslation('parenting');
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => { headingRef.current?.focus(); }, []);

  const renderRight = (item: { key: string; emoji: string }, bg: string) => (
    <article key={item.key} className="pr-right-row" aria-label={t(`rightsScreen.${item.key}Title`)}>
      <div className="pr-right-icon" style={{ background: bg }} aria-hidden="true">{item.emoji}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#111827' }}>{t(`rightsScreen.${item.key}Title`)}</div>
        <div style={{ fontSize: '0.78rem', color: '#6b7280' }}>{t(`rightsScreen.${item.key}Desc`)}</div>
      </div>
    </article>
  );

  return (
    <div>
      <button type="button" className="pr-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>
      <h1 ref={headingRef} tabIndex={-1} className="pr-section-title pr-screen-heading" style={{ fontSize: '1.4rem', marginBottom: '0.25rem' }}>
        {t('rightsScreen.title')}
      </h1>
      <p style={{ color: '#6b7280', fontSize: '0.85rem', marginBottom: '1.5rem' }}>{t('rightsScreen.subtitle')}</p>

      <div className="pr-section">
        <h2 className="pr-section-title">{t('rightsScreen.forDisabledTitle')}</h2>
        {FOR_DISABLED.map((r) => renderRight(r, 'linear-gradient(135deg, #fecdd3, #ffe4e6)'))}
      </div>

      <div className="pr-section">
        <h2 className="pr-section-title">{t('rightsScreen.forPwdTitle')}</h2>
        {FOR_PWD.map((r) => renderRight(r, 'linear-gradient(135deg, #dbeafe, #bfdbfe)'))}
      </div>

      <div className="pr-section">
        <h2 className="pr-section-title">{t('rightsScreen.lawsTitle')}</h2>
        <div style={{ background: 'white', borderRadius: '14px', padding: '1rem', border: '1.5px solid #f3f4f6' }}>
          {LAWS.map((law, i) => (
            <div key={law} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 0', borderBottom: i < LAWS.length - 1 ? '1px solid #f3f4f6' : 'none' }}>
              <span style={{ fontWeight: 600, fontSize: '0.85rem', color: '#111827' }}>{t(`rightsScreen.${law}`)}</span>
              <span className="pr-badge pr-badge-blue" style={{ flexShrink: 0 }}>{t(`rightsScreen.${law}Year`)}</span>
            </div>
          ))}
        </div>
      </div>

      <div role="note" style={{ background: '#fef3c7', borderRadius: '14px', padding: '1rem', border: '1px solid #fde68a', display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
        <AlertTriangle size={16} style={{ color: '#92400e', marginTop: '2px', flexShrink: 0 }} aria-hidden="true" />
        <p style={{ fontSize: '0.78rem', color: '#92400e', lineHeight: 1.5 }}>{t('rightsScreen.disclaimer')}</p>
      </div>
    </div>
  );
}
