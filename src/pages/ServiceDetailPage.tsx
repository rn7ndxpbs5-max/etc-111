import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getDivisionById } from '../data/serviceCatalog';
import { getRelatedServices } from '../utils/catalogHelpers';
import { SafeImage } from '../components/SafeImage';
import { ServiceCard } from '../components/ServiceCard';
import { SeoHead } from '../components/SeoHead';

interface ServiceDetailPageProps {
  divisionSlug: string;
  serviceSlug: string;
}

export function ServiceDetailPage({ divisionSlug, serviceSlug }: ServiceDetailPageProps) {
  const { locale, t, services, navigate } = useApp();

  const service = services.find((s) => s.slug === serviceSlug);
  const division = service ? getDivisionById(service.divisionId) : getDivisionById(divisionSlug);

  if (!service || !division) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-24 text-center">
        <h1 className="text-2xl font-semibold text-[#0B1F3A] mb-4">Service Not Found</h1>
        <button
          type="button"
          onClick={() => navigate('/services')}
          className="px-6 py-2.5 bg-[#0B1F3A] text-white text-sm font-medium cursor-pointer"
        >
          {t.megaMenu.viewAll}
        </button>
      </div>
    );
  }

  const title = locale === 'ar' ? service.titleAr : service.titleEn;
  const intro = locale === 'ar' ? service.introAr : service.introEn;
  const summary = locale === 'ar' ? service.summaryAr : service.summaryEn;
  const challenges = locale === 'ar' ? service.challengesAr : service.challengesEn;
  const approach = locale === 'ar' ? service.approachAr : service.approachEn;
  const scope = locale === 'ar' ? service.scopeAr : service.scopeEn;
  const benefits = locale === 'ar' ? service.benefitsAr : service.benefitsEn;
  const related = getRelatedServices(services, service, 3);

  const seoTitle = (locale === 'ar' ? service.seoTitleAr : service.seoTitleEn) || title;
  const seoDesc = (locale === 'ar' ? service.seoDescriptionAr : service.seoDescriptionEn) || summary;

  return (
    <div className="bg-white text-[#172033]">
      <SeoHead title={seoTitle} description={seoDesc} />

      <section className="relative bg-[#0B1F3A] text-white overflow-hidden">
        {(service.imageUrl || division.imageUrl) && (
          <div className="absolute inset-0">
            <SafeImage
              src={service.imageUrl || division.imageUrl}
              alt={title}
              priority
              className="w-full h-full object-cover opacity-28"
            />
            <div
              className="absolute inset-0 bg-gradient-to-r from-[#0B1F3A] via-[#0B1F3A]/92 to-[#0B1F3A]/65 rtl:bg-gradient-to-l"
              aria-hidden="true"
            />
          </div>
        )}
        <div className="relative max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-20 lg:py-24">
          <button
            type="button"
            onClick={() => navigate(`/services/${division.slug}`)}
            className="inline-flex items-center gap-1.5 text-sm text-[#BFDBFE] hover:text-white mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            <span>{division.name[locale]}</span>
          </button>

          <p className="text-xs text-[#93C5FD] mb-3">
            {service.sourceType === 'documented'
              ? t.servicesPage.sourceDocumented
              : t.servicesPage.sourceProposed}{' '}
            ·{' '}
            {service.status === 'published'
              ? service.sourceType === 'documented'
                ? t.servicesPage.documentedLabel
                : t.servicesPage.approvedLabel
              : t.servicesPage.draftLabel}
          </p>

          <h1 className="heading-balance text-[clamp(2rem,3.6vw,3.1rem)] font-semibold leading-tight max-w-3xl mb-5">
            {title}
          </h1>
          <p className="text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed mb-8">
            {summary}
          </p>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => navigate(`/rfp?service=${encodeURIComponent(service.id)}`)}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#2563EB] text-white text-sm font-semibold hover:bg-[#1D4ED8] transition-colors cursor-pointer"
            >
              <span>{t.servicesPage.requestProposal}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </button>
            <button
              type="button"
              onClick={() => navigate(`/contact?topic=${encodeURIComponent(title)}`)}
              className="inline-flex items-center justify-center px-6 py-3.5 border border-white/40 text-white text-sm font-medium hover:bg-white/10 transition-colors cursor-pointer"
            >
              {t.servicesPage.contactAdvisor}
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-16 space-y-16">
        {(service.status !== 'published' || service.regulated) && (
          <div className="bg-[#F5F7FA] border border-slate-200 p-5 text-sm text-slate-700 leading-relaxed space-y-1">
            {service.status !== 'published' && <p>{t.servicesPage.draftNoticeOnDetail}</p>}
            {service.regulated && (
              <p className="font-medium text-[#673AB7]">{t.servicesPage.regulatedNote}</p>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-8 space-y-12">
            <div>
              <p className="text-[16px] text-slate-700 leading-[1.8]">{intro}</p>
            </div>

            <div className="border-t border-slate-200 pt-10">
              <h2 className="text-2xl font-semibold text-[#0B1F3A] mb-5">
                {t.servicesPage.challengesTitle}
              </h2>
              <ul className="space-y-3.5">
                {challenges.map((c, i) => (
                  <li key={i} className="flex items-baseline gap-4 text-[15px] text-slate-700 leading-relaxed">
                    <span className="text-xs font-mono text-[#174A8B] tabular-nums shrink-0">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-slate-200 pt-10">
              <h2 className="text-2xl font-semibold text-[#0B1F3A] mb-4">
                {t.servicesPage.approachTitle}
              </h2>
              <p className="text-[15.5px] text-slate-700 leading-[1.8]">{approach}</p>
            </div>

            <div className="border-t border-slate-200 pt-10">
              <h2 className="text-2xl font-semibold text-[#0B1F3A] mb-5">
                {t.servicesPage.scopeTitle}
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {scope.map((item, i) => (
                  <li
                    key={i}
                    className="border border-slate-200 bg-[#F5F7FA] p-4 text-sm text-[#172033] leading-relaxed"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-slate-200 pt-10">
              <h2 className="text-2xl font-semibold text-[#0B1F3A] mb-5">
                {t.servicesPage.benefitsTitle}
              </h2>
              <ul className="space-y-3">
                {benefits.map((b, i) => (
                  <li key={i} className="flex items-baseline gap-3 text-[15px] text-slate-700 leading-relaxed">
                    <span className="text-[#174A8B] font-semibold">—</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
            <div className="border border-slate-200 bg-[#F5F7FA] p-7">
              <h3 className="text-lg font-semibold text-[#0B1F3A] mb-3">
                {t.servicesPage.requestProposal}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                {locale === 'ar'
                  ? 'سيتم تحديد هذه الخدمة تلقائياً في نموذج طلب العرض الفني والمالي مع إمكانية تعديلها.'
                  : 'This service will be pre-selected automatically in our Request for Proposal wizard, where you can review or change it.'}
              </p>
              <button
                type="button"
                onClick={() => navigate(`/rfp?service=${encodeURIComponent(service.id)}`)}
                className="w-full py-3 bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#174A8B] transition-colors mb-3 cursor-pointer"
              >
                {t.servicesPage.requestProposal}
              </button>
              <button
                type="button"
                onClick={() => navigate(`/contact?topic=${encodeURIComponent(title)}`)}
                className="w-full py-3 border border-slate-300 bg-white text-[#0B1F3A] text-sm font-medium hover:border-[#0B1F3A] transition-colors cursor-pointer"
              >
                {t.servicesPage.contactAdvisor}
              </button>
            </div>
          </aside>
        </div>

        {related.length > 0 && (
          <section className="border-t border-slate-200 pt-14">
            <h2 className="text-2xl font-semibold text-[#0B1F3A] mb-8">
              {t.servicesPage.relatedTitle}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((rel, idx) => (
                <ServiceCard key={rel.id} service={rel} index={idx} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
