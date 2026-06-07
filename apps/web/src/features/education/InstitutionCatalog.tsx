/**
 * InstitutionCatalog — Filterable/searchable grid of education institutions.
 * Works fully without assessment data. Shows dismissible AI hint if no assessment.
 */
import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Search, Filter, MapPin, Star, Users, GraduationCap,
  Loader2, ChevronRight, CheckCircle, X, Sparkles, ArrowLeft,
} from 'lucide-react';
import type { Institution } from './educationApi';
import * as api from './educationApi';

interface InstitutionCatalogProps {
  onViewInstitution: (slug: string) => void;
  onBack: () => void;
  /** Whether user has completed an AI assessment */
  hasAssessment?: boolean;
  /** Callback to start AI assessment from hint card */
  onStartAssessment?: () => void;
}

const TYPES = ['', 'university', 'vocational', 'online', 'bootcamp', 'training_center', 'academy'];
const CITIES = ['', 'Toshkent', 'Samarqand', 'Buxoro', "Farg'ona", 'Onlayn'];

/** Check if hint was dismissed within last 30 days */
function isHintDismissed(): boolean {
  try {
    const ts = localStorage.getItem('edu_hint_dismissed_at');
    if (!ts) return false;
    const dismissed = new Date(ts);
    const thirtyDays = 30 * 24 * 60 * 60 * 1000;
    return Date.now() - dismissed.getTime() < thirtyDays;
  } catch {
    return false;
  }
}

