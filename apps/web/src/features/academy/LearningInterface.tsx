/**
 * LearningInterface — enrolment-gated learning surface.
 *
 * Honesty is the whole point of this rewrite. The previous version faked a
 * video player, a fixed timecode, a progress bar and a hardcoded module/lesson
 * tree. None of that is backed by real data today:
 *   - There is no `edu_lessons` public bridge, so lesson content and per-lesson
 *     progress cannot be loaded or written (feature-detected via
 *     api.hasLessonBridge()). We show an honest "lesson content being prepared"
 *     state instead of a fake player.
 *   - The course's own `lessons` field from get_course_by_slug is null today,
 *     so we render the real syllabus only if/when it arrives.
 *
 * What IS real:
 *   - The screen is gated on a real enrolment (public.get_my_enrollments).
 *   - "Mark lesson complete" persists the learner's intent as a real
 *     notifications row (api.recordLessonIntent) scoped to auth.uid(), and tells
 *     the user plainly that full progress tracking is pending the bridge.
 */
import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowLeft, BookOpen, Loader2, RefreshCw, CheckCircle, Info, Clock } from 'lucide-react';
import { useAuth } from '@/features/auth/AuthProvider';
import * as api from './academyApi';
import { localizedTitle } from './academyApi';
import type { AcademyCourseDetail } from './academyApi';

interface Props {
  courseSlug: string | null;
  onBack: () => void;
  onBrowse: () => void;
  onOpenCourse: (slug: string) => void;
}

