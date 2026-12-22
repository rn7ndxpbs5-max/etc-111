import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Clock, ExternalLink, Search, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { ArticleContentType, TaxKnowledgeCategory } from '../types/domain';
import { formatLocalizedDate, normalizeSearchText } from '../utils/catalogHelpers';
import {
  getCategoryMeta,
  getContentTypeLabel,
  normalizeArticleCategory,
  OFFICIAL_TAX_SOURCES,
  TAX_KNOWLEDGE_CATEGORIES,
  estimateReadingTimeMinutes,
} from '../utils/articleHelpers';
import { isSafeHttpUrl } from '../utils/validation';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';

export function InsightsPage() {
  const { locale, t, navigate, localizeHref, publishedArticles } = useApp();
  const isAr = locale === 'ar';

  const [category, setCategory] = useState<TaxKnowledgeCategory | 'all'>('all');
  const [contentType, setContentType] = useState<ArticleContentType | 'all'>('all');
  const [query, setQuery] = useState('');

  const publicArticles = useMemo(
    () => publishedArticles.filter((a) => a.status === 'published'),
    [publishedArticles]
  );

  const featuredArticle = useMemo(
    () => publicArticles.find((a) => a.featured) || publicArticles[0] || null,
    [publicArticles]
  );

  const filtered = useMemo(() => {
    const q = normalizeSearchText(query);
    return publicArticles.filter((a) => {
      const normCat = normalizeArticleCategory(a.category);
      if (category !== 'all' && normCat !== category) return false;
      if (contentType !== 'all' && (a.contentType || 'etc_analysis') !== contentType) return false;
      if (q) {
        const hay = normalizeSearchText(
          `${a.titleEn} ${a.titleAr} ${a.excerptEn || ''} ${a.excerptAr || ''} ${a.legislationRefEn || ''} ${a.legislationRefAr || ''}`
        );
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [publicArticles, category, contentType, query]);

  const countByCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const a of publicArticles) {
      const norm = normalizeArticleCategory(a.category);
      counts[norm] = (counts[norm] || 0) + 1;
    }
    return counts;
  }, [publicArticles]);

  const pageTitle = isAr
    ? 'مركز المعرفة الضريبية | المصرية للاستشارات الضريبية (ETC)'
    : 'Tax Knowledge Center | Egyptian Tax for Consultation (ETC)';
  const pageDesc = isAr
    ? 'مرجع مهني ثنائي اللغة للتحديثات الضريبية المصرية، ضريبة الشركات، ضريبة القيمة المضافة، الفاتورة والإيصال الإلكتروني، والضرائب الدولية استنادًا إلى المصادر الرسمية.'
    : 'Bilingual professional reference covering Egyptian tax updates, corporate tax, VAT, e-Invoicing, e-Receipts, international taxation, and transfer pricing based on official sources.';

  return (
    <div className="bg-white text-[#172033]">
      <SeoHead title={pageTitle} description={pageDesc} />

      <section className="relative bg-[#0B1F3A] text-white py-16 lg:py-22 border-b border-[#5B21B6]/30 overflow-hidden">
        <div
          className="absolute inset-0 bg-[radial-gradient(circle_at_85%_20%,rgba(91,33,182,0.18),transparent_45%),radial-gradient(circle_at_15%_80%,rgba(37,99,235,0.22),transparent_45%)] pointer-events-none"
          aria-hidden="true"
        />
        <div className="relative max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#D8B4FE] mb-3">
            <BookOpen className="w-4 h-4" />
            <span>{isAr ? 'مركز المعرفة الضريبية والمهنية' : 'Tax Knowledge Center'}</span>
          </div>
          <h1 className="heading-balance text-[clamp(2rem,3.6vw,3.15rem)] font-semibold leading-tight max-w-3xl mb-4">
            {isAr
              ? 'رؤى ضريبية مصرية ودولية مستندة إلى المصادر الرسمية'
              : 'Egyptian & International Tax Insights'}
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
                className="group bg-white/5 hover:bg-white/10 border border-white/15 px-4 py-3 flex items-start justify-between gap-3 transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white group-hover:text-[#93C5FD] transition-colors">
                    {isAr ? src.nameAr : src.nameEn}
                  </p>
                  <p className="text-[11px] text-slate-300 mt-0.5 line-clamp-1">
                    {isAr ? src.roleAr : src.roleEn}
                  </p>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-slate-300 shrink-0 mt-0.5" />
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-14">
        {featuredArticle && category === 'all' && contentType === 'all' && !query && (
          <article className="service-card-premium group mb-12 grid grid-cols-1 lg:grid-cols-12 border border-slate-200 bg-[#F8FAFC] overflow-hidden">
            {featuredArticle.imageUrl && isSafeHttpUrl(featuredArticle.imageUrl) && (
              <div className="lg:col-span-12 relative aspect-[21/9] max-h-[360px] img-cinematic-frame bg-[#071B34]">
                <SafeImage
                  src={featuredArticle.imageUrl}
                  alt={isAr ? featuredArticle.titleAr : featuredArticle.titleEn}
                  className="w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#071B34]/75 via-[#071B34]/20 to-transparent pointer-events-none"
                  aria-hidden="true"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[2px] bg-[#C9A34E]"
                />
              </div>
            )}
            <div className="lg:col-span-8 p-8 sm:p-10">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className="text-[11px] font-semibold px-2.5 py-1 bg-[#F3E8FF] text-[#5B21B6] border border-[#D8B4FE] transition-colors duration-300 group-hover:bg-[#071B34] group-hover:text-[#E7D5A3] group-hover:border-[#071B34]">
                  {isAr ? 'مقال مميز' : 'Featured Insight'}
                </span>
                <span className="text-[11px] font-semibold px-2.5 py-1 bg-white text-[#174A8B] border border-blue-200">
                  {getContentTypeLabel(featuredArticle.contentType, locale)}
                </span>
                <span className="text-xs text-slate-500">
                  {isAr
                    ? getCategoryMeta(featuredArticle.category).labelAr
                    : getCategoryMeta(featuredArticle.category).labelEn}
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#0B1F3A] leading-snug mb-3">
                {isAr ? featuredArticle.titleAr : featuredArticle.titleEn}
              </h2>
              <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed mb-6 max-w-2xl">
                {isAr ? featuredArticle.excerptAr : featuredArticle.excerptEn}
              </p>
              <a
                href={localizeHref(`/insights/${featuredArticle.slug}`)}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(`/insights/${featuredArticle.slug}`);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#071B34] hover:bg-[#102B50] text-white text-xs font-semibold transition-colors"
              >
                <span>{isAr ? 'قراءة المقال كاملًا' : 'Read Full Publication'}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#C9A34E] transition-transform duration-300 ease-out group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
              </a>
            </div>
            <div className="lg:col-span-4 bg-[#0B1F3A] text-white p-8 flex flex-col justify-between gap-6 border-t lg:border-t-0 lg:border-s border-slate-200">
              <div className="space-y-3 text-xs">
                <p className="text-[#93C5FD] font-semibold">
                  {isAr ? 'بيانات المصدر' : 'Source Details'}
                </p>
                {featuredArticle.sourceName && (
                  <p className="text-slate-200">
                    <span className="text-slate-400 block mb-0.5">{isAr ? 'المصدر الرسمي' : 'Primary Source'}</span>
                    {featuredArticle.sourceName}
                  </p>
                )}
                {featuredArticle.publishedAt && (
                  <p className="text-slate-200 tabular-nums">
                    <span className="text-slate-400 block mb-0.5">{isAr ? 'تاريخ النشر' : 'Published'}</span>
                    {formatLocalizedDate(featuredArticle.publishedAt, locale)}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <Clock className="w-3.5 h-3.5 text-[#D8B4FE]" />
                <span>
                  <bdi dir="ltr">{estimateReadingTimeMinutes(featuredArticle, locale)}</bdi>{' '}
                  {isAr ? 'دقائق قراءة' : 'min read'}
                </span>
              </div>
            </div>
          </article>
        )}

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200 mb-8">
          <div className="relative w-full lg:max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                isAr
                  ? 'ابحث بعنوان المقال أو رقم القانون أو الموضوع…'
                  : 'Search by title, law number, or tax topic…'
              }
              aria-label={t.insights.searchPlaceholder}
              className="w-full ps-10 pe-4 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174A8B]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', en: 'All Types', ar: 'جميع الأنواع' },
                { id: 'official_update', en: 'Official Regulatory Updates', ar: 'تحديثات تنظيمية رسمية' },
                { id: 'etc_analysis', en: 'ETC Professional Analysis', ar: 'تحليلات ETC المهنية' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setContentType(opt.id)}
                className={`px-3 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
                  contentType === opt.id
                    ? 'bg-[#5B21B6] text-white border-[#5B21B6]'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-[#5B21B6]'
                }`}
              >
                {isAr ? opt.ar : opt.en}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <aside className="lg:col-span-3 space-y-1 border border-slate-200 bg-[#F8FAFC] p-3">
            <p className="text-[11px] font-semibold text-[#174A8B] px-2.5 pt-1 pb-2 border-b border-slate-200 mb-2">
              {isAr ? 'التصنيفات الضريبية (14)' : 'Tax Categories (14)'}
            </p>
            <button
              type="button"
              onClick={() => setCategory('all')}
              className={`w-full text-start px-2.5 py-2 text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                category === 'all'
                  ? 'bg-[#0B1F3A] text-white'
                  : 'text-[#0B1F3A] hover:bg-white'
              }`}
            >
              <span>{t.insights.allCategories}</span>
              <span className="font-mono text-[10px] opacity-80 tabular-nums">{publicArticles.length}</span>
            </button>
            {TAX_KNOWLEDGE_CATEGORIES.map((cat) => {
              const cnt = countByCategory[cat.id] || 0;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`w-full text-start px-2.5 py-2 text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    category === cat.id
                      ? 'bg-[#0B1F3A] text-white font-semibold'
                      : 'text-slate-700 hover:bg-white'
                  }`}
                >
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <span className="font-mono text-[10px] opacity-60 tabular-nums shrink-0">{cat.code}</span>
                    <span className="truncate">{isAr ? cat.labelAr : cat.labelEn}</span>
                  </span>
                  <span className="font-mono text-[10px] opacity-75 tabular-nums shrink-0">{cnt}</span>
                </button>
              );
            })}
          </aside>

          <div className="lg:col-span-9">
            {filtered.length === 0 ? (
              <div className="border border-slate-200 bg-[#F5F7FA] p-10 sm:p-12 text-center">
                <ShieldCheck className="w-8 h-8 text-[#174A8B] mx-auto mb-3" />
                <h2 className="text-xl font-semibold text-[#0B1F3A] mb-3">
                  {publicArticles.length === 0
                    ? isAr
                      ? 'المقالات قيد المراجعة المهنية قبل النشر'
                      : 'Publications Are Under Editorial Review'
                    : isAr
                      ? 'لا توجد مقالات مطابقة للبحث'
                      : 'No Matching Publications Found'}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed max-w-xl mx-auto mb-6">
                  {publicArticles.length === 0
                    ? isAr
                      ? 'تنشر ETC التحديثات الضريبية والتحليلات المهنية بعد مراجعتها تحريريًا واستنادًا إلى المصادر الرسمية. يمكنك التواصل مباشرة مع مستشارينا لأي استفسار ضريبي حالي.'
                      : 'ETC publishes tax updates and technical analyses following editorial review based on official sources. Reach out to our advisors directly for any current tax inquiry.'
                    : isAr
                      ? 'جرّب تغيير التصنيف أو مسح نص البحث لعرض المنشورات المتاحة.'
                      : 'Try selecting a different category or clearing your search query.'}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => navigate('/contact')}
                    className="px-6 py-2.5 bg-[#C9A34E] hover:bg-[#B8923E] text-[#071B34] text-xs font-semibold cursor-pointer"
                  >
                    {t.nav.contact}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/services')}
                    className="px-6 py-2.5 border border-slate-300 text-[#071B34] hover:border-[#071B34] text-xs font-semibold cursor-pointer"
                  >
                    {t.hero.secondaryCta}
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filtered.map((art) => {
                  const meta = getCategoryMeta(art.category);
                  const readMin = estimateReadingTimeMinutes(art, locale);
                  return (
                    <article
                      key={art.id || art.slug}
                      className="service-card-premium group border border-slate-200 bg-white flex flex-col justify-between overflow-hidden"
                    >
                      <div>
                        {art.imageUrl && isSafeHttpUrl(art.imageUrl) && (
                          <a
                            href={localizeHref(`/insights/${art.slug}`)}
                            onClick={(e) => {
                              e.preventDefault();
                              navigate(`/insights/${art.slug}`);
                            }}
                            className="block relative aspect-[16/9] img-cinematic-frame bg-[#071B34]"
                          >
                            <SafeImage
                              src={art.imageUrl}
                              alt={isAr ? art.titleAr : art.titleEn}
                              className="w-full h-full object-cover"
                            />
                            <div
                              className="absolute inset-0 bg-gradient-to-t from-[#071B34]/70 via-[#071B34]/15 to-transparent transition-opacity duration-300 pointer-events-none"
                              aria-hidden="true"
                            />
                          </a>
                        )}
                        <div className="p-6 pb-0">
                          <div className="flex flex-wrap items-center gap-2 mb-3">
                            <span
                              className={`text-[10.5px] font-semibold px-2 py-0.5 border transition-colors duration-300 ${
                                art.contentType === 'official_update'
                                  ? 'bg-blue-50 text-[#174A8B] border-blue-200 group-hover:bg-[#071B34] group-hover:text-white group-hover:border-[#071B34]'
                                  : 'bg-[#F3E8FF] text-[#5B21B6] border-[#D8B4FE] group-hover:bg-[#071B34] group-hover:text-[#E7D5A3] group-hover:border-[#071B34]'
                              }`}
                            >
                              {getContentTypeLabel(art.contentType, locale)}
                            </span>
                            <span className="text-[11px] text-slate-500 transition-colors duration-300 group-hover:text-[#071B34]">
                              {isAr ? meta.shortAr : meta.shortEn}
                            </span>
                          </div>
                          <h2 className="text-lg font-semibold text-[#0B1F3A] mb-2 leading-snug">
                            <a
                              href={localizeHref(`/insights/${art.slug}`)}
                              onClick={(e) => {
                                e.preventDefault();
                                navigate(`/insights/${art.slug}`);
                              }}
                              className="hover:text-[#174A8B] transition-colors"
                            >
                              {isAr ? art.titleAr : art.titleEn}
                            </a>
                          </h2>
                          <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                            {isAr ? art.excerptAr : art.excerptEn}
                          </p>
                        </div>
                      </div>

                      <div className="mx-6 mt-5 pt-4 pb-6 border-t border-slate-100 flex items-center justify-between gap-3 text-xs">
                        <div className="text-slate-500 tabular-nums">
                          {art.publishedAt ? formatLocalizedDate(art.publishedAt, locale) : ''}
                          {art.publishedAt ? ' · ' : ''}
                          <bdi dir="ltr">{readMin}</bdi> {isAr ? 'د' : 'min'}
                        </div>
                        <a
                          href={localizeHref(`/insights/${art.slug}`)}
                          onClick={(e) => {
                            e.preventDefault();
                            navigate(`/insights/${art.slug}`);
                          }}
                          className="inline-flex items-center gap-1 font-semibold text-[#071B34] hover:text-[#102B50]"
                        >
                          <span>{isAr ? 'قراءة المقال' : 'Read Article'}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#C9A34E] transition-transform duration-300 ease-out group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
