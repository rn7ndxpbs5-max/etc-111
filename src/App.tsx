import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { SearchModal } from './components/SearchModal';
import { FloatingContactWidget } from './components/FloatingContactWidget';
import { AppProvider, useApp } from './context/AppContext';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ServicesHubPage } from './pages/ServicesHubPage';
import { DivisionPage } from './pages/DivisionPage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { IndustriesPage } from './pages/IndustriesPage';
import { IndustryDetailPage } from './pages/IndustryDetailPage';
import { InsightsPage } from './pages/InsightsPage';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import { CareersPage } from './pages/CareersPage';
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
  if (clean === '/insights') return <InsightsPage />;
  if (parts[0] === 'insights' && parts.length >= 2) {
    return <ArticleDetailPage slug={parts[1]} />;
  }
  if (clean === '/careers') return <CareersPage />;
  // Route legacy /rfp links seamlessly to the unified Contact Us experience
  if (clean === '/rfp' || clean === '/contact') return <ContactPage />;
  if (clean === '/privacy') return <LegalPage mode="privacy" />;
  if (clean === '/terms') return <LegalPage mode="terms" />;

  // Unknown paths and disabled public /admin route render a neutral 404 page
  return <NotFoundPage />;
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
          <FloatingContactWidget />
          <SearchModal />
        </div>
      </AppProvider>
    </ErrorBoundary>
  );
}
