import { useTranslation } from 'react-i18next';
import { Lock, BarChart3, Settings2, Sparkles, ScrollText } from 'lucide-react';

interface Props {
  onGoDashboard: () => void;
  onGoSettings: () => void;
  onGoSetup: () => void;
  onGoHistory: () => void;
}

export function EmotionAwareLanding({ onGoDashboard, onGoSettings, onGoSetup, onGoHistory }: Props) {
  const { t } = useTranslation('emotion-aware');

  const features = [
    { key: 'dashboard', Icon: BarChart3, title: t('dashboard'), desc: t('landing.card.dashboardDesc'), handler: onGoDashboard, color: 'var(--emo-gradient)' },
    { key: 'settings', Icon: Settings2, title: t('settings'), desc: t('landing.card.settingsDesc'), handler: onGoSettings, color: 'linear-gradient(135deg, #475569, #94a3b8)' },
    { key: 'setup', Icon: Sparkles, title: t('setup'), desc: t('landing.card.setupDesc'), handler: onGoSetup, color: 'linear-gradient(135deg, #0ea5e9, #38bdf8)' },
    { key: 'history', Icon: ScrollText, title: t('history'), desc: t('landing.card.historyDesc'), handler: onGoHistory, color: 'linear-gradient(135deg, #f59e0b, #fbbf24)' },
  ];

  const steps = [
    { n: '1', title: t('landing.how.s1Title'), desc: t('landing.how.s1Desc') },
    { n: '2', title: t('landing.how.s2Title'), desc: t('landing.how.s2Desc') },
    { n: '3', title: t('landing.how.s3Title'), desc: t('landing.how.s3Desc') },
    { n: '4', title: t('landing.how.s4Title'), desc: t('landing.how.s4Desc') },
  ];

  return (
    <div>
      <section className="emo-hero" aria-labelledby="emo-hero-title">
        <div className="emo-hero-badge">{t('landing.badge')}</div>
        <h1 id="emo-hero-title" className="emo-hero-title">{t('landing.title')}</h1>
        <p className="emo-hero-sub">{t('landing.subtitle')}</p>
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
          <button className="emo-btn" onClick={onGoDashboard} style={{ background: 'rgba(255,255,255,0.2)', color: 'white', border: '1.5px solid rgba(255,255,255,0.4)' }}>
            {t('dashboard')}
          </button>
          <button className="emo-btn" onClick={onGoSetup} style={{ background: 'rgba(255,255,255,0.12)', color: 'white', border: '1.5px solid rgba(255,255,255,0.3)' }}>
            {t('setup')}
          </button>
        </div>
      </section>

      {/* Privacy notice */}
      <div style={{ background: '#f5f3ff', borderRadius: 14, padding: '0.85rem 1rem', border: '1.5px solid #ddd6fe', marginBottom: '1.5rem', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
        <Lock size={20} color="#5b21b6" aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#4c1d95' }}>{t('landing.privacyTitle')}</div>
          <div style={{ fontSize: '0.78rem', color: '#5b21b6', lineHeight: 1.5 }}>{t('landing.privacyBody')}</div>
        </div>
      </div>

      <div className="emo-section">
        <h2 className="emo-section-title">{t('landing.featuresTitle')}</h2>
        <div className="emo-grid">
          {features.map((f) => (
            <button key={f.key} className="emo-card" onClick={f.handler}>
              <div className="emo-card-banner" style={{ background: f.color }}>
                <f.Icon size={28} color="white" aria-hidden="true" />
              </div>
              <div className="emo-card-body">
                <div className="emo-card-title">{f.title}</div>
                <div className="emo-card-desc">{f.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* How it works */}
      <div style={{ background: 'white', borderRadius: 16, padding: '1.25rem', border: '1.5px solid #f3f4f6' }}>
        <h2 className="emo-section-title" style={{ fontSize: '0.95rem', marginBottom: '0.75rem' }}>{t('landing.howTitle')}</h2>
        {steps.map((s) => (
          <div key={s.n} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', marginBottom: '0.6rem' }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: 'var(--emo-gradient)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 800, flexShrink: 0 }} aria-hidden="true">
              {s.n}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#111827' }}>{s.title}</div>
              <div style={{ fontSize: '0.78rem', color: '#4b5563' }}>{s.desc}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
