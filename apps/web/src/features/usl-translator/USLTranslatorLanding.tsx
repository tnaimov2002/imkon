import { Camera, BookOpen, GraduationCap, ArrowRightLeft, Info, MessageSquare } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useDictionaryStats } from './useUslData';

interface Props {
  onGoLive: () => void;
  onGoDict: () => void;
  onGoTextToSign: () => void;
  onGoLearn: () => void;
  onGoChat: () => void;
  onGoAbout: () => void;
}

export function USLTranslatorLanding({
  onGoLive,
  onGoDict,
  onGoTextToSign,
  onGoLearn,
  onGoChat,
  onGoAbout,
}: Props) {
  const { t } = useTranslation('usl-translator');
  const { data: stats, loading: statsLoading } = useDictionaryStats();

  const features = [
    { key: 'live', emoji: '📹', Icon: Camera, desc: t('features.liveDesc'), handler: onGoLive, badge: t('badges.demo'), color: 'var(--usl-gradient)' },
    { key: 'dictionary', emoji: '📖', Icon: BookOpen, desc: t('features.dictDesc'), handler: onGoDict, badge: t('badges.dictionary'), color: 'linear-gradient(135deg, #059669, #34d399)' },
    { key: 'textToSign', emoji: '✍️', Icon: ArrowRightLeft, desc: t('features.textToSignDesc'), handler: onGoTextToSign, badge: t('badges.real'), color: 'linear-gradient(135deg, #0ea5e9, #38bdf8)' },
    { key: 'learn', emoji: '🎓', Icon: GraduationCap, desc: t('features.learnDesc'), handler: onGoLearn, badge: t('badges.learn'), color: 'linear-gradient(135deg, #8b5cf6, #a78bfa)' },
    { key: 'chat', emoji: '💬', Icon: MessageSquare, desc: t('features.chatDesc'), handler: onGoChat, badge: t('badges.chat'), color: 'linear-gradient(135deg, #f59e0b, #fbbf24)' },
    { key: 'about', emoji: 'ℹ️', Icon: Info, desc: t('features.aboutDesc'), handler: onGoAbout, badge: t('badges.info'), color: 'linear-gradient(135deg, #6b7280, #9ca3af)' },
  ];

  return (
    <div>
      <section className="usl-hero" aria-labelledby="usl-hero-heading">
        <div className="usl-hero-badge">🤟 {t('hero.badge')}</div>
        <h1 id="usl-hero-heading" className="usl-hero-title">{t('hero.title')}</h1>
        <p className="usl-hero-sub">{t('hero.subtitle')}</p>
        <div className="usl-hero-actions">
          <button className="usl-btn usl-btn-hero-primary" onClick={onGoLive}>
            <Camera size={16} aria-hidden="true" /> {t('hero.ctaLive')}
          </button>
          <button className="usl-btn usl-btn-hero-ghost" onClick={onGoDict}>
            <BookOpen size={16} aria-hidden="true" /> {t('hero.ctaDict')}
          </button>
        </div>
      </section>

      {/* Honest demo banner — no fabricated capability claims */}
      <div className="usl-demo-banner" role="note">
        <div className="usl-demo-banner-icon" aria-hidden="true">🧪</div>
        <div className="usl-demo-banner-text">
          <div className="usl-demo-banner-title">{t('demoBanner.title')}</div>
          <div className="usl-demo-banner-body">{t('demoBanner.body')}</div>
        </div>
        <span className="usl-badge usl-badge-amber">{t('demoBanner.badge')}</span>
      </div>

      {/* Features */}
      <div className="usl-section">
        <h2 className="usl-section-title">🎯 {t('featuresTitle')}</h2>
        <div className="usl-grid">
          {features.map((f) => (
            <button key={f.key} className="usl-card" onClick={f.handler} aria-label={t(f.key)}>
              <div className="usl-card-banner" style={{ background: f.color }} aria-hidden="true">{f.emoji}</div>
              <div className="usl-card-body">
                <div className="usl-card-title">{t(f.key)}</div>
                <div className="usl-card-desc">{f.desc}</div>
                <span className="usl-badge usl-badge-green">{f.badge}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Real aggregate stats (from usl_dictionary_stats) */}
      <div className="usl-stats-grid" aria-live="polite">
        <StatCard
          value={statsLoading ? '—' : String(stats?.total_signs ?? 0)}
          label={t('stats.signs')}
        />
        <StatCard
          value={statsLoading ? '—' : String(stats?.total_categories ?? 0)}
          label={t('stats.categories')}
        />
      </div>
    </div>
  );
}

function StatCard({ value, label }: { value: string; label: string }) {
  return (
    <div className="usl-stat-card">
      <div className="usl-stat-value">{value}</div>
      <div className="usl-stat-label">{label}</div>
    </div>
  );
}
