import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  GraduationCap, Building2, HeartPulse, Users, Accessibility,
  ArrowRight, TrendingUp, Calendar, Bell, BookOpen, Briefcase,
  Heart, MessageSquare, Loader2, Sparkles, Target, Shield, Compass,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useAuth } from '@/features/auth/AuthProvider';
import { supabase } from '@/lib/supabase';
import '@/features/recovery/recovery.css';

interface DashboardStats {
  courses_total: number;
  courses_enrolled: number;
  vacancies_open: number;
  applications_sent: number;
  campaigns_active: number;
  campaigns_raised_total: number;
  forum_posts: number;
  volunteers_active: number;
  assistance_completed: number;
}

interface ActivityItem {
  type: string;
  title: string;
  created_at: string;
  ref_id: string;
}

const ACTIVITY_CONFIG: Record<string, { emoji: string; verb: string; variant: 'info' | 'success' | 'error' | 'warning'; link: string }> = {
  course_added: { emoji: '📚', verb: 'Yangi kurs', variant: 'info', link: '/dashboard/education' },
  vacancy_added: { emoji: '💼', verb: 'Yangi vakansiya', variant: 'success', link: '/dashboard/employment' },
  campaign_added: { emoji: '❤️', verb: 'Yangi kampaniya', variant: 'error', link: '/dashboard/social' },
  forum_post: { emoji: '💬', verb: 'Forum mavzusi', variant: 'warning', link: '/dashboard/social' },
};

