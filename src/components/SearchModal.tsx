import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SERVICE_DIVISIONS } from '../data/serviceCatalog';
import { INDUSTRIES } from '../data/industries';
import { getResourceHref, getResourceTypeLabel } from '../data/resourcesCatalog';
import { filterServices, normalizeSearchText } from '../utils/catalogHelpers';
import { searchPublishedResources } from '../utils/resourcesSearch';

export function SearchModal() {
  const { searchOpen, setSearchOpen, locale, t, services, navigate, localizeHref } = useApp();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!searchOpen) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSearchOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
      previousFocusRef.current?.focus?.();
    };
  }, [searchOpen, setSearchOpen]);

  const divisionById = useMemo(
    () => new Map(SERVICE_DIVISIONS.map((d) => [d.id, d])),
    []
  );

  const matchedDivisions = useMemo(() => {
    const q = normalizeSearchText(query);
    if (!q) return SERVICE_DIVISIONS.slice(0, 6);
    return SERVICE_DIVISIONS.filter((d) =>
      normalizeSearchText(`${d.name.en} ${d.name.ar} ${d.tagline.en} ${d.tagline.ar}`).includes(q)
    );
  }, [query]);

  const matchedServices = useMemo(() => {
    if (!query.trim()) return services.slice(0, 6);
    return filterServices(services, { query }).slice(0, 10);
  }, [query, services]);

  const matchedIndustries = useMemo(() => {
    const q = normalizeSearchText(query);
    if (!q) return [];
    return INDUSTRIES.filter((ind) =>
      normalizeSearchText(`${ind.name.en} ${ind.name.ar} ${ind.summary.en} ${ind.summary.ar}`).includes(q)
    );
  }, [query]);

  const matchedResources = useMemo(() => {
    if (!query.trim()) return [];
    return searchPublishedResources({ query }).slice(0, 6);
  }, [query]);

  if (!searchOpen) return null;

  const hasResults =
    matchedDivisions.length > 0 ||
    matchedServices.length > 0 ||
    matchedIndustries.length > 0 ||
    matchedResources.length > 0;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#071B34]/65 backdrop-blur-[2px] flex items-start justify-center pt-16 sm:pt-24 px-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.search.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) setSearchOpen(false);
      }}
    >
      <div className="w-full max-w-2xl bg-white border border-slate-200 border-t-2 border-t-[#C9A34E] shadow-2xl overflow-hidden animate-fade-up">
        <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-200">
          <Search className="w-5 h-5 text-[#C9A34E] shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.search.placeholder}
            aria-label={t.search.placeholder}
            className="w-full text-[15px] text-[#172033] placeholder:text-slate-400 focus:outline-none bg-transparent"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label={locale === 'ar' ? 'مسح البحث' : 'Clear search'}
              className="px-2 py-1 text-xs font-medium text-slate-500 hover:text-[#071B34] cursor-pointer whitespace-nowrap"
            >
              {locale === 'ar' ? 'مسح' : 'Clear'}
            </button>
          )}
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label={t.search.close}
            className="p-2 text-slate-500 hover:text-[#071B34] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto px-5 py-5 space-y-6">
          {!hasResults && (
            <div className="py-10 px-4 text-center space-y-4">
              <p className="text-sm font-semibold text-[#071B34]">{t.search.noResults}</p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {locale === 'ar'
                  ? 'جرّب مصطلحًا أقصر مثل: ضريبة، قيمة مضافة، تأمينات، مراجعة، أو تأسيس.'
                  : 'Try a broader keyword such as: tax, VAT, audit, payroll, corporate, or insurance.'}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                  className="px-4 py-2 bg-[#071B34] hover:bg-[#102B50] text-white text-xs font-semibold cursor-pointer"
                >
                  {locale === 'ar' ? 'مسح البحث' : 'Clear search'}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/contact')}
                  className="px-4 py-2 bg-[#C9A34E] hover:bg-[#B8923E] text-[#071B34] text-xs font-semibold cursor-pointer"
                >
                  {t.nav.contact}
                </button>
              </div>
            </div>
          )}

          {matchedDivisions.length > 0 && (
            <section>
              <h3 className="text-xs font-semibold text-slate-500 mb-2.5">
                {t.search.divisionsGroup}
              </h3>
              <ul className="divide-y divide-slate-100">
                {matchedDivisions.map((div) => {
                  const target = `/services/${div.slug}`;
                  return (
                    <li key={div.id}>
                      <a
                        href={localizeHref(target)}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(target);
                        }}
                        className="w-full flex items-center justify-between gap-4 py-2.5 text-start hover:bg-[#F8FAFC] px-2 transition-colors"
                      >
                        <span className="min-w-0">
                          <span className="block text-sm font-medium text-[#071B34] truncate">
                            {div.name[locale]}
                          </span>
                          <span className="block text-xs text-slate-500 truncate mt-0.5">
                            {div.tagline[locale]}
                          </span>
                        </span>
                        <ArrowRight className="w-4 h-4 text-[#C9A34E] shrink-0 rtl:rotate-180" aria-hidden="true" />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {matchedServices.length > 0 && (
            <section>
              <h3 className="text-xs font-semibold text-slate-500 mb-2.5">
                {t.search.servicesGroup}
              </h3>
              <ul className="divide-y divide-slate-100">
                {matchedServices.map((srv) => {
                  const div = divisionById.get(srv.divisionId);
                  const target = `/services/${div?.slug || srv.divisionId}/${srv.slug}`;
                  return (
                    <li key={srv.id}>
                      <a
                        href={localizeHref(target)}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(target);
                        }}
                        className="w-full flex items-center justify-between gap-4 py-2.5 text-start hover:bg-[#F8FAFC] px-2 transition-colors"
                      >
                        <span className="min-w-0">
                          <span className="block text-sm font-medium text-[#172033] truncate">
                            {locale === 'ar' ? srv.titleAr : srv.titleEn}
                          </span>
                          {div && (
                            <span className="block text-xs text-slate-500 mt-0.5 truncate">
                              {div.name[locale]}
                            </span>
                          )}
                        </span>
                        <ArrowRight className="w-4 h-4 text-slate-400 shrink-0 rtl:rotate-180" />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {matchedIndustries.length > 0 && (
            <section>
              <h3 className="text-xs font-semibold text-slate-500 mb-2.5">
                {t.search.industriesGroup}
              </h3>
              <ul className="divide-y divide-slate-100">
                {matchedIndustries.map((ind) => {
                  const target = `/industries/${ind.slug}`;
                  return (
                    <li key={ind.id}>
                      <a
                        href={localizeHref(target)}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(target);
                        }}
                        className="w-full flex items-center justify-between gap-4 py-2.5 text-start hover:bg-[#F5F7FA] px-2 transition-colors"
                      >
                        <span className="text-sm font-medium text-[#172033]">
                          {ind.name[locale]}
                        </span>
                        <ArrowRight className="w-4 h-4 text-slate-400 shrink-0 rtl:rotate-180" />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {matchedResources.length > 0 && (
            <section>
              <h3 className="text-xs font-semibold text-slate-500 mb-2.5">
                {t.search.resourcesGroup}
              </h3>
              <ul className="divide-y divide-slate-100">
                {matchedResources.map((res) => {
                  const target = getResourceHref(res);
                  return (
                    <li key={res.id}>
                      <a
                        href={localizeHref(target)}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(target);
                        }}
                        className="w-full flex items-center justify-between gap-4 py-2.5 text-start hover:bg-[#F8FAFC] px-2 transition-colors"
                      >
                        <span className="min-w-0">
                          <span className="block text-sm font-medium text-[#071B34] truncate">
                            {locale === 'ar' ? res.title_ar : res.title_en}
                          </span>
                          <span className="block text-xs text-[#C9A34E] font-medium mt-0.5">
                            {getResourceTypeLabel(res.contentType, locale)}
                          </span>
                        </span>
                        <ArrowRight className="w-4 h-4 text-[#C9A34E] shrink-0 rtl:rotate-180" />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
