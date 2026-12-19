import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { fetchPublishedArticles } from '../firebase/repository';
import type { ArticleCategory, ArticleRecord } from '../types/domain';
import { formatLocalizedDate, normalizeSearchText } from '../utils/catalogHelpers';
import { SeoHead } from '../components/SeoHead';

const CATEGORY_KEYS: ArticleCategory[] = [
  'tax_updates',
  'international_taxation',
  'business_advisory',
  'regulatory_developments',
  'financial_insights',
];

export function InsightsPage() {
  const { locale, t } = useApp();
  const [articles, setArticles] = useState<ArticleRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<ArticleCategory | 'all'>('all');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<ArticleRecord | null>(null);

  useEffect(() => {
    let active = true;
    fetchPublishedArticles()
      .then((rows) => {
        if (active) setArticles(rows);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = normalizeSearchText(query);
    return articles.filter((a) => {
      if (category !== 'all' && a.category !== category) return false;
      if (q) {
        const hay = normalizeSearchText(
          `${a.titleEn} ${a.titleAr} ${a.excerptEn || ''} ${a.excerptAr || ''}`
        );
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [articles, category, query]);

  return (
    <div className="bg-white text-[#172033]">
      <SeoHead title={t.insights.title} description={t.insights.subtitle} />

      <section className="bg-[#0B1F3A] text-white py-20">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <p className="text-sm font-medium text-[#93C5FD] mb-3">{t.nav.insights}</p>
          <h1 className="heading-balance text-[clamp(2rem,3.6vw,3.2rem)] font-semibold leading-tight max-w-3xl mb-4">
            {t.insights.title}
          </h1>
          <p className="text-base text-slate-200 max-w-2xl leading-relaxed">
            {t.insights.subtitle}
          </p>
        </div>
      </section>

      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-14">
        {selected ? (
          <article className="max-w-3xl">
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#174A8B] mb-8 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
              <span>{t.insights.backToList}</span>
            </button>
            <p className="text-xs text-slate-500 mb-3">
              {t.insights.categories[selected.category]}
              {selected.publishedAt ? ` · ${formatLocalizedDate(selected.publishedAt, locale)}` : ''}
              {selected.authorName ? ` · ${selected.authorName}` : ''}
            </p>
            <h2 className="text-3xl font-semibold text-[#0B1F3A] mb-6 leading-snug">
              {locale === 'ar' ? selected.titleAr : selected.titleEn}
            </h2>
            <div className="text-[16px] text-slate-700 leading-[1.85] whitespace-pre-line">
              {locale === 'ar' ? selected.bodyAr || selected.excerptAr : selected.bodyEn || selected.excerptEn}
            </div>
          </article>
        ) : (
          <>
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-8 border-b border-slate-200 mb-10">
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setCategory('all')}
                  className={`px-3 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                    category === 'all'
                      ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  {t.insights.allCategories}
                </button>
                {CATEGORY_KEYS.map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setCategory(key)}
                    className={`px-3 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                      category === key
                        ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    {t.insights.categories[key]}
                  </button>
                ))}
              </div>

              <div className="relative w-full lg:max-w-xs">
                <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.insights.searchPlaceholder}
                  aria-label={t.insights.searchPlaceholder}
                  className="w-full ps-10 pe-4 py-2 border border-slate-300 text-sm focus:outline-none focus:border-[#174A8B]"
                />
              </div>
            </div>

            {loading ? (
              <div className="py-16 text-center text-sm text-slate-500">
                {locale === 'ar' ? 'جارٍ التحميل…' : 'Loading publications…'}
              </div>
            ) : filtered.length === 0 ? (
              <div className="border border-slate-200 bg-[#F5F7FA] p-12 text-center max-w-2xl mx-auto">
                <h2 className="text-xl font-semibold text-[#0B1F3A] mb-3">
                  {t.insights.emptyTitle}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">{t.insights.emptyBody}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered.map((art) => (
                  <article
                    key={art.id || art.slug}
                    className="border border-slate-200 bg-white p-6 flex flex-col justify-between hover:border-[#174A8B] transition-colors"
                  >
                    <div>
                      <p className="text-xs text-slate-500 mb-3">
                        {t.insights.categories[art.category]}
                        {art.publishedAt ? ` · ${formatLocalizedDate(art.publishedAt, locale)}` : ''}
                      </p>
                      <h2 className="text-lg font-semibold text-[#0B1F3A] mb-2 leading-snug">
                        {locale === 'ar' ? art.titleAr : art.titleEn}
                      </h2>
                      <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                        {locale === 'ar' ? art.excerptAr : art.excerptEn}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelected(art)}
                      className="mt-5 text-sm font-semibold text-[#174A8B] hover:text-[#0B1F3A] self-start cursor-pointer"
                    >
                      {locale === 'ar' ? 'قراءة المقال' : 'Read Article'}
                    </button>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