export function DashboardOverview() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  const name = user?.user_metadata?.full_name ?? 'Foydalanuvchi';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Xayrli tong' : hour < 18 ? 'Xayrli kun' : 'Xayrli kech';

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const [statsRes, activityRes] = await Promise.all([
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (supabase.rpc as any)('get_dashboard_stats'),
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (supabase.rpc as any)('get_recent_activity'),
        ]);
        if (!cancelled) {
          if (statsRes.data) setStats(statsRes.data as DashboardStats);
          if (Array.isArray(activityRes.data)) setActivity(activityRes.data as ActivityItem[]);
        }
      } catch (err) { console.error(err); }
      finally { if (!cancelled) setLoading(false); }
    })();
    return () => { cancelled = true; };
  }, []);

  const modules = [
    {
      path: '/dashboard/education',
      icon: GraduationCap,
      label: t('modules.education'),
      stat: stats ? `${stats.courses_total} kurs` : '...',
      desc: 'Bepul kurslar va sertifikatlar',
      color: 'text-blue-600 bg-blue-50 border-blue-200',
      gradient: 'from-blue-500 to-indigo-600',
    },
    {
      path: '/dashboard/employment',
      icon: Building2,
      label: t('modules.employment'),
      stat: stats ? `${stats.vacancies_open} vakansiya` : '...',
      desc: 'Mos ish joylari va karera',
      color: 'text-emerald-600 bg-emerald-50 border-emerald-200',
      gradient: 'from-emerald-500 to-teal-600',
    },
    {
      path: '/dashboard/health',
      icon: HeartPulse,
      label: t('modules.health'),
      stat: 'VTEK tahlili',
      desc: 'Tibbiy hujjatlar va sog\'liq',
      color: 'text-red-600 bg-red-50 border-red-200',
      gradient: 'from-red-500 to-rose-600',
    },
    {
      path: '/dashboard/social',
      icon: Users,
      label: t('modules.social'),
      stat: stats ? `${stats.campaigns_active} kampaniya` : '...',
      desc: 'Ko\'ngillilar va huquqiy yordam',
      color: 'text-amber-600 bg-amber-50 border-amber-200',
      gradient: 'from-amber-500 to-orange-600',
    },
    {
      path: '/dashboard/accessibility',
      icon: Accessibility,
      label: t('modules.accessibility'),
      stat: 'Sozlamalar',
      desc: 'Shaxsiy qulay muhit',
      color: 'text-purple-600 bg-purple-50 border-purple-200',
      gradient: 'from-purple-500 to-violet-600',
    },
  ];

  return (
    <div className="space-y-8">
      {/* ── Welcome Hero ── */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#0050b3] via-[#003d80] to-[#002766] rounded-2xl p-6 sm:p-8 text-white">
        {/* Decorative circles */}
        <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-white/5" />
        <div className="absolute -bottom-14 -left-14 w-56 h-56 rounded-full bg-white/5" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="h-5 w-5 text-amber-300" aria-hidden="true" />
            <span className="text-blue-200 text-sm font-medium">IMKON Platformasi</span>
          </div>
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
                weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ── Platform Stats Bar ── */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Ochiq kurslar', value: stats.courses_total, icon: BookOpen, color: 'text-blue-600' },
            { label: 'Vakansiyalar', value: stats.vacancies_open, icon: Briefcase, color: 'text-emerald-600' },
            { label: 'Faol kampaniyalar', value: stats.campaigns_active, icon: Heart, color: 'text-red-600' },
            { label: 'Forum mavzulari', value: stats.forum_posts, icon: MessageSquare, color: 'text-amber-600' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-3">
              <div className={`p-2 rounded-lg bg-gray-50 ${color}`}>
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <div className="text-xl font-bold text-gray-900">{value}</div>
                <div className="text-xs text-gray-500">{label}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Recovery Module Hero Card ── */}
      <Link to="/dashboard/recovery" className="block" style={{ textDecoration: 'none' }}>
        <div className="recovery-dashboard-hero">
          <div className="recovery-dashboard-hero__content">
            <div className="recovery-dashboard-hero__text">
              <div className="recovery-dashboard-hero__badge">
                <Sparkles size={12} aria-hidden="true" />
                {t('recovery:dashboard_card.badge', 'Yangi')}
              </div>
              <h2 className="recovery-dashboard-hero__title">
                {t('recovery:dashboard_card.title', "Sog'ayish yo'li")}
              </h2>
              <p className="recovery-dashboard-hero__desc">
                {t('recovery:dashboard_card.desc', 'Tibbiy hujjatlaringiz asosida AI yordamida shaxsiy reabilitatsiya rejasi oling')}
              </p>
            </div>
            <div className="recovery-dashboard-hero__cta" role="button">
              <Compass size={18} aria-hidden="true" />
              {t('recovery:dashboard_card.cta', 'Boshlash')}
              <ArrowRight size={16} aria-hidden="true" />
            </div>
          </div>
        </div>
      </Link>

      {/* ── Module Navigation Cards ── */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Target className="h-5 w-5 text-[#0050b3]" aria-hidden="true" />
          Modullar
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {modules.map(({ path, icon: Icon, label, stat, desc, color }) => (
            <Link key={path} to={path} className="group">
              <Card interactive className="h-full">
                <CardContent className="pt-5 pb-4 text-center">
                  <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl ${color} mb-3 group-hover:scale-110 transition-transform border`}>
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div className="font-medium text-gray-900 text-sm">{label}</div>
                  <div className="text-xs text-[#0050b3] font-semibold mt-1">{stat}</div>
                  <p className="text-[10px] text-gray-400 mt-1 leading-tight">{desc}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* ── Stats + Activity Row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* User Stats */}
        <Card>
          <CardContent className="pt-6">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2 mb-4">
              <TrendingUp className="h-5 w-5 text-[#0050b3]" aria-hidden="true" />
              Sizning statistikangiz
            </h2>
            {loading ? (
              <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 text-[#0050b3] animate-spin" /></div>
            ) : (
              <div className="space-y-4">
                {[
                  { label: 'Yozilgan kurslar', value: stats?.courses_enrolled ?? 0, max: stats?.courses_total ?? 10, color: 'bg-blue-500' },
                  { label: 'Yuborilgan arizalar', value: stats?.applications_sent ?? 0, max: stats?.vacancies_open ?? 7, color: 'bg-emerald-500' },
                  { label: 'Ko\'ngillilar yordami', value: stats?.assistance_completed ?? 0, max: 500, color: 'bg-amber-500' },
                ].map(({ label, value, max, color }) => {
                  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
                  return (
                    <div key={label}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600">{label}</span>
                        <span className="font-medium text-gray-900">{value}</span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${color} rounded-full transition-all duration-700`}
                          style={{ width: `${Math.min(pct, 100)}%` }}
                          role="progressbar"
                          aria-valuenow={pct}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-label={label}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="lg:col-span-2">
          <CardContent className="pt-6">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2 mb-4">
              <Bell className="h-5 w-5 text-[#0050b3]" aria-hidden="true" />
              So'ngi yangiliklar
            </h2>
            {loading ? (
              <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 text-[#0050b3] animate-spin" /></div>
            ) : activity.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-6">Hozircha yangiliklar yo'q</p>
            ) : (
              <div className="divide-y divide-gray-100">
                {activity.map((item, i) => {
                  const cfg = ACTIVITY_CONFIG[item.type] ?? { emoji: '📋', verb: 'Yangilik', variant: 'info' as const, link: '/dashboard' };
                  const daysAgo = Math.floor((Date.now() - new Date(item.created_at).getTime()) / 86_400_000);
                  const timeLabel = daysAgo === 0 ? 'Bugun' : daysAgo === 1 ? 'Kecha' : `${daysAgo} kun oldin`;
                  return (
                    <div key={i} className="py-3 flex items-start gap-3">
                      <Badge variant={cfg.variant} size="sm">{cfg.emoji}</Badge>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-900">
                          <span className="text-gray-400">{cfg.verb}:</span>{' '}
                          <Link to={cfg.link} className="font-medium hover:text-[#0050b3] transition-colors">
                            {item.title}
                          </Link>
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">{timeLabel}</p>
                      </div>
                      <Link to={cfg.link}>
                        <ArrowRight className="h-4 w-4 text-gray-300 hover:text-[#0050b3] transition-colors mt-1" aria-hidden="true" />
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* ── Quick Actions ── */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Shield className="h-5 w-5 text-[#0050b3]" aria-hidden="true" />
          Tez havolalar
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { to: '/dashboard/health', icon: HeartPulse, title: 'VTEK tahlili', desc: 'Hujjatingizni AI bilan tahlil qiling', color: 'from-red-500 to-rose-600' },
            { to: '/dashboard/education', icon: GraduationCap, title: 'Kursga yozilish', desc: 'Yangi ko\'nikmalar o\'rganing', color: 'from-blue-500 to-indigo-600' },
            { to: '/dashboard/social', icon: Heart, title: 'Yordam so\'rash', desc: 'Ko\'ngillilardan yordam oling', color: 'from-amber-500 to-orange-600' },
          ].map(({ to, icon: Icon, title, desc, color }) => (
            <Link key={to} to={to} className="group">
              <div className={`bg-gradient-to-r ${color} rounded-xl p-4 text-white hover:shadow-lg transition-shadow`}>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/20 rounded-lg">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{title}</p>
                    <p className="text-xs text-white/80">{desc}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 ml-auto opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" aria-hidden="true" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
