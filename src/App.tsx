import React, { useState, useEffect, Suspense, lazy } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/layout/Navbar';
import { UniversalOpportunityNav } from './components/layout/UniversalOpportunityNav';
import { SiteBreadcrumb } from './components/layout/SiteBreadcrumb';
import { Footer } from './components/layout/Footer';
import { ToastContainer } from './components/common/Toast';
import { LoadingState } from './components/ui';
import { HomePage } from './components/home/HomePage';
import { WelcomeLandingPage } from './components/welcome/WelcomeLandingPage';
import { PrivacyConsentBanner } from './components/legal/PrivacyConsentBanner';
import { OfflineBanner } from './components/pwa/OfflineBanner';
import { PWAUpdateBanner } from './components/pwa/PWAUpdateBanner';
import { detectCurrentStandaloneMode } from './services/pwa/installPromptManager';
import { parseRoute } from './utils/routeMatcher';
import {
  applyDocumentSeo,
  getRouteSeoMetadata,
  upsertJsonLdScript
} from './services/seo/seoManager';

// Route-level code splitting to significantly reduce initial JS payload
const GlobalSearchModal = lazy(() =>
  import('./components/common/GlobalSearchModal').then((m) => ({ default: m.GlobalSearchModal }))
);
const CareerDirectoryPage = lazy(() =>
  import('./components/careerDirectory/CareerDirectoryPage').then((m) => ({
    default: m.CareerDirectoryPage
  }))
);
const CareerExplorerPage = lazy(() =>
  import('./components/careerDirectory/CareerExplorerPage').then((m) => ({
    default: m.CareerExplorerPage
  }))
);
const InternationalCountryDirectoryPage = lazy(() =>
  import('./components/directory/InternationalCountryDirectoryPage').then((m) => ({
    default: m.InternationalCountryDirectoryPage
  }))
);
const EmployerDetailView = lazy(() =>
  import('./components/careerDirectory/CareerDirectoryDetailViews').then((m) => ({
    default: m.EmployerDetailView
  }))
);
const SectorDetailView = lazy(() =>
  import('./components/careerDirectory/CareerDirectoryDetailViews').then((m) => ({
    default: m.SectorDetailView
  }))
);
const RoleDetailView = lazy(() =>
  import('./components/careerDirectory/CareerDirectoryDetailViews').then((m) => ({
    default: m.RoleDetailView
  }))
);
const JobsPage = lazy(() =>
  import('./components/jobs/JobsPage').then((m) => ({ default: m.JobsPage }))
);
const JobDetailPage = lazy(() =>
  import('./components/jobs/JobDetailPage').then((m) => ({ default: m.JobDetailPage }))
);
const OpportunitiesPortal = lazy(() =>
  import('./components/opportunities/OpportunitiesPortal').then((m) => ({
    default: m.OpportunitiesPortal
  }))
);
const WorkshopsPage = lazy(() =>
  import('./components/workshops/WorkshopsPage').then((m) => ({ default: m.WorkshopsPage }))
);
const InternshipsPage = lazy(() =>
  import('./components/internships/InternshipsPage').then((m) => ({ default: m.InternshipsPage }))
);
const CoursesPage = lazy(() =>
  import('./components/courses/CoursesPage').then((m) => ({ default: m.CoursesPage }))
);
const ExamsPage = lazy(() =>
  import('./components/exams/ExamsPage').then((m) => ({ default: m.ExamsPage }))
);
const ScholarshipsPage = lazy(() =>
  import('./components/scholarships/ScholarshipsPage').then((m) => ({
    default: m.ScholarshipsPage
  }))
);
const ScholarshipDetailView = lazy(() =>
  import('./components/scholarships/ScholarshipDetailView').then((m) => ({
    default: m.ScholarshipDetailView
  }))
);
const ResearchPage = lazy(() =>
  import('./components/research/ResearchPage').then((m) => ({ default: m.ResearchPage }))
);
const ResourcesPage = lazy(() =>
  import('./components/resources/ResourcesPage').then((m) => ({ default: m.ResourcesPage }))
);
const CareerGuidancePage = lazy(() =>
  import('./components/guidance/CareerGuidancePage').then((m) => ({
    default: m.CareerGuidancePage
  }))
);
const CommunityPage = lazy(() =>
  import('./components/community/CommunityPage').then((m) => ({ default: m.CommunityPage }))
);
const NewsPage = lazy(() =>
  import('./components/news/NewsPage').then((m) => ({ default: m.NewsPage }))
);
const StudentDashboard = lazy(() =>
  import('./components/dashboard/StudentDashboard').then((m) => ({
    default: m.StudentDashboard
  }))
);
const StudentAuthPage = lazy(() =>
  import('./components/student/StudentAuthPage').then((m) => ({ default: m.StudentAuthPage }))
);
const CompanyAuthPage = lazy(() =>
  import('./components/company/CompanyAuthPage').then((m) => ({ default: m.CompanyAuthPage }))
);
const CompanyDashboard = lazy(() =>
  import('./components/dashboard/CompanyDashboard').then((m) => ({
    default: m.CompanyDashboard
  }))
);
const AdminPanel = lazy(() =>
  import('./components/admin/AdminPanel').then((m) => ({ default: m.AdminPanel }))
);
const VerifyCertificatePage = lazy(() =>
  import('./components/pages/StaticPages').then((m) => ({ default: m.VerifyCertificatePage }))
);
const AboutPage = lazy(() =>
  import('./components/pages/StaticPages').then((m) => ({ default: m.AboutPage }))
);
const ContactPage = lazy(() =>
  import('./components/pages/StaticPages').then((m) => ({ default: m.ContactPage }))
);
const PrivacyPage = lazy(() =>
  import('./components/pages/StaticPages').then((m) => ({ default: m.PrivacyPage }))
);
const TermsPage = lazy(() =>
  import('./components/pages/StaticPages').then((m) => ({ default: m.TermsPage }))
);
const LegalCompliancePage = lazy(() =>
  import('./components/legal/LegalPages').then((m) => ({ default: m.LegalCompliancePage }))
);
const UnsubscribePage = lazy(() =>
  import('./components/legal/UnsubscribePage').then((m) => ({ default: m.UnsubscribePage }))
);
const NotFoundPage = lazy(() =>
  import('./components/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

const RouteLoadingFallback: React.FC = () => (
  <div className="bio-container">
    <LoadingState label="Loading BIO-INEXA view..." />
  </div>
);

const MainContent: React.FC = () => {
  const { currentPath, isSearchOpen, setIsSearchOpen } = useApp();
  const [hasEntered, setHasEntered] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    if (params.get('welcome') === '1') return false;
    if (params.get('autostart') === '1') return true;
    // Installed standalone PWA launches open directly into BIO-INEXA without splash obstruction
    if (detectCurrentStandaloneMode()) return true;
    // Direct deep routes should open directly without welcome splash obstruction
    if (window.location.pathname !== '/' && window.location.pathname !== '') return true;
    return sessionStorage.getItem('bionexa_welcome_entered') === 'true';
  });

  // Expose global helper to revisit welcome screen at any time
  useEffect(() => {
    (window as unknown as { showBioNexaWelcome?: () => void }).showBioNexaWelcome = () => {
      sessionStorage.removeItem('bionexa_welcome_entered');
      setHasEntered(false);
    };
  }, []);

  // Global keyboard shortcut (Ctrl+K / Cmd+K) for lazy-loaded search modal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen(!isSearchOpen);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSearchOpen, setIsSearchOpen]);

  const [routeAnnouncement, setRouteAnnouncement] = useState<string>('');
  const appShellRef = React.useRef<HTMLDivElement>(null);

  // Prevent keyboard focus and screen readers from leaking into the background shell while Welcome overlay is active
  useEffect(() => {
    const el = appShellRef.current;
    if (!el) return;
    if (!hasEntered) {
      el.setAttribute('inert', '');
    } else {
      el.removeAttribute('inert');
    }
  }, [hasEntered]);

  // Synchronize per-route title, meta description, robots, Open Graph, Twitter cards & canonical URL
  useEffect(() => {
    const parsed = parseRoute(currentPath);
    const meta = getRouteSeoMetadata(currentPath);
    applyDocumentSeo(meta);
    setRouteAnnouncement(meta.title);
    // Clear job-specific structured data whenever navigating away from a job detail page
    if (parsed.route !== 'job-detail' && parsed.route !== 'opportunity-detail') {
      upsertJsonLdScript('job-posting', null);
    }
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [currentPath]);

  const handleEnterWebsite = () => {
    sessionStorage.setItem('bionexa_welcome_entered', 'true');
    setHasEntered(true);
  };

  const renderRoute = () => {
    const parsed = parseRoute(currentPath);

    switch (parsed.route) {
      case 'home':
        return <HomePage />;
      case 'career-directory':
        return <CareerDirectoryPage initialSection="overview" />;
      case 'career-directory-employers':
        return <CareerDirectoryPage initialSection="employers" />;
      case 'career-directory-sectors':
        return <CareerDirectoryPage initialSection="sectors" />;
      case 'career-directory-roles':
        return <CareerDirectoryPage initialSection="roles" />;
      case 'career-directory-locations':
        return <CareerDirectoryPage initialSection="locations" />;
      case 'career-directory-salary-guide':
        return <CareerDirectoryPage initialSection="salary-guide" />;
      case 'career-directory-qualifications':
        return <CareerDirectoryPage initialSection="qualifications" />;
      case 'career-directory-skills':
        return <CareerDirectoryPage initialSection="skills" />;
      case 'career-directory-sources':
        return <CareerDirectoryPage initialSection="sources" />;
      case 'career-directory-employer-detail':
        return <EmployerDetailView employerId={parsed.params.id || ''} />;
      case 'career-directory-sector-detail':
        return <SectorDetailView sectorId={parsed.params.id || ''} />;
      case 'career-directory-role-detail':
        return <RoleDetailView roleId={parsed.params.id || ''} />;
      case 'career-explorer':
        return <CareerExplorerPage />;
      case 'job-detail':
        return <JobDetailPage jobId={parsed.params.id || ''} />;
      case 'jobs':
        return (
          <JobsPage
            initialTab={
              parsed.queryParams.tab === 'directory' ||
              parsed.queryParams.tab === 'guide' ||
              parsed.queryParams.tab === 'job-families'
                ? 'directory'
                : 'verified'
            }
          />
        );
      case 'live-job-portal':
        return <JobsPage initialTab="google-search" />;
      case 'international-directory':
        return <InternationalCountryDirectoryPage />;
      case 'biotech-jobs':
        return <OpportunitiesPortal initialType="biotech_jobs" />;
      case 'opportunities':
        return <OpportunitiesPortal initialType="all" />;
      case 'opportunity-detail':
        return <JobDetailPage jobId={parsed.params.id || ''} />;
      case 'workshops':
        return <WorkshopsPage />;
      case 'internships':
        return <InternshipsPage />;
      case 'courses':
        return <CoursesPage />;
      case 'exams':
        return <ExamsPage />;
      case 'scholarships':
        return <ScholarshipsPage initialSection="directory" />;
      case 'scholarships-masters-courses':
        return <ScholarshipsPage initialSection="masters-courses" />;
      case 'scholarships-guidance':
        return <ScholarshipsPage initialSection="guidance" />;
      case 'scholarship-detail':
        return <ScholarshipDetailView slugOrId={parsed.params.id || ''} />;
      case 'research':
        return <ResearchPage />;
      case 'resources':
        return <ResourcesPage />;
      case 'career-guidance':
        return <CareerGuidancePage />;
      case 'community':
        return <CommunityPage />;
      case 'news':
        return <NewsPage />;
      case 'student-login':
        return <StudentAuthPage initialMode="login" />;
      case 'student-register':
        return <StudentAuthPage initialMode="register" />;
      case 'student-verify-email':
        return <StudentAuthPage initialMode="verify" initialToken={parsed.queryParams.token || ''} />;
      case 'student-reset-password':
        return <StudentAuthPage initialMode="reset" initialToken={parsed.queryParams.token || ''} />;
      case 'dashboard-student':
        return <StudentDashboard />;
      case 'company-login':
        return <CompanyAuthPage initialMode="login" />;
      case 'company-register':
        return <CompanyAuthPage initialMode="register" />;
      case 'company-verify-email':
        return <CompanyAuthPage initialMode="verify" initialToken={parsed.queryParams.token || ''} />;
      case 'company-reset-password':
        return <CompanyAuthPage initialMode="reset" initialToken={parsed.queryParams.token || ''} />;
      case 'dashboard-company':
        return <CompanyDashboard />;
      case 'admin':
        return <AdminPanel />;
      case 'verify-certificate':
        return <VerifyCertificatePage />;
      case 'about':
        return <AboutPage />;
      case 'contact':
        return <ContactPage />;
      case 'privacy':
        return <PrivacyPage />;
      case 'terms':
        return <TermsPage />;
      case 'job-disclaimer':
        return <LegalCompliancePage initialSection="job-disclaimer" />;
      case 'external-links':
        return <LegalCompliancePage initialSection="external-links" />;
      case 'cookies':
        return <LegalCompliancePage initialSection="cookies" />;
      case 'grievance':
        return <LegalCompliancePage initialSection="grievance" />;
      case 'report-job':
        return <LegalCompliancePage initialSection="report-job" />;
      case 'content-removal':
        return <LegalCompliancePage initialSection="content-removal" />;
      case 'unsubscribe':
        return <UnsubscribePage initialToken={parsed.queryParams.token || ''} />;
      case 'not-found':
      default:
        return (
          <NotFoundPage
            title="404 - Page Not Found"
            message={`The URL "${parsed.pathname}" does not correspond to any active BIO-INEXA scientific page or resource.`}
            requestedResource={parsed.pathname}
          />
        );
    }
  };

  return (
    <>
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {routeAnnouncement}
      </div>
      {hasEntered && (
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#071D38] focus:text-white focus:text-xs focus:font-semibold focus:shadow-lg"
        >
          Skip to main content
        </a>
      )}
      {!hasEntered && <WelcomeLandingPage onEnter={handleEnterWebsite} />}
      <div
        ref={appShellRef}
        aria-hidden={!hasEntered || undefined}
        className="min-h-screen flex flex-col overflow-x-clip bg-white dark:bg-[#07111F] text-[#13243B] dark:text-slate-100 transition-colors"
      >
        <Navbar />
        <OfflineBanner />
        <UniversalOpportunityNav />
        <SiteBreadcrumb />
        <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
          <Suspense fallback={<RouteLoadingFallback />}>{renderRoute()}</Suspense>
        </main>
        <Footer />
        {isSearchOpen && (
          <Suspense fallback={null}>
            <GlobalSearchModal />
          </Suspense>
        )}
        <PrivacyConsentBanner />
        <PWAUpdateBanner />
        <ToastContainer />
      </div>
    </>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
