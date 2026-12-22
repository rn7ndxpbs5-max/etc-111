import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SERVICE_DIVISIONS } from '../data/serviceCatalog';
import { INDUSTRIES } from '../data/industries';
import { filterServices, normalizeSearchText } from '../utils/catalogHelpers';

export function SearchModal() {
  const { searchOpen, setSearchOpen, locale, t, services, navigate, localizeHref } = useApp();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!searchOpen) return;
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

  if (!searchOpen) return null;

  const hasResults =
    matchedDivisions.length > 0 || matchedServices.length > 0 || matchedIndustries.length > 0;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0B1F3A]/60 backdrop-blur-[2px] flex items-start justify-center pt-16 sm:pt-24 px-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.search.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) setSearchOpen(false);
      }}
    >
      <div className="w-full max-w-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden animate-fade-up">
        <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-200">
          <Search className="w-5 h-5 text-[#174A8B] shrink-0" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.search.placeholder}
            aria-label={t.search.placeholder}
            className="w-full text-[15px] text-[#172033] placeholder:text-slate-400 focus:outline-none bg-transparent"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label={t.search.close}
            className="p-2 text-slate-500 hover:text-[#0B1F3A] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto px-5 py-5 space-y-6">
          {!hasResults && (
            <p className="text-sm text-slate-500 py-8 text-center">{t.search.noResults}</p>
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
                        className="w-full flex items-center justify-between gap-4 py-2.5 text-start hover:bg-[#F5F7FA] px-2 transition-colors"
                      >
                        <span className="min-w-0">
                          <span className="block text-sm font-medium text-[#0B1F3A] truncate">
                            {div.name[locale]}
                          </span>
                          <span className="block text-xs text-slate-500 truncate mt-0.5">
                            {div.tagline[locale]}
                          </span>
                        </span>
                        <ArrowRight className="w-4 h-4 text-[#174A8B] shrink-0 rtl:rotate-180" />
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
                  const target = `/services/${srv.divisionId}/${srv.slug}`;
                  return (
                    <li key={srv.id}>
                      <a
                        href={localizeHref(target)}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(target);
                        }}
                        className="w-full flex items-center justify-between gap-4 py-2.5 text-start hover:bg-[#F5F7FA] px-2 transition-colors"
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
        </div>
      </div>
    </div>
  );
}
