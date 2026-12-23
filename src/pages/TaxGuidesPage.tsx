import { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  FileText,
  Printer,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  getPublishedTaxGuides,
  RESOURCES_DISCLAIMER,
  type TaxGuideRecord,
} from '../data/resourcesCatalog';
import { isSafeHttpUrl } from '../utils/validation';
import { SeoHead } from '../components/SeoHead';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ResourcesSubNav } from '../components/ResourcesSubNav';
import { RelatedServicesStrip } from '../components/RelatedServicesStrip';

interface TaxGuidesPageProps {
  slug?: string;
}

export function TaxGuidesPage({ slug }: TaxGuidesPageProps) {
  const { locale, t, navigate, localizeHref } = useApp();
  const isAr = locale === 'ar';

  const guides = useMemo(() => getPublishedTaxGuides(), []);
  const activeGuide: TaxGuideRecord | undefined = useMemo(
    () => (slug ? guides.find((g) => g.slug === slug) : undefined),
    [guides, slug]
  );

  if (slug && !activeGuide) {
    return (
      <div className="bg-white text-[#172033]">
        <SeoHead
          title={isAr ? 'الدليل غير موجود' : 'Tax Guide Not Found'}
          description={
            isAr
              ? 'تعذر العثور على الدليل الضريبي المطلوب.'
              : 'The requested tax guide could not be found.'
          }
        />
        <ResourcesSubNav activePath="/resources/tax-guides" />
        <div className="max-w-3xl mx-auto px-6 py-24 text-center">
          <FileText className="w-10 h-10 text-slate-300 mx-auto mb-4" aria-hidden="true" />
          <h1 className="text-2xl font-semibold text-[#071B34] mb-3">
            {isAr ? 'الدليل غير موجود' : 'Tax Guide Not Found'}
          </h1>
          <p className="text-sm text-slate-600 mb-6">
            {isAr
              ? 'يمكنك استعراض جميع الأدلة الضريبية المتاحة في قسم الموارد.'
              : 'Browse all available structured guides inside the ETC Tax Guides library.'}
          </p>
          <button
            type="button"
            onClick={() => navigate('/resources/tax-guides')}
            className="px-6 py-2.5 bg-[#071B34] text-white text-sm font-semibold hover:bg-[#102B50] transition-colors cursor-pointer"
          >
            {isAr ? 'العودة إلى الأدلة الضريبية' : 'Back to Tax Guides'}
          </button>
        </div>
      </div>
    );
  }

  if (activeGuide) {
    const title = isAr ? activeGuide.title_ar : activeGuide.title_en;
    const summary = isAr ? activeGuide.summary_ar : activeGuide.summary_en;
    const keyConcepts = isAr ? activeGuide.keyConcepts_ar : activeGuide.keyConcepts_en;
    const checklist = isAr ? activeGuide.practicalChecklist_ar : activeGuide.practicalChecklist_en;
    const mistakes = isAr ? activeGuide.commonMistakes_ar : activeGuide.commonMistakes_en;
    const otherGuides = guides.filter((g) => g.id !== activeGuide.id).slice(0, 3);

    return (
      <div className="bg-white text-[#172033]">
        <SeoHead
          title={`${title} | ${isAr ? 'أدلة ETC الضريبية' : 'ETC Tax Guides'}`}
          description={summary}
          ogType="article"
        />

        <section className="relative bg-[#071B34] text-white py-14 lg:py-18 border-b-2 border-[#C9A34E]/60">
          <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
            <Breadcrumbs
              items={[
                { label: t.nav.home, to: '/' },
                { label: isAr ? 'الموارد' : 'Resources', to: '/resources' },
                { label: isAr ? 'الأدلة الضريبية' : 'Tax Guides', to: '/resources/tax-guides' },
                { label: title },
              ]}
            />
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#C9A34E] mb-3">
              <span>{activeGuide.guideCode}</span>
              <span className="text-white/40">|</span>
              <span className="text-slate-300 font-normal">
                {isAr
                  ? `مرجع تعليمي — آخر مراجعة: ${activeGuide.lastReviewedAt}`
                  : `Educational Guide — Last reviewed ${activeGuide.lastReviewedAt}`}
              </span>
            </div>
            <h1 className="heading-balance text-[clamp(1.9rem,3.4vw,2.9rem)] font-semibold leading-tight max-w-3xl mb-4">
              {title}
            </h1>
            <p className="text-base text-slate-200 max-w-2xl leading-relaxed mb-7">{summary}</p>
            <div className="flex flex-wrap items-center gap-3 print:hidden">
              <button
                type="button"
                onClick={() => navigate('/resources/tax-guides')}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/15 border border-white/20 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
                <span>{isAr ? 'جميع الأدلة' : 'All Tax Guides'}</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#C9A34E] hover:bg-[#E7D5A3] text-[#071B34] text-xs font-semibold transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isAr ? 'طباعة الدليل' : 'Print Guide'}</span>
              </button>
            </div>
          </div>
        </section>

        <ResourcesSubNav activePath="/resources/tax-guides" />

        <article className="py-14 lg:py-16">
          <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2">
                <h2 className="text-xl font-semibold text-[#071B34] mb-3">
                  {isAr ? 'مقدمة عامة' : 'Introduction'}
                </h2>
                <p className="text-[15px] text-slate-700 leading-relaxed">
                  {isAr ? activeGuide.body_ar : activeGuide.body_en}
                </p>
              </div>
              <div className="bg-[#F8FAFC] border border-slate-200 p-5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#C9A34E] mb-2">
                  <Users className="w-4 h-4" aria-hidden="true" />
                  <span>{isAr ? 'الفئة المستفيدة' : 'Intended Audience'}</span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {isAr ? activeGuide.audience_ar : activeGuide.audience_en}
                </p>
              </div>
            </div>

            <div className="border border-slate-200 p-6 sm:p-7">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#071B34] mb-4">
                <BookOpen className="w-4 h-4 text-[#C9A34E]" aria-hidden="true" />
                <h2 className="text-lg font-semibold">
                  {isAr ? 'المفاهيم الأساسية' : 'Key Concepts'}
                </h2>
              </div>
              <ul className="space-y-3 text-sm sm:text-[15px] text-slate-700">
                {keyConcepts.map((concept, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="w-6 h-6 bg-[#071B34] text-[#E7D5A3] text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span>{concept}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-[#F8FAFC] border border-slate-200 p-6 sm:p-7">
                <div className="flex items-center gap-2 text-[#071B34] mb-4">
                  <CheckCircle2 className="w-5 h-5 text-[#C9A34E]" aria-hidden="true" />
                  <h2 className="text-lg font-semibold">
                    {isAr ? 'قائمة التحضير العملية' : 'Practical Preparation Checklist'}
                  </h2>
                </div>
                <ul className="space-y-3 text-sm text-slate-700">
                  {checklist.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="w-4 h-4 text-[#071B34] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white border border-slate-200 p-6 sm:p-7">
                <div className="flex items-center gap-2 text-[#071B34] mb-4">
                  <AlertTriangle className="w-5 h-5 text-[#C9A34E]" aria-hidden="true" />
                  <h2 className="text-lg font-semibold">
                    {isAr ? 'أخطاء شائعة ينبغي تجنبها' : 'Common Pitfalls to Avoid'}
                  </h2>
                </div>
                <ul className="space-y-3 text-sm text-slate-700">
                  {mistakes.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-[#C9A34E] shrink-0 mt-2"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {activeGuide.officialRefs.length > 0 && (
              <div className="border-t border-slate-200 pt-6">
                <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-[#071B34] mb-3">
                  {isAr ? 'المراجع الرسمية' : 'Official References'}
                </h2>
                <div className="flex flex-wrap gap-3">
                  {activeGuide.officialRefs
                    .filter((ref) => isSafeHttpUrl(ref.url))
                    .map((ref) => (
                      <a
                        key={ref.url}
                        href={ref.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#F8FAFC] border border-slate-200 hover:border-[#C9A34E] text-xs font-semibold text-[#071B34] transition-colors"
                      >
                        <span>{isAr ? ref.name_ar : ref.name_en}</span>
                        <ExternalLink className="w-3.5 h-3.5 text-[#C9A34E]" aria-hidden="true" />
                      </a>
                    ))}
                </div>
              </div>
            )}

            <div className="bg-[#F8FAFC] border-s-4 border-[#C9A34E] p-5 text-xs text-slate-600 leading-relaxed flex items-start gap-3">
              <ShieldCheck className="w-4 h-4 text-[#C9A34E] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{RESOURCES_DISCLAIMER[locale]}</span>
            </div>
          </div>
        </article>

        <RelatedServicesStrip divisionIds={activeGuide.relatedServiceIds} />

        {otherGuides.length > 0 && (
          <section className="py-14 bg-white border-t border-slate-200 print:hidden">
            <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
              <h2 className="text-xl sm:text-2xl font-semibold text-[#071B34] mb-6">
                {isAr ? 'أدلة ضريبية أخرى' : 'Explore More Tax Guides'}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {otherGuides.map((g) => (
                  <a
                    key={g.id}
                    href={localizeHref(`/resources/tax-guides/${g.slug}`)}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(`/resources/tax-guides/${g.slug}`);
                    }}
                    className="group border border-slate-200 hover:border-[#C9A34E] p-6 flex flex-col justify-between transition-colors"
                  >
                    <div>
                      <div className="text-[11px] font-semibold text-[#C9A34E] mb-2">
                        {g.guideCode}
                      </div>
                      <h3 className="text-base font-semibold text-[#071B34] group-hover:text-[#102B50] mb-2">
                        {isAr ? g.title_ar : g.title_en}
                      </h3>
                      <p className="text-sm text-slate-600 line-clamp-2">
                        {isAr ? g.summary_ar : g.summary_en}
                      </p>
                    </div>
                    <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#071B34] group-hover:text-[#C9A34E]">
                      <span>{isAr ? 'قراءة الدليل' : 'Read guide'}</span>
                      <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    );
  }

  const pageTitle = isAr
    ? 'الأدلة الضريبية | المصرية للاستشارات الضريبية (ETC)'
    : 'Tax Guides | Egyptian Tax for Consultation (ETC)';
  const pageDesc = isAr
    ? 'أدلة تعليمية منظمة تغطي ضريبة الشركات، الاستعداد للفحص الضريبي، توثيق القيمة المضافة، تسعير المعاملات، وتنظيم السجلات المحاسبية.'
    : 'Structured practical guides covering corporate tax compliance, tax audit preparation, VAT documentation, transfer pricing, and accounting record organization.';

  return (
    <div className="bg-white text-[#172033]">
      <SeoHead title={pageTitle} description={pageDesc} />

      <section className="relative bg-[#071B34] text-white py-16 lg:py-20 border-b-2 border-[#C9A34E]/60 overflow-hidden">
        <div
          className="absolute inset-0 bg-[radial-gradient(circle_at_85%_20%,rgba(201,163,78,0.15),transparent_45%)] pointer-events-none"
          aria-hidden="true"
        />
        <div className="relative max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <Breadcrumbs
            items={[
              { label: t.nav.home, to: '/' },
              { label: isAr ? 'الموارد' : 'Resources', to: '/resources' },
              { label: isAr ? 'الأدلة الضريبية' : 'Tax Guides' },
            ]}
          />
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C9A34E] mb-3">
            <FileText className="w-4 h-4" aria-hidden="true" />
            <span>{isAr ? 'مكتبة الأدلة العملية' : 'TAX GUIDES LIBRARY'}</span>
          </div>
          <h1 className="heading-balance text-[clamp(2rem,3.6vw,3.1rem)] font-semibold leading-tight max-w-3xl mb-4">
            {isAr
              ? 'أدلة ضريبية ومحاسبية منظمة للفرق المالية'
              : 'Structured Tax & Accounting Guides'}
          </h1>
          <p className="text-base text-slate-200 max-w-2xl leading-relaxed">{pageDesc}</p>
        </div>
      </section>

      <ResourcesSubNav activePath="/resources/tax-guides" />

      <section className="py-14 lg:py-16">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {guides.map((guide) => (
              <a
                key={guide.id}
                href={localizeHref(`/resources/tax-guides/${guide.slug}`)}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(`/resources/tax-guides/${guide.slug}`);
                }}
                className="group bg-white border border-slate-200 hover:border-[#C9A34E] p-7 flex flex-col justify-between transition-all duration-300 hover:shadow-[0_14px_34px_rgba(7,27,52,0.09)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="px-2.5 py-1 bg-[#071B34] text-[#E7D5A3] text-[11px] font-semibold">
                      {guide.guideCode}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {isAr ? `مراجعة: ${guide.lastReviewedAt}` : `Reviewed ${guide.lastReviewedAt}`}
                    </span>
                  </div>
                  <h2 className="text-xl font-semibold text-[#071B34] group-hover:text-[#102B50] mb-3 leading-snug">
                    {isAr ? guide.title_ar : guide.title_en}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed mb-5">
                    {isAr ? guide.summary_ar : guide.summary_en}
                  </p>
                  <div className="text-xs text-slate-500 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#C9A34E]" aria-hidden="true" />
                    <span className="line-clamp-1">
                      {isAr ? guide.audience_ar : guide.audience_en}
                    </span>
                  </div>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#071B34] group-hover:text-[#C9A34E]">
                  <span>{isAr ? 'فتح الدليل الكامل' : 'Read full guide'}</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
                    aria-hidden="true"
                  />
                </div>
              </a>
            ))}
          </div>

          <div className="mt-10 bg-[#F8FAFC] border border-slate-200 p-5 text-xs text-slate-600 leading-relaxed flex items-start gap-3">
            <ShieldCheck className="w-4 h-4 text-[#C9A34E] shrink-0 mt-0.5" aria-hidden="true" />
            <span>{RESOURCES_DISCLAIMER[locale]}</span>
          </div>
        </div>
      </section>

      <RelatedServicesStrip
        divisionIds={[
          'tax-services',
          'transfer-pricing',
          'accounting-bookkeeping',
          'audit-assurance',
          'business-compliance',
        ]}
      />
    </div>
  );
}
