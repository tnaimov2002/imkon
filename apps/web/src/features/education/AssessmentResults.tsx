/**
 * AssessmentResults — Display AI analysis with career paths + recommended institutions.
 */
import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import {
  Sparkles, TrendingUp, GraduationCap, MapPin, Star, Users,
  RefreshCw, ArrowRight, ChevronRight, Loader2, Briefcase,
  Wifi, ChevronDown, ChevronUp, AlertCircle, Search,
} from 'lucide-react';
import type { AssessmentResults as AssessmentResultsType, Institution, CareerPath } from './educationApi';
import * as api from './educationApi';

interface AssessmentResultsProps {
  results: AssessmentResultsType;
  onRetake: () => void;
  onStartLearning: () => void;
  onBrowseInstitutions: () => void;
  onViewInstitution: (slug: string) => void;
}

export function AssessmentResults({
  results,
  onRetake,
  onStartLearning,
  onBrowseInstitutions,
  onViewInstitution,
}: AssessmentResultsProps) {
  const { t } = useTranslation('education');
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [expandedPath, setExpandedPath] = useState<number | null>(0);

  const loadInstitutions = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const insts = await api.listInstitutions({ limit: 10 });
      setInstitutions(insts);
    } catch {
      setError(true);
      setInstitutions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInstitutions();
  }, [loadInstitutions]);

  // Honest unavailable state when analysis failed upstream.
  const hasResults = Array.isArray(results.career_paths) && results.career_paths.length > 0;
  if (!hasResults) {
    return (
      <div className="edu-results">
        <div className="edu-catalog__empty" role="alert" style={{ minHeight: 320 }}>
          <AlertCircle size={48} style={{ color: '#d97706' }} aria-hidden="true" />
          <h2 style={{ margin: '8px 0 4px', fontWeight: 700 }}>{t('results.unavailable_title')}</h2>
          <p>{t('results.unavailable_body')}</p>
          <div style={{ display: 'flex', gap: 12, marginTop: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button className="edu-btn edu-btn--primary" onClick={onRetake}>{t('results.retake')}</button>
            <button className="edu-btn edu-btn--outline" onClick={onBrowseInstitutions}>{t('results.browse_institutions')}</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="edu-results">
      {/* Summary */}
      <div className="edu-results__summary">
        <h2 className="edu-results__summary-title">
          <Sparkles size={20} aria-hidden="true" />
          {t('results.summary_title')}
        </h2>
        <p className="edu-results__summary-text">{results.summary}</p>
      </div>

      {/* Career Paths */}
      <div className="edu-results__paths">
        <h2 className="edu-results__paths-title">
          <TrendingUp size={20} style={{ color: 'var(--edu-primary)', marginRight: 8 }} aria-hidden="true" />
          {t('results.career_paths')}
        </h2>

        {results.career_paths.map((path, i) => (
          <PathCard
            key={i}
            path={path}
            rank={i + 1}
            expanded={expandedPath === i}
            onToggle={() => setExpandedPath(expandedPath === i ? null : i)}
            t={t}
          />
        ))}
      </div>

      {/* Recommended Institutions */}
      <div className="edu-returning__institutions">
        <div className="edu-returning__section-header">
          <h2 className="edu-returning__section-title">
            <GraduationCap size={20} aria-hidden="true" />
            {t('results.institutions')}
          </h2>
          <button className="edu-btn edu-btn--ghost" onClick={onBrowseInstitutions}>
            {t('welcome.browse_btn')}
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>

        <div aria-live="polite" aria-busy={loading}>
          {loading ? (
            <div className="edu-loading" style={{ minHeight: 200 }}>
              <Loader2 className="edu-loading__spinner" aria-label={t('courses.loading')} />
            </div>
          ) : error ? (
            <div className="edu-catalog__empty">
              <AlertCircle size={40} style={{ color: '#d97706' }} aria-hidden="true" />
              <p>{t('results.error_institutions')}</p>
              <button className="edu-btn edu-btn--outline" onClick={loadInstitutions}>
                <RefreshCw size={16} aria-hidden="true" /> {t('results.retry')}
              </button>
            </div>
          ) : institutions.length === 0 ? (
            <div className="edu-catalog__empty">
              <GraduationCap size={40} style={{ color: '#cbd5e1' }} aria-hidden="true" />
              <p>{t('results.empty_institutions')}</p>
            </div>
          ) : (
            <div className="edu-returning__inst-grid">
              {institutions.map(inst => (
                <button
                  key={inst.id}
                  className="edu-inst-card"
                  onClick={() => onViewInstitution(inst.slug)}
                  data-testid="institution-card"
                >
                  <div className="edu-inst-card__header">
                    <div className="edu-inst-card__logo">
                      {inst.logo_url ? <img src={inst.logo_url} alt="" /> : <GraduationCap size={24} aria-hidden="true" />}
                    </div>
                    <span className="edu-inst-card__type">{t(`institutions.${inst.type}`)}</span>
                  </div>
                  <h3 className="edu-inst-card__name">{inst.name_uz}</h3>
                  <div className="edu-inst-card__meta">
                    <span className="edu-inst-card__city">
                      <MapPin size={12} aria-hidden="true" /> {inst.city}
                    </span>
                    {inst.rating != null ? (
                      <span className="edu-inst-card__rating" aria-label={t('institutions.rating_label', { rating: Number(inst.rating).toFixed(1) })}>
                        <Star size={12} aria-hidden="true" /> {Number(inst.rating).toFixed(1)}
                      </span>
                    ) : (
                      <span className="edu-inst-card__rating" style={{ color: '#94a3b8' }}>{t('institutions.no_rating')}</span>
                    )}
                    {inst.student_count && (
                      <span className="edu-inst-card__students">
                        <Users size={12} aria-hidden="true" />
                        {inst.student_count > 1000 ? `${Math.round(inst.student_count / 1000)}K` : inst.student_count}
                      </span>
                    )}
                  </div>
                  {inst.free_for_pwd && (
                    <span className="edu-inst-card__free-badge">{t('institutions.free_for_pwd')}</span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="edu-results__actions">
        <button className="edu-btn edu-btn--primary" onClick={onStartLearning}>
          <GraduationCap size={18} aria-hidden="true" />
          {t('results.start_learning')}
          <ArrowRight size={16} aria-hidden="true" />
        </button>
        <button className="edu-btn edu-btn--outline" onClick={onBrowseInstitutions}>
          <Search size={16} aria-hidden="true" />
          {t('results.browse_institutions')}
        </button>
        <button className="edu-btn edu-btn--outline" onClick={onRetake}>
          <RefreshCw size={16} aria-hidden="true" />
          {t('results.retake')}
        </button>
      </div>
    </div>
  );
}

/* ── Path Card ────────────────────────── */

function PathCard({ path, rank, expanded, onToggle, t }: {
  path: CareerPath;
  rank: number;
  expanded: boolean;
  onToggle: () => void;
  t: TFunction<'education'>;
}) {
  const matchColor = path.match_percentage >= 80 ? '#059669'
    : path.match_percentage >= 60 ? '#0ea5e9' : '#d97706';
  const matchBg = path.match_percentage >= 80 ? '#ecfdf5'
    : path.match_percentage >= 60 ? '#f0f9ff' : '#fffbeb';

  return (
    <div className="edu-results__path-card" data-testid="career-path-card">
      <button
        className="edu-results__path-header"
        onClick={onToggle}
        aria-expanded={expanded}
        style={{ cursor: 'pointer', width: '100%', background: 'none', border: 'none', padding: 0, textAlign: 'left' }}
      >
        <div style={{ flex: 1 }}>
          <h3 className="edu-results__path-title">
            #{rank} {path.title}
          </h3>
        </div>
        <span className="edu-results__path-match" style={{ background: matchBg, color: matchColor }}>
          {t('results.match', { score: path.match_percentage })}
        </span>
        {expanded
          ? <ChevronUp size={18} style={{ color: '#94a3b8' }} aria-hidden="true" />
          : <ChevronDown size={18} style={{ color: '#94a3b8' }} aria-hidden="true" />}
      </button>

      {expanded && (
        <div style={{ marginTop: 16, animation: 'msgIn 0.3s ease' }}>
          <p className="edu-results__path-desc">{path.explanation}</p>

          <div className="edu-results__path-meta">
            {path.salary_range && (
              <div className="edu-results__path-meta-item">
                <span className="edu-results__path-meta-label">
                  <Briefcase size={14} style={{ marginRight: 4 }} aria-hidden="true" />
                  {t('results.salary')}
                </span>
                <span className="edu-results__path-meta-value">{path.salary_range}</span>
              </div>
            )}
            <div className="edu-results__path-meta-item">
              <span className="edu-results__path-meta-label">
                <Wifi size={14} style={{ marginRight: 4 }} aria-hidden="true" />
                {t('results.remote')}
              </span>
              <span className="edu-results__path-meta-value">
                {path.remote_friendly ? t('results.remote_yes') : t('results.remote_no')}
              </span>
            </div>
            {path.growth_prospects && (
              <div className="edu-results__path-meta-item">
                <span className="edu-results__path-meta-label">
                  <TrendingUp size={14} style={{ marginRight: 4 }} aria-hidden="true" />
                  {t('results.growth')}
                </span>
                <span className="edu-results__path-meta-value">{path.growth_prospects}</span>
              </div>
            )}
          </div>

          <div style={{ marginTop: 12 }}>
            <span className="edu-results__path-meta-label" style={{ display: 'block', marginBottom: 8 }}>
              {t('results.required_skills')}
            </span>
            <div className="edu-results__path-skills">
              {path.required_skills.map(s => (
                <span key={s} className="edu-results__path-skill">{s}</span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
