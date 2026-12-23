import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileCheck2,
  Info,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  getPublishedKnowledgeTopics,
  KNOWLEDGE_SECTION_LABELS,
  RESOURCES_DISCLAIMER,
  type KnowledgeSectionId,
} from '../data/resourcesCatalog';
import { formatLocalizedDate, normalizeSearchText } from '../utils/catalogHelpers';
import {
  estimateReadingTimeMinutes,
  OFFICIAL_TAX_SOURCES,
} from '../utils/articleHelpers';
import { isSafeHttpUrl } from '../utils/validation';
import { SeoHead } from '../components/SeoHead';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ResourcesSubNav } from '../components/ResourcesSubNav';
import { RelatedServicesStrip } from '../components/RelatedServicesStrip';

const SECTION_ORDER: KnowledgeSectionId[] = [
  'egyptian_tax_updates',
  'corporate_income_tax',
  'value_added_tax',
  'electronic_invoicing',
  'transfer_pricing',
  'tax_compliance',
  'tax_audits_disputes',
];

export function TaxKnowledgePage() {
  const { locale, t, navigate, localizeHref, publishedArticles } = useApp();
  const isAr = locale === 'ar';

  const [selectedSection, setSelectedSection] = useState<KnowledgeSectionId | 'all'>('all');
  const [query, setQuery] = useState('');

  const topics = useMemo(() => getPublishedKnowledgeTopics(), []);
  const liveArticles = useMemo(
    () => publishedArticles.filter((a) => a.status === 'published'),
    [publishedArticles]
  );

  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, '').trim();
    if (!hash) return;
    const decoded = decodeURIComponent(hash);
    const el = document.getElementById(decoded);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const filteredTopics = useMemo(() => {
    const q = normalizeSearchText(query);
    return topics.filter((topic) => {
      if (selectedSection !== 'all' && topic.category !== selectedSection) return false;
      if (!q) return true;
      const hay = normalizeSearchText(
        [
          topic.title_en,
          topic.title_ar,
          topic.summary_en,
          topic.summary_ar,
          topic.body_en,
          topic.body_ar,
          ...topic.documentationPoints_en,
          ...topic.documentationPoints_ar,
          ...topic.compliancePoints_en,
          ...topic.compliancePoints_ar,
        ].join(' ')
      );
      return hay.includes(q);
    });
  }, [topics, selectedSection, query]);

  const filteredLiveArticles = useMemo(() => {
    const q = normalizeSearchText(query);
    return liveArticles.filter((a) => {
      if (!q) return true;
      const hay = normalizeSearchText(
        `${a.titleEn} ${a.titleAr} ${a.excerptEn || ''} ${a.excerptAr || ''} ${a.legislationRefEn || ''} ${a.legislationRefAr || ''}`
      );
      return hay.includes(q);
    });
  }, [liveArticles, query]);

  const pageTitle = isAr
    ? 'المركز المعرفي الضريبي | المصرية للاستشارات الضريبية (ETC)'
    : 'Tax Knowledge Center | Egyptian Tax for Consultation (ETC)';
  const pageDesc = isAr
    ? 'مراجع معرفية مستدامة تغطي التحديثات الضريبية المصرية، ضريبة دخل الشركات، القيمة المضافة، الفاتورة الإلكترونية، تسعير المعاملات، الامتثال، والفحص الضريبي.'
    : 'Evergreen educational briefings covering Egyptian tax updates, corporate income tax, VAT, electronic invoicing, transfer pricing, tax compliance, and audit readiness.';

  return (
    <div className="bg-white text-[#172033]">
      <SeoHead title={pageTitle} description={pageDesc} />

      <section className="relative bg-[#071B34] text-white py-16 lg:py-20 border-b-2 border-[#C9A34E]/60 overflow-hidden">
        <div
          className="absolute inset-0 bg-[radial-gradient(circle_at_85%_20%,rgba(201,163,78,0.14),transparent_45%),radial-gradient(circle_at_15%_80%,rgba(16,43,80,0.65),transparent_50%)] pointer-events-none"
          aria-hidden="true"
        />
        <div className="relative max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <Breadcrumbs
            items={[
              { label: t.nav.home, to: '/' },
              { label: isAr ? 'الموارد' : 'Resources', to: '/resources' },
              { label: isAr ? 'المركز المعرفي الضريبي' : 'Tax Knowledge Center' },
            ]}
          />
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C9A34E] mb-3">
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>{isAr ? 'القسم الأول من الموارد' : 'TAX KNOWLEDGE CENTER'}</span>
          </div>
          <h1 className="heading-balance text-[clamp(2rem,3.6vw,3.1rem)] font-semibold leading-tight max-w-3xl mb-4">
            {isAr
              ? 'المركز المعرفي الضريبي المستدام'
              : 'Egyptian & International Tax Knowledge Center'}
          </h1>
          <p className="text-base text-slate-200 max-w-2xl leading-relaxed mb-8">
            {pageDesc}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-4xl">
            {OFFICIAL_TAX_SOURCES.map((src) => (
              <a
                key={src.id}
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group bg-white/5 hover:bg-white/10 border border-white/15 hover:border-[#C9A34E]/60 px-4 py-3 flex items-start justify-between gap-3 transition-colors"
              >
                <div>
                  <div className="text-xs font-semibold text-white group-hover:text-[#E7D5A3]">
                    {isAr ? src.nameAr : src.nameEn}
                  </div>
                  <div className="text-[11px] text-slate-300 mt-0.5 truncate max-w-[200px]">
                    {src.url.replace(/^https?:\/\//, '')}
                  </div>
                </div>
                <ExternalLink
                  className="w-3.5 h-3.5 text-[#C9A34E] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              </a>
            ))}
          </div>
        </div>
      </section>

      <ResourcesSubNav activePath="/resources/tax-knowledge" />

      <section className="py-10 bg-[#F8FAFC] border-b border-slate-200">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedSection('all')}
                className={`px-3.5 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
                  selectedSection === 'all'
                    ? 'bg-[#071B34] border-[#071B34] text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-[#C9A34E]'
                }`}
              >
                {isAr ? 'جميع المحاور (7)' : 'All Topics (7)'}
              </button>
              {SECTION_ORDER.map((id) => {
                const meta = KNOWLEDGE_SECTION_LABELS[id];
                const active = selectedSection === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSelectedSection(id)}
                    className={`px-3.5 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#071B34] border-[#071B34] text-[#E7D5A3] font-semibold'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-[#C9A34E]'
                    }`}
                  >
                    <span className="text-[#C9A34E] font-semibold me-1.5">{meta.code}.</span>
                    {isAr ? meta.ar : meta.en}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-72 shrink-0">
              <Search
                className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={isAr ? 'ابحث داخل المراجع...' : 'Filter briefings...'}
                aria-label={isAr ? 'ابحث داخل المركز المعرفي' : 'Filter knowledge briefings'}
                className="w-full bg-white border border-slate-200 focus:border-[#C9A34E] ps-9 pe-9 py-2 text-xs outline-none transition-colors"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label={isAr ? 'مسح البحث' : 'Clear search'}
                  className="absolute end-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#071B34] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 lg:py-16">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          {filteredLiveArticles.length > 0 && (
            <div className="mb-14 pb-12 border-b border-slate-200">
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C9A34E] mb-2">
                {isAr ? 'منشورات معتمدة من فريق التحرير' : 'PUBLISHED EDITORIAL UPDATES'}
              </div>
              <h2 className="text-2xl font-semibold text-[#071B34] mb-6">
                {isAr ? 'أحدث المقالات والتحليلات المنشورة' : 'Latest Published Briefings'}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredLiveArticles.map((article) => {
                  const title = isAr ? article.titleAr : article.titleEn;
                  const excerpt = isAr ? article.excerptAr : article.excerptEn;
                  const minutes = estimateReadingTimeMinutes(article, locale);
                  return (
                    <a
                      key={article.id}
                      href={localizeHref(`/insights/${article.slug}`)}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(`/insights/${article.slug}`);
                      }}
                      className="group bg-white border border-slate-200 hover:border-[#C9A34E] p-6 flex flex-col justify-between transition-all hover:shadow-[0_12px_30px_rgba(7,27,52,0.08)]"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 mb-3">
                          <span className="font-semibold text-[#C9A34E]">
                            {article.legislationRefEn || (isAr ? 'تحليل منشور' : 'Published Analysis')}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" aria-hidden="true" />
                            {minutes} {isAr ? 'د' : 'min'}
                          </span>
                        </div>
                        <h3 className="text-lg font-semibold text-[#071B34] group-hover:text-[#102B50] mb-2 leading-snug">
                          {title}
                        </h3>
                        {excerpt && (
                          <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                            {excerpt}
                          </p>
                        )}
                      </div>
                      <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                        <span className="text-slate-500">
                          {article.publishedAt ? formatLocalizedDate(article.publishedAt, locale) : ''}
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold text-[#071B34] group-hover:text-[#C9A34E]">
                          {isAr ? 'قراءة' : 'Read'}
                          <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
                        </span>
                      </div>
                    </a>
                  );
                })}
              </div>
            </div>
          )}

          {filteredTopics.length === 0 ? (
            <div className="bg-[#F8FAFC] border border-slate-200 p-12 text-center max-w-xl mx-auto">
              <h2 className="text-lg font-semibold text-[#071B34] mb-2">
                {isAr ? 'لا توجد موضوعات مطابقة لبحثك' : 'No matching knowledge briefings'}
              </h2>
              <p className="text-sm text-slate-600 mb-5">
                {isAr
                  ? 'أعد ضبط البحث أو اختر جميع المحاور لاستعراض المراجع المعرفية السبعة.'
                  : 'Reset the filter to view all seven structured tax knowledge sections.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSelectedSection('all');
                }}
                className="px-5 py-2.5 bg-[#071B34] text-white text-xs font-semibold hover:bg-[#102B50] cursor-pointer"
              >
                {isAr ? 'عرض جميع المحاور' : 'Show all sections'}
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              {filteredTopics.map((topic) => {
                const sectionMeta = KNOWLEDGE_SECTION_LABELS[topic.category];
                const docPoints = isAr ? topic.documentationPoints_ar : topic.documentationPoints_en;
                const compPoints = isAr ? topic.compliancePoints_ar : topic.compliancePoints_en;
                const note = isAr ? topic.editorialNote_ar : topic.editorialNote_en;
                return (
                  <article
                    key={topic.id}
                    id={topic.slug}
                    className="scroll-mt-36 bg-white border border-slate-200 hover:border-[#C9A34E]/70 transition-colors"
                  >
                    <div className="bg-[#071B34] text-white px-6 sm:px-8 py-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#C9A34E]/50">
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 bg-[#C9A34E] text-[#071B34] text-sm font-bold flex items-center justify-center shrink-0">
                          {sectionMeta.code}
                        </span>
                        <div>
                          <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#E7D5A3]">
                            {isAr ? sectionMeta.ar : sectionMeta.en}
                          </div>
                          <h2 className="text-lg sm:text-xl font-semibold text-white">
                            {isAr ? topic.title_ar : topic.title_en}
                          </h2>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-300">
                        <span className="px-2.5 py-1 border border-white/20 bg-white/5">
                          {isAr ? 'مرجع معرفي مستدام' : 'Evergreen Reference'}
                        </span>
                        <span>
                          {isAr
                            ? `آخر مراجعة: ${topic.lastReviewedAt}`
                            : `Last reviewed: ${topic.lastReviewedAt}`}
                        </span>
                      </div>
                    </div>

                    <div className="p-6 sm:p-8">
                      {note && (
                        <div className="mb-6 bg-[#F8FAFC] border-s-4 border-[#C9A34E] p-4 flex items-start gap-3 text-xs sm:text-sm text-slate-700">
                          <Info className="w-4 h-4 text-[#C9A34E] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{note}</span>
                        </div>
                      )}

                      <p className="text-base text-[#071B34] font-medium leading-relaxed mb-3">
                        {isAr ? topic.summary_ar : topic.summary_en}
                      </p>
                      <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed mb-6">
                        {isAr ? topic.body_ar : topic.body_en}
                      </p>

                      <div className="mb-6 bg-[#F8FAFC] border border-slate-200 p-4 sm:p-5">
                        <div className="text-xs font-semibold uppercase tracking-[0.1em] text-[#071B34] mb-1.5">
                          {isAr ? 'لماذا يُعد هذا المحور مهمًا؟' : 'Why This Matters'}
                        </div>
                        <p className="text-sm text-slate-700 leading-relaxed">
                          {isAr ? topic.whyItMatters_ar : topic.whyItMatters_en}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div className="border border-slate-200 p-5">
                          <div className="flex items-center gap-2 text-sm font-semibold text-[#071B34] mb-3">
                            <FileCheck2 className="w-4 h-4 text-[#C9A34E]" aria-hidden="true" />
                            <span>
                              {isAr ? 'المستندات والسجلات الداعمة' : 'Key Supporting Records'}
                            </span>
                          </div>
                          <ul className="space-y-2.5 text-sm text-slate-700">
                            {docPoints.map((pt, i) => (
                              <li key={i} className="flex items-start gap-2.5">
                                <CheckCircle2
                                  className="w-4 h-4 text-[#C9A34E] shrink-0 mt-0.5"
                                  aria-hidden="true"
                                />
                                <span>{pt}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="border border-slate-200 p-5">
                          <div className="flex items-center gap-2 text-sm font-semibold text-[#071B34] mb-3">
                            <ShieldCheck className="w-4 h-4 text-[#C9A34E]" aria-hidden="true" />
                            <span>
                              {isAr ? 'ضوابط الامتثال والمراجعة' : 'Compliance Considerations'}
                            </span>
                          </div>
                          <ul className="space-y-2.5 text-sm text-slate-700">
                            {compPoints.map((pt, i) => (
                              <li key={i} className="flex items-start gap-2.5">
                                <CheckCircle2
                                  className="w-4 h-4 text-[#071B34] shrink-0 mt-0.5"
                                  aria-hidden="true"
                                />
                                <span>{pt}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200">
                        <div className="flex flex-wrap items-center gap-3 text-xs">
                          <span className="font-semibold text-slate-500">
                            {isAr ? 'المصادر الرسمية:' : 'Official sources:'}
                          </span>
                          {topic.officialRefs
                            .filter((ref) => isSafeHttpUrl(ref.url))
                            .map((ref) => (
                              <a
                                key={ref.url}
                                href={ref.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[#071B34] hover:text-[#C9A34E] font-medium underline underline-offset-4"
                              >
                                <span>{isAr ? ref.name_ar : ref.name_en}</span>
                                <ExternalLink className="w-3 h-3" aria-hidden="true" />
                              </a>
                            ))}
                        </div>

                        <button
                          type="button"
                          onClick={() => navigate('/contact')}
                          className="text-xs font-semibold text-[#071B34] hover:text-[#C9A34E] inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <span>{isAr ? 'اطلب استشارة حول هذا المحور' : 'Discuss this topic'}</span>
                          <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
                        </button>
                      </div>

                      <RelatedServicesStrip divisionIds={topic.relatedServiceIds} compact />
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <div className="mt-10 bg-[#F8FAFC] border border-slate-200 p-5 text-xs text-slate-600 leading-relaxed flex items-start gap-3">
            <ShieldCheck className="w-4 h-4 text-[#C9A34E] shrink-0 mt-0.5" aria-hidden="true" />
            <span>{RESOURCES_DISCLAIMER[locale]}</span>
          </div>
        </div>
      </section>

      <RelatedServicesStrip
        divisionIds={[
          'tax-services',
          'international-tax',
          'transfer-pricing',
          'accounting-bookkeeping',
          'business-compliance',
          'audit-assurance',
        ]}
      />
    </div>
  );
}
