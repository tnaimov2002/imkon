import { useTranslation } from 'react-i18next';
import { Lock, UserPlus, LayoutDashboard, MessagesSquare, ClipboardList, Users } from 'lucide-react';

interface Props {
  onGoCreate: () => void;
  onGoDashboard: () => void;
  onGoPractice: () => void;
  onGoAdvocacy: () => void;
  onGoFamily: () => void;
}

export function TwinLanding({ onGoCreate, onGoDashboard, onGoPractice, onGoAdvocacy, onGoFamily }: Props) {
  const { t } = useTranslation('digital-twin');

  const features = [
    { key: 'create', Icon: UserPlus, title: t('create'), desc: t('landing.card.createDesc'), handler: onGoCreate, color: 'var(--twin-gradient)' },
    { key: 'dashboard', Icon: LayoutDashboard, title: t('dashboard'), desc: t('landing.card.dashboardDesc'), handler: onGoDashboard, color: 'linear-gradient(135deg, #0ea5e9, #38bdf8)' },
    { key: 'practice', Icon: MessagesSquare, title: t('practice'), desc: t('landing.card.practiceDesc'), handler: onGoPractice, color: 'linear-gradient(135deg, #8b5cf6, #a78bfa)' },
    { key: 'advocacy', Icon: ClipboardList, title: t('advocacy'), desc: t('landing.card.advocacyDesc'), handler: onGoAdvocacy, color: 'linear-gradient(135deg, #f59e0b, #fbbf24)' },
    { key: 'family', Icon: Users, title: t('family'), desc: t('landing.card.familyDesc'), handler: onGoFamily, color: 'linear-gradient(135deg, #ec4899, #f472b6)' },
  ];

  return (
    <div>
      <section className="twin-hero" aria-labelledby="twin-hero-title">
        <div className="twin-hero-badge">{t('landing.badge')}</div>
        <h1 id="twin-hero-title" className="twin-hero-title">{t('landing.title')}</h1>
        <p className="twin-hero-sub">{t('landing.subtitle')}</p>
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
          <button className="twin-btn" onClick={onGoCreate} style={{ background: 'rgba(255,255,255,0.2)', color: 'white', border: '1.5px solid rgba(255,255,255,0.4)' }}>
            {t('create')}
          </button>
          <button className="twin-btn" onClick={onGoDashboard} style={{ background: 'rgba(255,255,255,0.12)', color: 'white', border: '1.5px solid rgba(255,255,255,0.3)' }}>
            {t('dashboard')}
          </button>
        </div>
      </section>

      {/* Privacy */}
      <div style={{ background: '#f0fdfa', borderRadius: 14, padding: '0.85rem 1rem', border: '1.5px solid #99f6e4', marginBottom: '1.5rem', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
        <Lock size={20} color="#115e59" aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#115e59' }}>{t('landing.privacyTitle')}</div>
          <div style={{ fontSize: '0.78rem', color: '#0f766e', lineHeight: 1.5 }}>{t('landing.privacyBody')}</div>
        </div>
      </div>

      <div className="twin-section">
        <h2 className="twin-section-title">{t('landing.featuresTitle')}</h2>
        <div className="twin-grid">
          {features.map((f) => (
            <button key={f.key} className="twin-card" onClick={f.handler}>
              <div className="twin-card-banner" style={{ background: f.color }}>
                <f.Icon size={28} color="white" aria-hidden="true" />
              </div>
              <div className="twin-card-body">
                <div className="twin-card-title">{f.title}</div>
                <div className="twin-card-desc">{f.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* What this is NOT — honest boundaries */}
      <div style={{ background: '#fff7ed', borderRadius: 14, padding: '0.85rem 1rem', border: '1.5px solid #fed7aa' }}>
        <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#9a3412', marginBottom: '0.3rem' }}>{t('landing.notTitle')}</div>
        <ul style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.78rem', color: '#c2410c', lineHeight: 1.6 }}>
          <li>{t('landing.not1')}</li>
          <li>{t('landing.not2')}</li>
          <li>{t('landing.not3')}</li>
          <li>{t('landing.not4')}</li>
        </ul>
      </div>
    </div>
  );
}
