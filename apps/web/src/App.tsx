import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import '@imkon/i18n';
import './features/landing/landing.css';
import { AuthProvider } from '@/features/auth/AuthProvider';
import { SignInForm } from '@/features/auth/SignInForm';
import { SignUpFlow } from '@/features/auth/SignUpFlow';
import { CheckEmailScreen } from '@/features/auth/CheckEmailScreen';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { DashboardOverview } from '@/features/dashboard/DashboardOverview';
import { EducationPage } from '@/features/education/EducationPage';
import { EmploymentPage } from '@/features/employment/EmploymentPage';
import { HealthPage } from '@/features/health/HealthPage';
import { SocialSupportPage } from '@/features/social/SocialSupportPage';
import { AccessibilityPage } from '@/features/accessibility/AccessibilityPage';
import { LandingPage } from '@/features/landing/LandingPage';
import { useTranslation } from 'react-i18next';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';

/* ============================================================
   Auth layout — centered card on gradient backdrop
   ============================================================ */
function AuthLayout({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation();

  return (
    <>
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
            <LanguageSwitcher />
          </div>
        </div>
      </header>
      <main id="main-content" role="main">
        <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-gradient-to-b from-blue-50 to-white py-12 px-4">
          {children}
        </div>
      </main>
    </>
  );
}

/* ============================================================
   APP ROOT
   ============================================================ */
export default function App() {
  const { t } = useTranslation();

  return (
    <BrowserRouter>
      <AuthProvider>
        <a
          href="#main-content"
          className="skip-to-content"
        >
          {t('skip_to_content')}
        </a>
        <Routes>
          {/* Landing — full standalone page with its own header/footer */}
          <Route path="/" element={<LandingPage />} />

          {/* Auth routes */}
          <Route path="/sign-in" element={<AuthLayout><SignInForm /></AuthLayout>} />
          <Route path="/sign-up" element={<AuthLayout><SignUpFlow /></AuthLayout>} />
          <Route path="/auth/check-email" element={<AuthLayout><CheckEmailScreen /></AuthLayout>} />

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
