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
} from 'lucide-react';
import { useAuth } from '@/features/auth/AuthProvider';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { Avatar } from '@/components/ui/Avatar';
import { Skeleton } from '@/components/ui/Skeleton';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { AIChatWidget } from '@/components/AIChatWidget';
import { VoiceFirstProvider } from '@/features/voice-first/VoiceFirstProvider';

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
  { path: '/dashboard/social', icon: Users, labelKey: 'modules.social' },
  { path: '/dashboard/accessibility', icon: Accessibility, labelKey: 'modules.accessibility' },
] as const;

export function DashboardLayout() {
  const { user, isLoading, signOut } = useAuth();
  const { t } = useTranslation();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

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
              aria-label="Close menu"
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
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex-1" />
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
            <Outlet />
          </main>
        </VoiceFirstProvider>
      </div>

      {/* AI Chat Widget */}
      <AIChatWidget />
    </div>
  );
}
