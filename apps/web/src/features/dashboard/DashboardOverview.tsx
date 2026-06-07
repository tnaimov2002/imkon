import { useState, useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  GraduationCap, Building2, HeartPulse, Users, Accessibility,
  Calendar, Bell, BookOpen, Briefcase, Heart, MessageSquare,
  Sparkles, Target, TrendingUp, Compass, Dumbbell, Palette,
  ShoppingBag, PlaneTakeoff, Brain, Award, Mic, MapPin, Globe2,
  GripVertical, Plus, X, Settings2, LayoutGrid, Maximize2, Minimize2,
  Save, RotateCcw, ChevronDown,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useAuth } from '@/features/auth/AuthProvider';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { supabaseAny } from '@/lib/supabase';
import '@/features/recovery/recovery.css';

/* ── Widget Definition ── */
interface WidgetDef {
  id: string;
  name: string;
  icon: React.ElementType;
  category: string;
  color: string;
  size: 'sm' | 'md' | 'lg' | 'xl';
  component: React.FC;
}

/* ── Mini Widget Components ── */
function ProfileWidget() {
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  const name = user?.user_metadata?.full_name ?? t('profile.user');
  return (
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold">
        {name[0]}
      </div>
      <div>
        <div className="font-semibold text-sm" style={{ color: 'var(--theme-text)' }}>{name}</div>
        <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{t('profile.subtitle')}</div>
      </div>
    </div>
  );
}

function CoursesWidget() {
  const { t } = useTranslation('dashboard');
  return (
    <div className="space-y-2">
      {[t('coursesWidget.frontend'), t('coursesWidget.python'), t('coursesWidget.ux')].map((c, i) => (
        <div key={i} className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: ['#3b82f6', '#10b981', '#8b5cf6'][i] }} />
          <span className="text-xs flex-1" style={{ color: 'var(--theme-text)' }}>{c}</span>
          <span className="text-[10px] font-medium" style={{ color: 'var(--theme-primary)' }}>{[65, 23, 89][i]}%</span>
        </div>
      ))}
    </div>
  );
}

function JobsWidget() {
  const { t } = useTranslation('dashboard');
  return (
    <div className="space-y-2">
      <div className="flex justify-between"><span className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>{t('jobsWidget.newJobs')}</span><Badge variant="success" size="sm">12</Badge></div>
      <div className="flex justify-between"><span className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>{t('jobsWidget.applications')}</span><Badge variant="info" size="sm">3</Badge></div>
      <div className="flex justify-between"><span className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>{t('jobsWidget.interviews')}</span><Badge variant="warning" size="sm">1</Badge></div>
    </div>
  );
}

function HealthWidget() {
  const { t } = useTranslation('dashboard');
  return (
    <div className="space-y-2">
      <div className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>{t('healthWidget.nextAppointment')}</div>
      <div className="text-sm font-medium" style={{ color: 'var(--theme-text)' }}>📅 {t('healthWidget.doctor')}</div>
      <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{t('healthWidget.specialty')}</div>
    </div>
  );
}

function MoodWidget() {
  const { t } = useTranslation('dashboard');
  const moods = ['😊', '😐', '😔', '😊', '😊', '😐', '😊'];
  return (
    <div>
      <div className="text-xs mb-2" style={{ color: 'var(--theme-text-secondary)' }}>{t('moodWidget.thisWeek')}</div>
      <div className="flex justify-between">{moods.map((m, i) => (
        <span key={i} className="text-lg">{m}</span>
      ))}</div>
    </div>
  );
}

