import { useTranslation } from 'react-i18next';
import { Search, Star, User, BarChart3, Users } from 'lucide-react';
import { useBuddyStats } from './lib/useBuddyData';
import { statValue } from './lib/buddyApi';

interface Props {
  onGoFind: () => void;
  onGoMyBuddy: () => void;
  onGoBecome: () => void;
  onGoCheckIns: () => void;
  onGoCircles: () => void;
}

export function BuddyLanding({ onGoFind, onGoMyBuddy, onGoBecome, onGoCheckIns, onGoCircles }: Props) {
  const { t } = useTranslation('buddy');
  const { data: stats, loading: statsLoading, error: statsError } = useBuddyStats();

  const buddyMatches = statValue(stats, 'buddy_matches');
  const totalUsers = statValue(stats, 'total_users');

  const steps = ['s1', 's2', 's3', 's4', 's5', 's6'] as const;
  const stepEmoji: Record<string, string> = {
    s1: '📋', s2: '🤝', s3: '✅', s4: '💬', s5: '📅', s6: '💚',
  };

  return (
    <div>
      <section className="bud-hero" aria-labelledby="bud-hero-title">
        <div className="bud-hero-badge">🤝 {t('hero.badge')}</div>
        <h1 className="bud-hero-title" id="bud-hero-title">{t('hero.title')}</h1>
        <p className="bud-hero-sub">{t('hero.subtitle')}</p>
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
          <button className="bud-btn" onClick={onGoFind} style={{ background: 'white', color: '#0f766e' }}>
            <Search size={18} aria-hidden="true" /> {t('hero.findCta')}
          </button>
          <button className="bud-btn" onClick={onGoBecome} style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1.5px solid rgba(255,255,255,0.2)' }}>
            <Star size={18} aria-hidden="true" /> {t('hero.becomeCta')}
          </button>
        </div>
      </section>

      {/* Stats — real platform_statistics, honest about availability */}
      <section aria-labelledby="bud-stats-title" style={{ marginBottom: '1.5rem' }}>
        <h2 id="bud-stats-title" className="bud-sr-only">{t('stats.title')}</h2>
        {statsLoading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.75rem' }}>
            {[0, 1].map((i) => <div key={i} className="bud-skel" style={{ height: 72 }} aria-hidden="true" />)}
            <span className="bud-sr-only" role="status">{t('common.loading')}</span>
          </div>
        ) : statsError ? (
          <div className="bud-banner bud-banner-warn" role="status">
            <span aria-hidden="true">⚠️</span><span>{t('stats.unavailable')}</span>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.75rem' }}>
            {buddyMatches != null && (
              <div style={{ background: 'white', borderRadius: '14px', padding: '0.85rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0d9488' }}>{buddyMatches.toLocaleString()}</div>
                <div style={{ fontSize: '0.7rem', color: '#4b5563' }}>{t('stats.buddyMatches')}</div>
              </div>
            )}
            {totalUsers != null && (
              <div style={{ background: 'white', borderRadius: '14px', padding: '0.85rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0d9488' }}>{totalUsers.toLocaleString()}</div>
                <div style={{ fontSize: '0.7rem', color: '#4b5563' }}>{t('stats.totalUsers')}</div>
              </div>
            )}
            {buddyMatches == null && totalUsers == null && (
              <div className="bud-banner bud-banner-info" role="status">
                <span aria-hidden="true">ℹ️</span><span>{t('stats.empty')}</span>
              </div>
            )}
          </div>
        )}
      </section>

      {/* How it works */}
      <section className="bud-section" aria-labelledby="bud-how-title">
        <h2 className="bud-section-title" id="bud-how-title">🎯 {t('how.title')}</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '0.75rem' }}>
          {steps.map((key, idx) => (
            <div key={key} className="bud-card" style={{ padding: '0.85rem', textAlign: 'center' }}>
              <div style={{ fontSize: '1.4rem', marginBottom: '0.25rem' }} aria-hidden="true">{stepEmoji[key]}</div>
              <div style={{ fontSize: '0.68rem', color: '#0d9488', fontWeight: 700 }}>{t('how.stepLabel', { n: idx + 1 })}</div>
              <div style={{ fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.15rem' }}>{t(`how.${key}.title`)}</div>
              <div style={{ fontSize: '0.72rem', color: '#4b5563', lineHeight: 1.4 }}>{t(`how.${key}.desc`)}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Illustrative examples — explicitly marked as illustrative, not real outcomes */}
      <section className="bud-section" aria-labelledby="bud-stories-title">
        <h2 className="bud-section-title" id="bud-stories-title">💬 {t('stories.title')}</h2>
        <p style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '-0.5rem', marginBottom: '0.75rem' }}>
          {t('stories.disclaimer')}
        </p>
        {(['e1', 'e2', 'e3'] as const).map((key) => (
          <div key={key} className="bud-checkin">
            <span style={{ fontSize: '1.3rem' }} aria-hidden="true">👥</span>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{t(`stories.${key}.title`)}</div>
              <div style={{ fontSize: '0.78rem', color: '#4b5563', lineHeight: 1.5 }}>{t(`stories.${key}.body`)}</div>
            </div>
          </div>
        ))}
      </section>

      {/* Quick nav */}
      <nav aria-label={t('nav.label')} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '0.5rem' }}>
        <button onClick={onGoFind} className="bud-btn bud-btn-outline" style={{ fontSize: '0.8rem' }}>
          <Search size={16} aria-hidden="true" /> {t('nav.find')}
        </button>
        <button onClick={onGoMyBuddy} className="bud-btn bud-btn-outline" style={{ fontSize: '0.8rem' }}>
          <User size={16} aria-hidden="true" /> {t('nav.myBuddy')}
        </button>
        <button onClick={onGoCheckIns} className="bud-btn bud-btn-outline" style={{ fontSize: '0.8rem' }}>
          <BarChart3 size={16} aria-hidden="true" /> {t('nav.checkIns')}
        </button>
        <button onClick={onGoCircles} className="bud-btn bud-btn-outline" style={{ fontSize: '0.8rem' }}>
          <Users size={16} aria-hidden="true" /> {t('nav.circles')}
        </button>
      </nav>
    </div>
  );
}
