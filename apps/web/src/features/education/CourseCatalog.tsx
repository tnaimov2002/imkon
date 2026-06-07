/**
 * CourseCatalog — Browsable course listing with search and filters.
 * Data comes from the deployed public.list_courses RPC via educationApi.
 */
import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { BookOpen, Filter, ArrowRight, ArrowLeft, Loader2, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardFooter } from '@/components/ui/Card';
import { Select } from '@/components/ui/Select';
import * as api from './educationApi';
import type { CourseCard } from './educationApi';

const LEVEL_VARIANT: Record<string, 'success' | 'warning' | 'info'> = {
  beginner: 'success',
  intermediate: 'warning',
  advanced: 'info',
};

/** Accessibility-feature emoji is decorative; the label text carries meaning. */
const ACCESSIBILITY_EMOJI: Record<string, string> = {
  sign_language: '🤟',
  audio_description: '🔊',
  transcript: '📄',
  high_contrast: '🎨',
  simple_language: '📖',
};

interface CourseCatalogProps {
  onBack: () => void;
}

export function CourseCatalog({ onBack }: CourseCatalogProps) {
  const { t } = useTranslation('education');
  const [courses, setCourses] = useState<CourseCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterLevel, setFilterLevel] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const CATEGORIES = [
    { value: '', label: t('courses.all_categories') },
    { value: 'IT', label: t('courses.cat_it') },
    { value: 'Design', label: t('courses.cat_design') },
    { value: 'Business', label: t('courses.cat_business') },
    { value: 'Languages', label: t('courses.cat_languages') },
    { value: 'Crafts', label: t('courses.cat_crafts') },
    { value: 'Career', label: t('courses.cat_career') },
  ];

  const LEVELS = [
    { value: '', label: t('courses.all_levels') },
    { value: 'beginner', label: t('courses.level_beginner') },
    { value: 'intermediate', label: t('courses.level_intermediate') },
    { value: 'advanced', label: t('courses.level_advanced') },
  ];

  const levelLabel = (level: string): string => {
    const map: Record<string, string> = {
      beginner: t('courses.level_beginner'),
      intermediate: t('courses.level_intermediate'),
      advanced: t('courses.level_advanced'),
    };
    return map[level] ?? level;
  };

  const accessibilityLabel = (feat: string): string => {
    const map: Record<string, string> = {
      sign_language: t('courses.acc_sign_language'),
      audio_description: t('courses.acc_audio_description'),
      transcript: t('courses.acc_transcript'),
      high_contrast: t('courses.acc_high_contrast'),
      simple_language: t('courses.acc_simple_language'),
    };
    return map[feat] ?? feat;
  };

  const fetchCourses = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const params: Parameters<typeof api.listCourses>[0] = { limit: 50 };
      if (filterCategory) params!.category = filterCategory;
      if (filterLevel) params!.level = filterLevel;
      if (searchQuery) params!.search = searchQuery;
      const data = await api.listCourses(params);
      setCourses(data);
    } catch {
      setError(true);
      setCourses([]);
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
            <button className="edu-btn edu-btn--ghost" onClick={onBack} style={{ padding: '4px 8px' }} aria-label={t('discovery.back')}>
              <ArrowLeft size={16} aria-hidden="true" />
            </button>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              <BookOpen className="h-7 w-7 text-[#0050b3]" aria-hidden="true" />
              {t('courses.title')}
            </h1>
          </div>
          <p className="text-gray-500 mt-1">{t('courses.subtitle')}</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)} aria-expanded={showFilters}>
          <Filter className="h-4 w-4" aria-hidden="true" />
          {t('courses.filter')}
        </Button>
      </div>

      {/* Search bar */}
      <div className="max-w-xl">
        <Input
          label={t('courses.search_label')}
          hideLabel
          placeholder={t('courses.search')}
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
              label={t('courses.category')}
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              options={CATEGORIES}
            />
          </div>
          <div className="w-48">
            <Select
              label={t('courses.level')}
              value={filterLevel}
              onChange={(e) => setFilterLevel(e.target.value)}
              options={LEVELS}
            />
          </div>
        </div>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: t('courses.stat_total'), value: String(stats.total) },
          { label: t('courses.stat_free_pwd'), value: String(stats.free) },
          { label: t('courses.stat_avg_duration'), value: t('courses.hours_short', { count: stats.avgDuration }) },
          { label: t('courses.stat_sign_language'), value: String(stats.signLanguage) },
        ].map(({ label, value }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-200 p-4 text-center">
            <div className="text-2xl font-bold text-[#0050b3]">{value}</div>
            <div className="text-xs text-gray-500 mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Course grid / states */}
      <div aria-live="polite" aria-busy={loading}>
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 text-[#0050b3] animate-spin" aria-label={t('courses.loading')} />
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <BookOpen className="h-12 w-12 mx-auto text-gray-300 mb-4" aria-hidden="true" />
            <p className="text-gray-600 mb-4">{t('courses.error')}</p>
            <Button variant="outline" onClick={fetchCourses}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              {t('courses.retry')}
            </Button>
          </div>
        ) : courses.length === 0 ? (
          <div className="text-center py-12">
            <BookOpen className="h-12 w-12 mx-auto text-gray-300 mb-4" aria-hidden="true" />
            <p className="text-gray-500">{t('courses.no_results')}</p>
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
                        {levelLabel(course.level)}
                      </Badge>
                      {course.is_free_for_pwd && (
                        <Badge variant="success">{t('courses.free_pwd_badge')}</Badge>
                      )}
                    </div>

                    <h2 className="text-lg font-semibold text-gray-900 mb-1 line-clamp-2 group-hover:text-[#0050b3] transition-colors">
                      {course.title_uz}
                    </h2>

                    <p className="text-sm text-gray-500 mb-3">
                      {course.instructor_name ?? t('courses.default_instructor')} · {t('courses.hours_short', { count: course.duration_hours })}
                    </p>

                    {/* Accessibility features */}
                    {course.accessibility_features && course.accessibility_features.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {course.accessibility_features.map((feat) => (
                          <span
                            key={feat}
                            className="inline-flex items-center gap-1 px-2 py-0.5 text-xs bg-purple-50 text-purple-700 rounded-full"
                          >
                            <span aria-hidden="true">{ACCESSIBILITY_EMOJI[feat] ?? '♿'}</span>
                            {accessibilityLabel(feat)}
                          </span>
                        ))}
                      </div>
                    )}
                  </CardContent>

                  <CardFooter>
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-1 text-sm text-gray-500">
                        {course.rating != null ? (
                          <span aria-label={t('courses.rating_label', { rating: Number(course.rating).toFixed(1) })}>
                            <span aria-hidden="true">⭐ {Number(course.rating).toFixed(1)}</span>
                          </span>
                        ) : (
                          <span className="text-gray-400">{t('courses.no_rating')}</span>
                        )}
                        <span className="mx-1" aria-hidden="true">·</span>
                        <span>{t('courses.learners_count', { count: course.enrolled_count })}</span>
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
    </div>
  );
}
