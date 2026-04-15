import { useTranslation } from 'react-i18next';
import { BookOpen, Clock, Award, Search, Filter, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardFooter } from '@/components/ui/Card';
import { SkeletonCard } from '@/components/ui/Skeleton';

// Mock course data (will be replaced with Supabase query)
const MOCK_COURSES = [
  {
    id: '1',
    title: "Kompyuter savodxonligi",
    category: 'IT',
    level: 'beginner',
    duration: 24,
    instructor: 'Aziz Karimov',
    is_free_for_pwd: true,
    thumbnail: null,
    enrolled: 142,
    rating: 4.8,
    accessibility_features: ['sign_language', 'audio_description', 'transcript'],
  },
  {
    id: '2',
    title: "Grafik dizayn asoslari",
    category: 'Design',
    level: 'beginner',
    duration: 36,
    instructor: 'Nilufar Rahimova',
    is_free_for_pwd: true,
    thumbnail: null,
    enrolled: 89,
    rating: 4.6,
    accessibility_features: ['transcript', 'high_contrast'],
  },
  {
    id: '3',
    title: "Ingliz tili — A1 daraja",
    category: 'Languages',
    level: 'beginner',
    duration: 48,
    instructor: 'David Smith',
    is_free_for_pwd: true,
    thumbnail: null,
    enrolled: 231,
    rating: 4.9,
    accessibility_features: ['sign_language', 'audio_description', 'transcript', 'simple_language'],
  },
  {
    id: '4',
    title: "Tikuvchilik va moda dizayni",
    category: 'Crafts',
    level: 'intermediate',
    duration: 60,
    instructor: "Gulnora O'rinova",
    is_free_for_pwd: true,
    thumbnail: null,
    enrolled: 67,
    rating: 4.7,
    accessibility_features: ['audio_description', 'transcript'],
  },
  {
    id: '5',
    title: "Buxgalteriya va moliya",
    category: 'Business',
    level: 'intermediate',
    duration: 40,
    instructor: 'Sardor Yusupov',
    is_free_for_pwd: false,
    thumbnail: null,
    enrolled: 54,
    rating: 4.5,
    accessibility_features: ['transcript'],
  },
  {
    id: '6',
    title: "Web dasturlash — HTML/CSS",
    category: 'IT',
    level: 'beginner',
    duration: 32,
    instructor: 'Bobur Toshmatov',
    is_free_for_pwd: true,
    thumbnail: null,
    enrolled: 198,
    rating: 4.8,
    accessibility_features: ['sign_language', 'transcript', 'high_contrast'],
  },
];

const ACCESSIBILITY_LABELS: Record<string, string> = {
  sign_language: "🤟 Imo-ishora",
  audio_description: "🔊 Audio tavsif",
  transcript: "📄 Transkript",
  high_contrast: "🎨 Yuqori kontrast",
  simple_language: "📖 Sodda til",
};

const LEVEL_VARIANT: Record<string, 'success' | 'warning' | 'info'> = {
  beginner: 'success',
  intermediate: 'warning',
  advanced: 'info',
};

const LEVEL_LABEL: Record<string, string> = {
  beginner: "Boshlang'ich",
  intermediate: "O'rta",
  advanced: 'Ilg\'or',
};

export function EducationPage() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            <BookOpen className="h-7 w-7 text-[#0050b3]" aria-hidden="true" />
            {t('modules.education')}
          </h1>
          <p className="text-gray-500 mt-1">
            Bepul va qulay kurslar — har bir inson uchun
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Filter className="h-4 w-4" aria-hidden="true" />
            {t('filter')}
          </Button>
        </div>
      </div>

      {/* Search bar */}
      <div className="max-w-xl">
        <Input
          label={t('search')}
          hideLabel
          placeholder="Kurs qidirish..."
          type="search"
        />
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Jami kurslar', value: '47', icon: BookOpen },
          { label: 'PWD uchun bepul', value: '39', icon: Award },
          { label: "O'rtacha davomiylik", value: '36 soat', icon: Clock },
          { label: "Imo-ishora bilan", value: '18', icon: () => <span aria-hidden="true">🤟</span> },
        ].map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="bg-white rounded-xl border border-gray-200 p-4 text-center"
          >
            <div className="text-2xl font-bold text-[#0050b3]">{value}</div>
            <div className="text-xs text-gray-500 mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Course grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {MOCK_COURSES.map((course) => (
          <Card key={course.id} interactive as="article">
            {/* Thumbnail placeholder */}
            <div className="h-40 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-t-xl flex items-center justify-center">
              <BookOpen className="h-12 w-12 text-[#0050b3]/30" aria-hidden="true" />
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

              <h2 className="text-lg font-semibold text-gray-900 mb-1 line-clamp-2">
                {course.title}
              </h2>

              <p className="text-sm text-gray-500 mb-3">
                {course.instructor} · {course.duration} soat
              </p>

              {/* Accessibility features */}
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
            </CardContent>

            <CardFooter>
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-1 text-sm text-gray-500">
                  <span>⭐ {course.rating}</span>
                  <span className="mx-1">·</span>
                  <span>{course.enrolled} o'quvchi</span>
                </div>
                <Button variant="ghost" size="sm">
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
