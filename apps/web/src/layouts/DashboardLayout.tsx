import { Navigate, Outlet, Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  GraduationCap,
  Building2,
  HeartPulse,
  Users,
  Accessibility,
  Compass,
  User,
  Settings,
  LogOut,
  Menu,
  X,
  Mic,
  Home,
  Baby,
  Sparkles,
  Dumbbell,
  Palette,
  ShoppingBag,
  PlaneTakeoff,
  Landmark,
  HeartHandshake,
  Brain,
  Scan,
  Hand,
  Activity,
  FileText,
  Heart,
  Copy,
  Briefcase,
  BookOpen,
  Award,
  Crown,
  Store,
  Gift,
  UsersRound,
  Calendar,
  Globe2,
  MapPin,
  Search,
  WifiOff,
  Code2,
  UserCog,
  Database as DatabaseIcon,
  Fingerprint,
  BarChart3,
  Brush,
  Flower2,
  BookMarked,
  Gamepad2,
  Headphones,
  Timer,
  Microscope,
  ShieldAlert,
  PawPrint,
  ScrollText,
} from 'lucide-react';
import { useAuth } from '@/features/auth/AuthProvider';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { ThemeSwitcher } from '@/components/ThemeSwitcher';
import { Avatar } from '@/components/ui/Avatar';
import { Skeleton } from '@/components/ui/Skeleton';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { AIChatWidget } from '@/components/AIChatWidget';
import { VoiceFirstProvider } from '@/features/voice-first/VoiceFirstProvider';
import { SuperSearch } from '@/features/search/SuperSearch';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { NotificationBell } from '@/components/NotificationBell';

const NAV_ITEMS = [
  { path: '/dashboard/recovery', icon: Compass, labelKey: 'modules.recovery', isRecovery: true },
  { path: '/dashboard/education', icon: GraduationCap, labelKey: 'modules.education' },
  { path: '/dashboard/employment', icon: Building2, labelKey: 'modules.employment' },
  { path: '/dashboard/health', icon: HeartPulse, labelKey: 'modules.health' },
  { path: '/dashboard/oila', icon: Home, labelKey: 'modules.oila' },
  { path: '/dashboard/bolalar', icon: Baby, labelKey: 'modules.bolalar' },
  { path: '/dashboard/mentor', icon: Sparkles, labelKey: 'modules.mentor' },
  { path: '/dashboard/sports', icon: Dumbbell, labelKey: 'modules.sports' },
  { path: '/dashboard/culture', icon: Palette, labelKey: 'modules.culture' },
  { path: '/dashboard/marketplace', icon: ShoppingBag, labelKey: 'modules.marketplace' },
  { path: '/dashboard/tourism', icon: PlaneTakeoff, labelKey: 'modules.tourism' },
  { path: '/dashboard/housing', icon: Landmark, labelKey: 'modules.housing' },
  { path: '/dashboard/parenting', icon: HeartHandshake, labelKey: 'modules.parenting' },
  { path: '/dashboard/mental-health', icon: Brain, labelKey: 'modules.mentalHealth' },
  { path: '/dashboard/ar-navigation', icon: Scan, labelKey: 'modules.arNavigation' },
  { path: '/dashboard/usl-translator', icon: Hand, labelKey: 'modules.uslTranslator' },
  { path: '/dashboard/predictive-health', icon: Activity, labelKey: 'modules.predictiveHealth' },
  { path: '/dashboard/documents', icon: FileText, labelKey: 'modules.documents' },
  { path: '/dashboard/emotion-aware', icon: Heart, labelKey: 'modules.emotionAware' },
  { path: '/dashboard/digital-twin', icon: Copy, labelKey: 'modules.digitalTwin' },
  { path: '/dashboard/business-portal', icon: Briefcase, labelKey: 'modules.businessPortal' },
  { path: '/dashboard/enterprise', icon: Building2, labelKey: 'modules.enterprise' },
  { path: '/dashboard/academy', icon: BookOpen, labelKey: 'modules.academy' },
  { path: '/dashboard/certifications', icon: Award, labelKey: 'modules.certifications' },
  { path: '/dashboard/premium', icon: Crown, labelKey: 'modules.premium' },
  { path: '/dashboard/services-marketplace', icon: Store, labelKey: 'modules.servicesMarketplace' },
  { path: '/dashboard/foundation', icon: Gift, labelKey: 'modules.foundation' },
  { path: '/dashboard/buddy', icon: UsersRound, labelKey: 'modules.buddy' },
  { path: '/dashboard/speakers-bureau', icon: Mic, labelKey: 'modules.speakersBureau' },
  { path: '/dashboard/events', icon: Calendar, labelKey: 'modules.events' },
  { path: '/dashboard/chapters', icon: MapPin, labelKey: 'modules.chapters' },
  { path: '/dashboard/international', icon: Globe2, labelKey: 'modules.international' },
  { path: '/dashboard/social', icon: Users, labelKey: 'modules.social' },
  { path: '/dashboard/accessibility', icon: Accessibility, labelKey: 'modules.accessibility' },
  { path: '/dashboard/theme-settings', icon: Palette, labelKey: 'modules.themeSettings' },
  { path: '/dashboard/offline', icon: WifiOff, labelKey: 'modules.offline' },
  { path: '/dashboard/embed-widgets', icon: Code2, labelKey: 'modules.embedWidgets' },
  { path: '/dashboard/multi-account', icon: UserCog, labelKey: 'modules.multiAccount' },
  { path: '/dashboard/data-portability', icon: DatabaseIcon, labelKey: 'modules.dataPortability' },
  { path: '/dashboard/mygov-sso', icon: Globe2, labelKey: 'modules.mygovSso' },
  { path: '/dashboard/e-imzo', icon: Fingerprint, labelKey: 'modules.eImzo' },
  { path: '/dashboard/gov-statistics', icon: BarChart3, labelKey: 'modules.govStatistics' },
  { path: '/dashboard/artisanal', icon: Brush, labelKey: 'modules.artisanal' },
  { path: '/dashboard/garden', icon: Flower2, labelKey: 'modules.garden' },
  { path: '/dashboard/oral-history', icon: BookMarked, labelKey: 'modules.oralHistory' },
  { path: '/dashboard/gaming', icon: Gamepad2, labelKey: 'modules.gaming' },
  { path: '/dashboard/podcasts', icon: Headphones, labelKey: 'modules.podcasts' },
  { path: '/dashboard/time-bank', icon: Timer, labelKey: 'modules.timeBank' },
  { path: '/dashboard/research', icon: Microscope, labelKey: 'modules.research' },
  { path: '/dashboard/crisis', icon: ShieldAlert, labelKey: 'modules.crisis' },
  { path: '/dashboard/animals', icon: PawPrint, labelKey: 'modules.animals' },
  { path: '/dashboard/estate', icon: ScrollText, labelKey: 'modules.estate' },
] as const;

