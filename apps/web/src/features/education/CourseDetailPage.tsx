import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  BookOpen, Clock, Award, ArrowLeft, Users, Play, CheckCircle,
  FileText, Star, Volume2, Eye, Shield, Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Dialog, useDialog } from '@/components/ui/Dialog';
import { useAuth } from '@/features/auth/AuthProvider';
import { supabase } from '@/lib/supabase';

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

const ACCESSIBILITY_LABELS: Record<string, { label: string; icon: React.ElementType }> = {
  sign_language: { label: '🤟 Imo-ishora tarjimasi', icon: Eye },
  audio_description: { label: '🔊 Audio tavsif', icon: Volume2 },
  transcript: { label: '📄 Transkript', icon: FileText },
  high_contrast: { label: '🎨 Yuqori kontrast', icon: Eye },
  simple_language: { label: '📖 Sodda til', icon: BookOpen },
};

const LEVEL_LABEL: Record<string, string> = {
  beginner: "Boshlang'ich",
  intermediate: "O'rta",
  advanced: "Ilg'or",
};

const LEVEL_COLOR: Record<string, string> = {
  beginner: 'bg-green-100 text-green-800',
  intermediate: 'bg-amber-100 text-amber-800',
  advanced: 'bg-blue-100 text-blue-800',
};

export function CourseDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t } = useTranslation();
  const { session } = useAuth();
  const enrollDialog = useDialog();

  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [enrolled, setEnrolled] = useState(false);

  // Fetch course
  useEffect(() => {
    if (!slug) return;
    let cancelled = false;

    async function load() {
      setLoading(true);
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { data, error } = await (supabase.rpc as any)('get_course_by_slug', { p_slug: slug });
        if (!cancelled && !error && data) {
          setCourse(data as CourseDetail);
        }
      } catch (err) {
        console.error('Failed to load course:', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [slug]);

  const handleEnroll = useCallback(async () => {
    if (!course || !session) return;
    setEnrolling(true);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error } = await (supabase.rpc as any)('enroll_in_course', { p_course_id: course.id });
      if (!error && data) {
        setEnrolled(true);
        enrollDialog.close();
      }
    } catch (err) {
      console.error('Enrollment failed:', err);
    } finally {
      setEnrolling(false);
    }
  }, [course, session, enrollDialog]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 text-[#0050b3] animate-spin" aria-label="Yuklanmoqda" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="text-center py-20">
        <BookOpen className="h-12 w-12 mx-auto text-gray-300 mb-4" aria-hidden="true" />
        <h2 className="text-lg font-semibold text-gray-900">Kurs topilmadi</h2>
        <p className="text-gray-500 mt-1">Bu kurs mavjud emas yoki o'chirilgan</p>
        <Link to="/dashboard/education">
          <Button variant="outline" className="mt-4">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Kurslar ro'yxatiga qaytish
          </Button>
        </Link>
      </div>
    );
  }

  const totalLessonMinutes = course.lessons?.reduce((sum, l) => sum + (l.duration_minutes || 0), 0) ?? 0;

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb">
        <Link
          to="/dashboard/education"
          className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-[#0050b3] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kurslar ro'yxati
        </Link>
      </nav>

      {/* Hero section */}
      <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-8 text-white">
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-3">
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${LEVEL_COLOR[course.level] ?? 'bg-gray-100 text-gray-800'}`}>
                {LEVEL_LABEL[course.level] ?? course.level}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-white/20 text-white">
                {course.category}
              </span>
              {course.is_free_for_pwd && (
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-400/30 text-green-100">
                  ✓ PWD uchun bepul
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
                {course.duration_hours} soat
              </span>
              <span className="flex items-center gap-1">
                <Users className="h-4 w-4" aria-hidden="true" />
                {course.enrolled_count} o'quvchi
              </span>
              {course.lessons && (
                <span className="flex items-center gap-1">
                  <Play className="h-4 w-4" aria-hidden="true" />
                  {course.lessons.length} dars
                </span>
              )}
            </div>
          </div>

          {/* CTA */}
          <div className="flex flex-col items-center justify-center gap-3 shrink-0 lg:min-w-[200px]">
            {enrolled ? (
              <Button size="lg" className="bg-green-500 hover:bg-green-600 w-full">
                <CheckCircle className="h-5 w-5" aria-hidden="true" />
                Yozildingiz!
              </Button>
            ) : (
              <Button
                size="lg"
                className="bg-white text-[#0050b3] hover:bg-blue-50 w-full"
                onClick={enrollDialog.open}
              >
                <BookOpen className="h-5 w-5" aria-hidden="true" />
                Kursga yozilish
              </Button>
            )}
            {course.is_free_for_pwd ? (
              <p className="text-xs text-blue-200">Nogironligi bo'lgan shaxslar uchun bepul</p>
            ) : course.price_uzs ? (
              <p className="text-lg font-bold">{Number(course.price_uzs).toLocaleString()} so'm</p>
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
              Maxsus imkoniyatlar
            </h2>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {course.accessibility_features.map((feat) => {
                const info = ACCESSIBILITY_LABELS[feat];
                return (
                  <div key={feat} className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg">
                    <span className="text-lg">{info?.label.charAt(0) ?? '♿'}</span>
                    <span className="text-sm font-medium text-purple-900">
                      {info?.label ?? feat}
                    </span>
                  </div>
                );
              })}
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
                Darslar ({course.lessons.length})
              </h2>
              <span className="text-sm text-gray-500">
                Jami: {totalLessonMinutes} daqiqa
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
                      {lesson.duration_minutes} daq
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
                <p className="text-sm font-semibold text-gray-900">Sertifikat beriladi</p>
                <p className="text-sm text-gray-500">
                  {course.certification_authority} tomonidan tasdiqlangan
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
        title="Kursga yozilish"
        size="md"
      >
        <div className="space-y-4">
          <div className="bg-blue-50 rounded-xl p-4">
            <h3 className="font-semibold text-gray-900">{course.title_uz}</h3>
            <p className="text-sm text-gray-500 mt-1">
              {course.instructor_name} · {course.duration_hours} soat · {course.lessons?.length ?? 0} dars
            </p>
          </div>

          {course.is_free_for_pwd && (
            <div className="flex items-center gap-2 text-green-700 bg-green-50 rounded-lg p-3">
              <CheckCircle className="h-5 w-5" aria-hidden="true" />
              <span className="text-sm font-medium">Bu kurs siz uchun bepul</span>
            </div>
          )}

          <div className="flex gap-3">
            <Button onClick={handleEnroll} isLoading={enrolling} disabled={enrolling} className="flex-1">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              Yozilish
            </Button>
            <Button variant="outline" onClick={enrollDialog.close} className="flex-1">
              Bekor qilish
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
