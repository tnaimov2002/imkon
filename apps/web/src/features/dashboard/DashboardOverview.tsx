import {
  useState, useCallback, useEffect, useRef,
  type ElementType, type FC, type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { useTranslation } from 'react-i18next';
import {
  GraduationCap, Building2, HeartPulse, Users, Accessibility,
  Calendar, Bell, Heart, Sparkles, Target, TrendingUp, Compass,
  Dumbbell, Globe2, Plus, X, Settings2, LayoutGrid,
  Save, RotateCcw, ChevronDown, ChevronUp,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useAuth } from '@/features/auth/AuthProvider';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { localeFor, formatLongDate } from './locale';
import {
  ProfileWidget, CoursesWidget, JobsWidget, HealthWidget, MoodWidget,
  EventsWidget, StatsWidget, QuickActionsWidget, MentorWidget, SportsWidget,
  NotificationsWidget, WeatherWidget, BuddyWidget,
} from './widgets';
import '@/features/recovery/recovery.css';

/* ── Widget Definition ── */
interface WidgetDef {
  id: string;
  /** i18n key under `widgets.*` for the display name */
  nameKey: string;
  /** i18n key under `categories.*` for the category label */
  categoryKey: string;
  icon: ElementType;
  size: 'sm' | 'md' | 'lg' | 'xl';
  component: FC;
}

/* ── Widget Registry ── */
const ALL_WIDGETS: WidgetDef[] = [
  { id: 'profile', nameKey: 'profile', categoryKey: 'personal', icon: Users, size: 'sm', component: ProfileWidget },
  { id: 'courses', nameKey: 'courses', categoryKey: 'education', icon: GraduationCap, size: 'sm', component: CoursesWidget },
  { id: 'jobs', nameKey: 'jobs', categoryKey: 'career', icon: Building2, size: 'sm', component: JobsWidget },
  { id: 'health', nameKey: 'health', categoryKey: 'health', icon: HeartPulse, size: 'sm', component: HealthWidget },
  { id: 'mood', nameKey: 'mood', categoryKey: 'mental', icon: Heart, size: 'md', component: MoodWidget },
  { id: 'events', nameKey: 'events', categoryKey: 'community', icon: Calendar, size: 'sm', component: EventsWidget },
  { id: 'stats', nameKey: 'stats', categoryKey: 'personal', icon: TrendingUp, size: 'md', component: StatsWidget },
  { id: 'quickActions', nameKey: 'quickActions', categoryKey: 'general', icon: Target, size: 'md', component: QuickActionsWidget },
  { id: 'mentor', nameKey: 'mentor', categoryKey: 'mentor', icon: Sparkles, size: 'sm', component: MentorWidget },
  { id: 'sports', nameKey: 'sports', categoryKey: 'sport', icon: Dumbbell, size: 'sm', component: SportsWidget },
  { id: 'notifications', nameKey: 'notifications', categoryKey: 'general', icon: Bell, size: 'sm', component: NotificationsWidget },
  { id: 'weather', nameKey: 'weather', categoryKey: 'general', icon: Globe2, size: 'sm', component: WeatherWidget },
  { id: 'buddy', nameKey: 'buddy', categoryKey: 'community', icon: Users, size: 'sm', component: BuddyWidget },
];

/* ── Predefined Layouts ── */
const PRESET_LAYOUTS: Record<string, { emoji: string; widgets: string[] }> = {
  default: { emoji: '🏠', widgets: ['profile', 'courses', 'jobs', 'health', 'events', 'stats', 'quickActions', 'notifications'] },
  health: { emoji: '💊', widgets: ['health', 'mood', 'sports', 'mentor', 'notifications'] },
  career: { emoji: '💼', widgets: ['profile', 'jobs', 'courses', 'stats', 'events'] },
  community: { emoji: '🤝', widgets: ['events', 'buddy', 'notifications', 'quickActions'] },
  minimal: { emoji: '✨', widgets: ['quickActions', 'notifications', 'weather'] },
  everything: { emoji: '🌟', widgets: ALL_WIDGETS.map((w) => w.id) },
};

const STORAGE_KEY = 'imkon_dashboard_layout';

function loadLayout(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) return parsed.filter((id): id is string => typeof id === 'string');
    }
  } catch { /* ignore corrupt storage */ }
  return PRESET_LAYOUTS['default']?.widgets ?? [];
}

