/**
 * InternationalLanding — overview of international accessibility partnerships.
 *
 * There is no backing partners table, so the partnership map and joint projects
 * are clearly labelled as illustrative examples (honest, not presented as live
 * metrics). Country cards are real <button>s (keyboard-operable). The hero is
 * plain page content (no duplicate role="banner").
 */
import { useTranslation } from 'react-i18next';

interface Props {
  onGoDirectory: () => void;
  onGoTravel: () => void;
}

const PARTNER_KEYS = ['kz', 'tr', 'kr', 'ae', 'de', 'gb', 'jp', 'in'] as const;
const PARTNER_FLAGS: Record<(typeof PARTNER_KEYS)[number], string> = {
  kz: '🇰🇿',
  tr: '🇹🇷',
  kr: '🇰🇷',
  ae: '🇦🇪',
  de: '🇩🇪',
  gb: '🇬🇧',
  jp: '🇯🇵',
  in: '🇮🇳',
};

const COOP_KEYS = ['knowledge', 'users', 'technology', 'business', 'advocacy'] as const;
const COOP_EMOJI: Record<(typeof COOP_KEYS)[number], string> = {
  knowledge: '📚',
  users: '👥',
  technology: '💻',
  business: '💼',
  advocacy: '📢',
};

export function InternationalLanding({ onGoDirectory, onGoTravel }: Props) {
  const { t } = useTranslation('international');

  return (
    <div>
      <div className="intl-hero">
        <div className="intl-hero-badge">{t('landing.badge')}</div>
        <h1 className="intl-hero-title">{t('landing.title')}</h1>
        <p className="intl-hero-sub">{t('landing.subtitle')}</p>
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
          <button
            className="intl-btn"
            onClick={onGoDirectory}
            style={{ background: 'white', color: '#047857' }}
          >
            🗺️ {t('landing.cta_partners')}
          </button>
          <button
            className="intl-btn"
            onClick={onGoTravel}
            style={{
              background: 'rgba(255,255,255,0.1)',
              color: 'white',
              border: '1.5px solid rgba(255,255,255,0.2)',
            }}
          >
            ✈️ {t('landing.cta_travel')}
          </button>
        </div>
      </div>

      {/* Partnership map — illustrative examples (no live partners table). */}
      <div className="intl-section">
        <h2 className="intl-section-title">🗺️ {t('landing.map_title')}</h2>
        <p className="intl-illustrative">{t('landing.illustrative_note')}</p>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
            gap: '0.75rem',
          }}
        >
          {PARTNER_KEYS.map((k) => (
            <button
              key={k}
              type="button"
              className="intl-card intl-card-button"
              onClick={onGoDirectory}
              aria-label={t('landing.view_partner', { name: t(`partner.${k}.platform`) })}
            >
              <div style={{ padding: '0.75rem', textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', marginBottom: '0.1rem' }} aria-hidden="true">
                  {PARTNER_FLAGS[k]}
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.82rem' }}>{t(`partner.${k}.country`)}</div>
                <div style={{ fontSize: '0.68rem', color: '#047857', fontWeight: 600 }}>
                  {t(`partner.${k}.platform`)}
                </div>
                <div style={{ fontSize: '0.64rem', color: '#4b5563' }}>{t(`partner.${k}.type`)}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Cooperation types — descriptive, not metrics. */}
      <div className="intl-section">
        <h2 className="intl-section-title">🤝 {t('landing.types_title')}</h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
            gap: '0.5rem',
          }}
        >
          {COOP_KEYS.map((k) => (
            <div key={k} className="intl-card" style={{ padding: '0.75rem' }}>
              <div style={{ fontSize: '1.3rem', marginBottom: '0.15rem' }} aria-hidden="true">
                {COOP_EMOJI[k]}
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.82rem' }}>{t(`landing.type.${k}.title`)}</div>
              <div style={{ fontSize: '0.68rem', color: '#4b5563', lineHeight: 1.3 }}>
                {t(`landing.type.${k}.desc`)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
