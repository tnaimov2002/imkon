/**
 * CourseDetail — full course page for the selected slug.
 *
 * The course is loaded from public.get_course_by_slug using the slug the user
 * navigated with (previously ignored). Enrolment goes through the real
 * public.enroll_in_course RPC behind a confirmation Dialog, and bookmarking
 * through public.toggle_education_bookmark. Tabs use the WAI-ARIA tabs pattern.
 *
 * Honesty: the lesson/syllabus tab shows real lessons only when the backend
 * provides them. There is no `edu_lessons` bridge today, so the syllabus is
 * presented as "being prepared" rather than fabricated module/lesson lists.
 */
import { useState, useEffect, useCallback, useRef, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  ArrowLeft, Play, BookOpen, Award, Users, Clock, Loader2, RefreshCw,
  Bookmark, CheckCircle, ShieldCheck,
} from 'lucide-react';
import { Dialog, useDialog } from '@/components/ui/Dialog';
import { useAuth } from '@/features/auth/AuthProvider';
import * as api from './academyApi';
import { localizedTitle } from './academyApi';
import type { AcademyCourseDetail } from './academyApi';
import { levelLabel, categoryLabel, accessibilityLabel, ACCESSIBILITY_EMOJI } from './academyLabels';

interface Props {
  courseSlug: string | null;
  onBack: () => void;
  onStartLearning: (slug: string) => void;
}

const TAB_IDS = ['overview', 'syllabus', 'accessibility'] as const;
type TabId = (typeof TAB_IDS)[number];

