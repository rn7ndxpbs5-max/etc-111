import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ChevronDown, Search, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getDivisionBySlug } from '../data/serviceCatalog';
import { filterServices } from '../utils/catalogHelpers';
import { getDivisionIcon } from '../utils/divisionIcons';
import { SafeImage } from '../components/SafeImage';
import { ServiceCard } from '../components/ServiceCard';
import { SeoHead } from '../components/SeoHead';
import { Breadcrumbs } from '../components/Breadcrumbs';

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
        <SeoHead
          title={locale === 'ar' ? 'القسم غير موجود' : 'Division Not Found'}
          description={
            locale === 'ar'
              ? 'تعذر العثور على قسم الخدمات المطلوب.'
              : 'The requested practice division could not be found.'
          }
        />
        <h1 className="text-2xl font-semibold text-[#071B34] mb-4">
          {locale === 'ar' ? 'القسم غير موجود' : 'Division Not Found'}
        </h1>
        <button
          type="button"
          onClick={() => navigate('/services')}
          className="px-6 py-2.5 bg-[#071B34] text-white text-sm font-medium cursor-pointer"
        >
          {t.megaMenu.viewAll}
        </button>
      </div>
    );
  }

  const DivIcon = getDivisionIcon(division.id);
  const activeSubObj = division.subcategories?.find((s) => s.id === activeSub);
  const showLicensingNote =
    division.disclaimer &&
    (division.id === 'audit-assurance' || division.id === 'corporate-legal');

  return (
    <div className="bg-white text-[#172033]">
      <SeoHead title={division.name[locale]} description={division.description[locale]} />

      <section className="relative bg-[#071B34] text-white overflow-hidden">
        {division.imageUrl && (
          <div className="absolute inset-0">
            <SafeImage
              src={division.imageUrl}
              alt={division.name[locale]}
              priority
              className="w-full h-full object-cover opacity-25"
            />
            <div
              className="absolute inset-0 bg-gradient-to-r from-[#071B34] via-[#071B34]/92 to-[#071B34]/70 rtl:bg-gradient-to-l"
              aria-hidden="true"
            />
          </div>
        )}
        <div className="relative max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-20 lg:py-24">
          <Breadcrumbs
            items={[
              { label: t.nav.home, to: '/' },
              { label: t.nav.services, to: '/services' },
              { label: division.name[locale] },
            ]}
          />

          <div className="flex items-center gap-3.5 mb-5">
            <div className="w-12 h-12 bg-[#102B50] border border-[#C9A34E]/60 text-[#C9A34E] flex items-center justify-center shrink-0">
              <DivIcon className="w-6 h-6" strokeWidth={1.65} aria-hidden="true" />
            </div>
            <p className="text-xs font-mono text-[#C9A34E] tabular-nums tracking-wider">
              <bdi dir="ltr">{division.index}</bdi>
            </p>
          </div>

          <h1 className="heading-balance text-[clamp(2rem,3.6vw,3.2rem)] font-semibold leading-tight max-w-3xl mb-4">
            {division.name[locale]}
          </h1>
          <p className="text-base text-slate-200 max-w-2xl leading-relaxed">
            {division.description[locale]}
          </p>
          {division.frameworks && division.frameworks.length > 0 && (
            <p className="text-xs text-slate-300 mt-5">
              {t.servicesPage.frameworksLabel}:{' '}
              <bdi dir="ltr">{division.frameworks.join(' · ')}</bdi>
            </p>
          )}
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate(`/contact?division=${encodeURIComponent(division.id)}`)}
              className="inline-flex items-center gap-2 px-7 py-3 bg-[#C9A34E] hover:bg-[#B8923E] text-[#071B34] text-sm font-semibold transition-colors cursor-pointer"
            >
              <span>{t.nav.contact}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </button>
          </div>
        </div>
        <div className="h-[2px] bg-gradient-to-r from-[#071B34] via-[#C9A34E] to-[#071B34]" />
      </section>

      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-14">
        {showLicensingNote && division.disclaimer && (
          <div className="mb-10 bg-[#F8FAFC] border border-slate-200 p-5 text-sm text-slate-700 leading-relaxed">
            {division.disclaimer[locale]}
          </div>
        )}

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
                        ? 'border-[#071B34] bg-[#EEF4FB]/70'
                        : 'border-slate-200 bg-[#F8FAFC] hover:border-[#C9A34E]'
                    }`}
                  >
                    <p className="text-xs font-mono text-[#102B50] tabular-nums mb-1.5">
                      <bdi dir="ltr">{subCount}</bdi> {t.servicesPage.serviceCount}
                    </p>
                    <h2 className="text-lg font-semibold text-[#071B34] mb-1.5">
                      {sub.name[locale]}
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {sub.description[locale]}
                    </p>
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
                    ? 'bg-[#071B34] text-white border-[#071B34]'
                    : 'bg-white text-[#071B34] border-slate-300 hover:border-[#071B34]'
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
                      ? 'bg-[#071B34] text-white border-[#071B34]'
                      : 'bg-white text-[#071B34] border-slate-300 hover:border-[#071B34]'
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
            <bdi dir="ltr">{list.length}</bdi> {t.servicesPage.serviceCount}
            {activeSubObj ? ` · ${activeSubObj.name[locale]}` : ''}
          </p>
          <div className="relative w-full sm:max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.servicesPage.searchPlaceholder}
              aria-label={t.servicesPage.searchPlaceholder}
              className="w-full ps-10 pe-10 py-2.5 border border-slate-300 text-sm text-[#172033] focus:outline-none focus:border-[#071B34]"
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

        {list.length === 0 ? (
          <div className="py-12 px-6 text-center border border-slate-200 bg-[#F8FAFC] space-y-4">
            <p className="text-base font-semibold text-[#071B34]">{t.servicesPage.noMatches}</p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setActiveSub('all');
                }}
                className="px-5 py-2.5 bg-[#071B34] hover:bg-[#102B50] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                {locale === 'ar' ? 'إعادة ضبط البحث' : 'Reset search'}
              </button>
              <button
                type="button"
                onClick={() => navigate(`/contact?division=${encodeURIComponent(division.id)}`)}
                className="px-5 py-2.5 bg-[#C9A34E] hover:bg-[#B8923E] text-[#071B34] text-xs font-semibold transition-colors cursor-pointer"
              >
                {t.nav.contact}
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {list.map((service, idx) => (
              <ServiceCard key={service.id} service={service} index={idx} />
            ))}
          </div>
        )}
      </section>

      {division.faqs && division.faqs.length > 0 && (
        <section className="bg-[#F8FAFC] border-t border-slate-200 py-16">
          <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A34E] mb-2">
                {locale === 'ar' ? 'الأسئلة الشائعة' : 'Frequently Asked Questions'}
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#071B34] leading-tight">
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
                      className="w-full px-6 py-5 flex items-center justify-between gap-4 text-start font-semibold text-[#071B34] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                    >
                      <span className="text-sm sm:text-base">{faq.question[locale]}</span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 text-[#C9A34E] transition-transform ${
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

      <section className="bg-[#071B34] text-white py-16 border-t border-[#C9A34E]/40">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-semibold mb-2">
              {locale === 'ar'
                ? `هل تحتاج إلى دعم في ${division.name.ar}؟`
                : `Need support with ${division.name.en}?`}
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              {locale === 'ar'
                ? 'تواصل مع فريقنا مباشرة عبر البريد الإلكتروني أو الهاتف أو واتساب لمناقشة نطاق عملك بسرية تامة.'
                : 'Reach our team directly by email, phone, or WhatsApp to discuss your scope in confidence.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate(`/contact?division=${encodeURIComponent(division.id)}`)}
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
