import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchTemplates, localize, type DocTemplate } from './documentsApi';

interface Props {
  onGoTemplates: () => void;
  onGoMyForms: () => void;
  onGoUpload: () => void;
  onGoCertificates: () => void;
  onGoSignatures: () => void;
  onSelectTemplate: (id: string) => void;
}

const CATEGORY_EMOJI: Record<string, string> = {
  social_protection: '🏛️',
  medical: '🏥',
  employment: '💼',
  education: '🎓',
  housing: '🏠',
};

export function DocumentsLanding({
  onGoTemplates,
  onGoMyForms,
  onGoUpload,
  onGoCertificates,
  onGoSignatures,
  onSelectTemplate,
}: Props) {
  const { t, i18n } = useTranslation('documents');
  const lang = i18n.language;
  const [templates, setTemplates] = useState<DocTemplate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data } = await fetchTemplates();
      if (!cancelled) {
        setTemplates(data ?? []);
        setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const categoryCount = new Set(templates.map((tpl) => tpl.category).filter(Boolean)).size;
  const officialCount = templates.filter((tpl) => tpl.is_verified_official).length;
  const popular = templates.slice(0, 4);

  const features = [
    { emoji: '📋', title: t('home.features.templates.title'), desc: t('home.features.templates.desc'), handler: onGoTemplates, color: 'var(--doc-gradient)' },
    { emoji: '📁', title: t('home.features.myForms.title'), desc: t('home.features.myForms.desc'), handler: onGoMyForms, color: 'linear-gradient(135deg, #059669, #34d399)' },
    { emoji: '📤', title: t('home.features.upload.title'), desc: t('home.features.upload.desc'), handler: onGoUpload, color: 'linear-gradient(135deg, #0ea5e9, #38bdf8)' },
    { emoji: '🏅', title: t('home.features.certificates.title'), desc: t('home.features.certificates.desc'), handler: onGoCertificates, color: 'linear-gradient(135deg, #f59e0b, #fbbf24)' },
    { emoji: '✍️', title: t('home.features.signatures.title'), desc: t('home.features.signatures.desc'), handler: onGoSignatures, color: 'linear-gradient(135deg, #8b5cf6, #a78bfa)' },
  ];

  return (
    <div>
      <section className="doc-hero" aria-labelledby="doc-hero-title">
        <div className="doc-hero-badge">📄 {t('home.badge')}</div>
        <h1 id="doc-hero-title" className="doc-hero-title">{t('home.title')}</h1>
        <p className="doc-hero-sub">{t('home.subtitle')}</p>
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
          <button className="doc-btn" onClick={onGoTemplates} style={{ background: 'rgba(255,255,255,0.2)', color: 'white', border: '1.5px solid rgba(255,255,255,0.3)' }}>📋 {t('home.cta.templates')}</button>
          <button className="doc-btn" onClick={onGoMyForms} style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1.5px solid rgba(255,255,255,0.2)' }}>📁 {t('home.cta.myForms')}</button>
        </div>
      </section>

      {/* Stats — derived from real published templates */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem' }}>
        {[
          { num: loading ? '—' : String(templates.length), label: t('home.stats.templates') },
          { num: loading ? '—' : String(officialCount), label: t('home.stats.official') },
          { num: loading ? '—' : String(categoryCount), label: t('home.stats.categories') },
          { num: '4', label: t('home.stats.languages') },
        ].map((s) => (
          <div key={s.label} style={{ background: 'white', borderRadius: '14px', padding: '0.85rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#4338ca' }}>{s.num}</div>
            <div style={{ fontSize: '0.68rem', color: '#9ca3af' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Features */}
      <div className="doc-section">
        <h2 className="doc-section-title">🎯 {t('home.featuresTitle')}</h2>
        <div className="doc-grid">
          {features.map((f) => (
            <button key={f.title} className="doc-card" onClick={f.handler} aria-label={f.title}>
              <div className="doc-card-banner" style={{ background: f.color }} aria-hidden="true">{f.emoji}</div>
              <div className="doc-card-body">
                <div className="doc-card-title">{f.title}</div>
                <div className="doc-card-desc">{f.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Popular templates — real published templates */}
      <div className="doc-section">
        <h2 className="doc-section-title" style={{ fontSize: '0.95rem' }}>🔥 {t('home.popularTitle')}</h2>
        <div aria-live="polite">
          {loading ? (
            <div>
              {[0, 1, 2].map((n) => <div key={n} className="doc-skel" style={{ height: 58, marginBottom: '0.5rem' }} aria-hidden="true" />)}
            </div>
          ) : popular.length === 0 ? (
            <div className="doc-state">
              <div className="doc-state-icon" aria-hidden="true">📭</div>
              <div className="doc-state-title">{t('library.emptyTitle')}</div>
            </div>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {popular.map((tpl) => (
                <li key={tpl.id}>
                  <button className="doc-row-btn" onClick={() => onSelectTemplate(tpl.id)}>
                    <span style={{ fontSize: '1.3rem' }} aria-hidden="true">{CATEGORY_EMOJI[tpl.category ?? ''] ?? '📄'}</span>
                    <span style={{ flex: 1 }}>
                      <span style={{ display: 'block', fontWeight: 700, fontSize: '0.88rem', color: '#111827' }}>{localize(tpl.name, lang, tpl.slug)}</span>
                      <span style={{ display: 'block', fontSize: '0.72rem', color: '#6b7280' }}>
                        {tpl.source_agency}
                        {tpl.processing_time_days != null && ` · ${t('common.processingDays', { count: tpl.processing_time_days })}`}
                      </span>
                    </span>
                    <span className="doc-badge doc-badge-indigo">{t('common.fillAction')}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
