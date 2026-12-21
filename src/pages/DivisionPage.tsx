import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getDivisionBySlug } from '../data/serviceCatalog';
import { filterServices } from '../utils/catalogHelpers';
import { SafeImage } from '../components/SafeImage';
import { ServiceCard } from '../components/ServiceCard';
import { SeoHead } from '../components/SeoHead';

interface DivisionPageProps {
  slug: string;
}

export function DivisionPage({ slug }: DivisionPageProps) {
  const { locale, t, services, navigate, searchParams } = useApp();
  const [query, setQuery] = useState('');
  const [activeSub, setActiveSub] = useState<string>(searchParams.get('sub') || 'all');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const division = getDivisionBySlug(slug);

  useEffect(() => {
    const paramSub = searchParams.get('sub');
    setActiveSub(paramSub || 'all');
  }, [slug, searchParams]);

  const list = useMemo(() => {
    if (!division) return [];
    const base = filterServices(services, {
      divisionId: division.id,
      query,
    });
    if (division.subcategories && activeSub !== 'all') {
      return base.filter((s) => s.subcategoryId === activeSub);
    }
    return base;
  }, [division, services, query, activeSub]);

  if (!division) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-24 text-center">
        <h1 className="text-2xl font-semibold text-[#0B1F3A] mb-4">Division Not Found</h1>
        <button
          type="button"
          onClick={() => navigate('/services')}
          className="px-6 py-2.5 bg-[#0B1F3A] text-white text-sm font-medium cursor-pointer"
        >
          {t.megaMenu.viewAll}
        </button>
      </div>
    );
  }

  const activeSubObj = division.subcategories?.find((s) => s.id === activeSub);

  return (
    <div className="bg-white text-[#172033]">
      <SeoHead title={division.name[locale]} description={division.description[locale]} />

      <section className="relative bg-[#0B1F3A] text-white overflow-hidden">
        {division.imageUrl && (
          <div className="absolute inset-0">
            <SafeImage
              src={division.imageUrl}
              alt={division.name[locale]}
              priority
              className="w-full h-full object-cover opacity-35"
            />
            <div
              className="absolute inset-0 bg-gradient-to-r from-[#0B1F3A] via-[#0B1F3A]/90 to-[#0B1F3A]/60 rtl:bg-gradient-to-l"
              aria-hidden="true"
            />
          </div>
        )}
        <div className="relative max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-20 lg:py-24">
          <button
            type="button"
            onClick={() => navigate('/services')}
            className="inline-flex items-center gap-1.5 text-sm text-[#BFDBFE] hover:text-white mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            <span>{t.megaMenu.viewAll}</span>
          </button>
          <p className="text-xs font-mono text-[#93C5FD] tabular-nums mb-2">
            {division.index} ·{' '}
            {division.sourceType === 'documented'
              ? t.megaMenu.documentedTag
              : t.megaMenu.proposedTag}
          </p>
          <h1 className="heading-balance text-[clamp(2rem,3.6vw,3.2rem)] font-semibold leading-tight max-w-3xl mb-4">
            {division.name[locale]}
          </h1>
          <p className="text-base text-slate-200 max-w-2xl leading-relaxed">
            {division.description[locale]}
          </p>
          {division.frameworks && division.frameworks.length > 0 && (
            <p className="text-xs text-slate-300 mt-5">
              {t.servicesPage.frameworksLabel}: {division.frameworks.join(' · ')}
            </p>
          )}
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                const targetService = list[0]?.id;
                navigate(
                  targetService
                    ? `/rfp?service=${encodeURIComponent(targetService)}&division=${encodeURIComponent(division.id)}`
                    : `/rfp?division=${encodeURIComponent(division.id)}`
                );
              }}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <span>{t.servicesPage.requestProposal}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </button>
            <button
              type="button"
              onClick={() => navigate(`/contact?topic=${encodeURIComponent(division.name[locale])}`)}
              className="inline-flex items-center px-6 py-3 border border-white/40 hover:bg-white/10 text-white text-sm font-medium transition-colors cursor-pointer"
            >
              {t.servicesPage.contactAdvisor}
            </button>
          </div>
        </div>
      </section>

      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-14">
        {division.disclaimer && (
          <div className="mb-10 bg-[#F5F7FA] border border-slate-200 p-5 text-sm text-slate-700 leading-relaxed">
            {division.disclaimer[locale]}
          </div>
        )}

        {/* Subcategory overview cards & tabs when division defines subcategories */}
        {division.subcategories && division.subcategories.length > 0 && (
          <div className="mb-10 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {division.subcategories.map((sub) => {
                const subCount = services.filter(
                  (s) => s.divisionId === division.id && s.subcategoryId === sub.id
                ).length;
                const isSelected = activeSub === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setActiveSub(isSelected ? 'all' : sub.id)}
                    className={`text-start p-6 border transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#174A8B] bg-[#EAF3FF]/60'
                        : 'border-slate-200 bg-[#F5F7FA] hover:border-[#174A8B]'
                    }`}
                  >
                    <p className="text-xs font-mono text-[#174A8B] tabular-nums mb-1.5">
                      {subCount} {t.servicesPage.serviceCount}
                    </p>
                    <h2 className="text-lg font-semibold text-[#0B1F3A] mb-1.5">
                      {sub.name[locale]}
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed">{sub.description[locale]}</p>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-2" role="tablist" aria-label={division.name[locale]}>
              <button
                type="button"
                role="tab"
                aria-selected={activeSub === 'all'}
                onClick={() => setActiveSub('all')}
                className={`px-4 py-2 text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                  activeSub === 'all'
                    ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                    : 'bg-white text-[#0B1F3A] border-slate-300 hover:border-[#0B1F3A]'
                }`}
              >
                {t.servicesPage.allDivisions}
              </button>
              {division.subcategories.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  role="tab"
                  aria-selected={activeSub === sub.id}
                  onClick={() => setActiveSub(sub.id)}
                  className={`px-4 py-2 text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                    activeSub === sub.id
                      ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                      : 'bg-white text-[#0B1F3A] border-slate-300 hover:border-[#0B1F3A]'
                  }`}
                >
                  {sub.name[locale]}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-slate-200 mb-10">
          <p className="text-sm text-slate-600 tabular-nums">
            {list.length} {t.servicesPage.serviceCount}
            {activeSubObj ? ` · ${activeSubObj.name[locale]}` : ''}
          </p>
          <div className="relative w-full sm:max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.servicesPage.searchPlaceholder}
              aria-label={t.servicesPage.searchPlaceholder}
              className="w-full ps-10 pe-4 py-2.5 border border-slate-300 text-sm text-[#172033] focus:outline-none focus:border-[#174A8B]"
            />
          </div>
        </div>

        {list.length === 0 ? (
          <p className="text-sm text-slate-500 py-12 text-center border border-slate-200 bg-[#F5F7FA]">
            {t.servicesPage.noMatches}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {list.map((service, idx) => (
              <ServiceCard key={service.id} service={service} index={idx} />
            ))}
          </div>
        )}
      </section>

      {/* FAQs when provided for a division */}
      {division.faqs && division.faqs.length > 0 && (
        <section className="bg-[#F5F7FA] border-t border-slate-200 py-16">
          <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4">
              <p className="text-sm font-medium text-[#174A8B] mb-2">
                {locale === 'ar' ? 'الأسئلة الشائعة' : 'Frequently Asked Questions'}
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#0B1F3A] leading-tight">
                {locale === 'ar'
                  ? 'إيضاحات تنظيمية وإجرائية'
                  : 'Procedural & regulatory clarifications'}
              </h2>
            </div>

            <div className="lg:col-span-8 divide-y divide-slate-200 border-t border-b border-slate-200 bg-white">
              {division.faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={idx}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full px-6 py-5 flex items-center justify-between gap-4 text-start font-semibold text-[#0B1F3A] hover:bg-[#F5F7FA] transition-colors cursor-pointer"
                    >
                      <span className="text-sm sm:text-base">{faq.question[locale]}</span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 text-[#174A8B] transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed">
                        {faq.answer[locale]}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Bottom Proposal CTA */}
      <section className="bg-[#0B1F3A] text-white py-16">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-semibold mb-2">
              {locale === 'ar'
                ? `هل تحتاج دعماً في ${division.name.ar}؟`
                : `Need support with ${division.name.en}?`}
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              {locale === 'ar'
                ? 'قدم طلب عرض فني ومالي منظم ليتم حفظه بأمان وإخطار فريق المصرية للاستشارات – ETC.'
                : 'Submit a structured Request for Proposal saved securely and routed to the ETC team.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                const targetService = list[0]?.id;
                navigate(
                  targetService
                    ? `/rfp?service=${encodeURIComponent(targetService)}&division=${encodeURIComponent(division.id)}`
                    : `/rfp?division=${encodeURIComponent(division.id)}`
                );
              }}
              className="px-6 py-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {t.servicesPage.requestProposal}
            </button>
            <button
              type="button"
              onClick={() => navigate(`/contact?topic=${encodeURIComponent(division.name[locale])}`)}
              className="px-6 py-3 border border-white/40 hover:bg-white/10 text-white text-sm font-medium transition-colors cursor-pointer"
            >
              {t.servicesPage.contactAdvisor}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
