import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import '@imkon/i18n';
import './features/landing/landing.css';
import { AuthProvider } from '@/features/auth/AuthProvider';
import { SignInForm } from '@/features/auth/SignInForm';
import { SignUpFlow } from '@/features/auth/SignUpFlow';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { DashboardOverview } from '@/features/dashboard/DashboardOverview';
import { ProfilePage } from '@/features/dashboard/profile/ProfilePage';
import { SettingsPage } from '@/features/dashboard/settings/SettingsPage';
import { EducationPage } from '@/features/education/EducationPage';
import { CourseDetailPage } from '@/features/education/CourseDetailPage';
import { EmploymentPage } from '@/features/employment/EmploymentPage';
import { VacancyDetailPage } from '@/features/employment/VacancyDetailPage';
import { HealthPage } from '@/features/health/HealthPage';
import { SocialSupportPage } from '@/features/social/SocialSupportPage';
import { AccessibilityPage } from '@/features/accessibility/AccessibilityPage';
import { RecoveryPage } from '@/features/recovery/RecoveryPage';
import { OilaPage } from '@/features/oila/OilaPage';
import { BolalarPage } from '@/features/bolalar/BolalarPage';
import { MentorPage } from '@/features/mentor/MentorPage';
import { SportsPage } from '@/features/sports/SportsPage';
import { CulturePage } from '@/features/culture/CulturePage';
import { MarketplacePage } from '@/features/marketplace/MarketplacePage';
import { TourismPage } from '@/features/tourism/TourismPage';
import { HousingPage } from '@/features/housing/HousingPage';
import { ParentingPage } from '@/features/parenting/ParentingPage';
import { MentalHealthPage } from '@/features/mental-health/MentalHealthPage';
import { ARNavigationPage } from '@/features/ar-navigation/ARNavigationPage';
import { USLTranslatorPage } from '@/features/usl-translator/USLTranslatorPage';
import { PredictiveHealthPage } from '@/features/predictive-health/PredictiveHealthPage';
import { DocumentsPage } from '@/features/documents/DocumentsPage';
import { EmotionAwarePage } from '@/features/emotion-aware/EmotionAwarePage';
import { DigitalTwinPage } from '@/features/digital-twin/DigitalTwinPage';
import { BusinessPortalPage } from '@/features/business-portal/BusinessPortalPage';
import { EnterprisePage } from '@/features/enterprise/EnterprisePage';
import { AcademyPage } from '@/features/academy/AcademyPage';
import { CertificationsPage } from '@/features/certifications/CertificationsPage';
import { PremiumPage } from '@/features/premium/PremiumPage';
import { ServicesMarketplacePage } from '@/features/services-marketplace/ServicesMarketplacePage';
import { FoundationPage } from '@/features/foundation/FoundationPage';
import { BuddyPage } from '@/features/buddy/BuddyPage';
import { SpeakersBureauPage } from '@/features/speakers-bureau/SpeakersBureauPage';
import { EventsPage } from '@/features/events/EventsPage';
import { ChaptersPage } from '@/features/chapters/ChaptersPage';
import { InternationalPage } from '@/features/international/InternationalPage';
import { ThemeSettingsPage } from '@/features/themes/ThemeSettingsPage';
import { OfflinePage } from '@/features/offline/OfflinePage';
import { EmbedWidgetsPage } from '@/features/embed-widgets/EmbedWidgetsPage';
import { MultiAccountPage } from '@/features/multi-account/MultiAccountPage';
import { DataPortabilityPage } from '@/features/data-portability/DataPortabilityPage';
import { MyGovSSOPage } from '@/features/mygov-sso/MyGovSSOPage';
import { EImzoPage } from '@/features/e-imzo/EImzoPage';
import { GovStatisticsPage } from '@/features/gov-statistics/GovStatisticsPage';
import { ArtisanalMarketplacePage } from '@/features/artisanal/ArtisanalMarketplacePage';
import { GardenPage } from '@/features/garden/GardenPage';
import { OralHistoryPage } from '@/features/oral-history/OralHistoryPage';
import { GamingPage } from '@/features/gaming/GamingPage';
import { PodcastsPage } from '@/features/podcasts/PodcastsPage';
import { TimeBankPage } from '@/features/time-bank/TimeBankPage';
import { ResearchLabPage } from '@/features/research/ResearchLabPage';
import { CrisisResponsePage } from '@/features/crisis/CrisisResponsePage';
import { PetTherapyPage } from '@/features/animals/PetTherapyPage';
import { EstatePlanningPage } from '@/features/estate/EstatePlanningPage';
import { LandingPage } from '@/features/landing/LandingPage';
import { useTranslation } from 'react-i18next';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';

/* ── Footer pages ─────────────────────────────────────────── */
// Legal
import { PrivacyPolicyPage } from '@/features/pages/legal/PrivacyPolicyPage';
import { TermsOfServicePage } from '@/features/pages/legal/TermsOfServicePage';
import { CookiePolicyPage } from '@/features/pages/legal/CookiePolicyPage';
import { AccessibilityStatementPage } from '@/features/pages/legal/AccessibilityStatementPage';
// Organization
import { AboutPage } from '@/features/pages/organization/AboutPage';
import { PartnershipPage } from '@/features/pages/organization/PartnershipPage';
import { CareersPage } from '@/features/pages/organization/CareersPage';
import { PressPage } from '@/features/pages/organization/PressPage';
// Support
import { HelpCenterPage } from '@/features/pages/support/HelpCenterPage';
import { FAQPage } from '@/features/pages/support/FAQPage';
import { ContactPage } from '@/features/pages/support/ContactPage';
import { LegalAidPage } from '@/features/pages/support/LegalAidPage';
// Module landing pages
import { EducationModulePage } from '@/features/pages/modules/EducationModulePage';
import { EmploymentModulePage } from '@/features/pages/modules/EmploymentModulePage';
import { HealthModulePage } from '@/features/pages/modules/HealthModulePage';
import { SocialSupportModulePage } from '@/features/pages/modules/SocialSupportModulePage';
import { AccessibilityModulePage } from '@/features/pages/modules/AccessibilityModulePage';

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
            <Route path="animals" element={<PetTherapyPage />} />
            <Route path="estate" element={<EstatePlanningPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
