import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PageLayout, PageHeader, Breadcrumbs, FeedbackWidget, ShareButtons } from '../_shared';
import { Mail, Calendar, FileText, Newspaper, Loader2, AlertCircle, ArrowRight } from 'lucide-react';
import { fetchPressReleases, localized, type PressReleaseRow } from '../pagesApi';

/**
 * Press — real press releases from public.content_press_releases (anon view).
 *
 * Honesty:
 *  - The view is empty until seeded → explicit "no press releases yet" state.
 *  - The downloadable press kit assets do not exist yet, so the kit cards state
 *    plainly that materials are being prepared and route to a real interview
 *    request via Contact (no dead Download buttons).
 *  - Fabricated "media coverage" links (href="#") are removed. Real coverage can
 *    be added later from the same content backend.
 */
export function PressPage() {
  const { t, i18n } = useTranslation('pages');

  const [releases, setReleases] = useState<PressReleaseRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchPressReleases().then((res) => {
      if (cancelled) return;
      if (res.error) setError(res.error);
      else setReleases(res.data);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  return (
    <PageLayout
      title={t('press.title')}
      description="IMKON platformasi haqida matbuot axborotnomalari va bog'lanish"
      relatedLinks={[
        { to: '/about', label: t('about.title') },
        { to: '/partnership', label: t('partnership.title') },
        { to: '/contact', label: t('contact.title') },
      ]}
    >
      <PageHeader title={t('press.title')} subtitle={t('press.subtitle')} gradient="gray">
        <Breadcrumbs items={[
          { label: t('about.title'), to: "/about" },
          { label: t('press.title') },
        ]} />
      </PageHeader>

      {/* Press kit — honest "being prepared" */}
      <section className="page-section" aria-labelledby="press-kit-heading">
        <div className="page-container">
          <h2 id="press-kit-heading" className="page-section__heading">{t('press.kit_heading')}</h2>
          <p className="page-section__sub">{t('press.kit_sub')}</p>
          <div className="page-feature-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
            <div className="page-feature-card" style={{ textAlign: 'center' }}>
              <FileText size={32} style={{ color: 'var(--page-primary)', margin: '0 auto 12px' }} aria-hidden="true" />
              <h3 className="page-feature-card__title">{t('press.kit_about_title')}</h3>
              <p className="page-feature-card__desc">{t('press.kit_preparing')}</p>
            </div>
            <div className="page-feature-card" style={{ textAlign: 'center' }}>
              <Newspaper size={32} style={{ color: 'var(--page-primary)', margin: '0 auto 12px' }} aria-hidden="true" />
              <h3 className="page-feature-card__title">{t('press.kit_media_title')}</h3>
              <p className="page-feature-card__desc">{t('press.kit_preparing')}</p>
            </div>
            <div className="page-feature-card" style={{ textAlign: 'center' }}>
              <Mail size={32} style={{ color: 'var(--page-primary)', margin: '0 auto 12px' }} aria-hidden="true" />
              <h3 className="page-feature-card__title">{t('press.kit_interview_title')}</h3>
              <p className="page-feature-card__desc">{t('press.kit_interview_desc')}</p>
              <Link to="/contact?topic=press" className="landing-btn landing-btn--primary" style={{ marginTop: '12px' }}>
                {t('press.kit_interview_cta')} <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Key facts (intrinsic product facts) */}
      <section className="page-section page-section--muted" aria-label={t('press.facts_heading')}>
        <div className="page-container">
          <h2 className="page-section__heading">{t('press.facts_heading')}</h2>
          <div className="page-stats-row">
            <div className="page-stat">
              <span className="page-stat__value">5</span>
              <span className="page-stat__label">Integrallashgan modul</span>
            </div>
            <div className="page-stat">
              <span className="page-stat__value">4</span>
              <span className="page-stat__label">Til (UZ · UZ-Cyrl · RU · EN)</span>
            </div>
            <div className="page-stat">
              <span className="page-stat__value">100%</span>
              <span className="page-stat__label">Bepul</span>
            </div>
            <div className="page-stat">
              <span className="page-stat__value">24/7</span>
              <span className="page-stat__label">AI yordamchi</span>
            </div>
          </div>
        </div>
      </section>

      {/* Press releases — real data */}
      <section className="page-section" aria-labelledby="releases-heading" aria-busy={loading}>
        <div className="page-container page-container--narrow">
          <h2 id="releases-heading" className="page-section__heading">{t('press.releases_heading')}</h2>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--page-fg-muted)' }} role="status">
              <Loader2 size={32} className="motion-safe:animate-spin" style={{ margin: '0 auto 12px' }} aria-hidden="true" />
              <p>{t('common.loading')}</p>
            </div>
          ) : error ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--page-fg-muted)' }} role="alert">
              <AlertCircle size={40} style={{ margin: '0 auto 12px', color: 'var(--page-danger, #b00020)' }} aria-hidden="true" />
              <p>{t('press.load_error')}</p>
              <button type="button" className="landing-btn landing-btn--outline" style={{ marginTop: '12px' }} onClick={() => setReloadKey((k) => k + 1)}>
                {t('common.retry')}
              </button>
            </div>
          ) : releases.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--page-fg-muted)' }}>
              <Newspaper size={40} style={{ margin: '0 auto 12px', opacity: 0.3 }} aria-hidden="true" />
              <p>{t('press.empty')}</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {releases.map((release) => (
                <article
                  key={release.id}
                  style={{
                    padding: '20px 24px',
                    background: 'var(--page-bg)',
                    border: '1px solid var(--page-border)',
                    borderRadius: 'var(--page-radius)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                  }}
                >
                  {release.published_at && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8125rem', color: 'var(--page-fg-subtle)' }}>
                      <Calendar size={14} aria-hidden="true" />
                      <time dateTime={release.published_at}>{release.published_at}</time>
                    </div>
                  )}
                  <h3 style={{ fontFamily: 'var(--page-font-heading)', fontSize: '1rem', fontWeight: 700, color: 'var(--page-fg)', margin: 0 }}>
                    {localized(release.title, i18n.language)}
                  </h3>
                  {localized(release.subtitle, i18n.language) && (
                    <p style={{ color: 'var(--page-fg-muted)', fontSize: '0.9375rem', margin: 0 }}>
                      {localized(release.subtitle, i18n.language)}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Contact for press */}
      <section className="page-section page-section--muted" aria-labelledby="press-contact-heading">
        <div className="page-container page-container--narrow" style={{ textAlign: 'center' }}>
          <h2 id="press-contact-heading" className="page-section__heading">{t('press.contact_heading')}</h2>
          <p style={{ color: 'var(--page-fg-muted)', fontSize: '0.9375rem', lineHeight: 1.7, marginBottom: '16px' }}>
            {t('press.contact_sub')}
          </p>
          <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 24px', fontSize: '0.9375rem', color: 'var(--page-fg-muted)', display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'center' }}>
            <li><strong>Email:</strong> <a href="mailto:tnaimov2002@gmail.com" style={{ color: 'var(--page-primary)' }}>tnaimov2002@gmail.com</a></li>
            <li>
              <strong>Telegram:</strong>{' '}
              <a href="https://t.me/Tolqinjon_naimov" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--page-primary)' }}>
                @Tolqinjon_naimov<span className="sr-only"> (yangi oynada ochiladi)</span>
              </a>
            </li>
            <li><strong>Javob muddati:</strong> 1 ish kuni</li>
          </ul>
          <ShareButtons />
        </div>
      </section>

      <div className="page-container page-container--narrow" style={{ paddingBlock: '2rem' }}>
        <FeedbackWidget pagePath="/press" />
      </div>
    </PageLayout>
  );
}
