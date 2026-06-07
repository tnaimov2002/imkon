import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PageLayout, PageHeader, Breadcrumbs, FeedbackWidget, AccordionGroup, type AccordionItem } from '../_shared';
import { Search, HelpCircle, Loader2, AlertCircle } from 'lucide-react';
import { fetchFaqItems, localized, type FaqItemRow } from '../pagesApi';

/**
 * FAQ — real content from public.content_faq_items (anon view).
 *
 * Honesty:
 *  - The view is empty until seeded; we render an explicit "no questions yet"
 *    state linking to Contact. No fabricated Q&A.
 *  - Read errors surface a real, retryable message.
 */
export function FAQPage() {
  const { t, i18n } = useTranslation('pages');

  const [items, setItems] = useState<FaqItemRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchFaqItems().then((res) => {
      if (cancelled) return;
      if (res.error) setError(res.error);
      else setItems(res.data);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    items.forEach((i) => set.add(i.category));
    return Array.from(set);
  }, [items]);

  // Default the active tab to the first category once data loads.
  useEffect(() => {
    if (!activeTab && categories.length > 0) setActiveTab(categories[0] ?? null);
  }, [categories, activeTab]);

  const matching = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((it) => {
      const question = localized(it.question, i18n.language).toLowerCase();
      const answer = localized(it.answer_md, i18n.language).toLowerCase();
      const matchesSearch = q === '' || question.includes(q) || answer.includes(q);
      const matchesCategory = !!searchQuery || !activeTab || it.category === activeTab;
      return matchesSearch && matchesCategory;
    });
  }, [items, searchQuery, activeTab, i18n.language]);

  const accordionItems: AccordionItem[] = useMemo(
    () =>
      matching.map((it) => ({
        question: localized(it.question, i18n.language),
        answer: localized(it.answer_md, i18n.language),
      })),
    [matching, i18n.language],
  );

  return (
    <PageLayout
      title={t('faq.title')}
      description="IMKON platformasi haqida ko'p so'raladigan savollar va javoblar"
      relatedLinks={[
        { to: '/help', label: t('help.title') },
        { to: '/contact', label: t('contact.title') },
        { to: '/legal-aid', label: t('legal_aid.title') },
      ]}
    >
      <PageHeader title={t('faq.title')} subtitle={t('faq.subtitle')} gradient="blue">
        <Breadcrumbs items={[{ label: t('faq.title') }]} />
      </PageHeader>

      {/* Search */}
      <section className="page-section page-section--bordered" aria-label={t('faq.search_placeholder')}>
        <div className="page-container page-container--narrow">
          <div style={{ position: 'relative' }}>
            <Search size={20} style={{
              position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)',
              color: 'var(--page-fg-subtle)', pointerEvents: 'none',
            }} aria-hidden="true" />
            <input
              type="search"
              placeholder={t('faq.search_placeholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%', padding: '16px 16px 16px 48px', fontSize: '1rem',
                border: '2px solid var(--page-border)', borderRadius: 'var(--page-radius)',
                background: 'var(--page-bg)', color: 'var(--page-fg)', minHeight: '56px',
              }}
              aria-label={t('faq.search_placeholder')}
            />
          </div>
        </div>
      </section>

      {/* Category Tabs */}
      {!searchQuery && categories.length > 0 && (
        <section className="page-section page-section--muted" style={{ paddingBlock: '0' }}>
          <div className="page-container" style={{ overflow: 'auto' }}>
            <div className="page-tabs" role="tablist" aria-label={t('faq.categories_label')}>
              {categories.map((cat) => (
                <button
                  key={cat}
                  id={`faq-tab-${cat}`}
                  type="button"
                  className={`page-tab ${activeTab === cat ? 'page-tab--active' : ''}`}
                  onClick={() => setActiveTab(cat)}
                  role="tab"
                  aria-selected={activeTab === cat}
                  aria-controls="faq-content"
                  tabIndex={activeTab === cat ? 0 : -1}
                >
                  {t(`faq.category.${cat}`, { defaultValue: cat })}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ Content */}
      <section className="page-section" aria-labelledby="faq-content-heading" aria-busy={loading}>
        <div className="page-container page-container--narrow">
          {searchQuery && (
            <h2 id="faq-content-heading" className="page-section__heading" style={{ fontSize: '1.25rem' }}>
              {t('faq.search_results', { query: searchQuery, count: matching.length })}
            </h2>
          )}

          <div
            id="faq-content"
            role={!searchQuery && activeTab ? 'tabpanel' : undefined}
            aria-labelledby={!searchQuery && activeTab ? `faq-tab-${activeTab}` : undefined}
          >
            {loading ? (
              <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--page-fg-muted)' }} role="status">
                <Loader2 size={32} className="motion-safe:animate-spin" style={{ margin: '0 auto 12px' }} aria-hidden="true" />
                <p>{t('common.loading')}</p>
              </div>
            ) : error ? (
              <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--page-fg-muted)' }} role="alert">
                <AlertCircle size={40} style={{ margin: '0 auto 12px', color: 'var(--page-danger, #b00020)' }} aria-hidden="true" />
                <p>{t('faq.load_error')}</p>
                <button type="button" className="landing-btn landing-btn--outline" style={{ marginTop: '12px' }} onClick={() => setReloadKey((k) => k + 1)}>
                  {t('common.retry')}
                </button>
              </div>
            ) : accordionItems.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--page-fg-muted)' }}>
                <HelpCircle size={40} style={{ margin: '0 auto 12px', opacity: 0.3 }} aria-hidden="true" />
                <p>
                  {items.length === 0 ? t('faq.empty') : t('faq.no_results')}{' '}
                  <Link to="/contact" style={{ color: 'var(--page-primary)' }}>{t('contact.title')}</Link>.
                </p>
              </div>
            ) : (
              <AccordionGroup items={accordionItems} allowMultiple />
            )}
          </div>
        </div>
      </section>

      <div className="page-container page-container--narrow" style={{ paddingBlock: '2rem' }}>
        <FeedbackWidget pagePath="/faq" />
      </div>
    </PageLayout>
  );
}