function saveLayout(widgets: string[]) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(widgets)); } catch { /* ignore */ }
}

/* ── Accessible Preset Menu ── */
interface PresetMenuProps {
  onApply: (key: string) => void;
}

function PresetMenu({ onApply }: PresetMenuProps) {
  const { t } = useTranslation('dashboard');
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const firstItemRef = useRef<HTMLButtonElement>(null);

  // Close on outside click.
  useEffect(() => {
    if (!open) return;
    function handlePointer(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handlePointer);
    return () => document.removeEventListener('mousedown', handlePointer);
  }, [open]);

  // Move focus to the first item when opened.
  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => firstItemRef.current?.focus());
    }
  }, [open]);

  const closeAndReturnFocus = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus();
  }, []);

  const handleMenuKeyDown = useCallback((e: ReactKeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeAndReturnFocus();
    }
  }, [closeAndReturnFocus]);

  return (
    <div className="relative" ref={containerRef}>
      <Button
        ref={triggerRef}
        variant="outline"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <LayoutGrid className="h-4 w-4" aria-hidden="true" />
        {t('widgets.presets')}
        <ChevronDown className="h-3 w-3" aria-hidden="true" />
      </Button>
      {open && (
        <div
          role="menu"
          aria-label={t('widgets.presets')}
          onKeyDown={handleMenuKeyDown}
          className="absolute top-full left-0 mt-1 w-52 rounded-xl shadow-xl border z-50 py-1"
          style={{ background: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}
        >
          {Object.entries(PRESET_LAYOUTS).map(([key, preset], idx) => (
            <button
              key={key}
              ref={idx === 0 ? firstItemRef : undefined}
              role="menuitem"
              onClick={() => { onApply(key); closeAndReturnFocus(); }}
              className="w-full text-left px-3 py-2 text-sm min-h-[44px] flex items-center gap-2 hover:bg-black/5 focus-visible:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#ff6b00]"
              style={{ color: 'var(--theme-text)' }}
            >
              <span aria-hidden="true">{preset.emoji}</span> {t(`presets.${key}`)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Main Component ── */
export function DashboardOverview() {
  const { t, i18n } = useTranslation('dashboard');
  const { user } = useAuth();
  const [activeWidgets, setActiveWidgets] = useState<string[]>(loadLayout);
  const [editMode, setEditMode] = useState(false);
  const [showAddPanel, setShowAddPanel] = useState(false);

  const name = (user?.user_metadata?.full_name as string | undefined) ?? t('profile.user');
  const hour = new Date().getHours();
  const greeting = hour < 12 ? t('greeting.morning') : hour < 18 ? t('greeting.afternoon') : t('greeting.evening');
  const locale = localeFor(i18n.language);

  const addWidget = useCallback((id: string) => {
    setActiveWidgets((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      saveLayout(next);
      return next;
    });
  }, []);

  const removeWidget = useCallback((id: string) => {
    setActiveWidgets((prev) => {
      const next = prev.filter((w) => w !== id);
      saveLayout(next);
      return next;
    });
  }, []);

  const moveWidget = useCallback((id: string, dir: 'up' | 'down') => {
    setActiveWidgets((prev) => {
      const idx = prev.indexOf(id);
      if (idx === -1) return prev;
      const swap = dir === 'up' ? idx - 1 : idx + 1;
      if (swap < 0 || swap >= prev.length) return prev;
      const next = [...prev];
      const tmp = next[idx] as string;
      next[idx] = next[swap] as string;
      next[swap] = tmp;
      saveLayout(next);
      return next;
    });
  }, []);

  const applyPreset = useCallback((key: string) => {
    const widgets = PRESET_LAYOUTS[key]?.widgets ?? PRESET_LAYOUTS['default']?.widgets ?? [];
    setActiveWidgets(widgets);
    saveLayout(widgets);
  }, []);

  const availableToAdd = ALL_WIDGETS.filter((w) => !activeWidgets.includes(w.id));

  return (
    <div className="space-y-6">
      {/* ── Welcome Hero ── */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#0050b3] via-[#003d80] to-[#002766] rounded-2xl p-6 sm:p-8 text-white">
        <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-white/5" aria-hidden="true" />
        <div className="absolute -bottom-14 -left-14 w-56 h-56 rounded-full bg-white/5" aria-hidden="true" />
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
              {formatLongDate(new Date().toISOString(), locale)}
            </div>
          </div>
        </div>
      </div>

      {/* ── Customize Controls ── */}
      <div className="flex items-center gap-2 flex-wrap">
        <Button
          variant={editMode ? 'default' : 'outline'}
          onClick={() => { setEditMode(!editMode); setShowAddPanel(false); }}
          aria-pressed={editMode}
        >
          {editMode ? <Save className="h-4 w-4" aria-hidden="true" /> : <Settings2 className="h-4 w-4" aria-hidden="true" />}
          {editMode ? t('widgets.done') : t('widgets.customize')}
        </Button>

        {editMode && (
          <>
            <Button variant="outline" onClick={() => setShowAddPanel(!showAddPanel)} aria-expanded={showAddPanel}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              {t('widgets.addWidget')}
            </Button>

            <PresetMenu onApply={applyPreset} />

            <Button variant="outline" onClick={() => applyPreset('default')}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              {t('widgets.reset')}
            </Button>
          </>
        )}
      </div>

      {/* ── Add Widget Panel ── */}
      {editMode && showAddPanel && (
        <Card>
          <CardHeader>
            <h2 className="text-sm font-semibold flex items-center gap-1" style={{ color: 'var(--theme-text)' }}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              {t('widgets.availableWidgets')}
            </h2>
          </CardHeader>
          <CardContent>
            {availableToAdd.length === 0 ? (
              <p className="text-sm text-center py-4" style={{ color: 'var(--theme-text-muted)' }}>
                {t('widgets.allAdded')}
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2">
                {availableToAdd.map((w) => (
                  <button
                    key={w.id}
                    onClick={() => addWidget(w.id)}
                    className="flex flex-col items-center gap-1 p-3 rounded-lg border text-xs font-medium min-h-[44px] hover:shadow-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00]"
                    style={{ borderColor: 'var(--theme-border)', color: 'var(--theme-text)' }}
                  >
                    <w.icon className="h-5 w-5" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
                    {t(`widgets.${w.nameKey}`)}
                    <Badge variant="info" size="sm">{t(`categories.${w.categoryKey}`)}</Badge>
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
        {activeWidgets.map((widgetId, index) => {
          const widget = ALL_WIDGETS.find((w) => w.id === widgetId);
          if (!widget) return null;
          const WidgetComponent = widget.component;
          const widgetName = t(`widgets.${widget.nameKey}`);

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
                    disabled={index === 0}
                    className="p-1 rounded min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00]"
                    aria-label={t('widgets.moveUp', { name: widgetName })}
                  >
                    <ChevronUp className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    onClick={() => moveWidget(widgetId, 'down')}
                    disabled={index === activeWidgets.length - 1}
                    className="p-1 rounded min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00]"
                    aria-label={t('widgets.moveDown', { name: widgetName })}
                  >
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    onClick={() => removeWidget(widgetId)}
                    className="p-1 rounded min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-red-400 hover:text-red-600 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00]"
                    aria-label={t('widgets.removeWidget', { name: widgetName })}
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              )}

              <CardContent className="pt-4 pb-3">
                <div className="flex items-center gap-2 mb-3">
                  <widget.icon className="h-4 w-4" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
                  <span className="text-xs font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>{widgetName}</span>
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
                  <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br ${color} text-white mb-3 group-hover:scale-110 transition-transform motion-reduce:transform-none`}>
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
