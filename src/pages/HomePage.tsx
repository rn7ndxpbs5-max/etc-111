import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COMPANY_PROFILE, HERO_VISUALS } from '../data/companyProfile';
import { SERVICE_DIVISIONS } from '../data/serviceCatalog';
import { INDUSTRIES } from '../data/industries';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { LeadershipSection } from '../components/LeadershipSection';
import { ContactCardsSection } from '../components/ContactCardsSection';
import { EditableRegion } from '../components/EditableRegion';
import { resolveSiteContentImage, resolveSiteContentValue } from '../utils/cmsHelpers';
import { getCategoryMeta } from '../utils/articleHelpers';

export function HomePage() {
  const {
    locale,
    t,
    navigate,
    services,
    siteSettings,
    publishedArticles,
    cmsContent,
    isAuthenticatedAdmin,
    previewDraftMode,
  } = useApp();
  const isPreview = isAuthenticatedAdmin && previewDraftMode;
  const heroBgSrc = resolveSiteContentImage(cmsContent, 'hero_image', HERO_VISUALS.heroMain, isPreview);
  const bannerBlock = cmsContent.announcement_banner;
  const showBanner = Boolean(
    bannerBlock &&
      bannerBlock.enabled &&
      (bannerBlock.status === 'published' || isPreview) &&
      resolveSiteContentValue(cmsContent, 'announcement_banner', locale, '', isPreview).trim().length > 0
  );
  const pinnedArticles = publishedArticles
    .filter((a) => a.status === 'published')
    .sort((a, b) => Number(Boolean(b.pinnedToHome)) - Number(Boolean(a.pinnedToHome)))
    .slice(0, 3);
  const establishedYear = siteSettings.establishedYear || '2009';
  const establishedBadge =
    locale === 'ar'
      ? `${siteSettings.brandName || 'ETC'} | تأسست عام ${establishedYear}`
      : `${siteSettings.brandName || 'ETC'} | Established in ${establishedYear}`;

  const taxDiv = SERVICE_DIVISIONS.find((d) => d.id === 'tax-services')!;
  const intlDiv = SERVICE_DIVISIONS.find((d) => d.id === 'international-tax')!;
  const accountingDiv = SERVICE_DIVISIONS.find((d) => d.id === 'accounting-bookkeeping')!;
  const auditDiv = SERVICE_DIVISIONS.find((d) => d.id === 'audit-assurance')!;
  const advisoryDiv = SERVICE_DIVISIONS.find((d) => d.id === 'financial-advisory')!;
  const socialDiv = SERVICE_DIVISIONS.find((d) => d.id === 'social-insurance')!;
  const contractorsDiv = SERVICE_DIVISIONS.find((d) => d.id === 'contractors-social-insurance')!;
  const featuredIds = new Set([
    'tax-services',
    'accounting-bookkeeping',
    'audit-assurance',
    'financial-advisory',
  ]);
  const secondaryDivisions = SERVICE_DIVISIONS.filter((d) => !featuredIds.has(d.id));

  const intlServices = services.filter((s) => s.divisionId === 'international-tax' && s.status === 'published');
  const documentedCount = services.filter((s) => s.sourceType === 'documented' && s.status === 'published').length;

  return (
    <div className="bg-white text-[#172033]">
      <SeoHead
        title={
          locale === 'ar'
            ? 'ETC — المحاسبة والضرائب والاستشارات المالية'
            : 'ETC — Accounting, Tax & Financial Advisory'
        }
        description={t.hero.subheadline}
      />

      {showBanner && (
        <div className="bg-[#174A8B] text-white border-b border-white/15">
          <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-2.5 text-center text-xs sm:text-sm font-medium">
            <EditableRegion contentKey="announcement_banner" fallback="" multiline />
          </div>
        </div>
      )}

      {/* SECTION 1: Cinematic Corporate Hero */}
      <section className="relative bg-[#0B1F3A] text-white overflow-hidden">
        <div className="absolute inset-0">
          <SafeImage
            src={heroBgSrc}
            alt={locale === 'ar' ? 'أفق مالي ومعماري حديث' : 'Modern international financial district skyline at twilight'}
            priority
            className="w-full h-full object-cover object-center"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#0B1F3A]/95 via-[#0B1F3A]/82 to-[#0B1F3A]/45 rtl:bg-gradient-to-l"
            aria-hidden="true"
          />
        </div>

        <div className="relative max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-24 sm:py-32 lg:py-36">
          <div className="max-w-2xl animate-fade-up">
            <p className="text-sm font-medium text-[#93C5FD] mb-2 tracking-wide">
              {establishedBadge}
            </p>
            <p className="text-xs font-medium text-slate-300/90 mb-4 tracking-wide">
              <EditableRegion contentKey="hero_kicker" fallback={t.hero.kicker} />
            </p>
            <h1 className="heading-balance text-[clamp(2.25rem,4.4vw,3.9rem)] font-semibold leading-[1.12] tracking-[-0.02em] text-white mb-6">
              <EditableRegion contentKey="hero_headline" fallback={t.hero.headline} />
            </h1>
            <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-xl mb-10">
              <EditableRegion contentKey="hero_subheadline" fallback={t.hero.subheadline} multiline />
            </p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
              <button
                type="button"
                onClick={() => navigate('/services')}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#2563EB] text-white text-sm font-semibold hover:bg-[#1D4ED8] transition-colors whitespace-nowrap min-h-[48px] cursor-pointer"
              >
                <span>{t.hero.primaryCta}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/rfp')}
                className="inline-flex items-center justify-center px-7 py-3.5 border border-white/40 text-white text-sm font-medium hover:bg-white/10 transition-colors whitespace-nowrap min-h-[48px] cursor-pointer"
              >
                {t.hero.secondaryCta}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Introduction to ETC (Factual Profile Strip) */}
      <section className="border-b border-slate-200 bg-white">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-7">
              <p className="text-sm font-medium text-[#174A8B] mb-3">{t.home.introKicker}</p>
              <h2 className="heading-balance text-[clamp(1.75rem,3vw,2.65rem)] font-semibold leading-[1.18] tracking-[-0.015em] text-[#0B1F3A] mb-6">
                <EditableRegion contentKey="home_intro_title" fallback={t.home.introTitle} />
              </h2>
              <p className="text-[16px] text-slate-600 leading-[1.72] max-w-2xl mb-7">
                <EditableRegion contentKey="home_intro_body" fallback={t.home.introBody} multiline />
              </p>
              <button
                type="button"
                onClick={() => navigate('/about')}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#174A8B] hover:text-[#0B1F3A] transition-colors cursor-pointer"
              >
                <span>{t.home.introCta}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>
            </div>

            <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-s border-slate-200 pt-8 lg:pt-0 lg:ps-10 space-y-8">
              <div className="border-b border-slate-200 pb-6 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
                <div>
                  <p className="text-xs font-medium text-[#174A8B] tracking-wide mb-1">
                    {t.home.establishedLabel}
                  </p>
                  <p className="text-5xl sm:text-6xl font-semibold text-[#0B1F3A] tabular-nums tracking-[-0.03em] leading-none">
                    {establishedYear}
                  </p>
                </div>
                <p className="text-xs text-slate-500 whitespace-nowrap">
                  {establishedBadge}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-2xl sm:text-3xl font-semibold text-[#0B1F3A] tabular-nums">
                    {documentedCount}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-snug">
                    {t.home.profileFact2Label}
                  </p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-semibold text-[#0B1F3A] tabular-nums">
                    {SERVICE_DIVISIONS.length}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-snug">
                    {t.home.profileFact3Label}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: Six-Pillar Services Discovery (Alternating Editorial Composition) */}
      <section className="bg-[#F5F7FA] py-20 lg:py-28">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="max-w-2xl mb-14">
            <p className="text-sm font-medium text-[#174A8B] mb-2">{t.home.servicesKicker}</p>
            <h2 className="heading-balance text-[clamp(1.75rem,3vw,2.65rem)] font-semibold text-[#0B1F3A] leading-tight mb-4">
              {t.home.servicesTitle}
            </h2>
            <p className="text-[15.5px] text-slate-600 leading-relaxed">
              {t.home.servicesSubtitle}
            </p>
          </div>

          {/* Editorial Feature Row 1: Tax Services (Image Split) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 bg-white border border-slate-200 mb-8 items-stretch overflow-hidden">
            <div className="lg:col-span-6 min-h-[280px] lg:min-h-[380px]">
              <SafeImage
                src={taxDiv.imageUrl}
                alt={taxDiv.name[locale]}
                className="w-full h-full object-cover"
                fallbackTitle={taxDiv.name[locale]}
              />
            </div>
            <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center">
              <p className="text-xs font-medium text-[#174A8B] mb-3 tabular-nums">
                {taxDiv.index} · {t.megaMenu.documentedTag}
              </p>
              <h3 className="text-2xl sm:text-3xl font-semibold text-[#0B1F3A] mb-4">
                {taxDiv.name[locale]}
              </h3>
              <p className="text-[15px] text-slate-600 leading-relaxed mb-7 max-w-lg">
                {taxDiv.description[locale]}
              </p>
              <button
                type="button"
                onClick={() => navigate(`/services/${taxDiv.slug}`)}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#174A8B] hover:text-[#0B1F3A] self-start cursor-pointer"
              >
                <span>{t.home.exploreServices}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>
            </div>
          </div>

          {/* Asymmetric 3-Column Row: Accounting, Audit & Assurance, Financial Advisory */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {[accountingDiv, auditDiv, advisoryDiv].map((div) => (
              <article
                key={div.id}
                className="group bg-white border border-slate-200 flex flex-col justify-between overflow-hidden hover:border-[#174A8B] transition-colors"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#0B1F3A]">
                  <SafeImage
                    src={div.imageUrl}
                    alt={div.name[locale]}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    fallbackTitle={div.name[locale]}
                  />
                </div>
                <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-slate-500 mb-2 tabular-nums">
                      {div.index} · {t.megaMenu.proposedTag}
                      {div.regulatedDivision ? ` · ${t.megaMenu.regulatedTag}` : ''}
                    </p>
                    <h3 className="text-xl font-semibold text-[#0B1F3A] mb-2.5 leading-snug">
                      {div.name[locale]}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed mb-6">
                      {div.tagline[locale]}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(`/services/${div.slug}`)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#174A8B] hover:text-[#0B1F3A] self-start cursor-pointer"
                  >
                    <span>{t.home.exploreServices}</span>
                    <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* Clean Hairline Directory for All Supporting Practice Divisions */}
          <div className="border-t border-slate-300 pt-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
              <div>
                <h3 className="text-xl font-semibold text-[#0B1F3A]">
                  {t.home.remainingDivisionsTitle}
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  {t.home.remainingDivisionsSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/services')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#174A8B] hover:text-[#0B1F3A] whitespace-nowrap self-start sm:self-auto cursor-pointer"
              >
                <span>{t.megaMenu.viewAll}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-5">
              {secondaryDivisions.map((div) => (
                <a
                  key={div.id}
                  href={`/services/${div.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(`/services/${div.slug}`);
                  }}
                  className="group flex flex-col justify-between border-t border-slate-200 pt-4 pb-2"
                >
                  <div>
                    <p className="text-xs text-slate-500 mb-1 tabular-nums">
                      {div.index} ·{' '}
                      {div.sourceType === 'documented'
                        ? t.megaMenu.documentedTag
                        : t.megaMenu.proposedTag}
                    </p>
                    <h4 className="text-[15px] font-semibold text-[#0B1F3A] group-hover:text-[#2563EB] transition-colors">
                      {div.name[locale]}
                    </h4>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed line-clamp-2">
                      {div.tagline[locale]}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#174A8B] mt-3">
                    {t.home.exploreServices}
                    <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: Why ETC (Dark Navy Institutional Band) */}
      <section className="bg-[#0B1F3A] text-white py-20 lg:py-24">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="max-w-2xl mb-14">
            <p className="text-sm font-medium text-[#93C5FD] mb-2">{t.home.whyKicker}</p>
            <h2 className="heading-balance text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-tight">
              {t.home.whyTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 border-t border-white/15 pt-10">
            {COMPANY_PROFILE.whyEtc.map((item) => (
              <div key={item.index} className="space-y-3">
                <p className="text-sm font-mono text-[#93C5FD] tabular-nums">{item.index}</p>
                <h3 className="text-lg font-semibold text-white">{item.title[locale]}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">{item.description[locale]}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5: International Tax Advisory Spotlight */}
      <section className="bg-white py-20 lg:py-28 border-b border-slate-200">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <p className="text-sm font-medium text-[#174A8B] mb-2">{t.home.intlKicker}</p>
            <h2 className="heading-balance text-[clamp(1.75rem,3vw,2.5rem)] font-semibold text-[#0B1F3A] leading-tight mb-5">
              {t.home.intlTitle}
            </h2>
            <p className="text-[15.5px] text-slate-600 leading-relaxed mb-8">
              {t.home.intlBody}
            </p>
            <button
              type="button"
              onClick={() => navigate(`/services/${intlDiv.slug}`)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#174A8B] transition-colors cursor-pointer"
            >
              <span>{t.home.intlCta}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </button>
          </div>

          <div className="lg:col-span-7 divide-y divide-slate-200 border-t border-b border-slate-200">
            {intlServices.map((srv, idx) => (
              <a
                key={srv.id}
                href={`/services/${srv.divisionId}/${srv.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(`/services/${srv.divisionId}/${srv.slug}`);
                }}
                className="group flex items-start justify-between gap-6 py-5 hover:bg-[#F5F7FA] px-3 transition-colors"
              >
                <div className="flex items-baseline gap-4 min-w-0">
                  <span className="text-xs font-mono text-slate-400 tabular-nums shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold text-[#0B1F3A] group-hover:text-[#174A8B] transition-colors">
                      {locale === 'ar' ? srv.titleAr : srv.titleEn}
                    </h3>
                    <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                      {locale === 'ar' ? srv.summaryAr : srv.summaryEn}
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#174A8B] shrink-0 mt-1 rtl:rotate-180" />
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6: Social Insurance & Contractors' Insurance Spotlight */}
      <section className="relative bg-[#0B1F3A] text-white overflow-hidden">
        <div className="absolute inset-0">
          <SafeImage
            src={HERO_VISUALS.auditAtrium}
            alt={socialDiv.name[locale]}
            className="w-full h-full object-cover opacity-35"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#0B1F3A]/95 via-[#0B1F3A]/85 to-[#0B1F3A]/55 rtl:bg-gradient-to-l"
            aria-hidden="true"
          />
        </div>

        <div className="relative max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-20 lg:py-24">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#93C5FD] mb-3">{t.home.socialSpotlightKicker}</p>
            <h2 className="heading-balance text-[clamp(1.75rem,3vw,2.6rem)] font-semibold leading-tight mb-4">
              {t.home.socialSpotlightTitle}
            </h2>
            <p className="text-[15.5px] text-slate-200 leading-relaxed mb-8">
              {t.home.socialSpotlightBody}
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate(`/services/${socialDiv.slug}`)}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#2563EB] text-white text-sm font-semibold hover:bg-[#1D4ED8] transition-colors cursor-pointer"
              >
                <span>{t.home.socialSpotlightCta}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>
              <button
                type="button"
                onClick={() => navigate(`/services/${contractorsDiv.slug}`)}
                className="inline-flex items-center gap-2 px-6 py-3 border border-white/40 text-white text-sm font-medium hover:bg-white/10 transition-colors cursor-pointer"
              >
                <span>{t.home.socialSpotlightSecondaryCta}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: Industries We Examine */}
      <section className="bg-white py-20 lg:py-24 border-b border-slate-200">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[#174A8B] mb-2">{t.home.industriesKicker}</p>
              <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-semibold text-[#0B1F3A] leading-tight mb-3">
                {t.home.industriesTitle}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {t.home.industriesDisclaimer}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/industries')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#174A8B] hover:text-[#0B1F3A] whitespace-nowrap self-start md:self-auto cursor-pointer"
            >
              <span>{t.home.industriesCta}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-slate-200">
            {INDUSTRIES.map((ind) => (
              <a
                key={ind.id}
                href={`/industries/${ind.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(`/industries/${ind.slug}`);
                }}
                className="group border-b border-slate-200 py-6 pe-6 hover:bg-[#F5F7FA] px-3 transition-colors"
              >
                <p className="text-xs font-mono text-slate-400 tabular-nums mb-1.5">{ind.index}</p>
                <h3 className="text-base font-semibold text-[#0B1F3A] group-hover:text-[#174A8B] transition-colors">
                  {ind.name[locale]}
                </h3>
                <p className="text-sm text-slate-600 mt-1.5 line-clamp-2 leading-relaxed">
                  {ind.summary[locale]}
                </p>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 8: Tax Knowledge Center (Dynamic Pinned Articles or Honest Empty State) */}
      <section className="bg-[#F5F7FA] py-20 border-b border-slate-200">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          {pinnedArticles.length > 0 ? (
            <>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div>
                  <p className="text-sm font-medium text-[#5B21B6] mb-2">{t.home.insightsKicker}</p>
                  <h2 className="text-[clamp(1.75rem,3vw,2.35rem)] font-semibold text-[#0B1F3A] leading-tight">
                    {t.home.insightsTitle}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/insights')}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#174A8B] hover:text-[#0B1F3A] cursor-pointer whitespace-nowrap"
                >
                  <span>{t.home.insightsCta}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {pinnedArticles.map((art) => (
                  <a
                    key={art.slug}
                    href={`/insights/${art.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(`/insights/${art.slug}`);
                    }}
                    className="bg-white border border-slate-200 p-6 hover:border-[#174A8B] transition-colors flex flex-col justify-between"
                  >
                    <div>
                      <p className="text-[11px] font-semibold text-[#5B21B6] mb-2">
                        {locale === 'ar'
                          ? getCategoryMeta(art.category).shortAr
                          : getCategoryMeta(art.category).shortEn}
                      </p>
                      <h3 className="text-base font-semibold text-[#0B1F3A] leading-snug mb-2">
                        {locale === 'ar' ? art.titleAr : art.titleEn}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                        {locale === 'ar' ? art.excerptAr : art.excerptEn}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#174A8B] mt-4">
                      {locale === 'ar' ? 'قراءة المقال' : 'Read Article'}
                      <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                    </span>
                  </a>
                ))}
              </div>
            </>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5">
                <p className="text-sm font-medium text-[#174A8B] mb-2">{t.home.insightsKicker}</p>
                <h2 className="text-[clamp(1.75rem,3vw,2.35rem)] font-semibold text-[#0B1F3A] leading-tight">
                  {t.home.insightsTitle}
                </h2>
              </div>
              <div className="lg:col-span-7 bg-white border border-slate-200 p-8">
                <p className="text-sm text-slate-600 leading-relaxed mb-5">
                  {t.home.insightsEmpty}
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/insights')}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#174A8B] hover:text-[#0B1F3A] cursor-pointer"
                >
                  <span>{t.home.insightsCta}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 9: Our Approach */}
      <section className="bg-white py-20 lg:py-24">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="max-w-2xl mb-14">
            <p className="text-sm font-medium text-[#174A8B] mb-2">{t.home.approachKicker}</p>
            <h2 className="text-[clamp(1.75rem,3vw,2.45rem)] font-semibold text-[#0B1F3A] leading-tight">
              {t.home.approachTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {COMPANY_PROFILE.approach.map((step) => (
              <div key={step.index} className="border-t border-[#0B1F3A] pt-5">
                <p className="text-xs font-mono text-[#2563EB] tabular-nums mb-2">{step.index}</p>
                <h3 className="text-lg font-semibold text-[#0B1F3A] mb-2">{step.title[locale]}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{step.description[locale]}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 9B: Leadership Profile */}
      <LeadershipSection compact />

      {/* SECTION 9C: Direct Contact Cards (Deep Navy) */}
      <ContactCardsSection />

      {/* SECTION 10: Request a Proposal Band */}
      <section className="bg-[#174A8B] text-white">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-20 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#BFDBFE] mb-2">{t.home.rfpBannerKicker}</p>
            <h2 className="heading-balance text-[clamp(1.65rem,2.8vw,2.4rem)] font-semibold leading-tight mb-3">
              {t.home.rfpBannerTitle}
            </h2>
            <p className="text-sm sm:text-base text-slate-100 leading-relaxed">
              {t.home.rfpBannerBody}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/rfp')}
              className="px-7 py-3.5 bg-white text-[#0B1F3A] text-sm font-semibold hover:bg-[#EAF3FF] transition-colors whitespace-nowrap min-h-[48px] cursor-pointer"
            >
              {t.home.rfpBannerCta}
            </button>
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="px-7 py-3.5 border border-white/40 text-white text-sm font-medium hover:bg-white/10 transition-colors whitespace-nowrap min-h-[48px] cursor-pointer"
            >
              {t.nav.contact}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
