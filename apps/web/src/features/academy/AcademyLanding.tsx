/**
 * AcademyLanding — entry surface for IMKON Academy.
 *
 * Featured courses come from the real catalogue (public.list_courses via
 * academyApi.getFeaturedCourses); there is no mock array. The landing-stat
 * tiles show only honest, derived values (real course count + number of
 * categories) — no fabricated learner/instructor/rating numbers. Category
 * tiles are real <button>s that open the catalogue pre-filtered to that
 * category. All copy is translated through the `academy` namespace.
 *
 * The hero is a plain <section> (no role="banner"): inside a dashboard the
 * page-level banner landmark belongs to the app shell, not this view.
 */
import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { BookOpen, GraduationCap, Map, Radio, Users, Award, Loader2, RefreshCw } from 'lucide-react';
import * as api from './academyApi';
import { localizedTitle } from './academyApi';
import type { AcademyCourse } from './academyApi';
import { levelLabel, categoryLabel } from './academyLabels';

interface Props {
  onGoCatalog: () => void;
  onGoMyCourses: () => void;
  onGoPaths: () => void;
  onGoInstructors: () => void;
  onGoCerts: () => void;
  onGoLive: () => void;
  onOpenCourse: (slug: string) => void;
  onOpenCategory: (category: string) => void;
}

const CATEGORY_VALUES = ['IT', 'Design', 'Business', 'Languages', 'Crafts', 'Career'];

