import { useMemo } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  ExternalLink,
  FileText,
  Scale,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  ARTICLE_DISCLAIMER,
  estimateReadingTimeMinutes,
  getCategoryMeta,
  getContentTypeLabel,
  normalizeArticleCategory,
} from '../utils/articleHelpers';
import { formatLocalizedDate } from '../utils/catalogHelpers';
import { isSafeHttpUrl } from '../utils/validation';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { getDivisionById } from '../data/serviceCatalog';

export function ArticleDetailPage({ slug }: { slug: string }) {
  const { locale, t, navigate, localizeHref, publishedArticles, services } = useApp();
  const isAr = locale === 'ar';

  const article = useMemo(
    () =>
      publishedArticles.find(
        (a) => a.status === 'published' && a.slug.toLowerCase() === slug.toLowerCase()
      ) || null,
    [publishedArticles, slug]
  );

  const relatedArticles = useMemo(() => {
    if (!article) return [];
    const explicit = (article.relatedArticles || [])
      .map((s) => publishedArticles.find((p) => p.slug === s && p.status === 'published'))
      .filter(Boolean);
    if (explicit.length > 0) return explicit.slice(0, 3);
    const normCat = normalizeArticleCategory(article.category);
    return publishedArticles
      .filter(
        (a) =>
          a.status === 'published' &&
          a.slug !== article.slug &&
          normalizeArticleCategory(a.category) === normCat
      )
      .slice(0, 3);
  }, [article, publishedArticles]);

  const relatedServices = useMemo(() => {
    if (!article?.relatedServices?.length) return [];
    return services
      .filter((s) =>
        article.relatedServices!.some((ref) => ref === s.id || ref === s.slug || ref === s.divisionId)
      )
      .slice(0, 4);
  }, [article, services]);

  if (!article) {
    return (
      <div className="bg-white text-[#172033] py-24">
        <SeoHead
          title={isAr ? 'المقال غير متاح | المصرية للاستشارات الضريبية (ETC)' : 'Publication Unavailable | Egyptian Tax for Consultation (ETC)'}
          description={isAr ? 'المقال المطلوب غير منشور حاليًا.' : 'The requested publication is not currently published.'}
        />
        <div className="max-w-xl mx-auto px-4 text-center">
          <h1 className="text-2xl font-semibold text-[#0B1F3A] mb-3">
            {isAr ? 'المقال غير متاح حاليًا' : 'Publication Not Available'}
          </h1>
          <p className="text-sm text-slate-600 mb-6 leading-relaxed">
            {isAr
              ? 'قد يكون هذا المقال قيد المراجعة المهنية أو تم تحديث رابطه.'
              : 'This publication may still be under editorial review or its link may have changed.'}
          </p>
          <button
            type="button"
            onClick={() => navigate('/resources/tax-knowledge')}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#071B34] hover:bg-[#102B50] text-white text-xs font-semibold cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            <span>{isAr ? 'العودة إلى مركز المعرفة الضريبية' : 'Back to Tax Knowledge Center'}</span>
          </button>
        </div>
      </div>
    );
  }

  const meta = getCategoryMeta(article.category);
  const title = isAr ? article.titleAr : article.titleEn;
  const excerpt = isAr ? article.excerptAr || '' : article.excerptEn || '';
  const body = isAr ? article.bodyAr || '' : article.bodyEn || '';
  const implications = isAr ? article.implicationsAr || '' : article.implicationsEn || '';
  const complianceNotes = isAr ? article.complianceNotesAr || '' : article.complianceNotesEn || '';
  const legislationRef = isAr ? article.legislationRefAr || '' : article.legislationRefEn || '';
  const readMin = estimateReadingTimeMinutes(article, locale);

  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description: excerpt,
    inLanguage: locale,
    author: {
      '@type': 'Organization',
      name: article.authorName || 'Egyptian Tax for Consultation (ETC)',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Egyptian Tax for Consultation (ETC)',
      url: 'https://etc-et.com',
    },
    ...(article.publishedAt ? { datePublished: article.publishedAt } : {}),
    dateModified: article.updatedAt,
    mainEntityOfPage: `https://etc-et.com/${locale}/insights/${article.slug}`,
  };

  return (
    <div className="bg-white text-[#172033]">
      <SeoHead title={title} description={excerpt} ogType="article" jsonLd={jsonLd} />

      <section className="bg-[#071B34] text-white py-14 lg:py-20 border-b-2 border-[#C9A34E]/60">
        <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-10">
          <Breadcrumbs
            items={[
              { label: t.nav.home, to: '/' },
              { label: isAr ? 'مركز المعرفة الضريبية' : 'Tax Knowledge Center', to: '/insights' },
              { label: title },
            ]}
          />

          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span
              className={`text-[11px] font-semibold px-2.5 py-1 border ${
                article.contentType === 'official_update'
                  ? 'bg-white/10 text-white border-white/25'
                  : 'bg-[#C9A34E]/20 text-[#E7D5A3] border-[#C9A34E]/50'
              }`}
            >
              {getContentTypeLabel(article.contentType, locale)}
            </span>
            <span className="text-xs text-slate-300">
              {isAr ? meta.labelAr : meta.labelEn}
            </span>
          </div>

          <h1 className="heading-balance text-[clamp(1.85rem,3.4vw,2.9rem)] font-semibold leading-tight max-w-4xl mb-5">
            {title}
          </h1>

          {excerpt && (
            <p className="text-base text-slate-200 max-w-3xl leading-relaxed mb-7">{excerpt}</p>
          )}

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-300 border-t border-white/15 pt-5">
            {article.publishedAt && (
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Calendar className="w-3.5 h-3.5 text-[#C9A34E]" aria-hidden="true" />
                {isAr ? 'تاريخ النشر:' : 'Published:'} {formatLocalizedDate(article.publishedAt, locale)}
              </span>
            )}
            {article.effectiveDate && (
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Scale className="w-3.5 h-3.5 text-[#C9A34E]" aria-hidden="true" />
                {isAr ? 'تاريخ السريان:' : 'Effective:'} <bdi dir="ltr">{article.effectiveDate}</bdi>
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#C9A34E]" aria-hidden="true" />
              <bdi dir="ltr">{readMin}</bdi> {isAr ? 'دقائق قراءة' : 'min read'}
            </span>
          </div>
        </div>
      </section>

      <section className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-10 py-14 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <article className="lg:col-span-8 space-y-10">
          {article.imageUrl && isSafeHttpUrl(article.imageUrl) && (
            <div className="relative aspect-[16/9] img-cinematic-frame border border-slate-200 bg-[#071B34]">
              <SafeImage
                src={article.imageUrl}
                alt={title}
                className="w-full h-full object-cover"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#071B34]/65 via-[#071B34]/15 to-transparent pointer-events-none"
                aria-hidden="true"
              />
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[2px] bg-[#C9A34E]"
              />
            </div>
          )}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-[#071B34] border-b border-slate-200 pb-2">
              {isAr ? 'الشرح التفصيلي' : 'Detailed Analysis'}
            </h2>
            <div className="text-[15.5px] text-slate-700 leading-[1.85] whitespace-pre-line">
              {body}
            </div>
          </div>

          {implications && (
            <div className="bg-[#F8FAFC] border border-slate-200 p-6 sm:p-8 space-y-3">
              <h2 className="text-lg font-semibold text-[#071B34]">
                {isAr ? 'الآثار العملية على الشركات والأعمال' : 'Practical Business Implications'}
              </h2>
              <p className="text-[15px] text-slate-700 leading-[1.8] whitespace-pre-line">
                {implications}
              </p>
            </div>
          )}

          {complianceNotes && (
            <div className="border-s-4 border-[#C9A34E] bg-[#F8FAFC] p-6 space-y-3">
              <h2 className="text-lg font-semibold text-[#071B34]">
                {isAr ? 'اعتبارات الامتثال الرئيسية' : 'Key Compliance Considerations'}
              </h2>
              <p className="text-[15px] text-slate-700 leading-[1.8] whitespace-pre-line">
                {complianceNotes}
              </p>
            </div>
          )}

          <div className="border border-slate-300 bg-slate-50 p-5 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-[#C9A34E] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
              {ARTICLE_DISCLAIMER[locale]}
            </p>
          </div>
        </article>

        <aside className="lg:col-span-4 space-y-6">
          {legislationRef && (
            <div className="border border-slate-200 p-5 bg-white space-y-2">
              <h3 className="text-xs font-semibold text-[#174A8B] inline-flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" />
                <span>{isAr ? 'المرجع التشريعي' : 'Relevant Legislation'}</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{legislationRef}</p>
            </div>
          )}

          <div className="border border-slate-200 p-5 bg-[#F8FAFC] space-y-3">
            <h3 className="text-xs font-semibold text-[#0B1F3A]">
              {isAr ? 'المصادر الرسمية المرجعية' : 'Official Source References'}
            </h3>
            {article.sourceUrl && isSafeHttpUrl(article.sourceUrl) && (
              <a
                href={article.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start justify-between gap-2 p-3 bg-white border border-slate-200 hover:border-[#174A8B] text-xs transition-colors"
              >
                <div>
                  <span className="font-semibold text-[#0B1F3A] block">
                    {article.sourceName || article.sourceUrl}
                  </span>
                  {article.sourcePublicationDate && (
                    <span className="text-slate-500 text-[11px]">
                      {isAr ? 'تاريخ المصدر:' : 'Source date:'}{' '}
                      <bdi dir="ltr">{article.sourcePublicationDate}</bdi>
                    </span>
                  )}
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-[#174A8B] shrink-0 mt-0.5" />
              </a>
            )}
            {(article.additionalSources || []).map(
              (src, idx) =>
                isSafeHttpUrl(src.url) && (
                  <a
                    key={idx}
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start justify-between gap-2 p-3 bg-white border border-slate-200 hover:border-[#174A8B] text-xs transition-colors"
                  >
                    <div>
                      <span className="font-semibold text-[#0B1F3A] block">{src.name}</span>
                      {src.publicationDate && (
                        <span className="text-slate-500 text-[11px]">
                          <bdi dir="ltr">{src.publicationDate}</bdi>
                        </span>
                      )}
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-[#174A8B] shrink-0 mt-0.5" />
                  </a>
                )
            )}
          </div>

          <div className="bg-[#071B34] border border-[#C9A34E]/40 text-white p-6 space-y-4">
            <h3 className="text-base font-semibold">
              {isAr ? 'هل تحتاج إلى استشارة متخصصة؟' : 'Need Tailored Tax Guidance?'}
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              {isAr
                ? 'تواصل مع مستشارينا لمراجعة أثر هذا الموضوع على شركتك.'
                : 'Speak with an advisor to evaluate how these provisions apply to your business.'}
            </p>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => navigate('/contact')}
                className="w-full py-2.5 bg-[#C9A34E] hover:bg-[#B8923E] text-[#071B34] text-xs font-semibold cursor-pointer"
              >
                {t.nav.contact}
              </button>
            </div>
          </div>

          {relatedServices.length > 0 && (
            <div className="border border-slate-200 p-5 space-y-2.5">
              <h3 className="text-xs font-semibold text-[#071B34]">
                {isAr ? 'خدمات ETC المرتبطة' : 'Related ETC Services'}
              </h3>
              <ul className="space-y-2">
                {relatedServices.map((srv) => {
                  const div = getDivisionById(srv.divisionId);
                  const srvPath = `/services/${div?.slug || srv.divisionId}/${srv.slug}`;
                  return (
                    <li key={srv.id}>
                      <a
                        href={localizeHref(srvPath)}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(srvPath);
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#102B50] hover:text-[#071B34]"
                      >
                        <ArrowRight className="w-3 h-3 text-[#C9A34E] rtl:rotate-180 shrink-0" aria-hidden="true" />
                        <span>{isAr ? srv.titleAr : srv.titleEn}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </aside>
      </section>

      {relatedArticles.length > 0 && (
        <section className="bg-[#F5F7FA] border-t border-slate-200 py-14">
          <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-10">
            <h2 className="text-xl font-semibold text-[#0B1F3A] mb-6">
              {isAr ? 'مقالات ذات صلة' : 'Related Publications'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {relatedArticles.map(
                (rel) =>
                  rel && (
                    <a
                      key={rel.slug}
                      href={localizeHref(`/insights/${rel.slug}`)}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(`/insights/${rel.slug}`);
                      }}
                      className="service-card-premium group bg-white border border-slate-200 overflow-hidden block"
                    >
                      {rel.imageUrl && isSafeHttpUrl(rel.imageUrl) && (
                        <div className="relative aspect-[16/9] img-cinematic-frame bg-[#071B34]">
                          <SafeImage
                            src={rel.imageUrl}
                            alt={isAr ? rel.titleAr : rel.titleEn}
                            className="w-full h-full object-cover"
                          />
                          <div
                            className="absolute inset-0 bg-gradient-to-t from-[#071B34]/65 via-transparent to-transparent pointer-events-none"
                            aria-hidden="true"
                          />
                        </div>
                      )}
                      <div className="p-5">
                        <p className="text-[11px] text-[#C9A34E] font-semibold mb-2">
                          {isAr ? getCategoryMeta(rel.category).shortAr : getCategoryMeta(rel.category).shortEn}
                        </p>
                        <h3 className="text-sm font-semibold text-[#071B34] leading-snug mb-2">
                          {isAr ? rel.titleAr : rel.titleEn}
                        </h3>
                        <p className="text-xs text-slate-600 line-clamp-2">
                          {isAr ? rel.excerptAr : rel.excerptEn}
                        </p>
                      </div>
                    </a>
                  )
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
