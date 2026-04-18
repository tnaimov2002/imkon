/**
 * EducationWelcomeScreen — First screen of the education module.
 * State A: First-time / skipped visitor → dual-CTA (AI vs Browse)
 * State B: Returning visitor with results → show results + recommendations
 * State C: Abandoned mid-assessment → resume card
 */
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  BookOpen, Sparkles, Brain, ListChecks, GraduationCap,
  ArrowRight, RefreshCw, ChevronRight, Star, Users,
  MapPin, Loader2, Trophy, Clock, Compass, Search,
} from 'lucide-react';
import type { EducationStatus, Institution, CareerPath } from './educationApi';
import * as api from './educationApi';

interface EducationWelcomeScreenProps {
  onStartDiscovery: () => void;
  onSkipToInstitutions: () => void;
  onBrowseCourses: () => void;
  onViewInstitution: (slug: string) => void;
  onViewResults: () => void;
}

export function EducationWelcomeScreen({
  onStartDiscovery,
  onSkipToInstitutions,
  onBrowseCourses,
  onViewInstitution,
  onViewResults,
}: EducationWelcomeScreenProps) {
  const { t } = useTranslation('education');
  const [status, setStatus] = useState<EducationStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [recommendedInstitutions, setRecommendedInstitutions] = useState<Institution[]>([]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const s = await api.getEducationStatus();
        if (cancelled) return;
        setStatus(s);

        if (s.has_assessment && s.recommended_institution_ids?.length) {
          const insts = await api.getRecommendedInstitutions(s.recommended_institution_ids.slice(0, 6));
          if (!cancelled) setRecommendedInstitutions(insts);
        }
      } catch (err) {
        console.error('Failed to load education status:', err);
        if (!cancelled) setStatus({ has_assessment: false, enrolled_count: 0 });
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  if (loading) {
    return (
      <div className="edu-loading">
        <Loader2 className="edu-loading__spinner" aria-label="Yuklanmoqda" />
      </div>
    );
  }

  // State B: returning visitor with completed assessment
  if (status?.has_assessment) {
    return <ReturningState
      status={status}
      institutions={recommendedInstitutions}
      onRetake={onStartDiscovery}
      onBrowse={onBrowseCourses}
      onBrowseInstitutions={onSkipToInstitutions}
      onViewInstitution={onViewInstitution}
      onViewResults={onViewResults}
      t={t}
    />;
  }

  // State A: first-time or skipped visitor — dual CTA
  return <FirstTimeState
    onStart={onStartDiscovery}
    onSkip={onSkipToInstitutions}
    t={t}
  />;
}

/* ─── State A: First-Time / Skipped Visitor — Dual CTA ──────────────── */

function FirstTimeState({
  onStart,
  onSkip,
  t,
}: {
  onStart: () => void;
  onSkip: () => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  t: any;
}) {
  return (
    <div className="edu-welcome">
      {/* Hero card with updated title */}
      <div className="edu-welcome__hero">
        <div className="edu-welcome__hero-glow" />
        <div className="edu-welcome__hero-content">
          <div className="edu-welcome__hero-icon">
            <Sparkles size={32} />
          </div>
          <h1 className="edu-welcome__title">{t('welcome.title')}</h1>
          <p className="edu-welcome__sub">{t('welcome.sub')}</p>
        </div>

        {/* Floating decorative icons */}
        <div className="edu-welcome__float edu-welcome__float--1">
          <BookOpen size={24} />
        </div>
        <div className="edu-welcome__float edu-welcome__float--2">
          <GraduationCap size={24} />
        </div>
        <div className="edu-welcome__float edu-welcome__float--3">
          <Trophy size={20} />
        </div>
      </div>

      {/* ── Dual CTA — Equal Prominence ──────────────── */}
      <div className="edu-welcome__dual-cta">
        {/* Option A: AI Assessment */}
        <button
          className="edu-welcome__option edu-welcome__option--ai"
          onClick={onStart}
          data-testid="education-ai-option"
        >
          <div className="edu-welcome__option-icon edu-welcome__option-icon--ai">
            <Sparkles size={28} />
          </div>
          <h2 className="edu-welcome__option-title">{t('welcome.ai_option_title')}</h2>
          <p className="edu-welcome__option-sub">{t('welcome.ai_option_sub')}</p>
          <span className="edu-welcome__option-arrow">
            <ArrowRight size={18} />
          </span>
        </button>

        {/* Option B: Skip / Self-Browse — EQUAL prominence */}
        <button
          className="edu-welcome__option edu-welcome__option--skip"
          onClick={onSkip}
          data-testid="education-skip-option"
        >
          <div className="edu-welcome__option-icon edu-welcome__option-icon--skip">
            <Compass size={28} />
          </div>
          <h2 className="edu-welcome__option-title">{t('welcome.skip_option_title')}</h2>
          <p className="edu-welcome__option-sub">{t('welcome.skip_option_sub')}</p>
          <span className="edu-welcome__option-arrow">
            <ArrowRight size={18} />
          </span>
        </button>
      </div>

      {/* Helper text */}
      <p className="edu-welcome__helper">{t('welcome.helper_text')}</p>

      {/* How AI works — collapsible section */}
      <div className="edu-welcome__steps">
        <h2 className="edu-welcome__steps-title">{t('welcome.how_it_works')}</h2>
        <div className="edu-welcome__steps-grid">
          {[
            { icon: Brain, label: t('welcome.step1'), num: '01', color: '#6366f1' },
            { icon: ListChecks, label: t('welcome.step2'), num: '02', color: '#0ea5e9' },
            { icon: GraduationCap, label: t('welcome.step3'), num: '03', color: '#059669' },
          ].map(({ icon: Icon, label, num, color }) => (
            <div key={num} className="edu-welcome__step">
              <div className="edu-welcome__step-num" style={{ background: `${color}15`, color }}>
                {num}
              </div>
              <div className="edu-welcome__step-icon" style={{ color }}>
                <Icon size={28} aria-hidden="true" />
              </div>
              <p className="edu-welcome__step-label">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── State B: Returning Visitor ──────────────────────────── */

function ReturningState({
  status,
  institutions,
  onRetake,
  onBrowse,
  onBrowseInstitutions,
  onViewInstitution,
  onViewResults,
  t,
}: {
  status: EducationStatus;
  institutions: Institution[];
  onRetake: () => void;
  onBrowse: () => void;
  onBrowseInstitutions: () => void;
  onViewInstitution: (slug: string) => void;
  onViewResults: () => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  t: any;
}) {
  const results = status.assessment_results;
  const careerPaths = results?.career_paths ?? [];

  return (
    <div className="edu-welcome edu-welcome--returning">
      {/* Assessment summary */}
      <div className="edu-returning__summary">
        <div className="edu-returning__summary-header">
          <h1 className="edu-returning__title">
            <Sparkles size={24} aria-hidden="true" />
            {t('welcome.your_results')}
          </h1>
          {status.assessment_date && (
            <span className="edu-returning__date">
              <Clock size={14} aria-hidden="true" />
              {t('welcome.last_assessed')}: {new Date(status.assessment_date).toLocaleDateString()}
            </span>
          )}
        </div>

        {results?.summary && (
          <p className="edu-returning__summary-text">{results.summary}</p>
        )}

        {/* Career paths */}
        {careerPaths.length > 0 && (
          <div className="edu-returning__paths">
            {careerPaths.slice(0, 3).map((path, i) => (
              <CareerPathCard key={i} path={path} rank={i + 1} t={t} />
            ))}
          </div>
        )}

        <div className="edu-returning__actions">
          <button className="edu-btn edu-btn--primary" onClick={onViewResults}>
            <ListChecks size={18} aria-hidden="true" />
            {t('results.title')}
            <ArrowRight size={16} aria-hidden="true" />
          </button>
          <button className="edu-btn edu-btn--outline" onClick={onBrowseInstitutions}>
            <Search size={16} aria-hidden="true" />
            {t('welcome.browse_all_btn')}
          </button>
          <button className="edu-btn edu-btn--outline" onClick={onRetake}>
            <RefreshCw size={16} aria-hidden="true" />
            {t('welcome.retake_btn')}
          </button>
        </div>
      </div>

      {/* Recommended institutions */}
      {institutions.length > 0 && (
        <div className="edu-returning__institutions">
          <div className="edu-returning__section-header">
            <h2 className="edu-returning__section-title">
              <GraduationCap size={20} aria-hidden="true" />
              {t('welcome.recommended')}
            </h2>
            <button className="edu-btn edu-btn--ghost" onClick={onBrowse}>
              {t('welcome.browse_btn')}
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>

          <div className="edu-returning__inst-grid">
            {institutions.map(inst => (
              <button
                key={inst.id}
                className="edu-inst-card"
                onClick={() => onViewInstitution(inst.slug)}
              >
                <div className="edu-inst-card__header">
                  <div className="edu-inst-card__logo">
                    {inst.logo_url ? (
                      <img src={inst.logo_url} alt="" />
                    ) : (
                      <GraduationCap size={24} />
                    )}
                  </div>
                  <span className="edu-inst-card__type">{t(`institutions.${inst.type}`)}</span>
                </div>
                <h3 className="edu-inst-card__name">{inst.name_uz}</h3>
                <div className="edu-inst-card__meta">
                  <span className="edu-inst-card__city">
                    <MapPin size={12} aria-hidden="true" />
                    {inst.city}
                  </span>
                  <span className="edu-inst-card__rating">
                    <Star size={12} aria-hidden="true" />
                    {Number(inst.rating).toFixed(1)}
                  </span>
                  {inst.student_count && (
                    <span className="edu-inst-card__students">
                      <Users size={12} aria-hidden="true" />
                      {inst.student_count > 1000
                        ? `${Math.round(inst.student_count / 1000)}K`
                        : inst.student_count}
                    </span>
                  )}
                </div>
                {inst.free_for_pwd && (
                  <span className="edu-inst-card__free-badge">PWD uchun bepul</span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Enrolled courses placeholder */}
      {status.enrolled_count > 0 && (
        <div className="edu-returning__enrolled">
          <h3 className="edu-returning__section-title">
            <BookOpen size={18} aria-hidden="true" />
            {t('welcome.enrolled_courses')} ({status.enrolled_count})
          </h3>
        </div>
      )}
    </div>
  );
}

/* ─── Career Path Card ──────────────────────────── */

function CareerPathCard({
  path, rank, t,
}: {
  path: CareerPath;
  rank: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  t: any;
}) {
  const matchColor = path.match_percentage >= 80 ? '#059669'
    : path.match_percentage >= 60 ? '#0ea5e9' : '#d97706';

  return (
    <div className="edu-career-card">
      <div className="edu-career-card__rank" style={{ background: `${matchColor}15`, color: matchColor }}>
        #{rank}
      </div>
      <div className="edu-career-card__content">
        <h3 className="edu-career-card__title">{path.title}</h3>
        <div className="edu-career-card__match" style={{ color: matchColor }}>
          {t('results.match', { score: path.match_percentage })}
        </div>
        <p className="edu-career-card__desc">{path.explanation}</p>
        <div className="edu-career-card__skills">
          {path.required_skills.slice(0, 4).map(s => (
            <span key={s} className="edu-career-card__skill">{s}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
