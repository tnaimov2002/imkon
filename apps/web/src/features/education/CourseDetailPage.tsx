/**
 * CourseDetailPage — Full course detail with lessons, accessibility, enrollment.
 * Data + enrollment go through the deployed public RPCs via educationApi.
 */
import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  BookOpen, Clock, Award, ArrowLeft, Users, Play, CheckCircle,
  Shield, Loader2, RefreshCw, Bookmark,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Dialog, useDialog } from '@/components/ui/Dialog';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { useAuth } from '@/features/auth/AuthProvider';
import * as api from './educationApi';

interface CourseDetail {
  id: string;
  title_uz: string;
  title_ru: string | null;
  description_uz: string | null;
  slug: string;
  category: string;
  level: string;
  duration_hours: number;
  thumbnail_url: string | null;
  preview_video_url: string | null;
  accessibility_features: string[] | null;
  suitable_for_disabilities: string[] | null;
  is_free_for_pwd: boolean;
  certification_authority: string | null;
  price_uzs: number | null;
  instructor_name: string | null;
  instructor_avatar: string | null;
  enrolled_count: number;
  lessons: Array<{
    id: string;
    title: string;
    duration_minutes: number;
    order_index: number;
  }> | null;
}

/** Emoji is decorative; the translated label carries meaning. */
const ACCESSIBILITY_EMOJI: Record<string, string> = {
  sign_language: '🤟',
  audio_description: '🔊',
  transcript: '📄',
  high_contrast: '🎨',
  simple_language: '📖',
};

const LEVEL_COLOR: Record<string, string> = {
  beginner: 'bg-green-100 text-green-800',
  intermediate: 'bg-amber-100 text-amber-800',
  advanced: 'bg-blue-100 text-blue-800',
};

