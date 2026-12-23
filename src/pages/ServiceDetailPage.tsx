import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getDivisionById } from '../data/serviceCatalog';
import { getRelatedServices } from '../utils/catalogHelpers';
import { getDivisionIcon } from '../utils/divisionIcons';
import { SafeImage } from '../components/SafeImage';
import { ServiceCard } from '../components/ServiceCard';
import { DirectContactButtons } from '../components/DirectContactButtons';
import { SeoHead } from '../components/SeoHead';
import { Breadcrumbs } from '../components/Breadcrumbs';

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
        <SeoHead
          title={locale === 'ar' ? 'الخدمة غير موجودة' : 'Service Not Found'}
          description={
            locale === 'ar'
              ? 'تعذر العثور على الخدمة المطلوبة.'
              : 'The requested service could not be found.'
          }
        />
        <h1 className="text-2xl font-semibold text-[#071B34] mb-4">
          {locale === 'ar' ? 'الخدمة غير موجودة' : 'Service Not Found'}
        </h1>
        <button
          type="button"
          onClick={() => navigate('/services')}
          className="px-6 py-2.5 bg-[#071B34] text-white text-sm font-medium cursor-pointer"
        >
          {t.megaMenu.viewAll}
        </button>
      </div>
    );
  }

  const DivIcon = getDivisionIcon(division.id);
  const title = locale === 'ar' ? service.titleAr : service.titleEn;
  const intro = locale === 'ar' ? service.introAr : service.introEn;
  const summary = locale === 'ar' ? service.summaryAr : service.summaryEn;
  const challenges = locale === 'ar' ? service.challengesAr : service.challengesEn;
  const approach = locale === 'ar' ? service.approachAr : service.approachEn;
  const scope = locale === 'ar' ? service.scopeAr : service.scopeEn;
  const benefits = locale === 'ar' ? service.benefitsAr : service.benefitsEn;
  const related = getRelatedServices(services, service, 3);
  const contactUrl = `/contact?service=${encodeURIComponent(service.id)}&division=${encodeURIComponent(division.id)}`;

  const seoTitle = (locale === 'ar' ? service.seoTitleAr : service.seoTitleEn) || title;
  const seoDesc = (locale === 'ar' ? service.seoDescriptionAr : service.seoDescriptionEn) || summary;
  const showDivisionLicensingNote =
    division.disclaimer &&
    (division.id === 'audit-assurance' || division.id === 'corporate-legal');

  return (
    <div className="bg-white text-[#172033]">
      <SeoHead title={seoTitle} description={seoDesc} />

      <section className="relative bg-[#071B34] text-white overflow-hidden">
        {(service.imageUrl || division.imageUrl) && (
          <div className="absolute inset-0">
            <SafeImage
              src={service.imageUrl || division.imageUrl}
              alt={title}
              priority
              className="w-full h-full object-cover opacity-22"
            />
            <div
              className="absolute inset-0 bg-gradient-to-r from-[#071B34] via-[#071B34]/94 to-[#071B34]/70 rtl:bg-gradient-to-l"
              aria-hidden="true"
            />
          </div>
        )}
        <div className="relative max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-20 lg:py-24">
          <Breadcrumbs
            items={[
              { label: t.nav.home, to: '/' },
              { label: t.nav.services, to: '/services' },
              { label: division.name[locale], to: `/services/${division.slug}` },
              { label: title },
            ]}
          />

          <div className="w-11 h-11 bg-[#102B50] border border-[#C9A34E]/60 text-[#C9A34E] flex items-center justify-center mb-5">
            <DivIcon className="w-5 h-5" strokeWidth={1.7} aria-hidden="true" />
          </div>

          <h1 className="heading-balance text-[clamp(2rem,3.6vw,3.1rem)] font-semibold leading-tight max-w-3xl mb-5">
            {title}
          </h1>
          <p className="text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed mb-8">
            {summary}
          </p>

          <button
            type="button"
            onClick={() => navigate(contactUrl)}
            className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#C9A34E] hover:bg-[#B8923E] text-[#071B34] text-sm font-semibold transition-colors cursor-pointer"
          >
            <span>{t.nav.contact}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </button>
        </div>
        <div className="h-[2px] bg-gradient-to-r from-[#071B34] via-[#C9A34E] to-[#071B34]" />
      </section>

      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-16 space-y-16">
        {showDivisionLicensingNote && division.disclaimer && (
          <div className="bg-[#F8FAFC] border border-slate-200 p-5 text-sm text-slate-700 leading-relaxed">
            {division.disclaimer[locale]}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-8 space-y-12">
            <div>
              <p className="text-[16px] text-slate-700 leading-[1.82]">{intro}</p>
            </div>

            {challenges.length > 0 && (
              <div className="border-t border-slate-200 pt-10">
                <h2 className="text-2xl font-semibold text-[#071B34] mb-5">
                  {t.servicesPage.challengesTitle}
                </h2>
                <ul className="space-y-3.5">
                  {challenges.map((c, i) => (
                    <li
                      key={i}
                      className="flex items-baseline gap-4 text-[15px] text-slate-700 leading-relaxed"
                    >
                      <span className="text-xs font-mono font-semibold text-[#C9A34E] tabular-nums shrink-0">
                        <bdi dir="ltr">{String(i + 1).padStart(2, '0')}</bdi>
                      </span>
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="border-t border-slate-200 pt-10">
              <h2 className="text-2xl font-semibold text-[#071B34] mb-4">
                {t.servicesPage.approachTitle}
              </h2>
              <p className="text-[15.5px] text-slate-700 leading-[1.82]">{approach}</p>
            </div>

            {scope.length > 0 && (
              <div className="border-t border-slate-200 pt-10">
                <h2 className="text-2xl font-semibold text-[#071B34] mb-5">
                  {t.servicesPage.scopeTitle}
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {scope.map((item, i) => (
                    <li
                      key={i}
                      className="border border-slate-200 bg-[#F8FAFC] p-4 text-sm text-[#172033] leading-relaxed"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {benefits.length > 0 && (
              <div className="border-t border-slate-200 pt-10">
                <h2 className="text-2xl font-semibold text-[#071B34] mb-5">
                  {t.servicesPage.benefitsTitle}
                </h2>
                <ul className="space-y-3">
                  {benefits.map((b, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-3 text-[15px] text-slate-700 leading-relaxed"
                    >
                      <CheckCircle2
                        className="w-4 h-4 text-[#C9A34E] shrink-0 mt-1"
                        aria-hidden="true"
                      />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="bg-[#071B34] text-white border border-[#C9A34E]/40 p-7 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A34E]">
                {division.name[locale]}
              </p>
              <h3 className="text-xl font-semibold leading-snug">{t.nav.contact}</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                {locale === 'ar'
                  ? 'تواصل مع مستشارينا مباشرة عبر البريد الإلكتروني أو الهاتف أو واتساب لمناقشة هذه الخدمة ونطاق العمل المطلوب بسرية تامة.'
                  : 'Connect directly with our advisors by email, phone, or WhatsApp to discuss this service and your engagement scope in confidence.'}
              </p>
              <button
                type="button"
                onClick={() => navigate(contactUrl)}
                className="w-full py-3.5 bg-[#C9A34E] hover:bg-[#B8923E] text-[#071B34] text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{t.nav.contact}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>
              <div className="pt-3 border-t border-white/15">
                <DirectContactButtons compact dark />
              </div>
            </div>
          </aside>
        </div>

        {related.length > 0 && (
          <section className="border-t border-slate-200 pt-14">
            <h2 className="text-2xl font-semibold text-[#071B34] mb-8">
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
