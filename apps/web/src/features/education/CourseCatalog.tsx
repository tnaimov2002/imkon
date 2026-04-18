/**
 * CourseCatalog — Browsable course listing with search and filters.
 * Refactored from the original EducationPage.
 */
import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { BookOpen, Clock, Award, Search, Filter, ArrowRight, ArrowLeft, Loader2, Star, Users } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardFooter } from '@/components/ui/Card';
import { Select } from '@/components/ui/Select';
import { supabase } from '@/lib/supabase';

interface Course {
  id: string;
  title_uz: string;
  slug: string;
  category: string;
  level: string;
  duration_hours: number;
  thumbnail_url: string | null;
  accessibility_features: string[] | null;
  is_free_for_pwd: boolean;
  instructor_name: string | null;
  enrolled_count: number;
  rating: number;
}

const ACCESSIBILITY_LABELS: Record<string, string> = {
  sign_language: '🤟 Imo-ishora',
  audio_description: '🔊 Audio tavsif',
  transcript: '📄 Transkript',
  high_contrast: '🎨 Yuqori kontrast',
  simple_language: '📖 Sodda til',
};

const LEVEL_VARIANT: Record<string, 'success' | 'warning' | 'info'> = {
  beginner: 'success',
  intermediate: 'warning',
  advanced: 'info',
};

const LEVEL_LABEL: Record<string, string> = {
  beginner: "Boshlang'ich",
  intermediate: "O'rta",
  advanced: "Ilg'or",
};

const CATEGORIES = [
  { value: '', label: 'Barcha kategoriyalar' },
  { value: 'IT', label: 'IT va dasturlash' },
  { value: 'Design', label: 'Dizayn' },
  { value: 'Business', label: 'Biznes' },
  { value: 'Languages', label: 'Tillar' },
  { value: 'Crafts', label: "Hunarmandchilik" },
  { value: 'Career', label: 'Karera' },
];

interface CourseCatalogProps {
  onBack: () => void;
}

export function CourseCatalog({ onBack }: CourseCatalogProps) {
  const { t } = useTranslation();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterLevel, setFilterLevel] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const fetchCourses = useCallback(async () => {
    setLoading(true);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error } = await (supabase.rpc as any)('list_courses', {
        p_category: filterCategory || null,
        p_level: filterLevel || null,
        p_search: searchQuery || null,
        p_limit: 50,
        p_offset: 0,
      });

      if (!error && Array.isArray(data)) {
        setCourses(data as Course[]);
      }
    } catch (err) {
      console.error('Failed to fetch courses:', err);
    } finally {
      setLoading(false);
    }
  }, [filterCategory, filterLevel, searchQuery]);

  useEffect(() => {
    const timer = setTimeout(fetchCourses, 300);
    return () => clearTimeout(timer);
  }, [fetchCourses]);

  const stats = {
    total: courses.length,
    free: courses.filter((c) => c.is_free_for_pwd).length,
    avgDuration: courses.length > 0
      ? Math.round(courses.reduce((sum, c) => sum + (c.duration_hours || 0), 0) / courses.length)
      : 0,
    signLanguage: courses.filter((c) => c.accessibility_features?.includes('sign_language')).length,
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <button className="edu-btn edu-btn--ghost" onClick={onBack} style={{ padding: '4px 8px' }}>
              <ArrowLeft size={16} />
            </button>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              <BookOpen className="h-7 w-7 text-[#0050b3]" aria-hidden="true" />
              {t('modules.education')}
            </h1>
          </div>
          <p className="text-gray-500 mt-1">
            Bepul va qulay kurslar — har bir inson uchun
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)}>
          <Filter className="h-4 w-4" aria-hidden="true" />
          {t('filter')}
        </Button>
      </div>

      {/* Search bar */}
      <div className="max-w-xl">
        <Input
          label={t('search')}
          hideLabel
          placeholder="Kurs qidirish..."
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="flex flex-wrap gap-4 p-4 bg-gray-50 rounded-xl">
          <div className="w-48">
            <Select
              label="Kategoriya"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              options={CATEGORIES}
            />
          </div>
          <div className="w-48">
            <Select
              label="Daraja"
              value={filterLevel}
              onChange={(e) => setFilterLevel(e.target.value)}
              options={[
                { value: '', label: 'Barcha darajalar' },
                { value: 'beginner', label: "Boshlang'ich" },
                { value: 'intermediate', label: "O'rta" },
                { value: 'advanced', label: "Ilg'or" },
              ]}
            />
          </div>
        </div>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Jami kurslar', value: String(stats.total), icon: BookOpen },
          { label: 'PWD uchun bepul', value: String(stats.free), icon: Award },
          { label: "O'rtacha davomiylik", value: `${stats.avgDuration} soat`, icon: Clock },
          { label: "Imo-ishora bilan", value: String(stats.signLanguage), icon: () => <span aria-hidden="true">🤟</span> },
        ].map(({ label, value }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-200 p-4 text-center">
            <div className="text-2xl font-bold text-[#0050b3]">{value}</div>
            <div className="text-xs text-gray-500 mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Course grid */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 text-[#0050b3] animate-spin" aria-label="Yuklanmoqda" />
        </div>
      ) : courses.length === 0 ? (
        <div className="text-center py-12">
          <BookOpen className="h-12 w-12 mx-auto text-gray-300 mb-4" aria-hidden="true" />
          <p className="text-gray-500">Hech qanday kurs topilmadi</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <Link key={course.id} to={`/dashboard/education/${course.slug}`} className="group">
              <Card interactive as="article" className="h-full">
                {/* Thumbnail */}
                <div className="h-40 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-t-xl flex items-center justify-center overflow-hidden">
                  {course.thumbnail_url ? (
                    <img src={course.thumbnail_url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <BookOpen className="h-12 w-12 text-[#0050b3]/30" aria-hidden="true" />
                  )}
                </div>

                <CardContent className="pt-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant={LEVEL_VARIANT[course.level] ?? 'info'}>
                      {LEVEL_LABEL[course.level] ?? course.level}
                    </Badge>
                    {course.is_free_for_pwd && (
                      <Badge variant="success">Bepul (PWD)</Badge>
                    )}
                  </div>

                  <h2 className="text-lg font-semibold text-gray-900 mb-1 line-clamp-2 group-hover:text-[#0050b3] transition-colors">
                    {course.title_uz}
                  </h2>

                  <p className="text-sm text-gray-500 mb-3">
                    {course.instructor_name ?? "IMKON jamoasi"} · {course.duration_hours} soat
                  </p>

                  {/* Accessibility features */}
                  {course.accessibility_features && course.accessibility_features.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {course.accessibility_features.map((feat) => (
                        <span
                          key={feat}
                          className="inline-block px-2 py-0.5 text-xs bg-purple-50 text-purple-700 rounded-full"
                          title={ACCESSIBILITY_LABELS[feat]}
                        >
                          {ACCESSIBILITY_LABELS[feat] ?? feat}
                        </span>
                      ))}
                    </div>
                  )}
                </CardContent>

                <CardFooter>
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-1 text-sm text-gray-500">
                      <span>⭐ {Number(course.rating).toFixed(1)}</span>
                      <span className="mx-1">·</span>
                      <span>{course.enrolled_count} o'quvchi</span>
                    </div>
                    <ArrowRight className="h-4 w-4 text-gray-400 group-hover:text-[#0050b3] transition-colors" aria-hidden="true" />
                  </div>
                </CardFooter>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
