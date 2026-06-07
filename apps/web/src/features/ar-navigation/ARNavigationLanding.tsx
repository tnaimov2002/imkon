import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Scan, Volume2 } from 'lucide-react';
import { getBuildings } from './arNavigationApi';

interface Props {
  onGoCamera: () => void; onGoIndoor: () => void; onGoRoutes: () => void;
  onGoBuildings: () => void; onGoObstacles: () => void; onGoAudio: () => void;
}

export function ARNavigationLanding({ onGoCamera, onGoIndoor, onGoRoutes, onGoBuildings, onGoObstacles, onGoAudio }: Props) {
  const { t } = useTranslation('ar-navigation');
  // Real building count — drives the directory badge honestly (no fabricated "50+").
  const [buildingCount, setBuildingCount] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    getBuildings().then((res) => {
      if (!active) return;
      if (!res.error && !res.backendMissing) setBuildingCount(res.items.length);
    });
    return () => { active = false; };
  }, []);

  const features = [
    { key: 'camera', emoji: '📸', title: t('landing.feat.cameraTitle'), desc: t('landing.feat.cameraDesc'), handler: onGoCamera, badge: t('landing.feat.cameraBadge'), color: 'linear-gradient(135deg, #0e7490, #22d3ee)' },
    { key: 'indoor', emoji: '🏢', title: t('landing.feat.indoorTitle'), desc: t('landing.feat.indoorDesc'), handler: onGoIndoor, badge: t('landing.feat.indoorBadge'), color: 'linear-gradient(135deg, #3b82f6, #818cf8)' },
    { key: 'routes', emoji: '♿', title: t('landing.feat.routesTitle'), desc: t('landing.feat.routesDesc'), handler: onGoRoutes, badge: t('landing.feat.routesBadge'), color: 'linear-gradient(135deg, #10b981, #34d399)' },
    { key: 'buildings', emoji: '🏗️', title: t('landing.feat.buildingsTitle'), desc: t('landing.feat.buildingsDesc'), handler: onGoBuildings, badge: buildingCount !== null ? t('landing.buildingsCount', { count: buildingCount }) : t('landing.feat.indoorBadge'), color: 'linear-gradient(135deg, #f59e0b, #fbbf24)' },
    { key: 'obstacles', emoji: '⚠️', title: t('landing.feat.obstaclesTitle'), desc: t('landing.feat.obstaclesDesc'), handler: onGoObstacles, badge: t('landing.feat.obstaclesBadge'), color: 'linear-gradient(135deg, #ef4444, #f87171)' },
    { key: 'audio', emoji: '🔊', title: t('landing.feat.audioTitle'), desc: t('landing.feat.audioDesc'), handler: onGoAudio, badge: t('landing.feat.audioBadge'), color: 'linear-gradient(135deg, #8b5cf6, #a78bfa)' },
  ];

  const steps = [
    { step: '1', title: t('landing.step1Title'), desc: t('landing.step1Desc'), emoji: '📍' },
    { step: '2', title: t('landing.step2Title'), desc: t('landing.step2Desc'), emoji: '📱' },
    { step: '3', title: t('landing.step3Title'), desc: t('landing.step3Desc'), emoji: '🧭' },
    { step: '4', title: t('landing.step4Title'), desc: t('landing.step4Desc'), emoji: '✅' },
  ];

  const a11yFeatures = [
    { key: 'wheelchair', emoji: '♿', label: t('landing.a11y.wheelchair') },
    { key: 'audio', emoji: '👁️', label: t('landing.a11y.audio') },
    { key: 'vibration', emoji: '🦻', label: t('landing.a11y.vibration') },
    { key: 'simple', emoji: '🧠', label: t('landing.a11y.simple') },
    { key: 'contrast', emoji: '🌙', label: t('landing.a11y.contrast') },
    { key: 'filter', emoji: '📏', label: t('landing.a11y.filter') },
  ];

  return (
    <div>
      <div className="ar-hero">
        <div className="ar-hero-badge">📡 {t('landing.badge')}</div>
        <h1 className="ar-hero-title">{t('landing.title')} 🔮</h1>
        <p className="ar-hero-sub">{t('landing.subtitle')}</p>
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
          <button className="ar-btn ar-btn-neon" onClick={onGoCamera}><Scan size={16} aria-hidden="true" /> {t('landing.openCamera')}</button>
          <button className="ar-btn ar-btn-outline" onClick={onGoAudio} style={{ background: 'rgba(255,255,255,0.1)', color: 'white', borderColor: 'rgba(255,255,255,0.3)' }}><Volume2 size={16} aria-hidden="true" /> {t('landing.audioNav')}</button>
        </div>
      </div>

      {/* Honest experimental tech note */}
      <div style={{ background: 'linear-gradient(135deg, #0f172a, #1e293b)', borderRadius: '16px', padding: '1.25rem', marginBottom: '1.5rem', color: 'white', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ fontSize: '2rem' }} aria-hidden="true">🧪</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.15rem' }}>{t('landing.experimentalTitle')}</div>
          <div style={{ fontSize: '0.75rem', opacity: 0.8 }}>{t('landing.experimentalDesc')}</div>
        </div>
        <span className="ar-badge ar-badge-neon">{t('landing.beta')}</span>
      </div>

      {/* Feature grid */}
      <div className="ar-section">
        <h2 className="ar-section-title">🎯 {t('landing.featuresTitle')}</h2>
        <div className="ar-grid">
          {features.map(f => (
            <button key={f.key} className="ar-card" onClick={f.handler} aria-label={f.title}>
              <div className="ar-card-banner" style={{ background: f.color }} aria-hidden="true">{f.emoji}</div>
              <div className="ar-card-body">
                <div className="ar-card-title">{f.title}</div>
                <div className="ar-card-desc">{f.desc}</div>
                <span className="ar-badge ar-badge-cyan">{f.badge}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* How it works */}
      <div className="ar-section">
        <h2 className="ar-section-title">🔄 {t('landing.howTitle')}</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.75rem' }}>
          {steps.map(s => (
            <div key={s.step} style={{ background: 'white', borderRadius: '14px', padding: '1rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--ar-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800, fontSize: '0.9rem', margin: '0 auto 0.5rem' }}>{s.step}</div>
              <div style={{ fontSize: '1.3rem', marginBottom: '0.3rem' }} aria-hidden="true">{s.emoji}</div>
              <div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#111827' }}>{s.title}</div>
              <div style={{ fontSize: '0.7rem', color: '#6b7280' }}>{s.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Accessibility features */}
      <div style={{ background: '#ecfeff', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #a5f3fc' }}>
        <h2 style={{ fontWeight: 700, fontSize: '0.9rem', color: '#155e75', marginBottom: '0.5rem' }}>♿ {t('landing.a11yTitle')}</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '0.5rem' }}>
          {a11yFeatures.map(f => (
            <div key={f.key} style={{ fontSize: '0.78rem', color: '#155e75', display: 'flex', alignItems: 'center', gap: '0.3rem' }}><span aria-hidden="true">✓ {f.emoji}</span> {f.label}</div>
          ))}
        </div>
      </div>
    </div>
  );
}
