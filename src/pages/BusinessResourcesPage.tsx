import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  FolderKanban,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  CHECKLIST_DISCLAIMER,
  getPublishedBusinessResources,
  type BusinessResourceRecord,
} from '../data/resourcesCatalog';
import { SeoHead } from '../components/SeoHead';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ResourcesSubNav } from '../components/ResourcesSubNav';
import { RelatedServicesStrip } from '../components/RelatedServicesStrip';

export function BusinessResourcesPage() {
  const { locale, t } = useApp();
  const isAr = locale === 'ar';

  const resources = useMemo(() => getPublishedBusinessResources(), []);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, '').trim();
    if (!hash) return;
    const el = document.getElementById(decodeURIComponent(hash));
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleCopy = async (resource: BusinessResourceRecord) => {
    const title = isAr ? resource.title_ar : resource.title_en;
    const lines = [
      `${resource.resourceCode} — ${title}`,
      isAr ? resource.purpose_ar : resource.purpose_en,
      '',
    ];
    for (const sec of resource.sections) {
      lines.push(isAr ? sec.heading_ar : sec.heading_en);
      const items = isAr ? sec.items_ar : sec.items_en;
      for (const item of items) {
        lines.push(`- [ ] ${item}`);
      }
      lines.push('');
    }
    lines.push(isAr ? resource.disclaimer_ar : resource.disclaimer_en);

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedId(resource.id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === resource.id ? null : prev));
      }, 2500);
    } catch {
      // Clipboard API unavailable in restricted context
    }
  };

  const pageTitle = isAr
    ? 'موارد الأعمال | المصرية للاستشارات الضريبية (ETC)'
    : 'Business Resources | Egyptian Tax for Consultation (ETC)';
  const pageDesc = isAr
    ? 'قوائم تحضير عملية وأطر تنظيم السجلات ومراجع تخطيط قابلة للطباعة والنسخ المباشر من الصفحة دون أي روابط تحميل غير حقيقية.'
    : 'Practical on-page business reference packs and printable preparation checklists designed for immediate internal use by finance teams.';

  return (
    <div className="bg-white text-[#172033]">
      <SeoHead title={pageTitle} description={pageDesc} />

      <section className="relative bg-[#071B34] text-white py-16 lg:py-20 border-b-2 border-[#C9A34E]/60 overflow-hidden">
        <div
          className="absolute inset-0 bg-[radial-gradient(circle_at_85%_20%,rgba(201,163,78,0.14),transparent_45%)] pointer-events-none"
          aria-hidden="true"
        />
        <div className="relative max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <Breadcrumbs
            items={[
              { label: t.nav.home, to: '/' },
              { label: isAr ? 'الموارد' : 'Resources', to: '/resources' },
              { label: isAr ? 'موارد الأعمال' : 'Business Resources' },
            ]}
          />
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C9A34E] mb-3">
            <FolderKanban className="w-4 h-4" aria-hidden="true" />
            <span>{isAr ? 'مراجع وقوائم جاهزية عملية' : 'BUSINESS RESOURCES'}</span>
          </div>
          <h1 className="heading-balance text-[clamp(2rem,3.6vw,3.1rem)] font-semibold leading-tight max-w-3xl mb-4">
            {isAr
              ? 'موارد الأعمال وقوائم التحضير المرجعية'
              : 'On-Page Business Reference Packs'}
          </h1>
          <p className="text-base text-slate-200 max-w-2xl leading-relaxed mb-6">{pageDesc}</p>
          <button
            type="button"
            onClick={() => window.print()}
            className="print:hidden inline-flex items-center gap-2 px-5 py-2.5 bg-[#C9A34E] hover:bg-[#E7D5A3] text-[#071B34] text-xs font-semibold transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>{isAr ? 'طباعة جميع المراجع' : 'Print Reference Packs'}</span>
          </button>
        </div>
      </section>

      <ResourcesSubNav activePath="/resources/business-resources" />

      <section className="py-12 lg:py-16">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="mb-10 bg-[#F8FAFC] border-s-4 border-[#C9A34E] p-5 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#C9A34E] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              {CHECKLIST_DISCLAIMER[locale]}
            </p>
          </div>

          <div className="space-y-8">
            {resources.map((res) => {
              const isCopied = copiedId === res.id;
              return (
                <article
                  key={res.id}
                  id={res.slug}
                  className="scroll-mt-36 bg-white border border-slate-200"
                >
                  <div className="bg-[#071B34] text-white px-6 sm:px-8 py-5 flex flex-wrap items-center justify-between gap-4 border-b border-[#C9A34E]/50">
                    <div>
                      <div className="text-[11px] font-semibold text-[#C9A34E] mb-1">
                        {res.resourceCode} •{' '}
                        {isAr
                          ? `آخر مراجعة: ${res.lastReviewedAt}`
                          : `Reviewed ${res.lastReviewedAt}`}
                      </div>
                      <h2 className="text-lg sm:text-xl font-semibold text-white">
                        {isAr ? res.title_ar : res.title_en}
                      </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 print:hidden">
                      <button
                        type="button"
                        onClick={() => handleCopy(res)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-semibold text-white transition-colors cursor-pointer"
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#E7D5A3]" aria-hidden="true" />
                            <span>{isAr ? 'تم النسخ' : 'Copied'}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-[#E7D5A3]" aria-hidden="true" />
                            <span>{isAr ? 'نسخ القائمة' : 'Copy Checklist'}</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#C9A34E] hover:bg-[#E7D5A3] text-[#071B34] text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{isAr ? 'طباعة' : 'Print'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="p-6 sm:p-8">
                    <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed mb-2">
                      {isAr ? res.summary_ar : res.summary_en}
                    </p>
                    <p className="text-xs sm:text-sm text-slate-500 mb-6">
                      <strong className="text-[#071B34]">
                        {isAr ? 'الغرض العملي:' : 'Purpose:'}
                      </strong>{' '}
                      {isAr ? res.purpose_ar : res.purpose_en}
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                      {res.sections.map((sec, sIdx) => {
                        const items = isAr ? sec.items_ar : sec.items_en;
                        return (
                          <div
                            key={sIdx}
                            className="bg-[#F8FAFC] border border-slate-200 p-5"
                          >
                            <h3 className="text-sm font-semibold text-[#071B34] mb-3 pb-2 border-b border-slate-200">
                              {isAr ? sec.heading_ar : sec.heading_en}
                            </h3>
                            <ul className="space-y-2.5 text-sm text-slate-700">
                              {items.map((line, iIdx) => (
                                <li key={iIdx} className="flex items-start gap-2.5">
                                  <span
                                    className="w-4 h-4 border border-[#C9A34E] bg-white shrink-0 mt-0.5"
                                    aria-hidden="true"
                                  />
                                  <span>{line}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        );
                      })}
                    </div>

                    <p className="mt-5 text-[11px] text-slate-500">
                      {isAr ? res.disclaimer_ar : res.disclaimer_en}
                    </p>

                    <RelatedServicesStrip divisionIds={res.relatedServiceIds} compact />
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <RelatedServicesStrip
        divisionIds={[
          'tax-services',
          'audit-assurance',
          'accounting-bookkeeping',
          'business-compliance',
          'social-insurance',
        ]}
      />
    </div>
  );
}
