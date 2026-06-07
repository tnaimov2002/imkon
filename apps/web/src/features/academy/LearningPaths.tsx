/**
 * LearningPaths — honest, catalogue-backed guided paths.
 *
 * There is no dedicated learning-paths table today, so rather than fabricate ten
 * paths with invented course/hour/student counts, a "path" here is an honest
 * grouping of the REAL catalogue by category. For each category we load the real
 * courses (public.list_courses) and show the true count and total hours. The
 * "Start" action enrols the signed-in user in the FIRST real course of that
 * category (public.enroll_in_course) and then opens it — exactly as the mission
 * requires ("learning-path Start → enroll first real course"). No metric on this
 * screen is invented.
 */
import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowLeft, Map, BookOpen, Clock, Loader2, RefreshCw, Play } from 'lucide-react';
import { useAuth } from '@/features/auth/AuthProvider';
import * as api from './academyApi';
import { localizedTitle } from './academyApi';
import type { AcademyCourse } from './academyApi';
import { categoryLabel } from './academyLabels';

interface Props {
  onBack: () => void;
  onOpenCourse: (slug: string) => void;
  onGoCatalog: () => void;
  onStartLearning: (slug: string) => void;
}

const PATH_CATEGORIES = ['IT', 'Design', 'Business', 'Languages', 'Crafts', 'Career'];

interface PathGroup {
  category: string;
  courses: AcademyCourse[];
  totalHours: number;
}

export function LearningPaths({ onBack, onOpenCourse, onGoCatalog, onStartLearning }: Props) {
  const { t, i18n } = useTranslation('academy');
  const lang = i18n.language;
  const { session } = useAuth();

  const [groups, setGroups] = useState<PathGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [startingCategory, setStartingCategory] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const results = await Promise.all(
        PATH_CATEGORIES.map((category) => api.listCourses({ category, limit: 50 })),
      );
      const built: PathGroup[] = PATH_CATEGORIES.map((category, i) => {
        const courses = results[i] ?? [];
        return {
          category,
          courses,
          totalHours: courses.reduce((sum, c) => sum + (c.duration_hours || 0), 0),
        };
      }).filter((g) => g.courses.length > 0);
      setGroups(built);
    } catch {
      setError(true);
      setGroups([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleStart = useCallback(async (group: PathGroup) => {
    const first = group.courses[0];
    if (!first) return;
    if (!session) {
      toast.error(t('paths.sign_in_required'));
      return;
    }
    setStartingCategory(group.category);
    try {
      const result = await api.enrollInCourse(first.id);
      toast.success(
        result.status === 'already_enrolled' ? t('paths.already_started') : t('paths.start_success'),
      );
      onStartLearning(first.slug);
    } catch {
      toast.error(t('paths.start_error'));
    } finally {
      setStartingCategory(null);
    }
  }, [session, t, onStartLearning]);

  return (
    <div>
      <button className="acad-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>
      <h1 className="acad-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>{t('paths.title')}</h1>
      <p style={{ color: '#4b5563', fontSize: '0.82rem', marginBottom: '1.5rem' }}>{t('paths.subtitle')}</p>

      <div aria-live="polite" aria-busy={loading}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem 0' }}>
            <Loader2 className="acad-spin" size={32} aria-label={t('common.loading')} style={{ color: '#047857' }} />
          </div>
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
            <Map size={40} aria-hidden="true" style={{ color: '#d1d5db', margin: '0 auto 0.75rem' }} />
            <p style={{ color: '#4b5563', marginBottom: '1rem', fontSize: '0.88rem' }}>{t('paths.error')}</p>
            <button className="acad-btn acad-btn-outline" onClick={load}>
              <RefreshCw size={16} aria-hidden="true" /> {t('common.retry')}
            </button>
          </div>
        ) : groups.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
            <Map size={40} aria-hidden="true" style={{ color: '#d1d5db', margin: '0 auto 0.75rem' }} />
            <p style={{ color: '#4b5563', fontSize: '0.88rem', marginBottom: '1rem' }}>{t('paths.empty')}</p>
            <button className="acad-btn acad-btn-outline" onClick={onGoCatalog}>
              <BookOpen size={16} aria-hidden="true" /> {t('paths.browse_catalog')}
            </button>
          </div>
        ) : (
          groups.map((g) => {
            const first = g.courses[0];
            return (
              <div key={g.category} style={{ background: 'white', borderRadius: '16px', padding: '1rem', border: '1.5px solid #f3f4f6', marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                  <div style={{ width: 48, height: 48, borderRadius: 14, background: 'var(--acad-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Map size={22} aria-hidden="true" style={{ color: 'white' }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#111827', marginBottom: '0.1rem' }}>
                      {categoryLabel(t, g.category)}
                    </div>
                    <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', fontSize: '0.72rem', color: '#4b5563', marginBottom: '0.4rem' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                        <BookOpen size={12} aria-hidden="true" /> {t('paths.course_count', { count: g.courses.length })}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                        <Clock size={12} aria-hidden="true" /> {t('common.hours', { count: g.totalHours })}
                      </span>
                    </div>
                    {first && (
                      <div style={{ fontSize: '0.74rem', color: '#6b7280' }}>
                        {t('paths.starts_with', { course: localizedTitle(first, lang) || first.slug })}
                      </div>
                    )}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
                  <button
                    className="acad-btn acad-btn-primary"
                    style={{ fontSize: '0.75rem', padding: '0.35rem 0.85rem' }}
                    onClick={() => handleStart(g)}
                    disabled={startingCategory === g.category}
                  >
                    {startingCategory === g.category
                      ? <Loader2 className="acad-spin" size={14} aria-hidden="true" />
                      : <Play size={14} aria-hidden="true" />}
                    {t('paths.start')}
                  </button>
                  {first && (
                    <button
                      className="acad-btn acad-btn-outline"
                      style={{ fontSize: '0.75rem', padding: '0.35rem 0.85rem' }}
                      onClick={() => onOpenCourse(first.slug)}
                    >
                      {t('paths.view_first')}
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
