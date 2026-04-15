import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  Building2,
  HeartPulse,
  Users,
  Accessibility,
  ArrowRight,
  TrendingUp,
  Calendar,
  Bell,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useAuth } from '@/features/auth/AuthProvider';

export function DashboardOverview() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const name = user?.user_metadata?.full_name ?? 'Foydalanuvchi';
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Xayrli tong' : hour < 18 ? 'Xayrli kun' : 'Xayrli kech';

  const modules = [
    {
      path: '/dashboard/education',
      icon: GraduationCap,
      label: t('modules.education'),
      stat: '3 ta kurs',
      color: 'text-blue-600 bg-blue-50',
    },
    {
      path: '/dashboard/employment',
      icon: Building2,
      label: t('modules.employment'),
      stat: '12 ta vakansiya',
      color: 'text-emerald-600 bg-emerald-50',
    },
    {
      path: '/dashboard/health',
      icon: HeartPulse,
      label: t('modules.health'),
      stat: '2 ta uchrashur',
      color: 'text-red-600 bg-red-50',
    },
    {
      path: '/dashboard/social',
      icon: Users,
      label: t('modules.social'),
      stat: '5 ta so\'rov',
      color: 'text-amber-600 bg-amber-50',
    },
    {
      path: '/dashboard/accessibility',
      icon: Accessibility,
      label: t('modules.accessibility'),
      stat: 'Sozlamalar',
      color: 'text-purple-600 bg-purple-50',
    },
  ];

  const recentActivity = [
    { text: "\"Kompyuter savodxonligi\" kursiga yozildingiz", time: "2 soat oldin", type: 'education' },
    { text: "Yangi vakansiya: IT mutaxassis (remote)", time: "5 soat oldin", type: 'employment' },
    { text: "Dr. Karimov bilan onlayn uchrashur — ertaga 10:00", time: "1 kun oldin", type: 'health' },
    { text: "Ko'ngilli Aziz sizning so'rovingizni qabul qildi", time: "2 kun oldin", type: 'social' },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-[#0050b3] to-[#003d80] rounded-2xl p-6 sm:p-8 text-white">
        <h1 className="text-2xl sm:text-3xl font-bold">
          {greeting}, {name}! 👋
        </h1>
        <p className="text-blue-100 mt-2 text-lg">
          Bugun nima qilmoqchisiz?
        </p>
        <div className="flex items-center gap-4 mt-4">
          <div className="flex items-center gap-2 text-blue-200 text-sm">
            <Calendar className="h-4 w-4" aria-hidden="true" />
            {new Date().toLocaleDateString('uz-UZ', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </div>
        </div>
      </div>

      {/* Module cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {modules.map(({ path, icon: Icon, label, stat, color }) => (
          <Link key={path} to={path} className="group">
            <Card interactive className="h-full">
              <CardContent className="pt-6 text-center">
                <div
                  className={`inline-flex items-center justify-center w-12 h-12 rounded-xl ${color} mb-3 group-hover:scale-110 transition-transform`}
                >
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <div className="font-medium text-gray-900 text-sm">{label}</div>
                <div className="text-xs text-gray-500 mt-1">{stat}</div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Stats + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick stats */}
        <Card>
          <CardContent className="pt-6">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2 mb-4">
              <TrendingUp className="h-5 w-5 text-[#0050b3]" aria-hidden="true" />
              Statistika
            </h2>
            <div className="space-y-4">
              {[
                { label: "Kurslar bo'yicha progress", value: '67%', bar: 67 },
                { label: 'Yuborilgan arizalar', value: '4 ta', bar: 40 },
                { label: "Tibbiy hujjatlar", value: '2 ta', bar: 20 },
              ].map(({ label, value, bar }) => (
                <div key={label}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">{label}</span>
                    <span className="font-medium text-gray-900">{value}</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#0050b3] rounded-full transition-all"
                      style={{ width: `${bar}%` }}
                      role="progressbar"
                      aria-valuenow={bar}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={label}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent activity */}
        <Card className="lg:col-span-2">
          <CardContent className="pt-6">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2 mb-4">
              <Bell className="h-5 w-5 text-[#0050b3]" aria-hidden="true" />
              So'ngi faoliyat
            </h2>
            <div className="divide-y divide-gray-100">
              {recentActivity.map(({ text, time, type }) => (
                <div key={text} className="py-3 flex items-start gap-3">
                  <Badge
                    variant={
                      type === 'education'
                        ? 'info'
                        : type === 'employment'
                          ? 'success'
                          : type === 'health'
                            ? 'error'
                            : 'warning'
                    }
                    size="sm"
                  >
                    {type === 'education'
                      ? '📚'
                      : type === 'employment'
                        ? '💼'
                        : type === 'health'
                          ? '🏥'
                          : '🤝'}
                  </Badge>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900">{text}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
