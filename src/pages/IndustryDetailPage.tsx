import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getIndustryBySlug } from '../data/industries';
import { getDivisionById } from '../data/serviceCatalog';
import { SeoHead } from '../components/SeoHead';
import { Breadcrumbs } from '../components/Breadcrumbs';

interface IndustryDetailPageProps {
  slug: string;
}

export function IndustryDetailPage({ slug }: IndustryDetailPageProps) {
  const { locale, t, navigate, localizeHref } = useApp();
  const industry = getIndustryBySlug(slug);

  if (!industry) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-24 text-center">
        <SeoHead
          title={locale === 'ar' ? 'القطاع غير موجود' : 'Sector Not Found'}
          description={
            locale === 'ar'
              ? 'تعذر العثور على القطاع الاقتصادي المطلوب.'
              : 'The requested industry sector could not be found.'
          }
        />
        <h1 className="text-2xl font-semibold text-[#071B34] mb-4">
          {locale === 'ar' ? 'القطاع غير موجود' : 'Sector Not Found'}
        </h1>
        <button
          type="button"
          onClick={() => navigate('/industries')}
          className="px-6 py-2.5 bg-[#071B34] text-white text-sm font-medium cursor-pointer"
        >
          {t.industries.backToIndustries}
        </button>
      </div>
    );
  }

  const name = industry.name[locale];
  const summary = industry.summary[locale];
  const overview = industry.overview[locale];
  const challenges = industry.challenges[locale];
  const servicesFocus = industry.servicesFocus[locale];
  const relevantDivisions = industry.relevantDivisionIds
    .map((id) => getDivisionById(id))
    .filter((d): d is NonNullable<typeof d> => Boolean(d));

  return (
    <div className="bg-white text-[#172033]">
      <SeoHead
        title={`${name} — ${locale === 'ar' ? 'المصرية للاستشارات الضريبية (ETC)' : 'Egyptian Tax for Consultation (ETC)'}`}
        description={summary}
      />

      <section className="bg-[#071B34] text-white py-20 lg:py-24 border-b-2 border-[#C9A34E]/60">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <Breadcrumbs
            items={[
              { label: t.nav.home, to: '/' },
              { label: t.nav.industries, to: '/industries' },
              { label: name },
            ]}
          />

          <p className="text-xs font-mono text-[#C9A34E] tabular-nums mb-2">
            {t.industries.divisionTag} · <bdi dir="ltr">{industry.index}</bdi>
          </p>
          <h1 className="heading-balance text-[clamp(2rem,3.6vw,3.2rem)] font-semibold leading-tight max-w-3xl mb-4">
            {name}
          </h1>
          <p className="text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed mb-8">
            {summary}
          </p>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate(`/contact?topic=${encodeURIComponent(industry.name.en)}`)}
              className="inline-flex items-center gap-2 px-7 py-3 bg-[#C9A34E] hover:bg-[#B8923E] text-[#071B34] text-sm font-semibold transition-colors cursor-pointer"
            >
              <span>{t.nav.contact}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-8 space-y-12">
            <div>
              <h2 className="text-2xl font-semibold text-[#071B34] mb-4">
                {t.industries.overviewHeading}
              </h2>
              <p className="text-[16px] text-slate-700 leading-[1.8]">{overview}</p>
            </div>

            <div className="border-t border-slate-200 pt-10">
              <h2 className="text-2xl font-semibold text-[#071B34] mb-5">
                {t.industries.challengesHeading}
              </h2>
              <ul className="space-y-3.5">
                {challenges.map((ch, idx) => (
                  <li
                    key={idx}
                    className="flex items-baseline gap-4 text-[15px] text-slate-700 leading-relaxed"
                  >
                    <span className="text-xs font-mono font-semibold text-[#C9A34E] tabular-nums shrink-0">
                      <bdi dir="ltr">{String(idx + 1).padStart(2, '0')}</bdi>
                    </span>
                    <span>{ch}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-slate-200 pt-10">
              <h2 className="text-2xl font-semibold text-[#071B34] mb-5">
                {t.industries.focusHeading}
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {servicesFocus.map((item, idx) => (
                  <li
                    key={idx}
                    className="border border-slate-200 bg-[#F8FAFC] p-4 text-sm text-[#172033] leading-relaxed"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-slate-200 pt-10">
              <h2 className="text-2xl font-semibold text-[#071B34] mb-6">
                {t.industries.relevantHeading}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {relevantDivisions.map((div) => (
                  <a
                    key={div.id}
                    href={localizeHref(`/services/${div.slug}`)}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(`/services/${div.slug}`);
                    }}
                    className="group border border-slate-200 bg-white p-5 hover:border-[#C9A34E] transition-colors flex flex-col justify-between"
                  >
                    <div>
                      <p className="text-xs font-mono text-[#C9A34E] tabular-nums mb-1.5">
                        <bdi dir="ltr">{div.index}</bdi>
                      </p>
                      <h3 className="text-base font-semibold text-[#071B34] group-hover:text-[#102B50] transition-colors mb-1.5">
                        {div.name[locale]}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">
                        {div.tagline[locale]}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#071B34] mt-4">
                      {t.home.exploreServices}
                      <ArrowRight className="w-3.5 h-3.5 text-[#C9A34E] rtl:rotate-180" aria-hidden="true" />
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
            <div className="bg-[#071B34] text-white border border-[#C9A34E]/40 p-7 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A34E]">
                {t.industries.divisionTag}
              </p>
              <h3 className="text-lg font-semibold text-white">
                {t.industries.discussSector}
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                {locale === 'ar'
                  ? 'تواصل مع فريقنا مباشرة عبر البريد الإلكتروني أو الهاتف أو واتساب لمناقشة احتياجات شركتك في هذا القطاع.'
                  : 'Connect directly with our team by email, phone, or WhatsApp to discuss your sector-specific priorities.'}
              </p>
              <button
                type="button"
                onClick={() => navigate(`/contact?topic=${encodeURIComponent(industry.name.en)}`)}
                className="w-full py-3 bg-[#C9A34E] hover:bg-[#B8923E] text-[#071B34] text-sm font-semibold transition-colors cursor-pointer"
              >
                {t.nav.contact}
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
