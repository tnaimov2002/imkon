import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import '@imkon/i18n';
import './features/landing/landing.css';
import { AuthProvider } from '@/features/auth/AuthProvider';
import { SignInForm } from '@/features/auth/SignInForm';
import { SignUpFlow } from '@/features/auth/SignUpFlow';
import { ForgotPasswordForm } from '@/features/auth/ForgotPasswordForm';
import { ResetPasswordForm } from '@/features/auth/ResetPasswordForm';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { useTranslation } from 'react-i18next';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { ErrorBoundary } from '@/components/ErrorBoundary';

/* ── Lazy-loaded feature modules (code-splitting) ──────── */
const DashboardOverview = lazy(() => import('@/features/dashboard/DashboardOverview').then(m => ({ default: m.DashboardOverview })));
const ProfilePage = lazy(() => import('@/features/dashboard/profile/ProfilePage').then(m => ({ default: m.ProfilePage })));
const SettingsPage = lazy(() => import('@/features/dashboard/settings/SettingsPage').then(m => ({ default: m.SettingsPage })));
const EducationPage = lazy(() => import('@/features/education/EducationPage').then(m => ({ default: m.EducationPage })));
const CourseDetailPage = lazy(() => import('@/features/education/CourseDetailPage').then(m => ({ default: m.CourseDetailPage })));
const EmploymentPage = lazy(() => import('@/features/employment/EmploymentPage').then(m => ({ default: m.EmploymentPage })));
const VacancyDetailPage = lazy(() => import('@/features/employment/VacancyDetailPage').then(m => ({ default: m.VacancyDetailPage })));
const HealthPage = lazy(() => import('@/features/health/HealthPage').then(m => ({ default: m.HealthPage })));
const SocialSupportPage = lazy(() => import('@/features/social/SocialSupportPage').then(m => ({ default: m.SocialSupportPage })));
const AccessibilityPage = lazy(() => import('@/features/accessibility/AccessibilityPage').then(m => ({ default: m.AccessibilityPage })));
const RecoveryPage = lazy(() => import('@/features/recovery/RecoveryPage').then(m => ({ default: m.RecoveryPage })));
const OilaPage = lazy(() => import('@/features/oila/OilaPage').then(m => ({ default: m.OilaPage })));
const BolalarPage = lazy(() => import('@/features/bolalar/BolalarPage').then(m => ({ default: m.BolalarPage })));
const MentorPage = lazy(() => import('@/features/mentor/MentorPage').then(m => ({ default: m.MentorPage })));
const SportsPage = lazy(() => import('@/features/sports/SportsPage').then(m => ({ default: m.SportsPage })));
const CulturePage = lazy(() => import('@/features/culture/CulturePage').then(m => ({ default: m.CulturePage })));
const MarketplacePage = lazy(() => import('@/features/marketplace/MarketplacePage').then(m => ({ default: m.MarketplacePage })));
const TourismPage = lazy(() => import('@/features/tourism/TourismPage').then(m => ({ default: m.TourismPage })));
const HousingPage = lazy(() => import('@/features/housing/HousingPage').then(m => ({ default: m.HousingPage })));
const ParentingPage = lazy(() => import('@/features/parenting/ParentingPage').then(m => ({ default: m.ParentingPage })));
const MentalHealthPage = lazy(() => import('@/features/mental-health/MentalHealthPage').then(m => ({ default: m.MentalHealthPage })));
const ARNavigationPage = lazy(() => import('@/features/ar-navigation/ARNavigationPage').then(m => ({ default: m.ARNavigationPage })));
const USLTranslatorPage = lazy(() => import('@/features/usl-translator/USLTranslatorPage').then(m => ({ default: m.USLTranslatorPage })));
const PredictiveHealthPage = lazy(() => import('@/features/predictive-health/PredictiveHealthPage').then(m => ({ default: m.PredictiveHealthPage })));
const DocumentsPage = lazy(() => import('@/features/documents/DocumentsPage').then(m => ({ default: m.DocumentsPage })));
const EmotionAwarePage = lazy(() => import('@/features/emotion-aware/EmotionAwarePage').then(m => ({ default: m.EmotionAwarePage })));
const DigitalTwinPage = lazy(() => import('@/features/digital-twin/DigitalTwinPage').then(m => ({ default: m.DigitalTwinPage })));
const BusinessPortalPage = lazy(() => import('@/features/business-portal/BusinessPortalPage').then(m => ({ default: m.BusinessPortalPage })));
const EnterprisePage = lazy(() => import('@/features/enterprise/EnterprisePage').then(m => ({ default: m.EnterprisePage })));
const AcademyPage = lazy(() => import('@/features/academy/AcademyPage').then(m => ({ default: m.AcademyPage })));
const CertificationsPage = lazy(() => import('@/features/certifications/CertificationsPage').then(m => ({ default: m.CertificationsPage })));
const PremiumPage = lazy(() => import('@/features/premium/PremiumPage').then(m => ({ default: m.PremiumPage })));
const ServicesMarketplacePage = lazy(() => import('@/features/services-marketplace/ServicesMarketplacePage').then(m => ({ default: m.ServicesMarketplacePage })));
const FoundationPage = lazy(() => import('@/features/foundation/FoundationPage').then(m => ({ default: m.FoundationPage })));
const BuddyPage = lazy(() => import('@/features/buddy/BuddyPage').then(m => ({ default: m.BuddyPage })));
const SpeakersBureauPage = lazy(() => import('@/features/speakers-bureau/SpeakersBureauPage').then(m => ({ default: m.SpeakersBureauPage })));
const EventsPage = lazy(() => import('@/features/events/EventsPage').then(m => ({ default: m.EventsPage })));
const ChaptersPage = lazy(() => import('@/features/chapters/ChaptersPage').then(m => ({ default: m.ChaptersPage })));
const InternationalPage = lazy(() => import('@/features/international/InternationalPage').then(m => ({ default: m.InternationalPage })));
const ThemeSettingsPage = lazy(() => import('@/features/themes/ThemeSettingsPage').then(m => ({ default: m.ThemeSettingsPage })));
const OfflinePage = lazy(() => import('@/features/offline/OfflinePage').then(m => ({ default: m.OfflinePage })));
const EmbedWidgetsPage = lazy(() => import('@/features/embed-widgets/EmbedWidgetsPage').then(m => ({ default: m.EmbedWidgetsPage })));
const MultiAccountPage = lazy(() => import('@/features/multi-account/MultiAccountPage').then(m => ({ default: m.MultiAccountPage })));
const DataPortabilityPage = lazy(() => import('@/features/data-portability/DataPortabilityPage').then(m => ({ default: m.DataPortabilityPage })));
const MyGovSSOPage = lazy(() => import('@/features/mygov-sso/MyGovSSOPage').then(m => ({ default: m.MyGovSSOPage })));
const EmergencyRespondPage = lazy(() => import('@/features/emergency/EmergencyRespondPage').then(m => ({ default: m.EmergencyRespondPage })));
const EmergencyOperatorDashboard = lazy(() => import('@/features/emergency/EmergencyOperatorDashboard').then(m => ({ default: m.EmergencyOperatorDashboard })));
const EImzoPage = lazy(() => import('@/features/e-imzo/EImzoPage').then(m => ({ default: m.EImzoPage })));
const GovStatisticsPage = lazy(() => import('@/features/gov-statistics/GovStatisticsPage').then(m => ({ default: m.GovStatisticsPage })));
const ArtisanalMarketplacePage = lazy(() => import('@/features/artisanal/ArtisanalMarketplacePage').then(m => ({ default: m.ArtisanalMarketplacePage })));
const GardenPage = lazy(() => import('@/features/garden/GardenPage').then(m => ({ default: m.GardenPage })));
const OralHistoryPage = lazy(() => import('@/features/oral-history/OralHistoryPage').then(m => ({ default: m.OralHistoryPage })));
const GamingPage = lazy(() => import('@/features/gaming/GamingPage').then(m => ({ default: m.GamingPage })));
const PodcastsPage = lazy(() => import('@/features/podcasts/PodcastsPage').then(m => ({ default: m.PodcastsPage })));
const TimeBankPage = lazy(() => import('@/features/time-bank/TimeBankPage').then(m => ({ default: m.TimeBankPage })));
const ResearchLabPage = lazy(() => import('@/features/research/ResearchLabPage').then(m => ({ default: m.ResearchLabPage })));
const CrisisResponsePage = lazy(() => import('@/features/crisis/CrisisResponsePage').then(m => ({ default: m.CrisisResponsePage })));
const PetTherapyPage = lazy(() => import('@/features/animals/PetTherapyPage').then(m => ({ default: m.PetTherapyPage })));
const EstatePlanningPage = lazy(() => import('@/features/estate/EstatePlanningPage').then(m => ({ default: m.EstatePlanningPage })));
const LandingPage = lazy(() => import('@/features/landing/LandingPage').then(m => ({ default: m.LandingPage })));
const VitekShareViewer = lazy(() => import('@/features/health/vitek/VitekShareViewer').then(m => ({ default: m.VitekShareViewer })));

