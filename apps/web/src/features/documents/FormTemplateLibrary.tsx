import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Search, RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { fetchTemplates, localize, type DocTemplate } from './documentsApi';

interface Props { onBack: () => void; onSelectTemplate: (id: string) => void; }

const CATEGORY_EMOJI: Record<string, string> = {
  social_protection: '🏛️',
  medical: '🏥',
  employment: '💼',
  education: '🎓',
  housing: '🏠',
  legal: '⚖️',
  finance: '🏦',
  transport: '🚗',
  utilities: '⚡',
};

interface CategoryGroup { key: string; emoji: string; templates: DocTemplate[]; }

export function FormTemplateLibrary({ onBack, onSelectTemplate }: Props) {
  const { t, i18n } = useTranslation('documents');
  const lang = i18n.language;
  const [templates, setTemplates] = useState<DocTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    const { data, error: err } = await fetchTemplates();
    if (err) {
      setError(err);
      setTemplates([]);
    } else {
      setTemplates(data ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    void load();
  }, []);

  const filtered = useMemo(() => {
    if (!search.trim()) return templates;
    const q = search.toLowerCase();
    return templates.filter((tpl) => {
      const name = localize(tpl.name, lang).toLowerCase();
      const purpose = localize(tpl.purpose, lang).toLowerCase();
      const agency = (tpl.source_agency ?? '').toLowerCase();
      return name.includes(q) || purpose.includes(q) || agency.includes(q);
    });
  }, [templates, search, lang]);

  const groups = useMemo<CategoryGroup[]>(() => {
    const map = new Map<string, DocTemplate[]>();
    for (const tpl of filtered) {
      const key = tpl.category ?? 'other';
      const arr = map.get(key) ?? [];
      arr.push(tpl);
      map.set(key, arr);
    }
    return Array.from(map.entries()).map(([key, tpls]) => ({
      key,
      emoji: CATEGORY_EMOJI[key] ?? '📄',
      templates: tpls,
    }));
  }, [filtered]);

  const activeGroup = selectedCat ? groups.find((g) => g.key === selectedCat) : null;

  return (
    <div>
      <button className="doc-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>
      <h1 className="doc-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>
        📋 {t('library.title')}
      </h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1rem' }}>{t('library.subtitle')}</p>

      <div style={{ position: 'relative', marginBottom: '1.25rem' }}>
        <Search size={16} aria-hidden="true" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
        <input
          className="doc-input"
          style={{ paddingLeft: '2.25rem' }}
          placeholder={t('library.searchPlaceholder')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label={t('library.searchLabel')}
          type="search"
        />
      </div>

      <div aria-live="polite">
        {loading ? (
          <div className="doc-grid" aria-hidden="true">
            {[0, 1, 2, 3].map((n) => (
              <div key={n} className="doc-skel" style={{ height: 150 }} />
            ))}
          </div>
        ) : error ? (
          <div className="doc-state doc-state-error" role="alert">
            <div className="doc-state-icon" aria-hidden="true">⚠️</div>
            <div className="doc-state-title">{t('common.errorTitle')}</div>
            <p style={{ fontSize: '0.8rem', marginBottom: '0.75rem' }}>{t('common.errorBody')}</p>
            <button className="doc-btn doc-btn-primary" onClick={() => void load()}>
              <RefreshCw size={14} aria-hidden="true" /> {t('common.retry')}
            </button>
          </div>
        ) : templates.length === 0 ? (
          <div className="doc-state">
            <div className="doc-state-icon" aria-hidden="true">📭</div>
            <div className="doc-state-title">{t('library.emptyTitle')}</div>
            <p style={{ fontSize: '0.8rem' }}>{t('library.emptyBody')}</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="doc-state">
            <div className="doc-state-icon" aria-hidden="true">🔍</div>
            <div className="doc-state-title">{t('library.noResultsTitle')}</div>
            <p style={{ fontSize: '0.8rem' }}>{t('library.noResultsBody')}</p>
          </div>
        ) : !activeGroup ? (
          <div className="doc-grid">
            {groups.map((g) => (
              <button key={g.key} className="doc-card" onClick={() => setSelectedCat(g.key)}>
                <div className="doc-card-banner" style={{ background: 'var(--doc-gradient)' }} aria-hidden="true">{g.emoji}</div>
                <div className="doc-card-body">
                  <div className="doc-card-title">{t(`categories.${g.key}`, { defaultValue: g.key })}</div>
                  <span className="doc-badge doc-badge-indigo">{t('library.templateCount', { count: g.templates.length })}</span>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <>
            <button className="doc-back" onClick={() => setSelectedCat(null)}>
              <ArrowLeft size={14} aria-hidden="true" /> {activeGroup.emoji} {t(`categories.${activeGroup.key}`, { defaultValue: activeGroup.key })}
            </button>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {activeGroup.templates.map((tpl) => (
                <li key={tpl.id}>
                  <button className="doc-row-btn" onClick={() => onSelectTemplate(tpl.id)}>
                    <span style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--doc-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '0.9rem', flexShrink: 0 }} aria-hidden="true">📄</span>
                    <span style={{ flex: 1 }}>
                      <span style={{ display: 'block', fontWeight: 700, fontSize: '0.88rem', color: '#111827' }}>{localize(tpl.name, lang, tpl.slug)}</span>
                      <span style={{ display: 'block', fontSize: '0.72rem', color: '#6b7280' }}>
                        {tpl.source_agency}
                        {tpl.processing_time_days != null && ` · ${t('common.processingDays', { count: tpl.processing_time_days })}`}
                      </span>
                    </span>
                    <span style={{ display: 'flex', gap: '0.2rem', flexWrap: 'wrap' }}>
                      {tpl.is_verified_official && <span className="doc-badge doc-badge-green">{t('common.official')}</span>}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
