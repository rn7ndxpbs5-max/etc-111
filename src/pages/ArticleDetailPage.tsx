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
  ShieldCheck,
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
import { SeoHead } from '../components/SeoHead';

export function ArticleDetailPage({ slug }: { slug: string }) {
  const { locale, navigate, publishedArticles, services } = useApp();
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
      .filter(
        (s) =>
          s.status === 'published' &&
          article.relatedServices!.some((ref) => ref === s.id || ref === s.slug || ref === s.divisionId)
      )
      .slice(0, 4);
  }, [article, services]);

  if (!article) {
    return (
      <div className="bg-white text-[#172033] py-24">
        <SeoHead
          title={isAr ? 'المقال غير متاح | ETC' : 'Publication Unavailable | ETC'}
          description={isAr ? 'المقال المطلوب غير منشور حاليًا.' : 'The requested publication is not currently published.'}
        />
        <div className="max-w-xl mx-auto px-4 text-center">
          <h1 className="text-2xl font-semibold text-[#0B1F3A] mb-3">
            {isAr ? 'المقال غير متاح حاليًا' : 'Publication Not Available'}
          </h1>
          <p className="text-sm text-slate-600 mb-6 leading-relaxed">
            {isAr
              ? 'قد يكون هذا المقال قيد المراجعة المهنية أو تم تحديث رابطه.'
              : 'This publication may still be undergoing professional review or its link may have changed.'}
          </p>
          <button
            type="button"
            onClick={() => navigate('/insights')}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0B1F3A] text-white text-xs font-semibold cursor-pointer"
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
      name: article.authorName || 'ETC — Egyptian For Consultations',
    },
    publisher: {
      '@type': 'Organization',
      name: 'ETC',
      url: 'https://etc-et.com',
    },
    ...(article.publishedAt ? { datePublished: article.publishedAt } : {}),
    dateModified: article.updatedAt,
    mainEntityOfPage: `https://etc-et.com/insights/${article.slug}`,
  };

  return (
    <div className="bg-white text-[#172033]">
      <SeoHead title={title} description={excerpt} ogType="article" jsonLd={jsonLd} />

      <section className="bg-[#0B1F3A] text-white py-14 lg:py-20 border-b border-[#5B21B6]/30">
        <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-10">
          <button
            type="button"
            onClick={() => navigate('/insights')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#93C5FD] hover:text-white mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
            <span>{isAr ? 'مركز المعرفة الضريبية' : 'Tax Knowledge Center'}</span>
          </button>

          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span
              className={`text-[11px] font-semibold px-2.5 py-1 border ${
                article.contentType === 'official_update'
                  ? 'bg-blue-500/20 text-[#BFDBFE] border-blue-400/40'
                  : 'bg-[#5B21B6]/40 text-[#E9D5FF] border-[#D8B4FE]/40'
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
                <Calendar className="w-3.5 h-3.5 text-[#93C5FD]" />
                {isAr ? 'تاريخ النشر:' : 'Published:'} {formatLocalizedDate(article.publishedAt, locale)}
              </span>
            )}
            {article.effectiveDate && (
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Scale className="w-3.5 h-3.5 text-[#D8B4FE]" />
                {isAr ? 'تاريخ السريان:' : 'Effective:'} {article.effectiveDate}
              </span>
            )}
            {article.lastVerifiedAt && (
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                {isAr ? 'آخر تحقق:' : 'Last Verified:'} {formatLocalizedDate(article.lastVerifiedAt, locale)}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#93C5FD]" />
              {readMin} {isAr ? 'دقائق قراءة' : 'min read'}
            </span>
          </div>
        </div>
      </section>

      <section className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-10 py-14 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <article className="lg:col-span-8 space-y-10">
          {/* Detailed Explanation */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-[#0B1F3A] border-b border-slate-200 pb-2">
              {isAr ? 'الشرح التفصيلي' : 'Detailed Analysis'}
            </h2>
            <div className="text-[15.5px] text-slate-700 leading-[1.85] whitespace-pre-line">
              {body}
            </div>
          </div>

          {/* Practical Business Implications */}
          {implications && (
            <div className="bg-[#F8FAFC] border border-slate-200 p-6 sm:p-8 space-y-3">
              <h2 className="text-lg font-semibold text-[#0B1F3A]">
                {isAr ? 'الآثار العملية على الشركات والأعمال' : 'Practical Business Implications'}
              </h2>
              <p className="text-[15px] text-slate-700 leading-[1.8] whitespace-pre-line">
                {implications}
              </p>
            </div>
          )}

          {/* Key Compliance Considerations */}
          {complianceNotes && (
            <div className="border-s-4 border-[#174A8B] bg-blue-50/40 p-6 space-y-3">
              <h2 className="text-lg font-semibold text-[#0B1F3A]">
                {isAr ? 'اعتبارات الامتثال الرئيسية' : 'Key Compliance Considerations'}
              </h2>
              <p className="text-[15px] text-slate-700 leading-[1.8] whitespace-pre-line">
                {complianceNotes}
              </p>
            </div>
          )}

          {/* Exact Mandatory Disclaimer */}
          <div className="border border-slate-300 bg-slate-50 p-5 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-[#5B21B6] shrink-0 mt-0.5" />
            <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
              {ARTICLE_DISCLAIMER[locale]}
            </p>
          </div>
        </article>

        {/* Right Sidebar: Legislation, Official Sources, Advisor CTA */}
        <aside className="lg:col-span-4 space-y-6">
          {legislationRef && (
            <div className="border border-slate-200 p-5 bg-white space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-[#174A8B] inline-flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" />
                <span>{isAr ? 'المرجع التشريعي' : 'Relevant Legislation'}</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{legislationRef}</p>
            </div>
          )}

          <div className="border border-slate-200 p-5 bg-[#F8FAFC] space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[#0B1F3A]">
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
                      {isAr ? 'تاريخ المصدر:' : 'Source date:'} {article.sourcePublicationDate}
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
                        <span className="text-slate-500 text-[11px]">{src.publicationDate}</span>
                      )}
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-[#174A8B] shrink-0 mt-0.5" />
                  </a>
                )
            )}
          </div>

          <div className="bg-[#0B1F3A] text-white p-6 space-y-4">
            <h3 className="text-base font-semibold">
              {isAr ? 'هل تحتاج إلى استشارة متخصصة؟' : 'Need Tailored Tax Guidance?'}
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              {isAr
                ? 'تواصل مع فريق مستشاري ETC لمراجعة أثر هذا الموضوع على شركتك.'
                : 'Speak with an ETC advisor to evaluate how these provisions apply to your business.'}
            </p>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => navigate('/rfp')}
                className="w-full py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer"
              >
                {isAr ? 'طلب عرض سعر / استشارة' : 'Request a Consultation'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/contact')}
                className="w-full py-2.5 border border-white/30 hover:bg-white/10 text-white text-xs font-medium cursor-pointer"
              >
                {isAr ? 'تواصل مع مستشار ETC' : 'Contact an ETC Advisor'}
              </button>
            </div>
          </div>

          {relatedServices.length > 0 && (
            <div className="border border-slate-200 p-5 space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-[#0B1F3A]">
                {isAr ? 'خدمات ETC المرتبطة' : 'Related ETC Services'}
              </h3>
              <ul className="space-y-2">
                {relatedServices.map((srv) => (
                  <li key={srv.id}>
                    <a
                      href={`/services/${srv.divisionId}/${srv.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(`/services/${srv.divisionId}/${srv.slug}`);
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#174A8B] hover:text-[#0B1F3A]"
                    >
                      <ArrowRight className="w-3 h-3 rtl:rotate-180 shrink-0" />
                      <span>{isAr ? srv.titleAr : srv.titleEn}</span>
                    </a>
                  </li>
                ))}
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
                      href={`/insights/${rel.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(`/insights/${rel.slug}`);
                      }}
                      className="bg-white border border-slate-200 p-5 hover:border-[#174A8B] transition-colors block"
                    >
                      <p className="text-[11px] text-[#5B21B6] font-semibold mb-2">
                        {isAr ? getCategoryMeta(rel.category).shortAr : getCategoryMeta(rel.category).shortEn}
                      </p>
                      <h3 className="text-sm font-semibold text-[#0B1F3A] leading-snug mb-2">
                        {isAr ? rel.titleAr : rel.titleEn}
                      </h3>
                      <p className="text-xs text-slate-600 line-clamp-2">
                        {isAr ? rel.excerptAr : rel.excerptEn}
                      </p>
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
