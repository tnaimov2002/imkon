/**
 * PartnerDirectory — directory of illustrative international partner platforms.
 *
 * No live partners table exists, so this content is clearly labelled as
 * illustrative examples rather than fabricated live metrics (no invented user
 * counts presented as facts). Fully i18n'd; keyboard-friendly back control.
 */
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';

interface Props {
  onBack: () => void;
}

const PARTNER_KEYS = ['kz', 'tr', 'kr', 'de', 'gb', 'in'] as const;
const PARTNER_FLAGS: Record<(typeof PARTNER_KEYS)[number], string> = {
  kz: '🇰🇿',
  tr: '🇹🇷',
  kr: '🇰🇷',
  de: '🇩🇪',
  gb: '🇬🇧',
  in: '🇮🇳',
};

export function PartnerDirectory({ onBack }: Props) {
  const { t } = useTranslation('international');

  return (
    <div>
      <button className="intl-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>
      <h1 className="intl-section-title" style={{ fontSize: '1.3rem' }}>
        🗺️ {t('directory.title')}
      </h1>
      <p className="intl-illustrative">{t('landing.illustrative_note')}</p>

      {PARTNER_KEYS.map((k) => (
        <div
          key={k}
          style={{
            background: 'white',
            borderRadius: '16px',
            padding: '1rem',
            border: '1.5px solid #e5e7eb',
            marginBottom: '0.75rem',
            display: 'flex',
            gap: '0.75rem',
            alignItems: 'flex-start',
          }}
        >
          <div style={{ fontSize: '2.5rem', flexShrink: 0 }} aria-hidden="true">
            {PARTNER_FLAGS[k]}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800, fontSize: '1rem' }}>{t(`partner.${k}.platform`)}</div>
            <div style={{ fontSize: '0.72rem', color: '#047857', fontWeight: 600 }}>
              {t(`partner.${k}.country`)}
            </div>
            <div
              style={{ fontSize: '0.78rem', color: '#374151', lineHeight: 1.4, margin: '0.3rem 0' }}
            >
              {t(`partner.${k}.description`)}
            </div>
            <div style={{ fontSize: '0.68rem', color: '#047857', fontWeight: 600 }}>
              🤝 {t(`partner.${k}.type`)}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
