/**
 * MyCourses — the signed-in learner's real enrolment dashboard.
 *
 * Data comes from public.get_my_enrollments (RLS-scoped to auth.uid()); there
 * is no mock list. Stats (active / completed) are derived from the real rows,
 * never fabricated. Each "continue" row opens the course by its own real slug.
 * Honest auth-gate, loading, error and empty states are all explicit. Progress
 * is shown only when the backend supplies a real progress_percentage.
 */
import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, BookOpen, GraduationCap, CheckCircle, Loader2, RefreshCw, ChevronRight } from 'lucide-react';
import { useAuth } from '@/features/auth/AuthProvider';
import * as api from './academyApi';
import type { AcademyEnrollment } from './academyApi';
import { categoryLabel, levelLabel } from './academyLabels';

interface Props {
  onBack: () => void;
  onOpenCourse: (slug: string) => void;
}

export function MyCourses({ onBack, onOpenCourse }: Props) {
  const { t } = useTranslation('academy');
  const { session } = useAuth();

  const [enrollments, setEnrollments] = useState<AcademyEnrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    if (!session) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(false);
    try {
      const data = await api.getMyEnrollments();
      setEnrollments(data);
    } catch {
      setError(true);
      setEnrollments([]);
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    void load();
  }, [load]);

  const completed = enrollments.filter((e) => Boolean(e.completed_at));
  const active = enrollments.filter((e) => !e.completed_at);

  const back = (
    <button className="acad-back" onClick={onBack}>
      <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
    </button>
  );

  // Not signed in — honest gate, no fake course list.
  if (!session) {
    return (
      <div>
        {back}
        <h1 className="acad-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>
          {t('my_courses.title')}
        </h1>
        <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
          <GraduationCap size={40} aria-hidden="true" style={{ color: '#d1d5db', margin: '0 auto 0.75rem' }} />
          <p style={{ color: '#4b5563', fontSize: '0.88rem' }}>{t('my_courses.sign_in_required')}</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {back}
      <h1 className="acad-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>
        {t('my_courses.title')}
      </h1>

      {/* Honest derived stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <div style={{ background: 'white', borderRadius: '12px', padding: '0.6rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
          <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#047857' }} aria-live="polite">
            {loading ? '—' : active.length}
          </div>
          <div style={{ fontSize: '0.62rem', color: '#4b5563' }}>{t('my_courses.stat_active')}</div>
        </div>
        <div style={{ background: 'white', borderRadius: '12px', padding: '0.6rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
          <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#10b981' }} aria-live="polite">
            {loading ? '—' : completed.length}
          </div>
          <div style={{ fontSize: '0.62rem', color: '#4b5563' }}>{t('my_courses.stat_completed')}</div>
        </div>
      </div>

      <div aria-live="polite" aria-busy={loading}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem 0' }}>
            <Loader2 className="acad-spin" size={32} aria-label={t('common.loading')} style={{ color: '#047857' }} />
          </div>
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
            <BookOpen size={40} aria-hidden="true" style={{ color: '#d1d5db', margin: '0 auto 0.75rem' }} />
            <p style={{ color: '#4b5563', marginBottom: '1rem', fontSize: '0.88rem' }}>{t('my_courses.error')}</p>
            <button className="acad-btn acad-btn-outline" onClick={load}>
              <RefreshCw size={16} aria-hidden="true" /> {t('common.retry')}
            </button>
          </div>
        ) : enrollments.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
            <BookOpen size={40} aria-hidden="true" style={{ color: '#d1d5db', margin: '0 auto 0.75rem' }} />
            <p style={{ color: '#4b5563', fontSize: '0.88rem' }}>{t('my_courses.empty')}</p>
          </div>
        ) : (
          <>
            {active.length > 0 && (
              <div className="acad-section">
                <h2 className="acad-section-title" style={{ fontSize: '0.95rem' }}>{t('my_courses.in_progress')}</h2>
                {active.map((e) => (
                  <button
                    key={e.enrollment_id}
                    onClick={() => onOpenCourse(e.slug)}
                    aria-label={e.title_uz}
                    style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', width: '100%', background: 'white', borderRadius: '14px', padding: '0.85rem 1rem', border: '1.5px solid #f3f4f6', marginBottom: '0.5rem', cursor: 'pointer', textAlign: 'left', minHeight: 44 }}
                  >
                    <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--acad-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      {e.thumbnail_url ? (
                        <img src={e.thumbnail_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 12 }} />
                      ) : (
                        <BookOpen size={20} aria-hidden="true" style={{ color: 'white' }} />
                      )}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#111827' }}>{e.title_uz}</div>
                      {typeof e.progress_percentage === 'number' ? (
                        <>
                          <div className="acad-progress" style={{ marginTop: '0.25rem', marginBottom: '0.15rem' }}>
                            <div className="acad-progress-bar" style={{ width: `${Math.max(0, Math.min(100, e.progress_percentage))}%` }} />
                          </div>
                          <div style={{ fontSize: '0.68rem', color: '#6b7280' }}>
                            {t('my_courses.percent_complete', { percent: Math.round(e.progress_percentage) })}
                          </div>
                        </>
                      ) : (
                        <div style={{ fontSize: '0.68rem', color: '#6b7280', marginTop: '0.2rem' }}>
                          {categoryLabel(t, e.category)} · {levelLabel(t, e.level)}
                        </div>
                      )}
                    </div>
                    <ChevronRight size={18} aria-hidden="true" style={{ color: '#059669', flexShrink: 0 }} />
                  </button>
                ))}
              </div>
            )}

            {completed.length > 0 && (
              <div className="acad-section">
                <h2 className="acad-section-title" style={{ fontSize: '0.95rem' }}>{t('my_courses.completed')}</h2>
                {completed.map((e) => (
                  <button
                    key={e.enrollment_id}
                    onClick={() => onOpenCourse(e.slug)}
                    aria-label={e.title_uz}
                    style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', width: '100%', background: 'white', borderRadius: '14px', padding: '0.85rem 1rem', border: '1.5px solid #a7f3d0', marginBottom: '0.5rem', cursor: 'pointer', textAlign: 'left', minHeight: 44 }}
                  >
                    <div style={{ width: 44, height: 44, borderRadius: 12, background: '#d1fae5', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <CheckCircle size={20} aria-hidden="true" style={{ color: '#059669' }} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#111827' }}>{e.title_uz}</div>
                      <div style={{ fontSize: '0.68rem', color: '#059669' }}>{t('my_courses.completed_label')}</div>
                    </div>
                    <ChevronRight size={18} aria-hidden="true" style={{ color: '#059669', flexShrink: 0 }} />
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