export function CourseDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t } = useTranslation('education');
  const { session } = useAuth();
  const enrollDialog = useDialog();

  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [enrolled, setEnrolled] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [bookmarkBusy, setBookmarkBusy] = useState(false);

  const levelLabel = (level: string): string => {
    const map: Record<string, string> = {
      beginner: t('course_detail.level_beginner'),
      intermediate: t('course_detail.level_intermediate'),
      advanced: t('course_detail.level_advanced'),
    };
    return map[level] ?? level;
  };

  const accessibilityLabel = (feat: string): string => {
    const map: Record<string, string> = {
      sign_language: t('course_detail.acc_sign_language'),
      audio_description: t('course_detail.acc_audio_description'),
      transcript: t('course_detail.acc_transcript'),
      high_contrast: t('course_detail.acc_high_contrast'),
      simple_language: t('course_detail.acc_simple_language'),
    };
    return map[feat] ?? feat;
  };

  const load = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    setError(false);
    try {
      const data = await api.getCourseBySlug(slug);
      setCourse((data as CourseDetail) ?? null);
    } catch {
      setError(true);
      setCourse(null);
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!slug) return;
      setLoading(true);
      setError(false);
      try {
        const data = await api.getCourseBySlug(slug);
        if (!cancelled) setCourse((data as CourseDetail) ?? null);
      } catch {
        if (!cancelled) { setError(true); setCourse(null); }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [slug]);

  const handleToggleBookmark = useCallback(async () => {
    if (!course) return;
    if (!session) {
      toast.error(t('course_detail.sign_in_required'));
      return;
    }
    // Optimistic update with rollback on failure.
    const previous = bookmarked;
    setBookmarked(!previous);
    setBookmarkBusy(true);
    try {
      const result = await api.toggleBookmark('course', course.id);
      setBookmarked(result.saved);
      toast.success(result.saved ? t('bookmark.saved') : t('bookmark.unsaved'));
    } catch {
      setBookmarked(previous); // rollback
      toast.error(t('bookmark.error'));
    } finally {
      setBookmarkBusy(false);
    }
  }, [course, session, bookmarked, t]);

  const handleEnroll = useCallback(async () => {
    if (!course) return;
    if (!session) {
      toast.error(t('course_detail.sign_in_required'));
      return;
    }
    setEnrolling(true);
    try {
      const result = await api.enrollInCourse(course.id);
      setEnrolled(true);
      enrollDialog.close();
      if (result.status === 'already_enrolled') {
        toast.info(t('course_detail.already_enrolled'));
      } else {
        toast.success(t('course_detail.enroll_success'));
      }
    } catch {
      toast.error(t('course_detail.enroll_error'));
    } finally {
      setEnrolling(false);
    }
  }, [course, session, enrollDialog, t]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20" aria-busy="true">
        <Loader2 className="h-8 w-8 text-[#0050b3] animate-spin" aria-label={t('courses.loading')} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20">
        <BookOpen className="h-12 w-12 mx-auto text-gray-300 mb-4" aria-hidden="true" />
        <h2 className="text-lg font-semibold text-gray-900">{t('course_detail.error_title')}</h2>
        <div className="flex items-center justify-center gap-3 mt-4">
          <Button variant="outline" onClick={load}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            {t('course_detail.retry')}
          </Button>
          <Link to="/dashboard/education">
            <Button variant="ghost">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {t('course_detail.back_to_list')}
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="text-center py-20">
        <BookOpen className="h-12 w-12 mx-auto text-gray-300 mb-4" aria-hidden="true" />
        <h2 className="text-lg font-semibold text-gray-900">{t('course_detail.not_found_title')}</h2>
        <p className="text-gray-500 mt-1">{t('course_detail.not_found_body')}</p>
        <Link to="/dashboard/education">
          <Button variant="outline" className="mt-4">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {t('course_detail.back_to_list')}
          </Button>
        </Link>
      </div>
    );
  }

  const totalLessonMinutes = course.lessons?.reduce((sum, l) => sum + (l.duration_minutes || 0), 0) ?? 0;

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Polite announcement for enroll success */}
      {enrolled && (
        <p className="sr-only" role="status">{t('course_detail.enroll_success')}</p>
      )}

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb">
        <Link
          to="/dashboard/education"
          className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-[#0050b3] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t('course_detail.breadcrumb')}
        </Link>
      </nav>

      {/* Hero section */}
      <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-8 text-white">
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-3">
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${LEVEL_COLOR[course.level] ?? 'bg-gray-100 text-gray-800'}`}>
                {levelLabel(course.level)}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-white/20 text-white">
                {course.category}
              </span>
              {course.is_free_for_pwd && (
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-400/30 text-green-100">
                  ✓ {t('course_detail.free_for_pwd_badge')}
                </span>
              )}
            </div>

            <h1 className="text-3xl font-bold mb-3">{course.title_uz}</h1>

            {course.description_uz && (
              <p className="text-blue-100 text-sm leading-relaxed mb-4 max-w-2xl">
                {course.description_uz}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-4 text-sm text-blue-200">
              {course.instructor_name && (
                <span className="flex items-center gap-1">
                  <Users className="h-4 w-4" aria-hidden="true" />
                  {course.instructor_name}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4" aria-hidden="true" />
                {t('course_detail.duration')}: {t('courses.hours_short', { count: course.duration_hours })}
              </span>
              <span className="flex items-center gap-1">
                <Users className="h-4 w-4" aria-hidden="true" />
                {t('courses.learners_count', { count: course.enrolled_count })}
              </span>
              {course.lessons && (
                <span className="flex items-center gap-1">
                  <Play className="h-4 w-4" aria-hidden="true" />
                  {course.lessons.length} {t('course_detail.lessons')}
                </span>
              )}
            </div>
          </div>

          {/* CTA */}
          <div className="flex flex-col items-center justify-center gap-3 shrink-0 lg:min-w-[200px]">
            {enrolled ? (
              <Button size="lg" className="bg-green-500 hover:bg-green-600 w-full" disabled>
                <CheckCircle className="h-5 w-5" aria-hidden="true" />
                {t('course_detail.enrolled')}
              </Button>
            ) : (
              <Button
                size="lg"
                className="bg-white text-[#0050b3] hover:bg-blue-50 w-full"
                onClick={enrollDialog.open}
              >
                <BookOpen className="h-5 w-5" aria-hidden="true" />
                {t('course_detail.enroll')}
              </Button>
            )}
            <button
              type="button"
              onClick={handleToggleBookmark}
              disabled={bookmarkBusy}
              aria-pressed={bookmarked}
              className="inline-flex items-center justify-center gap-2 w-full rounded-lg border border-white/40 px-3 py-2 text-sm font-medium text-white hover:bg-white/10 transition-colors disabled:opacity-60"
            >
              <Bookmark className="h-4 w-4" aria-hidden="true" fill={bookmarked ? 'currentColor' : 'none'} />
              {bookmarked ? t('bookmark.remove') : t('bookmark.add')}
            </button>
            {course.is_free_for_pwd ? (
              <p className="text-xs text-blue-200">{t('course_detail.free_for_pwd_note')}</p>
            ) : course.price_uzs ? (
              <p className="text-lg font-bold">{t('course_detail.price_som', { price: Number(course.price_uzs).toLocaleString() })}</p>
            ) : null}
          </div>
        </div>
      </div>

      {/* Accessibility Features */}
      {course.accessibility_features && course.accessibility_features.length > 0 && (
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Shield className="h-5 w-5 text-purple-600" aria-hidden="true" />
              {t('course_detail.special_features')}
            </h2>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {course.accessibility_features.map((feat) => (
                <div key={feat} className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg">
                  <span className="text-lg" aria-hidden="true">{ACCESSIBILITY_EMOJI[feat] ?? '♿'}</span>
                  <span className="text-sm font-medium text-purple-900">
                    {accessibilityLabel(feat)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Lessons */}
      {course.lessons && course.lessons.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Play className="h-5 w-5 text-[#0050b3]" aria-hidden="true" />
                {t('course_detail.lessons_title')} ({course.lessons.length})
              </h2>
              <span className="text-sm text-gray-500">
                {t('course_detail.lessons_total', { minutes: totalLessonMinutes })}
              </span>
            </div>
          </CardHeader>
          <CardContent>
            <ol className="space-y-2">
              {course.lessons.map((lesson, i) => (
                <li
                  key={lesson.id}
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <span className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 text-gray-600 text-sm font-medium shrink-0">
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{lesson.title}</p>
                  </div>
                  {lesson.duration_minutes && (
                    <span className="text-xs text-gray-400 shrink-0">
                      {t('course_detail.lesson_minutes', { minutes: lesson.duration_minutes })}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      )}

      {/* Certification */}
      {course.certification_authority && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-amber-50">
                <Award className="h-8 w-8 text-amber-600" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">{t('course_detail.certificate_title')}</p>
                <p className="text-sm text-gray-500">
                  {t('course_detail.certificate_by', { authority: course.certification_authority })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Enroll Confirmation Dialog */}
      <Dialog
        isOpen={enrollDialog.isOpen}
        onClose={enrollDialog.close}
        title={t('course_detail.enroll')}
        size="md"
      >
        <div className="space-y-4">
          <div className="bg-blue-50 rounded-xl p-4">
            <h3 className="font-semibold text-gray-900">{course.title_uz}</h3>
            <p className="text-sm text-gray-500 mt-1">
              {course.instructor_name ?? t('courses.default_instructor')} · {t('courses.hours_short', { count: course.duration_hours })} · {course.lessons?.length ?? 0} {t('course_detail.lessons')}
            </p>
          </div>

          {course.is_free_for_pwd && (
            <div className="flex items-center gap-2 text-green-700 bg-green-50 rounded-lg p-3">
              <CheckCircle className="h-5 w-5" aria-hidden="true" />
              <span className="text-sm font-medium">{t('course_detail.free_for_you')}</span>
            </div>
          )}

          {!session && (
            <div className="flex items-center gap-2 text-amber-800 bg-amber-50 rounded-lg p-3">
              <span className="text-sm font-medium">{t('course_detail.sign_in_required')}</span>
            </div>
          )}

          <div className="flex gap-3">
            <Button onClick={handleEnroll} isLoading={enrolling} disabled={enrolling || !session} className="flex-1">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              {t('course_detail.enroll_confirm')}
            </Button>
            <Button variant="outline" onClick={enrollDialog.close} className="flex-1">
              {t('course_detail.cancel')}
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
