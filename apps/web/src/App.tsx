import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import '@imkon/i18n';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { AuthProvider } from '@/features/auth/AuthProvider';
import { SignInForm } from '@/features/auth/SignInForm';
import { SignUpFlow } from '@/features/auth/SignUpFlow';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { DashboardOverview } from '@/features/dashboard/DashboardOverview';
import { EducationPage } from '@/features/education/EducationPage';
import { EmploymentPage } from '@/features/employment/EmploymentPage';
import { HealthPage } from '@/features/health/HealthPage';
import { SocialSupportPage } from '@/features/social/SocialSupportPage';
import { AccessibilityPage } from '@/features/accessibility/AccessibilityPage';
import {
  GraduationCap,
  Building2,
  HeartPulse,
  Users,
  Accessibility,
  ArrowRight,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';

function Header() {
  const { t } = useTranslation();
  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-gray-200" role="banner">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <a href="/" className="flex items-center gap-3 group" aria-label={t('app_name')}>
            <div className="w-9 h-9 bg-[#0050b3] rounded-lg flex items-center justify-center text-white font-bold text-lg">
              I
            </div>
            <span className="font-bold text-xl text-gray-900 group-hover:text-[#0050b3] transition-colors">
              IMKON
            </span>
          </a>
          <div className="flex items-center gap-4">
            <LanguageSwitcher />
            <a
              href="/sign-in"
              className="inline-flex items-center gap-2 min-h-[44px] px-4 text-sm font-medium text-[#0050b3] hover:bg-[#0050b3]/5 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00]"
            >
              {t('nav.sign_in', { defaultValue: 'Kirish' })}
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="bg-gray-50 border-t border-gray-200 py-8" role="contentinfo">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <p className="text-sm text-gray-500">
          {t('copyright', { year: new Date().getFullYear() })}
        </p>
      </div>
    </footer>
  );
}

const MODULE_ICONS = {
  education: GraduationCap,
  employment: Building2,
  health: HeartPulse,
  social: Users,
  accessibility: Accessibility,
} as const;

function HomePage() {
  const { t } = useTranslation();

  return (
    <>
      <section className="bg-gradient-to-b from-blue-50 to-white py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 leading-tight mb-6">
            IMKON
          </h1>
          <p className="text-xl text-gray-600 mb-4 max-w-2xl mx-auto leading-relaxed">
            {t('app_tagline')}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8">
            <a href="/sign-up">
              <Button size="lg">
                {t('modules.education', { defaultValue: "Ro'yxatdan o'tish" })}
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Button>
            </a>
          </div>
        </div>
      </section>

      <section className="py-16 px-4" aria-label="Modullar">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 sm:gap-6">
            {(Object.keys(MODULE_ICONS) as Array<keyof typeof MODULE_ICONS>).map((key) => {
              const Icon = MODULE_ICONS[key];
              return (
                <div
                  key={key}
                  className="flex flex-col items-center gap-3 p-6 rounded-xl border border-gray-200 bg-white hover:border-[#0050b3]/30 hover:shadow-md transition-all group cursor-pointer"
                >
                  <div className="p-3 rounded-lg bg-blue-50 group-hover:bg-[#0050b3]/10 transition-colors">
                    <Icon className="h-7 w-7 text-[#0050b3]" aria-hidden="true" />
                  </div>
                  <span className="text-sm font-medium text-gray-700 text-center">
                    {t(`modules.${key}`)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}

function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main id="main-content" role="main">
        {children}
      </main>
      <Footer />
    </>
  );
}

function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <PublicLayout>
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-gradient-to-b from-blue-50 to-white py-12 px-4">
        {children}
      </div>
    </PublicLayout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:bg-[#0050b3] focus:text-white focus:rounded-lg"
        >
          Skip to main content
        </a>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<PublicLayout><HomePage /></PublicLayout>} />
          <Route path="/sign-in" element={<AuthLayout><SignInForm /></AuthLayout>} />
          <Route path="/sign-up" element={<AuthLayout><SignUpFlow /></AuthLayout>} />

          {/* Protected dashboard routes */}
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<DashboardOverview />} />
            <Route path="education" element={<EducationPage />} />
            <Route path="employment" element={<EmploymentPage />} />
            <Route path="health" element={<HealthPage />} />
            <Route path="social" element={<SocialSupportPage />} />
            <Route path="accessibility" element={<AccessibilityPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
