import { useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DIVISION_GROUPS, SERVICE_DIVISIONS } from '../data/serviceCatalog';
import type { DivisionGroup } from '../types/domain';
import { filterServices } from '../utils/catalogHelpers';
import { getDivisionIcon, getGroupIcon } from '../utils/divisionIcons';
import { ServiceCard } from '../components/ServiceCard';
import { SeoHead } from '../components/SeoHead';
import { Breadcrumbs } from '../components/Breadcrumbs';

export function ServicesHubPage() {
  const { locale, t, services, navigate, localizeHref } = useApp();
  const [groupFilter, setGroupFilter] = useState<'all' | DivisionGroup>('all');
  const [query, setQuery] = useState('');

  const filteredDivisions = useMemo(() => {
    if (groupFilter === 'all') return SERVICE_DIVISIONS;
    return SERVICE_DIVISIONS.filter((d) => d.group === groupFilter);
  }, [groupFilter]);

  const matchedServices = useMemo(() => {
    if (!query.trim()) return [];
    const allowedDivisionIds = new Set(filteredDivisions.map((d) => d.id));
    return filterServices(services, { query }).filter((s) =>
      allowedDivisionIds.has(s.divisionId)
    );
  }, [query, services, filteredDivisions]);

  const visibleGroups = useMemo(() => {
    if (groupFilter === 'all') return DIVISION_GROUPS;
    return DIVISION_GROUPS.filter((g) => g.id === groupFilter);
  }, [groupFilter]);

  return (
    <div className="bg-white text-[#172033]">
      <SeoHead title={t.servicesPage.hubTitle} description={t.servicesPage.hubSubtitle} />

      {/* Premium Deep Navy Services Hero */}
      <section className="relative bg-[#071B34] text-white overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_85%_20%,rgba(201,163,78,0.12),transparent_42%),radial-gradient(circle_at_10%_90%,rgba(16,43,80,0.8),transparent_50%)]"
        />
        <div className="relative max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-20 lg:py-24">
          <Breadcrumbs items={[{ label: t.nav.home, to: '/' }, { label: t.nav.services }]} />
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C9A34E] mb-3">
            {locale === 'ar' ? 'المصرية للاستشارات الضريبية (ETC)' : 'Egyptian Tax for Consultation (ETC)'}
          </p>
          <h1 className="heading-balance text-[clamp(2.15rem,4vw,3.5rem)] font-semibold leading-tight max-w-3xl mb-4">
            {t.servicesPage.hubTitle}
          </h1>
          <p className="text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed mb-8">
            {t.servicesPage.hubSubtitle}
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#C9A34E] hover:bg-[#B8923E] text-[#071B34] text-sm font-semibold transition-colors cursor-pointer"
            >
              <span>{t.nav.contact}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </button>
          </div>
        </div>
        <div className="h-[2px] bg-gradient-to-r from-[#071B34] via-[#C9A34E] to-[#071B34]" />
      </section>

      {/* Filter Tabs + Search */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-14 lg:py-16">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-8 border-b border-slate-200">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setGroupFilter('all')}
              className={`px-4 py-2 text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                groupFilter === 'all'
                  ? 'bg-[#071B34] text-white border-[#071B34]'
                  : 'bg-[#F8FAFC] text-[#071B34] border-slate-200 hover:border-[#071B34]'
              }`}
            >
              {t.servicesPage.allDivisions}
            </button>
            {DIVISION_GROUPS.map((grp) => (
              <button
                key={grp.id}
                type="button"
                onClick={() => setGroupFilter(grp.id)}
                className={`px-4 py-2 text-xs sm:text-sm font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                  groupFilter === grp.id
                    ? 'bg-[#071B34] text-white border-[#071B34]'
                    : 'bg-[#F8FAFC] text-[#071B34] border-slate-200 hover:border-[#071B34]'
                }`}
              >
                {grp.name[locale]}
              </button>
            ))}
          </div>

          <div className="relative w-full xl:max-w-sm shrink-0">
            <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.servicesPage.searchPlaceholder}
              aria-label={t.servicesPage.searchPlaceholder}
              className="w-full ps-10 pe-10 py-2.5 bg-white border border-slate-300 text-sm text-[#172033] focus:outline-none focus:border-[#071B34]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={locale === 'ar' ? 'مسح البحث' : 'Clear search'}
                className="absolute top-1/2 -translate-y-1/2 end-2.5 p-1 text-slate-400 hover:text-[#071B34] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {query.trim() ? (
          <div className="py-10">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <p className="text-sm text-slate-600 tabular-nums">
                <bdi dir="ltr">{matchedServices.length}</bdi> {t.servicesPage.serviceCount}
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setGroupFilter('all');
                }}
                className="text-xs font-semibold text-[#102B50] hover:text-[#071B34] underline underline-offset-4 cursor-pointer"
              >
                {locale === 'ar' ? 'عرض جميع الأقسام' : 'Show all divisions'}
              </button>
            </div>
            {matchedServices.length === 0 ? (
              <div className="py-14 px-6 text-center border border-slate-200 bg-[#F8FAFC] space-y-4">
                <p className="text-base font-semibold text-[#071B34]">
                  {t.servicesPage.noMatches}
                </p>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  {locale === 'ar'
                    ? 'جرّب كلمة بحث مختلفة أو أعد ضبط الفلاتر لاستعراض جميع الأقسام المهنية الـ 18.'
                    : 'Try another keyword or clear your filters to browse all 18 practice divisions.'}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setGroupFilter('all');
                    }}
                    className="px-5 py-2.5 bg-[#071B34] hover:bg-[#102B50] text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {locale === 'ar' ? 'مسح البحث والفلاتر' : 'Clear search & filters'}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/contact')}
                    className="px-5 py-2.5 bg-[#C9A34E] hover:bg-[#B8923E] text-[#071B34] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {t.nav.contact}
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {matchedServices.map((srv, idx) => (
                  <ServiceCard key={srv.id} service={srv} index={idx} />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-16 pt-12">
            {visibleGroups.map((group) => {
              const GroupIcon = getGroupIcon(group.id);
              const groupDivs = filteredDivisions.filter((d) => d.group === group.id);
              return (
                <section key={group.id} aria-labelledby={`group-${group.id}`}>
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-200 pb-4 mb-8">
                    <div className="flex items-center gap-3">
                      <span className="w-9 h-9 bg-[#071B34] text-[#C9A34E] flex items-center justify-center shrink-0">
                        <GroupIcon className="w-[18px] h-[18px]" strokeWidth={1.7} aria-hidden="true" />
                      </span>
                      <h2
                        id={`group-${group.id}`}
                        className="text-xl sm:text-2xl font-semibold text-[#071B34]"
                      >
                        {group.name[locale]}
                      </h2>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {groupDivs.map((div) => {
                      const DivIcon = getDivisionIcon(div.id);
                      const divServices = services.filter((s) => s.divisionId === div.id);
                      return (
                        <article
                          key={div.id}
                          className="service-card-premium group relative bg-white border border-slate-200 p-7 flex flex-col justify-between overflow-hidden"
                        >
                          <span
                            aria-hidden="true"
                            className="absolute inset-x-0 top-0 z-20 h-[3px] bg-[#C9A34E] scale-x-0 group-hover:scale-x-100 origin-left rtl:origin-right transition-transform duration-300 ease-out pointer-events-none"
                          />
                          <div>
                            <div className="flex items-center justify-between gap-3 mb-5">
                              <div className="service-icon-box w-11 h-11 bg-[#F8FAFC] border border-slate-200 text-[#071B34] flex items-center justify-center">
                                <DivIcon className="w-5 h-5" strokeWidth={1.7} aria-hidden="true" />
                              </div>
                              <span className="font-mono text-xs text-slate-400 tabular-nums">
                                <bdi dir="ltr">{divServices.length}</bdi>{' '}
                                {t.servicesPage.serviceCount}
                              </span>
                            </div>

                            <h3 className="text-xl font-semibold text-[#071B34] group-hover:text-[#102B50] transition-colors mb-2.5 leading-snug">
                              <a
                                href={localizeHref(`/services/${div.slug}`)}
                                onClick={(e) => {
                                  e.preventDefault();
                                  navigate(`/services/${div.slug}`);
                                }}
                              >
                                {div.name[locale]}
                              </a>
                            </h3>
                            <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                              {div.description[locale]}
                            </p>
                          </div>

                          <div className="mt-7 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                            <button
                              type="button"
                              onClick={() => navigate(`/services/${div.slug}`)}
                              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#071B34] hover:text-[#102B50] transition-colors cursor-pointer"
                            >
                              <span>{t.servicesPage.viewDetails}</span>
                              <ArrowRight className="w-4 h-4 text-[#C9A34E] transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                navigate(`/contact?division=${encodeURIComponent(div.id)}`)
                              }
                              className="inline-flex items-center px-3.5 py-1.5 bg-[#F8FAFC] group-hover:bg-[#C9A34E] hover:bg-[#B8923E] border border-slate-200 group-hover:border-[#C9A34E] text-[#071B34] text-xs font-semibold transition-all duration-300 whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              {t.nav.contact}
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </section>

      {/* Bottom Contact Band */}
      <section className="bg-[#071B34] text-white border-t border-[#C9A34E]/40">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-14 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-semibold mb-2">
              {t.home.rfpBannerTitle}
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">{t.home.rfpBannerBody}</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/contact')}
            className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#C9A34E] hover:bg-[#B8923E] text-[#071B34] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{t.nav.contact}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </button>
        </div>
      </section>
    </div>
  );
}