export function LearningInterface({ courseSlug, onBack, onBrowse, onOpenCourse }: Props) {
  const { t, i18n } = useTranslation('academy');
  const lang = i18n.language;
  const { user, session } = useAuth();

  const [course, setCourse] = useState<AcademyCourseDetail | null>(null);
  const [enrolled, setEnrolled] = useState<boolean | null>(null);
  const [hasBridge, setHasBridge] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [marking, setMarking] = useState(false);
  const [intentRecorded, setIntentRecorded] = useState(false);

  const load = useCallback(async () => {
    if (!courseSlug) {
      setLoading(false);
      setCourse(null);
      return;
    }
    setLoading(true);
    setError(false);
    try {
      const [detail, bridge, enrollments] = await Promise.all([
        api.getCourseBySlug(courseSlug),
        api.hasLessonBridge(),
        session ? api.getMyEnrollments() : Promise.resolve([]),
      ]);
      setCourse(detail);
      setHasBridge(bridge);
      setEnrolled(
        session ? enrollments.some((e) => e.slug === courseSlug || e.course_id === detail?.id) : false,
      );
    } catch {
      setError(true);
      setCourse(null);
    } finally {
      setLoading(false);
    }
  }, [courseSlug, session]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleMarkComplete = useCallback(async () => {
    if (!course || !user) return;
    setMarking(true);
    try {
      await api.recordLessonIntent({
        userId: user.id,
        courseSlug: course.slug,
        courseTitle: localizedTitle(course, lang) || course.slug,
        lessonTitle: t('learn.intent_lesson_label'),
      });
      setIntentRecorded(true);
      toast.success(t('learn.intent_recorded'));
    } catch {
      toast.error(t('learn.intent_error'));
    } finally {
      setMarking(false);
    }
  }, [course, user, lang, t]);

  const back = (
    <button className="acad-back" onClick={onBack}>
      <ArrowLeft size={16} aria-hidden="true" /> {t('learn.back_to_course')}
    </button>
  );

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem 0' }} aria-busy="true">
        <Loader2 className="acad-spin" size={32} aria-label={t('common.loading')} style={{ color: '#047857' }} />
      </div>
    );
  }

  if (error || !course) {
    return (
      <div>
        {back}
        <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
          <BookOpen size={40} aria-hidden="true" style={{ color: '#d1d5db', margin: '0 auto 0.75rem' }} />
          <p style={{ color: '#4b5563', marginBottom: '1rem', fontSize: '0.88rem' }}>
            {error ? t('learn.error') : t('detail.not_found')}
          </p>
          {error ? (
            <button className="acad-btn acad-btn-outline" onClick={load}>
              <RefreshCw size={16} aria-hidden="true" /> {t('common.retry')}
            </button>
          ) : (
            <button className="acad-btn acad-btn-outline" onClick={onBrowse}>
              <BookOpen size={16} aria-hidden="true" /> {t('learn.browse_catalog')}
            </button>
          )}
        </div>
      </div>
    );
  }

  const title = localizedTitle(course, lang) || course.slug;

  // Enrolment gate — honest, never fabricated access.
  if (!session || enrolled === false) {
    return (
      <div>
        {back}
        <h1 className="acad-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.75rem' }}>{title}</h1>
        <div style={{ background: '#fffbeb', border: '1.5px solid #fde68a', borderRadius: 14, padding: '1.5rem', textAlign: 'center' }}>
          <Info size={32} aria-hidden="true" style={{ color: '#d97706', margin: '0 auto 0.5rem' }} />
          <p style={{ fontWeight: 700, fontSize: '0.92rem', color: '#92400e', marginBottom: '0.25rem' }}>
            {t('learn.gate_title')}
          </p>
          <p style={{ fontSize: '0.82rem', color: '#92400e', lineHeight: 1.5, marginBottom: '1rem' }}>
            {session ? t('learn.gate_not_enrolled') : t('learn.gate_sign_in')}
          </p>
          <button className="acad-btn acad-btn-primary" onClick={() => onOpenCourse(course.slug)}>
            <BookOpen size={16} aria-hidden="true" /> {t('learn.go_to_course')}
          </button>
        </div>
      </div>
    );
  }

  const lessons = course.lessons ?? [];

  return (
    <div>
      {back}
      <h1 className="acad-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.75rem' }}>{title}</h1>

      {/* Enrolled confirmation */}
      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', background: '#d1fae5', borderRadius: 10, padding: '0.6rem 0.85rem', marginBottom: '1rem' }}>
        <CheckCircle size={18} aria-hidden="true" style={{ color: '#059669' }} />
        <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#065f46' }}>{t('learn.enrolled')}</span>
      </div>

      {/* Syllabus / lesson content — honest pending state */}
      {hasBridge && lessons.length > 0 ? (
        <div className="acad-section">
          <h2 className="acad-section-title" style={{ fontSize: '0.95rem' }}>{t('learn.lessons_title')}</h2>
          <ol style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {lessons.map((lesson, i) => (
              <li key={lesson.id} style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', background: 'white', borderRadius: 12, padding: '0.7rem 0.85rem', border: '1.5px solid #f3f4f6', marginBottom: '0.4rem' }}>
                <span style={{ width: 28, height: 28, borderRadius: '50%', background: '#f3f4f6', color: '#374151', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.78rem', fontWeight: 600, flexShrink: 0 }}>{i + 1}</span>
                <span style={{ flex: 1, fontSize: '0.85rem', fontWeight: 600, color: '#111827' }}>{lesson.title}</span>
                {lesson.duration_minutes > 0 && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: '0.72rem', color: '#6b7280' }}>
                    <Clock size={12} aria-hidden="true" />
                    {t('detail.lesson_minutes', { minutes: lesson.duration_minutes })}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </div>
      ) : (
        <div style={{ background: '#fffbeb', border: '1.5px solid #fde68a', borderRadius: 14, padding: '1.5rem', textAlign: 'center', marginBottom: '1.25rem' }}>
          <BookOpen size={36} aria-hidden="true" style={{ color: '#d97706', margin: '0 auto 0.5rem' }} />
          <p style={{ fontWeight: 700, fontSize: '0.92rem', color: '#92400e', marginBottom: '0.25rem' }}>
            {t('learn.pending_title')}
          </p>
          <p style={{ fontSize: '0.82rem', color: '#92400e', lineHeight: 1.5 }}>
            {t('learn.pending_body')}
          </p>
        </div>
      )}

      {/* Mark-complete intent — real notifications row, honest about tracking */}
      <div style={{ background: 'white', borderRadius: 14, padding: '1rem', border: '1.5px solid #f3f4f6' }}>
        <p style={{ fontSize: '0.8rem', color: '#4b5563', lineHeight: 1.5, marginBottom: '0.75rem', display: 'flex', gap: '0.4rem' }}>
          <Info size={16} aria-hidden="true" style={{ color: '#047857', flexShrink: 0, marginTop: 1 }} />
          <span>{t('learn.tracking_note')}</span>
        </p>
        {intentRecorded ? (
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', color: '#065f46', background: '#d1fae5', borderRadius: 10, padding: '0.6rem 0.85rem' }} role="status">
            <CheckCircle size={18} aria-hidden="true" />
            <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{t('learn.intent_recorded')}</span>
          </div>
        ) : (
          <button className="acad-btn acad-btn-primary" style={{ width: '100%' }} onClick={handleMarkComplete} disabled={marking}>
            {marking ? <Loader2 className="acad-spin" size={16} aria-hidden="true" /> : <CheckCircle size={16} aria-hidden="true" />}
            {t('learn.mark_complete')}
          </button>
        )}
      </div>
    </div>
  );
}
