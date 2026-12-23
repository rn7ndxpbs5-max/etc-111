import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ChevronDown, HelpCircle, Search, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  FAQ_CATEGORIES,
  getPublishedFaqs,
  type FaqCategoryId,
} from '../data/resourcesCatalog';
import { normalizeSearchText } from '../utils/catalogHelpers';
import { SeoHead } from '../components/SeoHead';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ResourcesSubNav } from '../components/ResourcesSubNav';
import { RelatedServicesStrip } from '../components/RelatedServicesStrip';

export function FaqsPage() {
  const { locale, t, navigate } = useApp();
  const isAr = locale === 'ar';

  const faqs = useMemo(() => getPublishedFaqs(), []);
  const [activeCategory, setActiveCategory] = useState<FaqCategoryId | 'all'>('all');
  const [query, setQuery] = useState('');
  const [openIds, setOpenIds] = useState<Set<string>>(() =>
    faqs[0] ? new Set([faqs[0].id]) : new Set()
  );

  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, '').trim();
    if (!hash) return;
    const slug = decodeURIComponent(hash);
    const matched = faqs.find((f) => f.slug === slug);
    if (matched) {
      setActiveCategory('all');
      setOpenIds((prev) => new Set([...prev, matched.id]));
      requestAnimationFrame(() => {
        const el = document.getElementById(slug);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }
  }, [faqs]);

  const filtered = useMemo(() => {
    const q = normalizeSearchText(query);
    return faqs.filter((item) => {
      if (activeCategory !== 'all' && item.category !== activeCategory) return false;
      if (!q) return true;
      const hay = normalizeSearchText(
        `${item.title_en} ${item.title_ar} ${item.summary_en} ${item.summary_ar} ${item.body_en} ${item.body_ar}`
      );
      return hay.includes(q);
    });
  }, [faqs, activeCategory, query]);

  const toggleItem = (id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const expandAll = () => setOpenIds(new Set(filtered.map((f) => f.id)));
  const collapseAll = () => setOpenIds(new Set());

  const faqJsonLd = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((item) => ({
        '@type': 'Question',
        name: isAr ? item.title_ar : item.title_en,
        acceptedAnswer: {
          '@type': 'Answer',
          text: isAr ? item.body_ar : item.body_en,
        },
      })),
    }),
    [faqs, isAr]
  );

  const pageTitle = isAr
    ? 'الأسئلة الشائعة | المصرية للاستشارات الضريبية (ETC)'
    : 'Frequently Asked Questions | Egyptian Tax for Consultation (ETC)';
  const pageDesc = isAr
    ? 'إجابات واضحة وموجزة حول خدمات ETC والاستشارات الضريبية والمحاسبية وتسعير المعاملات والامتثال الضريبي والتواصل.'
    : 'Clear answers to common questions about ETC’s services, tax advisory, accounting, transfer pricing, compliance, and initial consultations.';

  return (
    <div className="bg-white text-[#172033]">
      <SeoHead title={pageTitle} description={pageDesc} jsonLd={faqJsonLd} />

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
              { label: isAr ? 'الأسئلة الشائعة' : 'FAQs' },
            ]}
          />
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C9A34E] mb-3">
            <HelpCircle className="w-4 h-4" aria-hidden="true" />
            <span>{isAr ? 'إجابات واضحة وموثوقة' : 'FREQUENTLY ASKED QUESTIONS'}</span>
          </div>
          <h1 className="heading-balance text-[clamp(2rem,3.6vw,3.1rem)] font-semibold leading-tight max-w-3xl mb-4">
            {isAr ? 'الأسئلة الشائعة' : 'Frequently Asked Questions'}
          </h1>
          <p className="text-base text-slate-200 max-w-2xl leading-relaxed mb-8">{pageDesc}</p>

          <div className="relative max-w-xl">
            <Search
              className="w-4 h-4 text-[#C9A34E] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isAr ? 'ابحث في الأسئلة الشائعة...' : 'Search questions and answers...'}
              aria-label={isAr ? 'ابحث في الأسئلة الشائعة' : 'Search FAQs'}
              className="w-full bg-[#0B2344] border border-white/20 focus:border-[#C9A34E] text-white placeholder:text-slate-400 ps-10 pe-10 py-3 text-sm outline-none transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={isAr ? 'مسح البحث' : 'Clear search'}
                className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </section>

      <ResourcesSubNav activePath="/resources/faqs" />

      <section className="py-12 lg:py-16">
        <div className="max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                className={`px-3.5 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
                  activeCategory === 'all'
                    ? 'bg-[#071B34] border-[#071B34] text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-[#C9A34E]'
                }`}
              >
                {isAr ? `الكل (${faqs.length})` : `All (${faqs.length})`}
              </button>
              {FAQ_CATEGORIES.map((cat) => {
                const active = activeCategory === cat.id;
                const count = faqs.filter((f) => f.category === cat.id).length;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    className={`px-3.5 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#071B34] border-[#071B34] text-[#E7D5A3] font-semibold'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-[#C9A34E]'
                    }`}
                  >
                    {isAr ? cat.label_ar : cat.label_en} ({count})
                  </button>
                );
              })}
            </div>

            {filtered.length > 0 && (
              <div className="flex items-center gap-3 text-xs font-semibold">
                <button
                  type="button"
                  onClick={expandAll}
                  className="text-[#071B34] hover:text-[#C9A34E] cursor-pointer"
                >
                  {isAr ? 'فتح الكل' : 'Expand all'}
                </button>
                <span className="text-slate-300">|</span>
                <button
                  type="button"
                  onClick={collapseAll}
                  className="text-slate-500 hover:text-[#071B34] cursor-pointer"
                >
                  {isAr ? 'إغلاق الكل' : 'Collapse all'}
                </button>
              </div>
            )}
          </div>

          {filtered.length === 0 ? (
            <div className="bg-[#F8FAFC] border border-slate-200 p-10 text-center">
              <h2 className="text-lg font-semibold text-[#071B34] mb-2">
                {isAr ? 'لا توجد أسئلة مطابقة لبحثك' : 'No matching questions found'}
              </h2>
              <p className="text-sm text-slate-600 mb-5">
                {isAr
                  ? 'أعد ضبط البحث أو تواصل معنا مباشرة لطرح سؤالك.'
                  : 'Reset the filter or contact ETC directly with your question.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setActiveCategory('all');
                }}
                className="px-5 py-2.5 bg-[#071B34] text-white text-xs font-semibold hover:bg-[#102B50] cursor-pointer"
              >
                {isAr ? 'عرض جميع الأسئلة' : 'Show all FAQs'}
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 border border-slate-200 bg-white">
              {filtered.map((item) => {
                const isOpen = openIds.has(item.id);
                const catMeta = FAQ_CATEGORIES.find((c) => c.id === item.category);
                const panelId = `faq-panel-${item.id}`;
                return (
                  <div key={item.id} id={item.slug} className="scroll-mt-36">
                    <h3>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => toggleItem(item.id)}
                        className="w-full text-start px-6 py-5 flex items-start justify-between gap-4 hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                      >
                        <div>
                          {catMeta && (
                            <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9A34E] mb-1">
                              {isAr ? catMeta.label_ar : catMeta.label_en}
                            </div>
                          )}
                          <span className="text-base font-semibold text-[#071B34] leading-snug">
                            {isAr ? item.title_ar : item.title_en}
                          </span>
                        </div>
                        <ChevronDown
                          className={`w-5 h-5 text-[#C9A34E] shrink-0 mt-1 transition-transform duration-300 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    </h3>
                    <div
                      id={panelId}
                      role="region"
                      className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${
                        isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="px-6 pb-6 pt-1">
                          <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
                            {isAr ? item.body_ar : item.body_en}
                          </p>
                          <RelatedServicesStrip divisionIds={item.relatedServiceIds} compact />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="mt-12 bg-[#071B34] text-white p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
            <div>
              <h2 className="text-xl font-semibold mb-1.5">
                {isAr ? 'لم تجد إجابة لسؤالك؟' : 'Still Have a Question?'}
              </h2>
              <p className="text-sm text-slate-300">
                {isAr
                  ? 'تواصل مباشرة مع فريق ETC عبر البريد الإلكتروني أو الهاتف أو واتساب.'
                  : 'Speak directly with the ETC advisory team via email, phone, or WhatsApp.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="shrink-0 inline-flex items-center gap-2 px-6 py-3 bg-[#C9A34E] hover:bg-[#E7D5A3] text-[#071B34] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              <span>{t.nav.contact}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