export function AcademyLanding({
  onGoCatalog,
  onGoMyCourses,
  onGoPaths,
  onGoInstructors,
  onGoCerts,
  onGoLive,
  onOpenCourse,
  onOpenCategory,
}: Props) {
  const { t, i18n } = useTranslation('academy');
  const lang = i18n.language;

  const [featured, setFeatured] = useState<AcademyCourse[]>([]);
  const [totalCourses, setTotalCourses] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      // One generous read powers both the featured strip and an honest total.
      const all = await api.listCourses({ limit: 200 });
      setTotalCourses(all.length);
      setFeatured(all.slice(0, 6));
    } catch {
      setError(true);
      setFeatured([]);
      setTotalCourses(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const quickNav = [
    { key: 'catalog', Icon: BookOpen, handler: onGoCatalog, color: 'var(--acad-gradient)' },
    { key: 'paths', Icon: Map, handler: onGoPaths, color: 'linear-gradient(135deg, #6366f1, #818cf8)' },
    { key: 'live', Icon: Radio, handler: onGoLive, color: 'linear-gradient(135deg, #ef4444, #f87171)' },
    { key: 'instructors', Icon: Users, handler: onGoInstructors, color: 'linear-gradient(135deg, #f59e0b, #fbbf24)' },
    { key: 'certificates', Icon: Award, handler: onGoCerts, color: 'linear-gradient(135deg, #8b5cf6, #a78bfa)' },
    { key: 'my-courses', Icon: GraduationCap, handler: onGoMyCourses, color: 'linear-gradient(135deg, #0ea5e9, #38bdf8)' },
  ] as const;

  return (
    <div>
      {/* Hero — plain section, not a banner landmark inside the dashboard shell */}
      <section className="acad-hero" aria-labelledby="acad-hero-title">
        <div className="acad-hero-badge">
          <GraduationCap size={16} aria-hidden="true" /> {t('hero.badge')}
        </div>
        <h1 id="acad-hero-title" className="acad-hero-title">{t('hero.title')}</h1>
        <p className="acad-hero-sub">{t('hero.subtitle')}</p>
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
          <button className="acad-btn" onClick={onGoCatalog} style={{ background: 'rgba(255,255,255,0.2)', color: 'white', border: '1.5px solid rgba(255,255,255,0.35)' }}>
            <BookOpen size={16} aria-hidden="true" /> {t('hero.cta_catalog')}
          </button>
          <button className="acad-btn" onClick={onGoMyCourses} style={{ background: 'rgba(255,255,255,0.12)', color: 'white', border: '1.5px solid rgba(255,255,255,0.25)' }}>
            <GraduationCap size={16} aria-hidden="true" /> {t('hero.cta_my_courses')}
          </button>
        </div>
      </section>

      {/* Honest stats — only real derived values */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem' }}>
        <div style={{ background: 'white', borderRadius: '14px', padding: '0.75rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
          <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#047857' }} aria-live="polite">
            {loading ? '—' : totalCourses != null ? totalCourses : '—'}
          </div>
          <div style={{ fontSize: '0.65rem', color: '#4b5563' }}>{t('landing.stat_courses')}</div>
        </div>
        <div style={{ background: 'white', borderRadius: '14px', padding: '0.75rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
          <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#047857' }}>{CATEGORY_VALUES.length}</div>
          <div style={{ fontSize: '0.65rem', color: '#4b5563' }}>{t('landing.stat_categories')}</div>
        </div>
      </div>

      {/* Quick navigation */}
      <div className="acad-section">
        <h2 className="acad-section-title">{t('landing.explore_title')}</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '0.75rem' }}>
          {quickNav.map(({ key, Icon, handler, color }) => (
            <button key={key} className="acad-card" onClick={handler} aria-label={t(`nav.${key}`)}>
              <div style={{ height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', background: color, color: 'white' }}>
                <Icon size={26} aria-hidden="true" />
              </div>
              <div style={{ padding: '0.6rem', textAlign: 'center' }}>
                <div style={{ fontWeight: 700, fontSize: '0.78rem' }}>{t(`nav.${key}`)}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Featured (real catalogue rows) */}
      <div className="acad-section">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 className="acad-section-title" style={{ marginBottom: 0 }}>{t('landing.featured_title')}</h2>
          <button onClick={onGoCatalog} style={{ fontSize: '0.78rem', fontWeight: 600, color: '#059669', background: 'none', border: 'none', cursor: 'pointer', minHeight: 44 }}>
            {t('landing.see_all')}
          </button>
        </div>

        <div aria-live="polite" aria-busy={loading}>
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '2.5rem 0' }}>
              <Loader2 className="acad-spin" size={28} aria-label={t('common.loading')} style={{ color: '#047857' }} />
            </div>
          ) : error ? (
            <div style={{ textAlign: 'center', padding: '2.5rem 1rem' }}>
              <BookOpen size={36} aria-hidden="true" style={{ color: '#d1d5db', margin: '0 auto 0.75rem' }} />
              <p style={{ color: '#4b5563', marginBottom: '1rem', fontSize: '0.88rem' }}>{t('landing.featured_error')}</p>
              <button className="acad-btn acad-btn-outline" onClick={load}>
                <RefreshCw size={16} aria-hidden="true" /> {t('common.retry')}
              </button>
            </div>
          ) : featured.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2.5rem 1rem' }}>
              <BookOpen size={36} aria-hidden="true" style={{ color: '#d1d5db', margin: '0 auto 0.75rem' }} />
              <p style={{ color: '#4b5563', fontSize: '0.88rem' }}>{t('landing.featured_empty')}</p>
            </div>
          ) : (
            <div className="acad-grid">
              {featured.map((c) => {
                const title = localizedTitle(c, lang) || c.slug;
                return (
                  <button key={c.id} className="acad-card" onClick={() => onOpenCourse(c.slug)} aria-label={title}>
                    <div className="acad-card-banner" style={{ background: 'var(--acad-gradient)' }}>
                      {c.thumbnail_url ? (
                        <img src={c.thumbnail_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <BookOpen size={30} aria-hidden="true" style={{ color: 'rgba(255,255,255,0.9)' }} />
                      )}
                    </div>
                    <div className="acad-card-body">
                      <div className="acad-card-meta">
                        <span className="acad-badge acad-badge-green">{categoryLabel(t, c.category)}</span>
                        <span className={`acad-badge ${c.is_free_for_pwd ? 'acad-badge-free' : 'acad-badge-premium'}`}>
                          {c.is_free_for_pwd ? t('common.free') : t('common.premium')}
                        </span>
                      </div>
                      <div className="acad-card-title" style={{ marginTop: '0.3rem' }}>{title}</div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', alignItems: 'center', marginTop: '0.3rem', fontSize: '0.72rem', color: '#4b5563' }}>
                        <span>{t('common.hours', { count: c.duration_hours })}</span>
                        <span aria-hidden="true">·</span>
                        <span>{levelLabel(t, c.level)}</span>
                        {c.rating != null && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="acad-star" aria-label={t('common.rating', { rating: Number(c.rating).toFixed(1) })}>
                              <span aria-hidden="true">★ {Number(c.rating).toFixed(1)}</span>
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Categories — real navigation */}
      <div className="acad-section">
        <h2 className="acad-section-title">{t('landing.categories_title')}</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '0.5rem' }}>
          {CATEGORY_VALUES.map((c) => (
            <button
              key={c}
              className="acad-card"
              onClick={() => onOpenCategory(c)}
              aria-label={t('landing.browse_category', { category: categoryLabel(t, c) })}
              style={{ padding: '0.85rem', textAlign: 'center' }}
            >
              <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#111827' }}>{categoryLabel(t, c)}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
