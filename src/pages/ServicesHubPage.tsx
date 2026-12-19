import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SERVICE_DIVISIONS } from '../data/serviceCatalog';
import { filterServices } from '../utils/catalogHelpers';
import { ServiceCard } from '../components/ServiceCard';
import { SeoHead } from '../components/SeoHead';

export function ServicesHubPage() {
  const { locale, t, services, navigate } = useApp();
  const [sourceFilter, setSourceFilter] = useState<'all' | 'documented' | 'proposed'>('all');
  const [query, setQuery] = useState('');

  const filteredDivisions = useMemo(() => {
    if (sourceFilter === 'all') return SERVICE_DIVISIONS;
    return SERVICE_DIVISIONS.filter((d) => d.sourceType === sourceFilter);
  }, [sourceFilter]);

  const matchedServices = useMemo(() => {
    if (!query.trim()) return [];
    return filterServices(services, {
      query,
      sourceType: sourceFilter === 'all' ? 'all' : sourceFilter,
    });
  }, [query, services, sourceFilter]);

  return (
    <div className="bg-white text-[#172033]">
      <SeoHead title={t.servicesPage.hubTitle} description={t.servicesPage.hubSubtitle} />

      <section className="bg-[#0B1F3A] text-white py-20">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <p className="text-sm font-medium text-[#93C5FD] mb-3">{t.nav.services}</p>
          <h1 className="heading-balance text-[clamp(2rem,3.6vw,3.2rem)] font-semibold leading-tight max-w-3xl mb-4">
            {t.servicesPage.hubTitle}
          </h1>
          <p className="text-base text-slate-200 max-w-2xl leading-relaxed">
            {t.servicesPage.hubSubtitle}
          </p>
        </div>
      </section>

      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-14">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-8 border-b border-slate-200">
          <div className="inline-flex items-center gap-1 p-1 bg-[#F5F7FA] border border-slate-200 self-start">
            {(['all', 'documented', 'proposed'] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setSourceFilter(key)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  sourceFilter === key
                    ? 'bg-[#0B1F3A] text-white'
                    : 'text-slate-600 hover:text-[#0B1F3A]'
                }`}
              >
                {key === 'all'
                  ? t.servicesPage.allDivisions
                  : key === 'documented'
                    ? t.servicesPage.documentedOnly
                    : t.servicesPage.proposedOnly}
              </button>
            ))}
          </div>

          <div className="relative w-full md:max-w-sm">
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

        {query.trim() ? (
          <div className="py-10">
            <p className="text-sm text-slate-600 mb-6 tabular-nums">
              {matchedServices.length} {t.servicesPage.serviceCount}
            </p>
            {matchedServices.length === 0 ? (
              <p className="text-sm text-slate-500 py-12 text-center border border-slate-200 bg-[#F5F7FA]">
                {t.servicesPage.noMatches}
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {matchedServices.map((srv, idx) => (
                  <ServiceCard key={srv.id} service={srv} index={idx} />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {filteredDivisions.map((div) => {
              const divServices = services.filter((s) => s.divisionId === div.id);
              const publishedCount = divServices.filter((s) => s.status === 'published').length;
              return (
                <article
                  key={div.id}
                  className="py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
                >
                  <div className="lg:col-span-4">
                    <p className="text-xs font-mono text-slate-500 tabular-nums mb-2">
                      {div.index} ·{' '}
                      {div.sourceType === 'documented'
                        ? t.megaMenu.documentedTag
                        : t.megaMenu.proposedTag}
                    </p>
                    <h2 className="text-2xl font-semibold text-[#0B1F3A] mb-2">
                      {div.name[locale]}
                    </h2>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {divServices.length} {t.servicesPage.serviceCount}
                      {publishedCount > 0
                        ? ` · ${publishedCount} ${
                            div.sourceType === 'documented'
                              ? t.servicesPage.documentedLabel
                              : t.servicesPage.approvedLabel
                          }`
                        : ` · ${t.servicesPage.draftLabel}`}
                    </p>
                  </div>

                  <div className="lg:col-span-6 space-y-3">
                    <p className="text-[15px] text-slate-600 leading-relaxed">
                      {div.description[locale]}
                    </p>
                    {div.regulatedDivision && (
                      <p className="text-xs font-medium text-[#673AB7]">
                        {t.servicesPage.regulatedNote}
                      </p>
                    )}
                    <div className="pt-2 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
                      {divServices.slice(0, 4).map((s) => (
                        <a
                          key={s.id}
                          href={`/services/${div.slug}/${s.slug}`}
                          onClick={(e) => {
                            e.preventDefault();
                            navigate(`/services/${div.slug}/${s.slug}`);
                          }}
                          className="hover:text-[#174A8B] underline underline-offset-4"
                        >
                          {locale === 'ar' ? s.titleAr : s.titleEn}
                        </a>
                      ))}
                    </div>
                  </div>

                  <div className="lg:col-span-2 lg:text-end">
                    <button
                      type="button"
                      onClick={() => navigate(`/services/${div.slug}`)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#174A8B] hover:text-[#0B1F3A] whitespace-nowrap cursor-pointer"
                    >
                      <span>{t.home.exploreServices}</span>
                      <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
