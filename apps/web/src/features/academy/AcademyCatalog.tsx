/**
 * AcademyCatalog — browsable course catalogue.
 *
 * Data comes from the deployed public.list_courses RPC via academyApi (no mock
 * data). Search/category/free filters are applied server-side where the RPC
 * supports them and client-side for the PWD-free toggle. Loading, error and
 * empty states are explicit; ratings are shown only when the DB has a real
 * value (never fabricated).
 */
import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Search, BookOpen, RefreshCw, Loader2 } from 'lucide-react';
import * as api from './academyApi';
import { localizedTitle } from './academyApi';
import type { AcademyCourse } from './academyApi';
import { levelLabel, categoryLabel } from './academyLabels';

interface Props {
  onBack: () => void;
  onOpenCourse: (slug: string) => void;
  /** Optional category to preselect (from the landing category tiles, URL `cat`). */
  initialCategory?: string | null;
}

const CATEGORY_VALUES = ['', 'IT', 'Design', 'Business', 'Languages', 'Crafts', 'Career'];

export function AcademyCatalog({ onBack, onOpenCourse, initialCategory }: Props) {
  const { t, i18n } = useTranslation('academy');
  const lang = i18n.language;

  // Honor a known preselect; ignore unknown values so we never filter to nothing.
  const presetCategory =
    initialCategory && CATEGORY_VALUES.includes(initialCategory) ? initialCategory : '';

  const [courses, setCourses] = useState<AcademyCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(presetCategory);
  const [freeOnly, setFreeOnly] = useState(false);

  const fetchCourses = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const params: Parameters<typeof api.listCourses>[0] = { limit: 50 };
      if (category) params.category = category;
      if (search.trim()) params.search = search.trim();
      const data = await api.listCourses(params);
      setCourses(data);
    } catch {
      setError(true);
      setCourses([]);
    } finally {
      setLoading(false);
    }
  }, [category, search]);

  useEffect(() => {
    const timer = setTimeout(fetchCourses, 300);
    return () => clearTimeout(timer);
  }, [fetchCourses]);

  const visible = freeOnly ? courses.filter((c) => c.is_free_for_pwd) : courses;

  return (
    <div>
      <button className="acad-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>
      <h1 className="acad-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.5rem' }}>
        {t('catalog.title')}
      </h1>
      <p style={{ color: '#4b5563', fontSize: '0.82rem', marginBottom: '1rem' }}>
        {t('catalog.subtitle')}
      </p>

      {/* Search + free toggle */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
          <Search
            size={16}
            aria-hidden="true"
            style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#6b7280' }}
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('catalog.search_placeholder')}
            aria-label={t('catalog.search_label')}
            type="search"
            style={{ width: '100%', padding: '0.5rem 0.5rem 0.5rem 2rem', borderRadius: '10px', border: '1.5px solid #d1d5db', fontSize: '0.85rem', boxSizing: 'border-box', minHeight: 44 }}
          />
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.82rem', fontWeight: 600, color: '#065f46', cursor: 'pointer' }}>
          <input type="checkbox" checked={freeOnly} onChange={(e) => setFreeOnly(e.target.checked)} />
          {t('catalog.free_only')}
        </label>
      </div>

      {/* Category tabs */}
      <div role="group" aria-label={t('catalog.category_group')} style={{ display: 'flex', gap: '0.3rem', overflowX: 'auto', marginBottom: '1rem', paddingBottom: '0.3rem' }}>
        {CATEGORY_VALUES.map((c) => {
          const active = category === c;
          const label = c === '' ? t('catalog.all_categories') : categoryLabel(t, c);
          return (
            <button
              key={c || 'all'}
              onClick={() => setCategory(c)}
              aria-pressed={active}
              className={`acad-tab ${active ? 'acad-tab-active' : ''}`}
              style={{ padding: '0.3rem 0.7rem', fontSize: '0.74rem', borderRadius: '8px', border: active ? '1.5px solid #047857' : '1.5px solid #d1d5db', background: active ? '#ecfdf5' : 'white', borderBottom: 'none', minHeight: 44 }}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Results / states */}
      <div aria-live="polite" aria-busy={loading}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem 0' }}>
            <Loader2 className="acad-spin" size={32} aria-label={t('common.loading')} style={{ color: '#047857' }} />
          </div>
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
            <BookOpen size={40} aria-hidden="true" style={{ color: '#d1d5db', margin: '0 auto 0.75rem' }} />
            <p style={{ color: '#4b5563', marginBottom: '1rem', fontSize: '0.88rem' }}>{t('catalog.error')}</p>
            <button className="acad-btn acad-btn-outline" onClick={fetchCourses}>
              <RefreshCw size={16} aria-hidden="true" /> {t('common.retry')}
            </button>
          </div>
        ) : visible.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
            <BookOpen size={40} aria-hidden="true" style={{ color: '#d1d5db', margin: '0 auto 0.75rem' }} />
            <p style={{ color: '#4b5563', fontSize: '0.88rem' }}>{t('catalog.empty')}</p>
          </div>
        ) : (
          <>
            <div style={{ fontSize: '0.78rem', color: '#4b5563', marginBottom: '0.75rem' }}>
              {t('catalog.found', { count: visible.length })}
            </div>
            <div className="acad-grid">
              {visible.map((c) => {
                const title = localizedTitle(c, lang) || c.slug;
                return (
                  <button
                    key={c.id}
                    className="acad-card"
                    onClick={() => onOpenCourse(c.slug)}
                    aria-label={title}
                  >
                    <div className="acad-card-banner" style={{ background: 'var(--acad-gradient)' }}>
                      {c.thumbnail_url ? (
                        <img src={c.thumbnail_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <BookOpen size={32} aria-hidden="true" style={{ color: 'rgba(255,255,255,0.9)' }} />
                      )}
                    </div>
                    <div className="acad-card-body">
                      <div className="acad-card-meta">
                        <span className="acad-badge acad-badge-green">{categoryLabel(t, c.category)}</span>
                        <span className={`acad-badge ${c.is_free_for_pwd ? 'acad-badge-free' : 'acad-badge-premium'}`}>
                          {c.is_free_for_pwd ? t('common.free') : t('common.premium')}
                        </span>
                      </div>
                      <div className="acad-card-title" style={{ marginTop: '0.25rem' }}>{title}</div>
                      <div style={{ fontSize: '0.7rem', color: '#4b5563', marginTop: '0.2rem', display: 'flex', flexWrap: 'wrap', gap: '0.35rem', alignItems: 'center' }}>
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
                        <span aria-hidden="true">·</span>
                        <span>{t('common.learners', { count: c.enrolled_count })}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
