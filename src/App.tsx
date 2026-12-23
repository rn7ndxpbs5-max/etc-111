import { useEffect } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { SearchModal } from './components/SearchModal';
import { FloatingContactWidget } from './components/FloatingContactWidget';
import { BackToTop } from './components/BackToTop';
import { AppProvider, useApp } from './context/AppContext';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ServicesHubPage } from './pages/ServicesHubPage';
import { DivisionPage } from './pages/DivisionPage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { IndustriesPage } from './pages/IndustriesPage';
import { IndustryDetailPage } from './pages/IndustryDetailPage';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import { ResourcesHubPage } from './pages/ResourcesHubPage';
import { TaxKnowledgePage } from './pages/TaxKnowledgePage';
import { TaxGuidesPage } from './pages/TaxGuidesPage';
import { BusinessCompliancePage } from './pages/BusinessCompliancePage';
import { FaqsPage } from './pages/FaqsPage';
import { BusinessResourcesPage } from './pages/BusinessResourcesPage';
import { WhyEtcPage } from './pages/WhyEtcPage';
import { PartnersPage } from './pages/PartnersPage';
import { ContactPage } from './pages/ContactPage';
import { LegalPage } from './pages/LegalPage';
import { NotFoundPage } from './pages/NotFoundPage';

const LEGACY_DIVISION_REDIRECTS: Record<string, string> = {
  'social-insurance-workforce': 'social-insurance',
  'payroll-employee-services': 'workforce-personnel',
};

function AppRouter() {
  const { routePath } = useApp();
  const clean = routePath.replace(/\/+$/, '') || '/';
  const parts = clean.split('/').filter(Boolean);

  if (clean === '/') return <HomePage />;
  if (clean === '/about') return <AboutPage />;
  if (clean === '/services') return <ServicesHubPage />;
  if (parts[0] === 'services' && parts.length === 2) {
    const redirectedSlug = LEGACY_DIVISION_REDIRECTS[parts[1]] || parts[1];
    return <DivisionPage slug={redirectedSlug} />;
  }
  if (parts[0] === 'services' && parts.length >= 3) {
    const redirectedSlug = LEGACY_DIVISION_REDIRECTS[parts[1]] || parts[1];
    return <ServiceDetailPage divisionSlug={redirectedSlug} serviceSlug={parts[2]} />;
  }
  if (clean === '/industries') return <IndustriesPage />;
  if (parts[0] === 'industries' && parts.length === 2) {
    return <IndustryDetailPage slug={parts[1]} />;
  }
  if (clean === '/resources') return <ResourcesHubPage />;
  if (clean === '/resources/tax-knowledge') return <TaxKnowledgePage />;
  if (clean === '/resources/tax-guides') return <TaxGuidesPage />;
  if (parts[0] === 'resources' && parts[1] === 'tax-guides' && parts.length >= 3) {
    return <TaxGuidesPage slug={parts[2]} />;
  }
  if (clean === '/resources/business-compliance') return <BusinessCompliancePage />;
  if (clean === '/resources/faqs') return <FaqsPage />;
  if (clean === '/resources/business-resources') return <BusinessResourcesPage />;
  if (clean === '/insights') return <RouteRedirect to="/resources/tax-knowledge" />;
  if (parts[0] === 'insights' && parts.length >= 2) {
    return <ArticleDetailPage slug={parts[1]} />;
  }
  if (clean === '/why-etc') return <WhyEtcPage />;
  if (clean === '/our-partners') return <PartnersPage />;
  if (clean === '/partners') return <RouteRedirect to="/our-partners" />;
  if (clean === '/careers') return <RouteRedirect to="/why-etc" />;
  // Route legacy /rfp links seamlessly to the unified Contact Us experience
  if (clean === '/rfp' || clean === '/contact') return <ContactPage />;
  if (clean === '/privacy') return <LegalPage mode="privacy" />;
  if (clean === '/terms') return <LegalPage mode="terms" />;

  // Unknown paths and disabled public /admin route render a neutral 404 page
  return <NotFoundPage />;
}

function RouteRedirect({ to }: { to: string }) {
  const { navigate } = useApp();
  useEffect(() => {
    navigate(to, { replace: true });
  }, [navigate, to]);
  if (to === '/resources/tax-knowledge') return <TaxKnowledgePage />;
  if (to === '/our-partners') return <PartnersPage />;
  return <WhyEtcPage />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <div className="min-h-screen flex flex-col bg-white text-[#172033]">
          <Header />
          <main id="main-content" className="flex-1">
            <AppRouter />
          </main>
          <Footer />
          <BackToTop />
          <FloatingContactWidget />
          <SearchModal />
        </div>
      </AppProvider>
    </ErrorBoundary>
  );
}