function EventsWidget() {
  const [events, setEvents] = useState<{t: string; d: string; c: string}[]>([
    { t: 'IMKON Summit 2026', d: '15-17 okt', c: '🏆' },
    { t: 'Webinar: Huquqlar', d: '5 may', c: '💻' },
  ]);

  useEffect(() => {
    supabaseAny.from('events').select('title, start_time, category').eq('status', 'upcoming')
      .order('start_time').limit(3)
      .then(({ data }) => {
        if (data && data.length > 0) {
          const icons: Record<string, string> = { technology: '💻', legal: '⚖️', cultural: '🎨', employment: '💼' };
          setEvents(data.map(e => ({
            t: e.title,
            d: new Date(e.start_time).toLocaleDateString('uz-UZ', { day: 'numeric', month: 'short' }),
            c: icons[e.category] ?? '📅',
          })));
        }
      });
  }, []);

  return (
    <div className="space-y-2">
      {events.map((e, i) => (
        <div key={i} className="flex items-center gap-2">
          <span>{e.c}</span>
          <div className="flex-1">
            <div className="text-xs font-medium" style={{ color: 'var(--theme-text)' }}>{e.t}</div>
            <div className="text-[10px]" style={{ color: 'var(--theme-text-muted)' }}>{e.d}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function StatsWidget() {
  const [stats, setStats] = useState([
    { l: 'Kurslar', v: '—', c: '📚' },
    { l: 'Ishga joylashgan', v: '—', c: '💼' },
    { l: 'Foydalanuvchilar', v: '—', c: '👥' },
    { l: 'Tadbirlar', v: '—', c: '📅' },
  ]);

  useEffect(() => {
    supabaseAny.from('platform_statistics').select('metric_name, metric_value')
      .in('metric_name', ['courses_completed', 'jobs_placed', 'active_users_monthly', 'events_held'])
      .is('region', null)
      .then(({ data }) => {
        if (data && data.length > 0) {
          const map = Object.fromEntries(data.map(d => [d.metric_name, d.metric_value]));
          setStats([
            { l: 'Kurslar', v: String(map.courses_completed ?? '—'), c: '📚' },
            { l: 'Ishga joylashgan', v: String(map.jobs_placed ?? '—'), c: '💼' },
            { l: 'Foydalanuvchilar', v: String(map.active_users_monthly ?? '—'), c: '👥' },
            { l: 'Tadbirlar', v: String(map.events_held ?? '—'), c: '📅' },
          ]);
        }
      });
  }, []);

  return (
    <div className="grid grid-cols-2 gap-3">
      {stats.map((s, i) => (
        <div key={i} className="text-center p-2 rounded-lg" style={{ background: 'var(--theme-surface-2, #f3f4f6)' }}>
          <div className="text-lg">{s.c}</div>
          <div className="text-base font-bold" style={{ color: 'var(--theme-text)' }}>{s.v}</div>
          <div className="text-[10px]" style={{ color: 'var(--theme-text-muted)' }}>{s.l}</div>
        </div>
      ))}
    </div>
  );
}

function QuickActionsWidget() {
  return (
    <div className="grid grid-cols-2 gap-2">
      {[{ l: 'AI Yordam', p: '/dashboard/mentor', ic: '🤖' }, { l: 'Kurs', p: '/dashboard/education', ic: '📚' },
        { l: 'Forum', p: '/dashboard/social', ic: '💬' }, { l: 'Tadbirlar', p: '/dashboard/events', ic: '📅' },
      ].map((a, i) => (
        <Link key={i} to={a.p} className="flex items-center gap-2 p-2 rounded-lg text-xs font-medium hover:opacity-80 transition-opacity" style={{ background: 'var(--theme-primary-light)', color: 'var(--theme-primary)' }}>
          <span>{a.ic}</span> {a.l}
        </Link>
      ))}
    </div>
  );
}

function MentorWidget() {
  return (
    <div className="space-y-2">
      <div className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>Bugungi fikr</div>
      <div className="text-sm italic" style={{ color: 'var(--theme-text)' }}>"Har qanday yo'l birinchi qadamdan boshlanadi."</div>
      <div className="text-[10px]" style={{ color: 'var(--theme-text-muted)' }}>— Lao Tzu</div>
    </div>
  );
}

function SportsWidget() {
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <span className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>Bu hafta</span>
        <Badge variant="success" size="sm">5/7 kun</Badge>
      </div>
      <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--theme-surface-2)' }}>
        <div className="h-full bg-green-500 rounded-full" style={{ width: '71%' }} />
      </div>
    </div>
  );
}

function NotificationsWidget() {
  return (
    <div className="space-y-2">
      {[{ t: 'Yangi kurs qo\'shildi', time: '2 soat oldin', type: 'info' }, { t: 'Ariza qabul qilindi', time: 'kecha', type: 'success' }].map((n, i) => (
        <div key={i} className="flex items-start gap-2">
          <Badge variant={n.type as 'info' | 'success'} size="sm">•</Badge>
          <div>
            <div className="text-xs" style={{ color: 'var(--theme-text)' }}>{n.t}</div>
            <div className="text-[10px]" style={{ color: 'var(--theme-text-muted)' }}>{n.time}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function WeatherWidget() {
  return (
    <div className="flex items-center gap-3">
      <span className="text-3xl">☀️</span>
      <div>
        <div className="text-lg font-bold" style={{ color: 'var(--theme-text)' }}>28°C</div>
        <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>Toshkent, ochiq</div>
      </div>
    </div>
  );
}

function BuddyWidget() {
  return (
    <div className="space-y-2">
      <div className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>Sizning buddy</div>
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-teal-100 flex items-center justify-center text-sm">👤</div>
        <div>
          <div className="text-xs font-medium" style={{ color: 'var(--theme-text)' }}>Aziza R.</div>
          <div className="text-[10px] text-green-600">● Onlayn</div>
        </div>
      </div>
    </div>
  );
}

/* ── Widget Registry ── */
const ALL_WIDGETS: WidgetDef[] = [
  { id: 'profile', name: 'Profil', icon: Users, category: 'Shaxsiy', color: 'blue', size: 'sm', component: ProfileWidget },
  { id: 'courses', name: 'Kurslar', icon: GraduationCap, category: "Ta'lim", color: 'blue', size: 'sm', component: CoursesWidget },
  { id: 'jobs', name: 'Ish joylari', icon: Building2, category: 'Karera', color: 'emerald', size: 'sm', component: JobsWidget },
  { id: 'health', name: "Sog'liq", icon: HeartPulse, category: "Sog'liq", color: 'red', size: 'sm', component: HealthWidget },
  { id: 'mood', name: 'Kayfiyat', icon: Heart, category: 'Ruhiy', color: 'pink', size: 'md', component: MoodWidget },
  { id: 'events', name: 'Tadbirlar', icon: Calendar, category: 'Jamiyat', color: 'amber', size: 'sm', component: EventsWidget },
  { id: 'stats', name: 'Statistika', icon: TrendingUp, category: 'Shaxsiy', color: 'indigo', size: 'md', component: StatsWidget },
  { id: 'quickActions', name: 'Tez amallar', icon: Target, category: 'Umumiy', color: 'purple', size: 'md', component: QuickActionsWidget },
  { id: 'mentor', name: 'Murshid', icon: Sparkles, category: 'Murshid', color: 'amber', size: 'sm', component: MentorWidget },
  { id: 'sports', name: 'Sport', icon: Dumbbell, category: 'Sport', color: 'green', size: 'sm', component: SportsWidget },
  { id: 'notifications', name: 'Bildirishnomalar', icon: Bell, category: 'Umumiy', color: 'red', size: 'sm', component: NotificationsWidget },
  { id: 'weather', name: "Ob-havo", icon: Globe2, category: 'Umumiy', color: 'sky', size: 'sm', component: WeatherWidget },
  { id: 'buddy', name: 'Buddy', icon: Users, category: 'Jamiyat', color: 'teal', size: 'sm', component: BuddyWidget },
];

/* ── Predefined Layouts ── */
const PRESET_LAYOUTS: Record<string, { name: string; emoji: string; widgets: string[] }> = {
  default: { name: 'Standart', emoji: '🏠', widgets: ['profile', 'courses', 'jobs', 'health', 'events', 'stats', 'quickActions', 'notifications'] },
  health: { name: "Sog'liq", emoji: '💊', widgets: ['health', 'mood', 'sports', 'mentor', 'notifications'] },
  career: { name: 'Karera', emoji: '💼', widgets: ['profile', 'jobs', 'courses', 'stats', 'events'] },
  community: { name: 'Jamiyat', emoji: '🤝', widgets: ['events', 'buddy', 'notifications', 'quickActions'] },
  minimal: { name: 'Minimal', emoji: '✨', widgets: ['quickActions', 'notifications', 'weather'] },
  everything: { name: 'Hammasi', emoji: '🌟', widgets: ALL_WIDGETS.map(w => w.id) },
};

const STORAGE_KEY = 'imkon_dashboard_layout';

function loadLayout(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /**/ }
  return PRESET_LAYOUTS['default']?.widgets ?? [];
}

function saveLayout(widgets: string[]) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(widgets)); } catch { /**/ }
}

/* ── Main Component ── */
export function DashboardOverview() {
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  const [activeWidgets, setActiveWidgets] = useState<string[]>(loadLayout);
  const [editMode, setEditMode] = useState(false);
  const [showAddPanel, setShowAddPanel] = useState(false);
  const [presetMenuOpen, setPresetMenuOpen] = useState(false);

  const name = user?.user_metadata?.full_name ?? t('profile.user');
  const hour = new Date().getHours();
  const greeting = hour < 12 ? t('greeting.morning') : hour < 18 ? t('greeting.afternoon') : t('greeting.evening');

  const addWidget = useCallback((id: string) => {
    setActiveWidgets(prev => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      saveLayout(next);
      return next;
    });
  }, []);

  const removeWidget = useCallback((id: string) => {
    setActiveWidgets(prev => {
      const next = prev.filter(w => w !== id);
      saveLayout(next);
      return next;
    });
  }, []);

  const moveWidget = useCallback((id: string, dir: 'up' | 'down') => {
    setActiveWidgets(prev => {
      const idx = prev.indexOf(id);
      if (idx === -1) return prev;
      const next = [...prev];
      const swap = dir === 'up' ? idx - 1 : idx + 1;
      if (swap < 0 || swap >= next.length) return prev;
      const tmp = next[idx] as string; next[idx] = next[swap] as string; next[swap] = tmp;
      saveLayout(next);
      return next;
    });
  }, []);

  const applyPreset = useCallback((key: string) => {
    const widgets = PRESET_LAYOUTS[key]?.widgets ?? PRESET_LAYOUTS['default']?.widgets ?? [];
    setActiveWidgets(widgets);
    saveLayout(widgets);
    setPresetMenuOpen(false);
  }, []);

  const availableToAdd = ALL_WIDGETS.filter(w => !activeWidgets.includes(w.id));

  return (
    <div className="space-y-6">
      {/* ── Welcome Hero ── */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#0050b3] via-[#003d80] to-[#002766] rounded-2xl p-6 sm:p-8 text-white">
        <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-white/5" />
        <div className="absolute -bottom-14 -left-14 w-56 h-56 rounded-full bg-white/5" />
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="h-5 w-5 text-amber-300" aria-hidden="true" />
            <span className="text-blue-200 text-sm font-medium">{t('platform')}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold">{greeting}, {name}! 👋</h1>
          <p className="text-blue-100 mt-2 text-lg">{t('greeting.question')}</p>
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

      {/* ── Customize Controls ── */}
      <div className="flex items-center gap-2 flex-wrap">
        <Button
          variant={editMode ? 'default' : 'outline'}
          onClick={() => { setEditMode(!editMode); setShowAddPanel(false); }}
        >
          {editMode ? <Save className="h-4 w-4" aria-hidden="true" /> : <Settings2 className="h-4 w-4" aria-hidden="true" />}
          {editMode ? t('save', 'Saqlash') : t('widgets.customize', 'Sozlash')}
        </Button>

        {editMode && (
          <>
            <Button variant="outline" onClick={() => setShowAddPanel(!showAddPanel)}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              {t('widgets.addWidget', 'Widget qo\'shish')}
            </Button>

            <div className="relative">
              <Button variant="outline" onClick={() => setPresetMenuOpen(!presetMenuOpen)}>
                <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                {t('widgets.presets', 'Shablonlar')}
                <ChevronDown className="h-3 w-3" aria-hidden="true" />
              </Button>
              {presetMenuOpen && (
                <div className="absolute top-full left-0 mt-1 w-48 rounded-xl shadow-xl border z-50 py-1" style={{ background: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}>
                  {Object.entries(PRESET_LAYOUTS).map(([key, preset]) => (
                    <button
                      key={key}
                      onClick={() => applyPreset(key)}
                      className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100 flex items-center gap-2"
                      style={{ color: 'var(--theme-text)' }}
                    >
                      <span>{preset.emoji}</span> {preset.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <Button variant="outline" onClick={() => applyPreset('default')}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              {t('widgets.reset', 'Qaytarish')}
            </Button>
          </>
        )}
      </div>

      {/* ── Add Widget Panel ── */}
      {editMode && showAddPanel && (
        <Card>
          <CardHeader>
            <h3 className="text-sm font-semibold" style={{ color: 'var(--theme-text)' }}>
              <Plus className="h-4 w-4 inline mr-1" aria-hidden="true" />
              {t('widgets.availableWidgets', 'Mavjud widgetlar')}
            </h3>
          </CardHeader>
          <CardContent>
            {availableToAdd.length === 0 ? (
              <p className="text-sm text-center py-4" style={{ color: 'var(--theme-text-muted)' }}>
                Barcha widgetlar qo'shilgan ✓
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2">
                {availableToAdd.map(w => (
                  <button
                    key={w.id}
                    onClick={() => addWidget(w.id)}
                    className="flex flex-col items-center gap-1 p-3 rounded-lg border text-xs font-medium hover:shadow-sm transition-all"
                    style={{ borderColor: 'var(--theme-border)', color: 'var(--theme-text)' }}
                  >
                    <w.icon className="h-5 w-5" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
                    {w.name}
                    <Badge variant="info" size="sm">{w.category}</Badge>
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* ── Recovery Module Hero ── */}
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
            </div>
          </div>
        </div>
      </Link>

      {/* ── Widget Grid ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {activeWidgets.map(widgetId => {
          const widget = ALL_WIDGETS.find(w => w.id === widgetId);
          if (!widget) return null;
          const WidgetComponent = widget.component;

          return (
            <Card key={widgetId} className={cn(
              'relative',
              editMode && 'ring-2 ring-dashed ring-blue-300',
              widget.size === 'md' && 'sm:col-span-2',
              widget.size === 'lg' && 'sm:col-span-2 lg:col-span-3',
            )}>
              {editMode && (
                <div className="absolute top-1 right-1 flex gap-0.5 z-10">
                  <button
                    onClick={() => moveWidget(widgetId, 'up')}
                    className="p-1 rounded text-gray-400 hover:text-gray-700 hover:bg-gray-100"
                    aria-label="Move up"
                  >
                    <Minimize2 className="h-3 w-3" />
                  </button>
                  <button
                    onClick={() => moveWidget(widgetId, 'down')}
                    className="p-1 rounded text-gray-400 hover:text-gray-700 hover:bg-gray-100"
                    aria-label="Move down"
                  >
                    <Maximize2 className="h-3 w-3" />
                  </button>
                  <button
                    onClick={() => removeWidget(widgetId)}
                    className="p-1 rounded text-red-400 hover:text-red-600 hover:bg-red-50"
                    aria-label="Remove widget"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}

              <CardContent className="pt-4 pb-3">
                <div className="flex items-center gap-2 mb-3">
                  {editMode && <GripVertical className="h-4 w-4 text-gray-300 cursor-grab" aria-hidden="true" />}
                  <widget.icon className="h-4 w-4" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
                  <span className="text-xs font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>{widget.name}</span>
                </div>
                <WidgetComponent />
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* ── Module Navigation (always visible) ── */}
      <div>
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: 'var(--theme-text)' }}>
          <Target className="h-5 w-5" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
          {t('sections.modules')}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {[
            { path: '/dashboard/education', icon: GraduationCap, label: t('modules.education', { ns: 'common' }), color: 'from-blue-500 to-indigo-600' },
            { path: '/dashboard/employment', icon: Building2, label: t('modules.employment', { ns: 'common' }), color: 'from-emerald-500 to-teal-600' },
            { path: '/dashboard/health', icon: HeartPulse, label: t('modules.health', { ns: 'common' }), color: 'from-red-500 to-rose-600' },
            { path: '/dashboard/social', icon: Users, label: t('modules.social', { ns: 'common' }), color: 'from-amber-500 to-orange-600' },
            { path: '/dashboard/accessibility', icon: Accessibility, label: t('modules.accessibility', { ns: 'common' }), color: 'from-purple-500 to-violet-600' },
          ].map(({ path, icon: Icon, label, color }) => (
            <Link key={path} to={path} className="group">
              <Card interactive className="h-full">
                <CardContent className="pt-5 pb-4 text-center">
                  <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br ${color} text-white mb-3 group-hover:scale-110 transition-transform`}>
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{label}</div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
