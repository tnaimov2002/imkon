/**
 * EducationWelcomeScreen — First screen of the education module.
 * State A: First-time / skipped visitor → dual-CTA (AI vs Browse)
 * State B: Returning visitor with results → show results + recommendations
 */
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import {
  BookOpen, Sparkles, Brain, ListChecks, GraduationCap,
  ArrowRight, RefreshCw, ChevronRight, Star, Users,
  MapPin, Loader2, Trophy, Clock, Compass, Search,
} from 'lucide-react';
import type { EducationStatus, Institution, CareerPath, EnrollmentCard } from './educationApi';
import * as api from './educationApi';

interface EducationWelcomeScreenProps {
  onStartDiscovery: () => void;
  onSkipToInstitutions: () => void;
  onBrowseCourses: () => void;
  onViewInstitution: (slug: string) => void;
  onViewCourse: (slug: string) => void;
  onViewResults: () => void;
}

export function EducationWelcomeScreen({
  onStartDiscovery,
  onSkipToInstitutions,
  onBrowseCourses,
  onViewInstitution,
  onViewCourse,
  onViewResults,
}: EducationWelcomeScreenProps) {
  const { t } = useTranslation('education');
  const [status, setStatus] = useState<EducationStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [recommendedInstitutions, setRecommendedInstitutions] = useState<Institution[]>([]);
  const [enrollments, setEnrollments] = useState<EnrollmentCard[]>([]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const s = await api.getEducationStatus().catch(() => null);
        if (cancelled) return;
        const safeStatus = s ?? { has_assessment: false, enrolled_count: 0 };
        setStatus(safeStatus);

        if (safeStatus.has_assessment && safeStatus.recommended_institution_ids?.length) {
          const insts = await api
            .getRecommendedInstitutions(safeStatus.recommended_institution_ids.slice(0, 6))
            .catch(() => [] as Institution[]);
          if (!cancelled) setRecommendedInstitutions(insts);
        }

        if (safeStatus.enrolled_count > 0) {
          const enr = await api.getMyEnrollments().catch(() => [] as EnrollmentCard[]);
          if (!cancelled) setEnrollments(enr);
        }
      } catch {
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
      <div className="edu-loading" aria-busy="true">
        <Loader2 className="edu-loading__spinner" aria-label={t('welcome.loading')} />
      </div>
    );
  }

  // State B: returning visitor with completed assessment
  if (status?.has_assessment) {
    return <ReturningState
      status={status}
      institutions={recommendedInstitutions}
      enrollments={enrollments}
      onRetake={onStartDiscovery}
      onBrowse={onBrowseCourses}
      onBrowseInstitutions={onSkipToInstitutions}
      onViewInstitution={onViewInstitution}
      onViewCourse={onViewCourse}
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

type TFn = TFunction<'education'>;

/* ─── State A: First-Time / Skipped Visitor — Dual CTA ──────────────── */

function FirstTimeState({ onStart, onSkip, t }: { onStart: () => void; onSkip: () => void; t: TFn }) {
  return (
    <div className="edu-welcome">
      {/* Hero card */}
      <div className="edu-welcome__hero">
        <div className="edu-welcome__hero-glow" />
        <div className="edu-welcome__hero-content">
          <div className="edu-welcome__hero-icon">
            <Sparkles size={32} aria-hidden="true" />
          </div>
          <h1 className="edu-welcome__title">{t('welcome.title')}</h1>
          <p className="edu-welcome__sub">{t('welcome.sub')}</p>
        </div>

        <div className="edu-welcome__float edu-welcome__float--1"><BookOpen size={24} aria-hidden="true" /></div>
        <div className="edu-welcome__float edu-welcome__float--2"><GraduationCap size={24} aria-hidden="true" /></div>
        <div className="edu-welcome__float edu-welcome__float--3"><Trophy size={20} aria-hidden="true" /></div>
      </div>

      {/* Dual CTA — Equal Prominence */}
      <div className="edu-welcome__dual-cta">
        <button className="edu-welcome__option edu-welcome__option--ai" onClick={onStart} data-testid="education-ai-option">
          <div className="edu-welcome__option-icon edu-welcome__option-icon--ai">
            <Sparkles size={28} aria-hidden="true" />
          </div>
          <h2 className="edu-welcome__option-title">{t('welcome.ai_option_title')}</h2>
          <p className="edu-welcome__option-sub">{t('welcome.ai_option_sub')}</p>
          <span className="edu-welcome__option-arrow"><ArrowRight size={18} aria-hidden="true" /></span>
        </button>

        <button className="edu-welcome__option edu-welcome__option--skip" onClick={onSkip} data-testid="education-skip-option">
          <div className="edu-welcome__option-icon edu-welcome__option-icon--skip">
            <Compass size={28} aria-hidden="true" />
          </div>
          <h2 className="edu-welcome__option-title">{t('welcome.skip_option_title')}</h2>
          <p className="edu-welcome__option-sub">{t('welcome.skip_option_sub')}</p>
          <span className="edu-welcome__option-arrow"><ArrowRight size={18} aria-hidden="true" /></span>
        </button>
      </div>

      <p className="edu-welcome__helper">{t('welcome.helper_text')}</p>

      {/* How AI works */}
      <div className="edu-welcome__steps">
        <h2 className="edu-welcome__steps-title">{t('welcome.how_it_works')}</h2>
        <div className="edu-welcome__steps-grid">
          {[
            { icon: Brain, label: t('welcome.step1'), num: '01', color: '#6366f1' },
            { icon: ListChecks, label: t('welcome.step2'), num: '02', color: '#0ea5e9' },
            { icon: GraduationCap, label: t('welcome.step3'), num: '03', color: '#059669' },
          ].map(({ icon: Icon, label, num, color }) => (
            <div key={num} className="edu-welcome__step">
              <div className="edu-welcome__step-num" style={{ background: `${color}15`, color }}>{num}</div>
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
  status, institutions, enrollments, onRetake, onBrowse, onBrowseInstitutions,
  onViewInstitution, onViewCourse, onViewResults, t,
}: {
  status: EducationStatus;
  institutions: Institution[];
  enrollments: EnrollmentCard[];
  onRetake: () => void;
  onBrowse: () => void;
  onBrowseInstitutions: () => void;
  onViewInstitution: (slug: string) => void;
  onViewCourse: (slug: string) => void;
  onViewResults: () => void;
  t: TFn;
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
                    {inst.logo_url ? <img src={inst.logo_url} alt="" /> : <GraduationCap size={24} aria-hidden="true" />}
                  </div>
                  <span className="edu-inst-card__type">{t(`institutions.${inst.type}`)}</span>
                </div>
                <h3 className="edu-inst-card__name">{inst.name_uz}</h3>
                <div className="edu-inst-card__meta">
                  <span className="edu-inst-card__city">
                    <MapPin size={12} aria-hidden="true" />
                    {inst.city}
                  </span>
                  {inst.rating != null ? (
                    <span className="edu-inst-card__rating" aria-label={t('institutions.rating_label', { rating: Number(inst.rating).toFixed(1) })}>
                      <Star size={12} aria-hidden="true" />
                      {Number(inst.rating).toFixed(1)}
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
        </div>
      )}

      {/* Enrolled courses — real list */}
      {enrollments.length > 0 && (
        <div className="edu-returning__enrolled">
          <h2 className="edu-returning__section-title">
            <BookOpen size={18} aria-hidden="true" />
            {t('welcome.enrolled_courses')} ({enrollments.length})
          </h2>
          <div className="edu-returning__inst-grid" style={{ marginTop: 12 }}>
            {enrollments.map(enr => {
              const percent = enr.progress_percentage ?? 0;
              const isComplete = Boolean(enr.completed_at);
              return (
                <button
                  key={enr.enrollment_id}
                  className="edu-inst-card"
                  onClick={() => onViewCourse(enr.slug)}
                  aria-label={`${enr.title_uz} — ${t('welcome.view_course')}`}
                >
                  <div className="edu-inst-card__header">
                    <div className="edu-inst-card__logo">
                      {enr.thumbnail_url ? <img src={enr.thumbnail_url} alt="" /> : <BookOpen size={24} aria-hidden="true" />}
                    </div>
                    <span className="edu-inst-card__type">
                      {isComplete ? t('welcome.completed_label') : t('welcome.in_progress', { percent })}
                    </span>
                  </div>
                  <h3 className="edu-inst-card__name">{enr.title_uz}</h3>
                  <div className="edu-inst-card__meta">
                    {enr.instructor_name && (
                      <span className="edu-inst-card__city">
                        <Users size={12} aria-hidden="true" /> {enr.instructor_name}
                      </span>
                    )}
                    <span className="edu-inst-card__city">
                      <Clock size={12} aria-hidden="true" /> {t('courses.hours_short', { count: enr.duration_hours })}
                    </span>
                  </div>
                  <span style={{ fontSize: '.75rem', color: 'var(--edu-primary)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 2, marginTop: 6 }}>
                    {t('welcome.view_course')} <ChevronRight size={14} aria-hidden="true" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Career Path Card ──────────────────────────── */

function CareerPathCard({ path, rank, t }: { path: CareerPath; rank: number; t: TFn }) {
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
