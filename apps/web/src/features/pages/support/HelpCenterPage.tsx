import { useEffect, useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PageLayout, PageHeader, Breadcrumbs, FeedbackWidget } from '../_shared';
import { Search, HelpCircle, ArrowRight, ArrowLeft, Clock, Loader2, AlertCircle } from 'lucide-react';
import { fetchHelpArticles, localized, type HelpArticleRow } from '../pagesApi';

/**
 * Help Center — real content from public.content_help_articles (anon view).
 *
 * Honesty:
 *  - The view is empty until seeded; we render an explicit "no articles yet"
 *    state with a route to Contact. No fabricated articles.
 *  - Read errors surface a real error message with retry, not a blank list.
 *
 * Article detail is rendered IN-PAGE via the `?article=<slug>` query param
 * because a dedicated /help/:slug route is outside this feature's ownership
 * (requested in audit/raw/shared-requests-pages.md). Links use the param so the
 * URL stays shareable and back-navigation works.
 */
export function HelpCenterPage() {
  const { t, i18n } = useTranslation('pages');
  const [searchParams, setSearchParams] = useSearchParams();
  const activeSlug = searchParams.get('article');

  const [articles, setArticles] = useState<HelpArticleRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchHelpArticles().then((res) => {
      if (cancelled) return;
      if (res.error) setError(res.error);
      else setArticles(res.data);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    articles.forEach((a) => set.add(a.category));
    return Array.from(set);
  }, [articles]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return articles.filter((a) => {
      const title = localized(a.title, i18n.language).toLowerCase();
      const body = localized(a.body_md, i18n.language).toLowerCase();
      const matchesSearch = q === '' || title.includes(q) || body.includes(q);
      const matchesCategory = !activeCategory || a.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [articles, searchQuery, activeCategory, i18n.language]);

  const grouped = useMemo(() => {
    const map: Record<string, HelpArticleRow[]> = {};
    filtered.forEach((a) => {
      (map[a.category] ??= []).push(a);
    });
    return map;
  }, [filtered]);

  const selected = activeSlug ? articles.find((a) => a.slug === activeSlug) ?? null : null;

  function openArticle(slug: string) {
    setSearchParams({ article: slug });
    window.scrollTo(0, 0);
  }
  function closeArticle() {
    const next = new URLSearchParams(searchParams);
    next.delete('article');
    setSearchParams(next);
  }

  return (
    <PageLayout
      title={t('help.title')}
      description="IMKON platformasi bo'yicha qo'llanmalar, ko'rsatmalar va tez-tez so'raladigan savollar"
      relatedLinks={[
        { to: '/faq', label: t('faq.title') },
        { to: '/contact', label: t('contact.title') },
        { to: '/legal-aid', label: t('legal_aid.title') },
      ]}
    >
      <PageHeader title={t('help.title')} subtitle={t('help.subtitle')} gradient="blue">
        <Breadcrumbs items={[{ label: t('help.title') }]} />
      </PageHeader>

      {/* ── Article detail (in-page via ?article=) ── */}
      {selected ? (
        <section className="page-section" aria-labelledby="article-heading">
          <div className="page-container page-container--narrow">
            <button
              type="button"
              onClick={closeArticle}
              className="landing-btn landing-btn--outline"
              style={{ marginBottom: '1.5rem' }}
            >
              <ArrowLeft size={16} aria-hidden="true" /> {t('help.back_to_list')}
            </button>
            <article>
              <h1 id="article-heading" style={{ fontFamily: 'var(--page-font-heading)', fontSize: '1.75rem', fontWeight: 800, color: 'var(--page-fg)', margin: '0 0 8px' }}>
                {localized(selected.title, i18n.language)}
              </h1>
              {selected.reading_time_minutes ? (
                <p style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--page-fg-subtle)', fontSize: '0.875rem', margin: '0 0 24px' }}>
                  <Clock size={14} aria-hidden="true" />
                  {t('common.minutes_read', { count: selected.reading_time_minutes })}
                </p>
              ) : null}
              <div style={{ color: 'var(--page-fg)', lineHeight: 1.8, fontSize: '1rem' }}>
                {localized(selected.body_md, i18n.language)
                  .split(/\n{2,}/)
                  .filter((p) => p.trim().length > 0)
                  .map((para, i) => (
                    <p key={i} style={{ margin: '0 0 1rem' }}>{para}</p>
                  ))}
              </div>
            </article>
            <div style={{ paddingBlock: '2rem' }}>
              <FeedbackWidget pagePath={`/help?article=${selected.slug}`} />
            </div>
          </div>
        </section>
      ) : (
        <>
          {/* Search */}
          <section className="page-section page-section--bordered" aria-label={t('help.search_placeholder')}>
            <div className="page-container page-container--narrow">
              <div style={{ position: 'relative' }}>
                <Search size={20} style={{
                  position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)',
                  color: 'var(--page-fg-subtle)', pointerEvents: 'none',
                }} aria-hidden="true" />
                <input
                  type="search"
                  placeholder={t('help.search_placeholder')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    width: '100%', padding: '16px 16px 16px 48px', fontSize: '1rem',
                    border: '2px solid var(--page-border)', borderRadius: 'var(--page-radius)',
                    background: 'var(--page-bg)', color: 'var(--page-fg)', minHeight: '56px',
                  }}
                  aria-label={t('help.search_placeholder')}
                />
              </div>
            </div>
          </section>

          {/* Category filters (only when there are categories) */}
          {categories.length > 0 && (
            <section className="page-section page-section--muted" aria-label={t('help.all_categories')}>
              <div className="page-container">
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
                  <button
                    type="button"
                    className={`page-tab ${!activeCategory ? 'page-tab--active' : ''}`}
                    onClick={() => setActiveCategory(null)}
                    aria-pressed={!activeCategory}
                    style={{ borderBottom: 'none', borderRadius: '8px', border: '1px solid var(--page-border)' }}
                  >
                    {t('help.all_categories')}
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={`page-tab ${activeCategory === cat ? 'page-tab--active' : ''}`}
                      onClick={() => setActiveCategory(activeCategory === cat ? null : cat)}
                      aria-pressed={activeCategory === cat}
                      style={{ borderBottom: 'none', borderRadius: '8px', border: '1px solid var(--page-border)' }}
                    >
                      {t(`help.category.${cat}`, { defaultValue: cat })}
                    </button>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Articles */}
          <section className="page-section" aria-labelledby="articles-heading" aria-busy={loading}>
            <div className="page-container">
              <h2 id="articles-heading" className="page-section__heading" style={{ fontSize: '1.25rem' }}>
                {searchQuery
                  ? t('help.search_results', { query: searchQuery, count: filtered.length })
                  : t('help.all_articles', { count: filtered.length })}
              </h2>

              {loading ? (
                <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--page-fg-muted)' }} role="status">
                  <Loader2 size={32} className="motion-safe:animate-spin" style={{ margin: '0 auto 12px' }} aria-hidden="true" />
                  <p>{t('common.loading')}</p>
                </div>
              ) : error ? (
                <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--page-fg-muted)' }} role="alert">
                  <AlertCircle size={40} style={{ margin: '0 auto 12px', color: 'var(--page-danger, #b00020)' }} aria-hidden="true" />
                  <p>{t('help.load_error')}</p>
                  <button type="button" className="landing-btn landing-btn--outline" style={{ marginTop: '12px' }} onClick={() => setReloadKey((k) => k + 1)}>
                    {t('common.retry')}
                  </button>
                </div>
              ) : filtered.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--page-fg-muted)' }}>
                  <HelpCircle size={40} style={{ margin: '0 auto 12px', opacity: 0.3 }} aria-hidden="true" />
                  <p>
                    {articles.length === 0 ? t('help.empty') : t('help.no_results')}{' '}
                    <Link to="/contact" style={{ color: 'var(--page-primary)' }}>{t('contact.title')}</Link>.
                  </p>
                </div>
              ) : (
                Object.entries(grouped).map(([catKey, list]) => (
                  <div key={catKey} style={{ marginBottom: '2rem' }}>
                    <h3 style={{ fontFamily: 'var(--page-font-heading)', fontSize: '1.0625rem', fontWeight: 700, color: 'var(--page-fg)', margin: '0 0 12px' }}>
                      {t(`help.category.${catKey}`, { defaultValue: catKey })}
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {list.map((article) => (
                        <button
                          key={article.slug}
                          type="button"
                          onClick={() => openArticle(article.slug)}
                          className="page-related__link"
                          style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '4px', textAlign: 'left', width: '100%', cursor: 'pointer' }}
                        >
                          <span style={{ fontWeight: 600, color: 'var(--page-fg)' }}>{localized(article.title, i18n.language)}</span>
                          {article.reading_time_minutes ? (
                            <span style={{ fontSize: '0.8125rem', color: 'var(--page-fg-muted)' }}>
                              {t('common.minutes_read', { count: article.reading_time_minutes })}
                            </span>
                          ) : null}
                        </button>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Still need help */}
          <section className="page-section page-section--muted" aria-labelledby="still-help-heading">
            <div className="page-container page-container--narrow" style={{ textAlign: 'center' }}>
              <h2 id="still-help-heading" className="page-section__heading">{t('help.still_need_help')}</h2>
              <p style={{ color: 'var(--page-fg-muted)', marginBottom: '20px' }}>{t('help.still_need_help_sub')}</p>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <Link to="/contact" className="landing-btn landing-btn--primary">
                  {t('contact.title')} <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link to="/faq" className="landing-btn landing-btn--outline">{t('faq.title')}</Link>
              </div>
            </div>
          </section>

          <div className="page-container page-container--narrow" style={{ paddingBlock: '2rem' }}>
            <FeedbackWidget pagePath="/help" />
          </div>
        </>
      )}
    </PageLayout>
  );
}