export function DashboardLayout() {
  const { user, isLoading, signOut } = useAuth();
  const { t } = useTranslation();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  // Ctrl+K / Cmd+K shortcut for Super Search
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(prev => !prev);
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="text-center space-y-4">
          <Skeleton className="h-12 w-12 rounded-full mx-auto" />
          <Skeleton className="h-4 w-32 mx-auto" />
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/sign-in" replace />;
  }

  const userName = user.user_metadata?.full_name ?? user.email ?? 'User';

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 transform transition-transform duration-200 lg:static lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        )}
        aria-label="Main navigation"
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center gap-3 h-16 px-6 border-b border-gray-200">
            <div className="w-8 h-8 bg-[#0050b3] rounded-lg flex items-center justify-center text-white font-bold text-sm">
              I
            </div>
            <span className="font-bold text-lg text-gray-900">IMKON</span>
            <button
              className="ml-auto lg:hidden min-h-[44px] min-w-[44px] flex items-center justify-center text-gray-400 hover:text-gray-600"
              onClick={() => setSidebarOpen(false)}
              aria-label={t('nav.close_menu')}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Nav links */}
          <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
            {NAV_ITEMS.map(({ path, icon: Icon, labelKey, ...rest }) => {
              const isActive = location.pathname.startsWith(path);
              const isRecovery = 'isRecovery' in rest && rest.isRecovery;
              return (
                <Link
                  key={path}
                  to={path}
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors min-h-[44px]',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00]',
                    isRecovery && 'sidebar-recovery-accent',
                    isActive
                      ? isRecovery
                        ? 'bg-emerald-50 text-emerald-700 border-l-[3px] border-emerald-600'
                        : 'bg-[#0050b3]/10 text-[#0050b3]'
                      : isRecovery
                        ? 'text-emerald-700 hover:bg-emerald-50'
                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
                  )}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                  {t(labelKey)}
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="border-t border-gray-200 p-3 space-y-1">
            <Link
              to="/dashboard/profile"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100 min-h-[44px]"
            >
              <User className="h-5 w-5" aria-hidden="true" />
              {t('nav.profile')}
            </Link>
            <Link
              to="/dashboard/settings"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100 min-h-[44px]"
            >
              <Settings className="h-5 w-5" aria-hidden="true" />
              {t('nav.settings')}
            </Link>
            <button
              onClick={signOut}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-600 hover:bg-red-50 min-h-[44px]"
            >
              <LogOut className="h-5 w-5" aria-hidden="true" />
              {t('nav.sign_out')}
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex items-center gap-4 h-16 bg-white border-b border-gray-200 px-4 lg:px-8">
          <button
            className="lg:hidden min-h-[44px] min-w-[44px] flex items-center justify-center text-gray-600 hover:text-gray-900 rounded-lg"
            onClick={() => setSidebarOpen(true)}
            aria-label={t('nav.open_menu')}
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex-1" />
          {/* Search bar */}
          <button
            onClick={() => setSearchOpen(true)}
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg border text-sm text-gray-400 hover:text-gray-600 hover:border-gray-300 transition-colors"
            style={{ borderColor: 'var(--theme-border)', color: 'var(--theme-text-muted)' }}
            aria-label="Search (Ctrl+K)"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span className="hidden md:inline">{t('nav.search')}</span>
            <kbd className="hidden lg:inline-flex px-1.5 py-0.5 text-[10px] font-mono bg-gray-100 text-gray-400 rounded border border-gray-200">⌘K</kbd>
          </button>
          <button
            onClick={() => setSearchOpen(true)}
            className="sm:hidden min-h-[44px] min-w-[44px] flex items-center justify-center text-gray-500 hover:text-gray-700"
            aria-label="Search"
          >
            <Search className="h-5 w-5" />
          </button>
          <ThemeSwitcher />
          <NotificationBell />
          <LanguageSwitcher />
          <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
            <Avatar alt={userName} size="sm" />
            <span className="hidden sm:block text-sm font-medium text-gray-700 max-w-[120px] truncate">
              {userName}
            </span>
          </div>
        </header>

        {/* Page content — wrapped in VoiceFirstProvider for voice commands */}
        <VoiceFirstProvider>
          <main id="main-content" className="flex-1 overflow-y-auto p-4 lg:p-8" role="main">
            <ErrorBoundary>
              <Outlet />
            </ErrorBoundary>
          </main>
        </VoiceFirstProvider>
      </div>

      {/* AI Chat Widget */}
      <AIChatWidget />

      {/* Super Search Overlay */}
      {searchOpen && <SuperSearch onClose={() => setSearchOpen(false)} />}
    </div>
  );
}