export function CourseDetail({ courseSlug, onBack, onStartLearning }: Props) {
  const { t, i18n } = useTranslation('academy');
  const lang = i18n.language;
  const { user, session } = useAuth();
  const enrollDialog = useDialog();

  const [course, setCourse] = useState<AcademyCourseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [enrolled, setEnrolled] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [bookmarkBusy, setBookmarkBusy] = useState(false);
  const [tab, setTab] = useState<TabId>('overview');
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const load = useCallback(async () => {
    if (!courseSlug) {
      setLoading(false);
      setCourse(null);
      return;
    }
    setLoading(true);
    setError(false);
    try {
      const data = await api.getCourseBySlug(courseSlug);
      setCourse(data);
    } catch {
      setError(true);
      setCourse(null);
    } finally {
      setLoading(false);
    }
  }, [courseSlug]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleEnroll = useCallback(async () => {
    if (!course) return;
    if (!session) {
      toast.error(t('detail.sign_in_required'));
      return;
    }
    setEnrolling(true);
    try {
      const result = await api.enrollInCourse(course.id);
      setEnrolled(true);
      enrollDialog.close();
      if (result.status === 'already_enrolled') {
        toast.info(t('detail.already_enrolled'));
      } else {
        toast.success(t('detail.enroll_success'));
      }
    } catch {
      toast.error(t('detail.enroll_error'));
    } finally {
      setEnrolling(false);
    }
  }, [course, session, enrollDialog, t]);

  const handleToggleBookmark = useCallback(async () => {
    if (!course) return;
    if (!session) {
      toast.error(t('detail.sign_in_required'));
      return;
    }
    const previous = bookmarked;
    setBookmarked(!previous);
    setBookmarkBusy(true);
    try {
      const result = await api.toggleBookmark(course.id);
      setBookmarked(result.saved);
      toast.success(result.saved ? t('detail.bookmark_saved') : t('detail.bookmark_removed'));
    } catch {
      setBookmarked(previous);
      toast.error(t('detail.bookmark_error'));
    } finally {
      setBookmarkBusy(false);
    }
  }, [course, session, bookmarked, t]);

  const handleTabKey = useCallback((e: KeyboardEvent, index: number) => {
    let nextIndex = index;
    if (e.key === 'ArrowRight') nextIndex = (index + 1) % TAB_IDS.length;
    else if (e.key === 'ArrowLeft') nextIndex = (index - 1 + TAB_IDS.length) % TAB_IDS.length;
    else if (e.key === 'Home') nextIndex = 0;
    else if (e.key === 'End') nextIndex = TAB_IDS.length - 1;
    else return;
    e.preventDefault();
    const nextId = TAB_IDS[nextIndex];
    if (nextId) {
      setTab(nextId);
      tabRefs.current[nextId]?.focus();
    }
  }, []);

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
        <button className="acad-back" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" /> {t('detail.back_to_catalog')}
        </button>
        <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
          <BookOpen size={40} aria-hidden="true" style={{ color: '#d1d5db', margin: '0 auto 0.75rem' }} />
          <h2 style={{ fontWeight: 700, fontSize: '1rem', color: '#111827' }}>
            {error ? t('detail.error_title') : t('detail.not_found')}
          </h2>
          {error && (
            <button className="acad-btn acad-btn-outline" style={{ marginTop: '1rem' }} onClick={load}>
              <RefreshCw size={16} aria-hidden="true" /> {t('common.retry')}
            </button>
          )}
        </div>
      </div>
    );
  }

  const title = localizedTitle(course, lang) || course.slug;
  const features = course.accessibility_features ?? [];

  return (
    <div>
      {enrolled && <p className="sr-only" role="status">{t('detail.enroll_success')}</p>}

      <button className="acad-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('detail.back_to_catalog')}
      </button>

      {/* Hero */}
      <div style={{ background: 'var(--acad-gradient-hero)', borderRadius: '20px', padding: '2rem', color: 'white', marginBottom: '1.5rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.6rem' }}>
          <span className="acad-badge acad-badge-green">{categoryLabel(t, course.category)}</span>
          <span className={`acad-badge ${course.is_free_for_pwd ? 'acad-badge-free' : 'acad-badge-premium'}`}>
            {course.is_free_for_pwd ? t('detail.free_badge') : t('common.premium')}
          </span>
        </div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>{title}</h1>
        {course.description_uz && (
          <p style={{ fontSize: '0.88rem', opacity: 0.92, marginBottom: '1rem', maxWidth: 620, lineHeight: 1.5 }}>
            {course.description_uz}
          </p>
        )}
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', fontSize: '0.82rem', marginBottom: '1rem', alignItems: 'center' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Clock size={14} aria-hidden="true" /> {t('common.hours', { count: course.duration_hours })}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Users size={14} aria-hidden="true" /> {t('common.learners', { count: course.enrolled_count })}
          </span>
          {course.instructor_name && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Users size={14} aria-hidden="true" /> {course.instructor_name}
            </span>
          )}
          {course.rating != null && (
            <span className="acad-star" aria-label={t('common.rating', { rating: Number(course.rating).toFixed(1) })}>
              <span aria-hidden="true">★ {Number(course.rating).toFixed(1)}</span>
            </span>
          )}
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {enrolled ? (
            <>
              <button className="acad-btn" style={{ background: 'white', color: '#047857' }} onClick={() => onStartLearning(course.slug)}>
                <Play size={16} aria-hidden="true" /> {t('detail.continue_learning')}
              </button>
              <span className="acad-btn" style={{ background: 'rgba(16,185,129,0.25)', color: 'white', cursor: 'default' }}>
                <CheckCircle size={16} aria-hidden="true" /> {t('detail.enrolled')}
              </span>
            </>
          ) : (
            <button className="acad-btn" style={{ background: 'white', color: '#047857' }} onClick={enrollDialog.open}>
              <BookOpen size={16} aria-hidden="true" /> {t('detail.start_learning')}
            </button>
          )}
          <button
            type="button"
            className="acad-btn"
            onClick={handleToggleBookmark}
            disabled={bookmarkBusy}
            aria-pressed={bookmarked}
            style={{ background: 'transparent', color: 'white', border: '1.5px solid rgba(255,255,255,0.4)' }}
          >
            <Bookmark size={16} aria-hidden="true" fill={bookmarked ? 'currentColor' : 'none'} />
            {bookmarked ? t('detail.bookmark_remove') : t('detail.bookmark_add')}
          </button>
        </div>
      </div>

      {/* Tabs (WAI-ARIA tabs pattern) */}
      <div className="acad-tabs" role="tablist" aria-label={t('detail.tabs_label')}>
        {TAB_IDS.map((id, index) => {
          const active = tab === id;
          return (
            <button
              key={id}
              id={`acad-tab-${id}`}
              ref={(el) => { tabRefs.current[id] = el; }}
              role="tab"
              aria-selected={active}
              aria-controls={`acad-panel-${id}`}
              tabIndex={active ? 0 : -1}
              className={`acad-tab ${active ? 'acad-tab-active' : ''}`}
              onClick={() => setTab(id)}
              onKeyDown={(e) => handleTabKey(e, index)}
            >
              {t(`detail.tab_${id}`)}
            </button>
          );
        })}
      </div>

      {/* Overview */}
      {tab === 'overview' && (
        <div id="acad-panel-overview" role="tabpanel" aria-labelledby="acad-tab-overview" tabIndex={0}>
          <div className="acad-section">
            <h3 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.5rem' }}>{t('detail.about_title')}</h3>
            <p style={{ fontSize: '0.85rem', color: '#374151', lineHeight: 1.55 }}>
              {course.description_uz || t('detail.no_description')}
            </p>
          </div>
          {course.certification_authority && (
            <div className="acad-section" style={{ background: 'white', borderRadius: 14, padding: '1rem', border: '1.5px solid #f3f4f6', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <Award size={28} aria-hidden="true" style={{ color: '#d97706', flexShrink: 0 }} />
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{t('detail.certificate_title')}</div>
                <div style={{ fontSize: '0.78rem', color: '#4b5563' }}>
                  {t('detail.certificate_by', { authority: course.certification_authority })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Syllabus — honest pending state when no lesson bridge */}
      {tab === 'syllabus' && (
        <div id="acad-panel-syllabus" role="tabpanel" aria-labelledby="acad-tab-syllabus" tabIndex={0}>
          {course.lessons && course.lessons.length > 0 ? (
            <ol style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {course.lessons.map((lesson, i) => (
                <li key={lesson.id} style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', background: 'white', borderRadius: 12, padding: '0.7rem 0.85rem', border: '1.5px solid #f3f4f6', marginBottom: '0.4rem' }}>
                  <span style={{ width: 28, height: 28, borderRadius: '50%', background: '#f3f4f6', color: '#374151', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.78rem', fontWeight: 600, flexShrink: 0 }}>{i + 1}</span>
                  <span style={{ flex: 1, fontSize: '0.85rem', fontWeight: 600, color: '#111827' }}>{lesson.title}</span>
                  {lesson.duration_minutes > 0 && (
                    <span style={{ fontSize: '0.72rem', color: '#6b7280' }}>{t('detail.lesson_minutes', { minutes: lesson.duration_minutes })}</span>
                  )}
                </li>
              ))}
            </ol>
          ) : (
            <div style={{ background: '#fffbeb', border: '1.5px solid #fde68a', borderRadius: 14, padding: '1.25rem', textAlign: 'center' }}>
              <BookOpen size={32} aria-hidden="true" style={{ color: '#d97706', margin: '0 auto 0.5rem' }} />
              <p style={{ fontWeight: 700, fontSize: '0.9rem', color: '#92400e', marginBottom: '0.25rem' }}>{t('detail.syllabus_pending_title')}</p>
              <p style={{ fontSize: '0.8rem', color: '#92400e', lineHeight: 1.5 }}>{t('detail.syllabus_pending_body')}</p>
            </div>
          )}
        </div>
      )}

      {/* Accessibility */}
      {tab === 'accessibility' && (
        <div id="acad-panel-accessibility" role="tabpanel" aria-labelledby="acad-tab-accessibility" tabIndex={0}>
          {features.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.5rem' }}>
              {features.map((f) => (
                <div key={f} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', background: '#f5f3ff', borderRadius: 10, padding: '0.6rem 0.75rem' }}>
                  <span aria-hidden="true" style={{ fontSize: '1.05rem' }}>{ACCESSIBILITY_EMOJI[f] ?? '♿'}</span>
                  <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#5b21b6' }}>{accessibilityLabel(t, f)}</span>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: '0.85rem', color: '#4b5563', display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
              <ShieldCheck size={16} aria-hidden="true" style={{ color: '#047857' }} />
              {t('detail.accessibility_none')}
            </p>
          )}
        </div>
      )}

      {/* Enroll confirmation Dialog */}
      <Dialog isOpen={enrollDialog.isOpen} onClose={enrollDialog.close} title={t('detail.enroll_dialog_title')} size="md">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ background: '#ecfdf5', borderRadius: 12, padding: '0.85rem' }}>
            <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#065f46' }}>{title}</div>
            <div style={{ fontSize: '0.78rem', color: '#047857', marginTop: '0.2rem' }}>
              {t('common.hours', { count: course.duration_hours })} · {levelLabel(t, course.level)}
            </div>
          </div>
          {course.is_free_for_pwd && (
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', color: '#065f46', background: '#d1fae5', borderRadius: 10, padding: '0.6rem 0.75rem' }}>
              <CheckCircle size={18} aria-hidden="true" />
              <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{t('detail.free_for_you')}</span>
            </div>
          )}
          {!session && (
            <div style={{ color: '#92400e', background: '#fffbeb', borderRadius: 10, padding: '0.6rem 0.75rem', fontSize: '0.82rem', fontWeight: 600 }}>
              {t('detail.sign_in_required')}
            </div>
          )}
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="acad-btn acad-btn-primary" style={{ flex: 1 }} onClick={handleEnroll} disabled={enrolling || !session}>
              {enrolling ? <Loader2 className="acad-spin" size={16} aria-hidden="true" /> : <BookOpen size={16} aria-hidden="true" />}
              {t('detail.enroll_confirm')}
            </button>
            <button className="acad-btn acad-btn-outline" style={{ flex: 1 }} onClick={enrollDialog.close}>
              {t('common.cancel')}
            </button>
          </div>
          {!session && <span className="sr-only" aria-hidden="false">{user ? '' : ''}</span>}
        </div>
      </Dialog>
    </div>
  );
}
