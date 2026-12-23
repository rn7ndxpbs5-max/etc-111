import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  ExternalLink,
  FileText,
  FolderKanban,
  HelpCircle,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  getPublishedBusinessResources,
  getPublishedComplianceModules,
  getPublishedFaqs,
  getPublishedKnowledgeTopics,
  getPublishedTaxGuides,
  getResourceHref,
  getResourceTypeLabel,
  RESOURCES_DISCLAIMER,
  RESOURCES_LAST_REVIEWED,
  RESOURCES_NAV_ITEMS,
  type ResourceContentType,
} from '../data/resourcesCatalog';
import { searchPublishedResources } from '../utils/resourcesSearch';
import { OFFICIAL_TAX_SOURCES } from '../utils/articleHelpers';
import { SeoHead } from '../components/SeoHead';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ResourcesSubNav } from '../components/ResourcesSubNav';
import { RelatedServicesStrip } from '../components/RelatedServicesStrip';

const CATEGORY_ICONS: Record<string, typeof BookOpen> = {
  'tax-knowledge': BookOpen,
  'tax-guides': FileText,
  'business-compliance': ClipboardCheck,
  faqs: HelpCircle,
  'business-resources': FolderKanban,
};

export function ResourcesHubPage() {
  const { locale, t, navigate, localizeHref, publishedArticles } = useApp();
  const isAr = locale === 'ar';

  const [query, setQuery] = useState('');
  const [contentType, setContentType] = useState<ResourceContentType | 'all'>('all');

  const topics = useMemo(() => getPublishedKnowledgeTopics(), []);
  const guides = useMemo(() => getPublishedTaxGuides(), []);
  const complianceModules = useMemo(() => getPublishedComplianceModules(), []);
  const faqs = useMemo(() => getPublishedFaqs(), []);
  const businessResources = useMemo(() => getPublishedBusinessResources(), []);

  const livePublishedArticlesCount = useMemo(
    () => publishedArticles.filter((a) => a.status === 'published').length,
    [publishedArticles]
  );

  const countBySection: Record<string, number> = {
    'tax-knowledge': topics.length + livePublishedArticlesCount,
    'tax-guides': guides.length,
    'business-compliance': complianceModules.length,
    faqs: faqs.length,
    'business-resources': businessResources.length,
  };

  const isFiltering = query.trim().length > 0 || contentType !== 'all';

  const searchResults = useMemo(() => {
    if (!isFiltering) return [];
    return searchPublishedResources({ query, contentType });
  }, [query, contentType, isFiltering]);

  const filterOptions: Array<{ id: ResourceContentType | 'all'; label: string }> = [
    { id: 'all', label: isAr ? 'الكل' : 'All Resources' },
    { id: 'knowledge_topic', label: isAr ? 'المركز المعرفي' : 'Knowledge Briefings' },
    { id: 'tax_guide', label: isAr ? 'الأدلة الضريبية' : 'Tax Guides' },
    { id: 'compliance_module', label: isAr ? 'الامتثال' : 'Compliance Checklists' },
    { id: 'faq', label: isAr ? 'الأسئلة الشائعة' : 'FAQs' },
    { id: 'business_resource', label: isAr ? 'موارد الأعمال' : 'Business Resources' },
  ];

  const featuredGuides = guides.slice(0, 3);

  const pageTitle = isAr
    ? 'مركز الموارد والمعرفة الضريبية | المصرية للاستشارات الضريبية (ETC)'
    : 'Resources & Knowledge Hub | Egyptian Tax for Consultation (ETC)';
  const pageDesc = isAr
    ? 'مركز الموارد المتكامل من ETC: المركز المعرفي الضريبي، الأدلة الضريبية العملية، قوائم الامتثال التفاعلية، الأسئلة الشائعة، وموارد الأعمال.'
    : 'Explore ETC’s structured Resources Hub covering Egyptian tax briefings, practical guides, interactive compliance checklists, FAQs, and business reference packs.';

  return (
    <div className="bg-white text-[#172033]">
      <SeoHead title={pageTitle} description={pageDesc} />

      <section className="relative bg-[#071B34] text-white py-16 lg:py-22 border-b-2 border-[#C9A34E]/60 overflow-hidden">
        <div
          className="absolute inset-0 bg-[radial-gradient(circle_at_85%_18%,rgba(201,163,78,0.16),transparent_44%),radial-gradient(circle_at_12%_85%,rgba(16,43,80,0.75),transparent_52%)] pointer-events-none"
          aria-hidden="true"
        />
        <div className="relative max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <Breadcrumbs
            items={[
              { label: t.nav.home, to: '/' },
              { label: isAr ? 'الموارد' : 'Resources' },
            ]}
          />
          <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C9A34E] mb-4">
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>{isAr ? 'مركز الموارد المؤسسية' : 'ETC KNOWLEDGE & RESOURCES'}</span>
          </div>
          <h1 className="heading-balance text-[clamp(2rem,3.8vw,3.3rem)] font-semibold leading-[1.12] max-w-3xl mb-5">
            {isAr
              ? 'مراجع معرفية وأدلة عملية لدعم قرارات أعمالك'
              : 'Tax Knowledge, Guides & Business Compliance Resources'}
          </h1>
          <p className="text-base sm:text-[17px] text-slate-200 max-w-2xl leading-relaxed mb-9">
            {pageDesc}
          </p>

          <div className="max-w-3xl bg-[#0B2344]/90 border border-[#C9A34E]/35 p-4 sm:p-5 shadow-[0_18px_48px_rgba(3,12,24,0.35)]">
            <label htmlFor="resources-hub-search" className="sr-only">
              {isAr ? 'ابحث في مركز الموارد' : 'Search all published resources'}
            </label>
            <div className="relative flex items-center">
              <Search
                className="w-4 h-4 text-[#C9A34E] absolute start-3.5 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="resources-hub-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  isAr
                    ? 'ابحث عن موضوع: ضريبة القيمة المضافة، الفاتورة الإلكترونية، الفحص، تسعير المعاملات...'
                    : 'Search topics: VAT, corporate tax, e-invoicing, audit, transfer pricing...'
                }
                className="w-full bg-[#071B34] border border-white/15 focus:border-[#C9A34E] text-white placeholder:text-slate-400 ps-10 pe-10 py-3 text-sm outline-none transition-colors"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label={isAr ? 'مسح البحث' : 'Clear search'}
                  className="absolute end-3 p-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 mt-3.5">
              {filterOptions.map((opt) => {
                const active = contentType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setContentType(opt.id)}
                    className={`px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#C9A34E] border-[#C9A34E] text-[#071B34] font-semibold'
                        : 'bg-transparent border-white/15 text-slate-200 hover:border-[#C9A34E]/60 hover:text-[#E7D5A3]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mt-8 pt-6 border-t border-white/10">
            <div>
              <div className="text-2xl font-semibold text-[#E7D5A3]">
                {topics.length + livePublishedArticlesCount}
              </div>
              <div className="text-xs text-slate-300 mt-0.5">
                {isAr ? 'مرجع معرفي' : 'Knowledge Briefings'}
              </div>
            </div>
            <div>
              <div className="text-2xl font-semibold text-[#E7D5A3]">{guides.length}</div>
              <div className="text-xs text-slate-300 mt-0.5">
                {isAr ? 'أدلة ضريبية' : 'Structured Guides'}
              </div>
            </div>
            <div>
              <div className="text-2xl font-semibold text-[#E7D5A3]">
                {complianceModules.length}
              </div>
              <div className="text-xs text-slate-300 mt-0.5">
                {isAr ? 'وحدات امتثال تفاعلية' : 'Compliance Modules'}
              </div>
            </div>
            <div>
              <div className="text-2xl font-semibold text-[#E7D5A3]">{faqs.length}</div>
              <div className="text-xs text-slate-300 mt-0.5">
                {isAr ? 'أسئلة شائعة' : 'Verified FAQs'}
              </div>
            </div>
          </div>
        </div>
      </section>

      <ResourcesSubNav activePath="/resources" />

      {isFiltering && (
        <section className="py-12 bg-[#F8FAFC] border-b border-slate-200">
          <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div>
                <h2 className="text-xl font-semibold text-[#071B34]">
                  {isAr ? 'نتائج البحث' : 'Search Results'}{' '}
                  <span className="text-sm font-normal text-slate-500">
                    ({searchResults.length})
                  </span>
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setContentType('all');
                }}
                className="text-xs font-semibold text-[#071B34] hover:text-[#C9A34E] underline underline-offset-4 cursor-pointer"
              >
                {isAr ? 'إعادة ضبط البحث والتصفية' : 'Reset search & filters'}
              </button>
            </div>

            {searchResults.length === 0 ? (
              <div className="bg-white border border-slate-200 p-10 text-center max-w-xl mx-auto">
                <Search className="w-8 h-8 text-slate-300 mx-auto mb-3" aria-hidden="true" />
                <h3 className="text-base font-semibold text-[#071B34] mb-2">
                  {isAr ? 'لم يتم العثور على نتائج مطابقة' : 'No matching resources found'}
                </h3>
                <p className="text-sm text-slate-600 mb-5">
                  {isAr
                    ? 'جرّب كلمات مفتاحية أعم أو أعد ضبط التصفية لاستعراض جميع المراجع المنشورة.'
                    : 'Try broader keywords or reset the active filter to browse all published resources.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setContentType('all');
                  }}
                  className="px-5 py-2.5 bg-[#071B34] text-white text-xs font-semibold hover:bg-[#102B50] transition-colors cursor-pointer"
                >
                  {isAr ? 'عرض جميع الموارد' : 'Show all resources'}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {searchResults.map((item) => {
                  const href = getResourceHref(item);
                  return (
                    <a
                      key={item.id}
                      href={localizeHref(href)}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(href);
                      }}
                      className="group bg-white border border-slate-200 hover:border-[#C9A34E] p-6 flex flex-col justify-between transition-all hover:shadow-[0_12px_28px_rgba(7,27,52,0.08)]"
                    >
                      <div>
                        <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9A34E] mb-2">
                          {getResourceTypeLabel(item.contentType, locale)}
                        </div>
                        <h3 className="text-base font-semibold text-[#071B34] group-hover:text-[#102B50] mb-2 leading-snug">
                          {isAr ? item.title_ar : item.title_en}
                        </h3>
                        <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                          {isAr ? item.summary_ar : item.summary_en}
                        </p>
                      </div>
                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#071B34]">
                        <span>{isAr ? 'قراءة المرجع' : 'Open resource'}</span>
                        <ArrowRight
                          className="w-3.5 h-3.5 text-[#C9A34E] transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
                          aria-hidden="true"
                        />
                      </div>
                    </a>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="max-w-2xl mb-10">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C9A34E] mb-2">
              {isAr ? 'أقسام مركز الموارد' : 'RESOURCE CATEGORIES'}
            </div>
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#071B34] mb-3">
              {isAr
                ? 'خمسة مسارات معرفية منظمة لدعم الأعمال'
                : 'Five Structured Knowledge Pillars'}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {isAr
                ? 'تم تنظيم كل قسم بعناية لتقديم مرجع واضح وموثوق دون أي ادعاءات قانونية غير موثقة أو روابط تحميل وهمية.'
                : 'Every section is structured for immediate reading, internal organization, and transparent attribution to official primary sources.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {RESOURCES_NAV_ITEMS.map((item, idx) => {
              const Icon = CATEGORY_ICONS[item.id] || BookOpen;
              const count = countBySection[item.id] ?? 0;
              return (
                <a
                  key={item.id}
                  href={localizeHref(item.to)}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(item.to);
                  }}
                  className="group relative bg-white border border-slate-200 hover:border-[#C9A34E] p-7 flex flex-col justify-between transition-all duration-300 hover:shadow-[0_16px_38px_rgba(7,27,52,0.09)]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4 mb-5">
                      <div className="w-11 h-11 bg-[#071B34] text-[#E7D5A3] flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <span className="text-xs font-semibold text-slate-400">
                        0{idx + 1}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-[#071B34] group-hover:text-[#102B50] mb-2.5">
                      {item.title[locale]}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {item.description[locale]}
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-500">
                      {count} {isAr ? 'عناصر منشورة' : 'published items'}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[#071B34] group-hover:text-[#C9A34E] transition-colors">
                      {isAr ? 'تصفح القسم' : 'Explore'}
                      <ArrowRight
                        className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20 bg-[#071B34] text-white border-y border-[#C9A34E]/30">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C9A34E] mb-2">
                {isAr ? 'مراجع مميزة' : 'FEATURED GUIDES'}
              </div>
              <h2 className="text-2xl sm:text-3xl font-semibold">
                {isAr ? 'الأدلة الضريبية العملية' : 'Structured Tax Guides'}
              </h2>
            </div>
            <a
              href={localizeHref('/resources/tax-guides')}
              onClick={(e) => {
                e.preventDefault();
                navigate('/resources/tax-guides');
              }}
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#E7D5A3] hover:text-white transition-colors"
            >
              <span>{isAr ? 'عرض جميع الأدلة' : 'View all tax guides'}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredGuides.map((guide) => (
              <a
                key={guide.id}
                href={localizeHref(`/resources/tax-guides/${guide.slug}`)}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(`/resources/tax-guides/${guide.slug}`);
                }}
                className="group bg-[#0B2344] border border-white/12 hover:border-[#C9A34E]/80 p-7 flex flex-col justify-between transition-all duration-300"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#C9A34E] mb-4">
                    <span>{guide.guideCode}</span>
                    <span className="text-slate-400 font-normal">
                      {isAr ? `آخر مراجعة: ${guide.lastReviewedAt}` : `Reviewed ${guide.lastReviewedAt}`}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-white group-hover:text-[#E7D5A3] mb-3 leading-snug">
                    {isAr ? guide.title_ar : guide.title_en}
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed line-clamp-3">
                    {isAr ? guide.summary_ar : guide.summary_en}
                  </p>
                </div>
                <div className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#E7D5A3]">
                  <span>{isAr ? 'قراءة الدليل الكامل' : 'Read full guide'}</span>
                  <ArrowRight
                    className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
                    aria-hidden="true"
                  />
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14 bg-white">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#C9A34E] mb-2">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>{isAr ? 'المصادر الرسمية المعتمدة' : 'Official Primary Sources'}</span>
              </div>
              <h2 className="text-2xl font-semibold text-[#071B34] mb-3">
                {isAr
                  ? 'نستشهد دائمًا بالجهات التنظيمية الرسمية'
                  : 'Grounded in Official Regulatory Sources'}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed mb-4">
                {RESOURCES_DISCLAIMER[locale]}
              </p>
              <div className="text-xs text-slate-500">
                {isAr
                  ? `تاريخ آخر مراجعة تحريرية للمحتوى المرجعي: ${RESOURCES_LAST_REVIEWED}`
                  : `Editorial baseline reviewed: ${RESOURCES_LAST_REVIEWED}`}
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {OFFICIAL_TAX_SOURCES.map((src) => (
                <a
                  key={src.id}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group bg-[#F8FAFC] border border-slate-200 hover:border-[#C9A34E] p-5 flex flex-col justify-between transition-colors"
                >
                  <div>
                    <div className="text-xs font-semibold text-[#071B34] group-hover:text-[#102B50] mb-1.5">
                      {isAr ? src.nameAr : src.nameEn}
                    </div>
                    <p className="text-xs text-slate-500 break-all">{src.url}</p>
                  </div>
                  <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#C9A34E]">
                    <span>{isAr ? 'زيارة البوابة الرسمية' : 'Visit official portal'}</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      <RelatedServicesStrip
        divisionIds={[
          'tax-services',
          'transfer-pricing',
          'accounting-bookkeeping',
          'business-compliance',
          'audit-assurance',
          'international-tax',
        ]}
      />

      <section className="py-16 bg-[#071B34] text-white">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C9A34E] mb-2">
              {isAr ? 'استشارة متخصصة' : 'NEED TAILORED ADVICE?'}
            </div>
            <h2 className="text-2xl sm:text-3xl font-semibold mb-2">
              {isAr
                ? 'تحتاج إلى تقييم مخصص لحالة شركتك؟'
                : 'Discuss Your Specific Tax or Compliance Position'}
            </h2>
            <p className="text-sm sm:text-base text-slate-300">
              {isAr
                ? 'تواصل مباشرة مع فريق ETC لمناقشة نطاق العمل المناسب لاحتياجات مؤسستك.'
                : 'Connect directly with the ETC advisory team via email, phone, or WhatsApp.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/contact')}
            className="shrink-0 inline-flex items-center gap-2 px-7 py-3.5 bg-[#C9A34E] hover:bg-[#E7D5A3] text-[#071B34] text-sm font-semibold transition-colors cursor-pointer"
          >
            <span>{t.nav.contact}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}