/* ── Footer pages (also lazy) ─────────────────────────── */
const PrivacyPolicyPage = lazy(() => import('@/features/pages/legal/PrivacyPolicyPage').then(m => ({ default: m.PrivacyPolicyPage })));
const TermsOfServicePage = lazy(() => import('@/features/pages/legal/TermsOfServicePage').then(m => ({ default: m.TermsOfServicePage })));
const CookiePolicyPage = lazy(() => import('@/features/pages/legal/CookiePolicyPage').then(m => ({ default: m.CookiePolicyPage })));
const AccessibilityStatementPage = lazy(() => import('@/features/pages/legal/AccessibilityStatementPage').then(m => ({ default: m.AccessibilityStatementPage })));
const AboutPage = lazy(() => import('@/features/pages/organization/AboutPage').then(m => ({ default: m.AboutPage })));
const PartnershipPage = lazy(() => import('@/features/pages/organization/PartnershipPage').then(m => ({ default: m.PartnershipPage })));
const CareersPage = lazy(() => import('@/features/pages/organization/CareersPage').then(m => ({ default: m.CareersPage })));
const PressPage = lazy(() => import('@/features/pages/organization/PressPage').then(m => ({ default: m.PressPage })));
const HelpCenterPage = lazy(() => import('@/features/pages/support/HelpCenterPage').then(m => ({ default: m.HelpCenterPage })));
const FAQPage = lazy(() => import('@/features/pages/support/FAQPage').then(m => ({ default: m.FAQPage })));
const ContactPage = lazy(() => import('@/features/pages/support/ContactPage').then(m => ({ default: m.ContactPage })));
const LegalAidPage = lazy(() => import('@/features/pages/support/LegalAidPage').then(m => ({ default: m.LegalAidPage })));
const EducationModulePage = lazy(() => import('@/features/pages/modules/EducationModulePage').then(m => ({ default: m.EducationModulePage })));
const EmploymentModulePage = lazy(() => import('@/features/pages/modules/EmploymentModulePage').then(m => ({ default: m.EmploymentModulePage })));
const HealthModulePage = lazy(() => import('@/features/pages/modules/HealthModulePage').then(m => ({ default: m.HealthModulePage })));
const SocialSupportModulePage = lazy(() => import('@/features/pages/modules/SocialSupportModulePage').then(m => ({ default: m.SocialSupportModulePage })));
const AccessibilityModulePage = lazy(() => import('@/features/pages/modules/AccessibilityModulePage').then(m => ({ default: m.AccessibilityModulePage })));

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
        <ErrorBoundary>
        <Suspense fallback={
          <div className="min-h-screen flex items-center justify-center" role="status" aria-label={t('loading')}>
            <div className="flex flex-col items-center gap-3">
              <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full motion-safe:animate-spin" />
              <span className="text-sm text-gray-500">{t('loading')}</span>
            </div>
          </div>
        }>
        <Routes>
          {/* Landing — full standalone page with its own header/footer */}
          <Route path="/" element={<LandingPage />} />

          {/* ── Legal pages ────────────────────────────────────── */}
          <Route path="/legal/privacy" element={<PrivacyPolicyPage />} />
          <Route path="/legal/terms" element={<TermsOfServicePage />} />
          <Route path="/legal/cookies" element={<CookiePolicyPage />} />
          <Route path="/legal/accessibility-statement" element={<AccessibilityStatementPage />} />

          {/* ── Organization pages ──────────────────────────────── */}
          <Route path="/about" element={<AboutPage />} />
          <Route path="/partnership" element={<PartnershipPage />} />
          <Route path="/careers" element={<CareersPage />} />
          <Route path="/press" element={<PressPage />} />

          {/* ── Support pages ───────────────────────────────────── */}
          <Route path="/help" element={<HelpCenterPage />} />
          <Route path="/faq" element={<FAQPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/legal-aid" element={<LegalAidPage />} />

          {/* ── Module landing pages ───────────────────────────── */}
          <Route path="/modules/education" element={<EducationModulePage />} />
          <Route path="/modules/employment" element={<EmploymentModulePage />} />
          <Route path="/modules/health" element={<HealthModulePage />} />
          <Route path="/modules/social" element={<SocialSupportModulePage />} />
          <Route path="/modules/accessibility" element={<AccessibilityModulePage />} />

          {/* Auth routes */}
          <Route path="/sign-in" element={<AuthLayout><SignInForm /></AuthLayout>} />
          <Route path="/sign-up" element={<AuthLayout><SignUpFlow /></AuthLayout>} />
          <Route path="/forgot-password" element={<AuthLayout><ForgotPasswordForm /></AuthLayout>} />
          <Route path="/reset-password" element={<AuthLayout><ResetPasswordForm /></AuthLayout>} />

          {/* Protected dashboard routes */}
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<DashboardOverview />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="education" element={<EducationPage />} />
            <Route path="education/:slug" element={<CourseDetailPage />} />
            <Route path="employment" element={<EmploymentPage />} />
            <Route path="employment/:id" element={<VacancyDetailPage />} />
            <Route path="recovery" element={<RecoveryPage />} />
            <Route path="oila" element={<OilaPage />} />
            <Route path="bolalar" element={<BolalarPage />} />
            <Route path="mentor" element={<MentorPage />} />
            <Route path="sports" element={<SportsPage />} />
            <Route path="culture" element={<CulturePage />} />
            <Route path="marketplace" element={<MarketplacePage />} />
            <Route path="tourism" element={<TourismPage />} />
            <Route path="housing" element={<HousingPage />} />
            <Route path="parenting" element={<ParentingPage />} />
            <Route path="mental-health" element={<MentalHealthPage />} />
            <Route path="ar-navigation" element={<ARNavigationPage />} />
            <Route path="usl-translator" element={<USLTranslatorPage />} />
            <Route path="predictive-health" element={<PredictiveHealthPage />} />
            <Route path="documents" element={<DocumentsPage />} />
            <Route path="emotion-aware" element={<EmotionAwarePage />} />
            <Route path="digital-twin" element={<DigitalTwinPage />} />
            <Route path="business-portal" element={<BusinessPortalPage />} />
            <Route path="enterprise" element={<EnterprisePage />} />
            <Route path="academy" element={<AcademyPage />} />
            <Route path="certifications" element={<CertificationsPage />} />
            <Route path="premium" element={<PremiumPage />} />
            <Route path="services-marketplace" element={<ServicesMarketplacePage />} />
            <Route path="foundation" element={<FoundationPage />} />
            <Route path="buddy" element={<BuddyPage />} />
            <Route path="speakers-bureau" element={<SpeakersBureauPage />} />
            <Route path="events" element={<EventsPage />} />
            <Route path="chapters" element={<ChaptersPage />} />
            <Route path="international" element={<InternationalPage />} />
            <Route path="health" element={<HealthPage />} />
            <Route path="social" element={<SocialSupportPage />} />
            <Route path="accessibility" element={<AccessibilityPage />} />
            <Route path="theme-settings" element={<ThemeSettingsPage />} />
            <Route path="offline" element={<OfflinePage />} />
            <Route path="embed-widgets" element={<EmbedWidgetsPage />} />
            <Route path="multi-account" element={<MultiAccountPage />} />
            <Route path="data-portability" element={<DataPortabilityPage />} />
            <Route path="mygov-sso" element={<MyGovSSOPage />} />
            <Route path="e-imzo" element={<EImzoPage />} />
            <Route path="gov-statistics" element={<GovStatisticsPage />} />
            <Route path="artisanal" element={<ArtisanalMarketplacePage />} />
            <Route path="garden" element={<GardenPage />} />
            <Route path="oral-history" element={<OralHistoryPage />} />
            <Route path="gaming" element={<GamingPage />} />
            <Route path="podcasts" element={<PodcastsPage />} />
            <Route path="time-bank" element={<TimeBankPage />} />
            <Route path="research" element={<ResearchLabPage />} />
            <Route path="crisis" element={<CrisisResponsePage />} />
            <Route path="emergency/respond/:eventId" element={<EmergencyRespondPage />} />
            <Route path="emergency/operator" element={<EmergencyOperatorDashboard />} />
            <Route path="animals" element={<PetTherapyPage />} />
            <Route path="estate" element={<EstatePlanningPage />} />
          </Route>

          {/* Public doctor-share viewer (token-scoped, no auth required) */}
          <Route path="/share/vitek/:token" element={<VitekShareViewer />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Suspense>
        </ErrorBoundary>
      </AuthProvider>
    </BrowserRouter>
  );
}