export function InstitutionCatalog({
  onViewInstitution,
  onBack,
  hasAssessment,
  onStartAssessment,
}: InstitutionCatalogProps) {
  const { t } = useTranslation('education');
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [pwdOnly, setPwdOnly] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [hintDismissed, setHintDismissed] = useState(isHintDismissed());
  const [error, setError] = useState(false);

  const loadInstitutions = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const params: Parameters<typeof api.listInstitutions>[0] = { limit: 50 };
      if (typeFilter) params!.type = typeFilter;
      if (cityFilter) params!.city = cityFilter;
      if (pwdOnly) params!.freeForPwd = true;
      if (search) params!.search = search;
      const data = await api.listInstitutions(params);
      setInstitutions(data);
    } catch {
      setError(true);
      setInstitutions([]);
    } finally {
      setLoading(false);
    }
  }, [search, typeFilter, cityFilter, pwdOnly]);

  useEffect(() => {
    const timer = setTimeout(loadInstitutions, 300);
    return () => clearTimeout(timer);
  }, [loadInstitutions]);

  const dismissHint = () => {
    setHintDismissed(true);
    try {
      localStorage.setItem('edu_hint_dismissed_at', new Date().toISOString());
    } catch {
      // localStorage may be unavailable
    }
  };

  const showHintCard = !hasAssessment && !hintDismissed && onStartAssessment;

  return (
    <div className="edu-catalog">
      {/* Header with back button */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <button className="edu-btn edu-btn--ghost" onClick={onBack} style={{ padding: '6px 8px' }}>
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 style={{ fontSize: '1.375rem', fontWeight: 800, color: 'var(--edu-text)', margin: 0 }}>
            {t('institutions.title')}
          </h1>
          <p style={{ fontSize: '.875rem', color: 'var(--edu-text-muted)', margin: '2px 0 0' }}>
            {hasAssessment ? t('catalog.recommended_title') : t('catalog.popular_title')}
          </p>
        </div>
      </div>

      {/* Dismissible AI hint card — only if no assessment and not dismissed */}
      {showHintCard && (
        <div className="edu-hint-card" data-testid="ai-hint-card">
          <Sparkles size={18} className="edu-hint-card__icon" />
          <span className="edu-hint-card__text">{t('hint_card.text')}</span>
          <button
            className="edu-hint-card__action"
            onClick={onStartAssessment}
          >
            {t('hint_card.action')}
          </button>
          <button
            className="edu-hint-card__dismiss"
            onClick={dismissHint}
            aria-label={t('hint_card.dismiss')}
          >
            <X size={14} aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Search + Filter Bar */}
      <div className="edu-catalog__toolbar">
        <div className="edu-catalog__search-wrap">
          <Search size={18} className="edu-catalog__search-icon" />
          <input
            type="text"
            className="edu-catalog__search"
            placeholder={t('institutions.search')}
            value={search}
            onChange={e => setSearch(e.target.value)}
            data-testid="institution-search"
          />
        </div>
        <button
          className={`edu-btn edu-btn--outline ${showFilters ? 'edu-btn--active' : ''}`}
          onClick={() => setShowFilters(!showFilters)}
        >
          <Filter size={16} />
          {t('institutions.filter')}
        </button>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <div className="edu-catalog__filters" data-testid="filter-panel">
          <div className="edu-catalog__filter-group">
            <label className="edu-catalog__filter-label">{t('institutions.all_types')}</label>
            <div className="edu-catalog__filter-pills">
              {TYPES.map(type => (
                <button
                  key={type}
                  className={`edu-catalog__pill ${typeFilter === type ? 'edu-catalog__pill--active' : ''}`}
                  onClick={() => setTypeFilter(type)}
                >
                  {type ? t(`institutions.${type}`) : t('institutions.all_types')}
                </button>
              ))}
            </div>
          </div>
          <div className="edu-catalog__filter-group">
            <label className="edu-catalog__filter-label">{t('institutions.all_cities')}</label>
            <div className="edu-catalog__filter-pills">
              {CITIES.map(city => (
                <button
                  key={city}
                  className={`edu-catalog__pill ${cityFilter === city ? 'edu-catalog__pill--active' : ''}`}
                  onClick={() => setCityFilter(city)}
                >
                  {city || t('institutions.all_cities')}
                </button>
              ))}
            </div>
          </div>
          <label className="edu-catalog__checkbox">
            <input
              type="checkbox"
              checked={pwdOnly}
              onChange={e => setPwdOnly(e.target.checked)}
            />
            <span>{t('institutions.free_pwd_only')}</span>
          </label>
        </div>
      )}

      {/* Results */}
      <div aria-live="polite" aria-busy={loading}>
      {loading ? (
        <div className="edu-loading" style={{ minHeight: 300 }}>
          <Loader2 className="edu-loading__spinner" aria-label={t('courses.loading')} />
        </div>
      ) : error ? (
        <div className="edu-catalog__empty">
          <GraduationCap size={48} style={{ color: '#cbd5e1' }} aria-hidden="true" />
          <p>{t('institutions.error')}</p>
          <button className="edu-btn edu-btn--outline" onClick={loadInstitutions}>
            {t('institutions.retry')}
          </button>
        </div>
      ) : institutions.length === 0 ? (
        <div className="edu-catalog__empty">
          <GraduationCap size={48} style={{ color: '#cbd5e1' }} aria-hidden="true" />
          <p>{t('institutions.no_results')}</p>
        </div>
      ) : (
        <div className="edu-catalog__grid">
          {institutions.map(inst => (
            <button
              key={inst.id}
              className="edu-inst-card edu-inst-card--full"
              onClick={() => onViewInstitution(inst.slug)}
              data-testid="institution-card"
            >
              <div className="edu-inst-card__header">
                <div className="edu-inst-card__logo">
                  <GraduationCap size={24} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span className="edu-inst-card__type">{t(`institutions.${inst.type}`)}</span>
                </div>
              </div>
              <h3 className="edu-inst-card__name">{inst.name_uz}</h3>
              {inst.description_uz && (
                <p style={{ fontSize: '.8125rem', color: '#64748b', margin: '4px 0 0', lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {inst.description_uz}
                </p>
              )}
              <div className="edu-inst-card__meta">
                <span className="edu-inst-card__city">
                  <MapPin size={12} aria-hidden="true" /> {inst.city}
                </span>
                {inst.rating != null ? (
                  <span
                    className="edu-inst-card__rating"
                    aria-label={`${t('institutions.rating_label', { rating: Number(inst.rating).toFixed(1) })} · ${t('institutions.reviews_count', { count: inst.review_count })}`}
                  >
                    <Star size={12} aria-hidden="true" /> {Number(inst.rating).toFixed(1)} ({inst.review_count})
                  </span>
                ) : (
                  <span className="edu-inst-card__rating" style={{ color: '#94a3b8' }}>
                    {t('institutions.no_rating')}
                  </span>
                )}
                {inst.student_count && (
                  <span className="edu-inst-card__students">
                    <Users size={12} aria-hidden="true" />
                    {inst.student_count > 1000 ? `${Math.round(inst.student_count / 1000)}K` : inst.student_count}
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 4 }}>
                {inst.specializations?.slice(0, 4).map(s => (
                  <span key={s} className="edu-career-card__skill" style={{ fontSize: '.6875rem' }}>{s}</span>
                ))}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
                {inst.free_for_pwd && (
                  <span className="edu-inst-card__free-badge">
                    <CheckCircle size={10} style={{ marginRight: 2 }} aria-hidden="true" />
                    {t('institutions.free_for_pwd')}
                  </span>
                )}
                <span style={{ fontSize: '.75rem', color: 'var(--edu-primary)', fontWeight: 600, marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 2 }}>
                  {t('institutions.view_detail')} <ChevronRight size={14} aria-hidden="true" />
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
      </div>
    </div>
  );
}
