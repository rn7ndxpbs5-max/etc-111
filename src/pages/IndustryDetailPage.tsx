import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getIndustryBySlug } from '../data/industries';
import { getDivisionById } from '../data/serviceCatalog';
import { SeoHead } from '../components/SeoHead';

interface IndustryDetailPageProps {
  slug: string;
}

export function IndustryDetailPage({ slug }: IndustryDetailPageProps) {
  const { locale, t, navigate } = useApp();
  const industry = getIndustryBySlug(slug);

  if (!industry) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-24 text-center">
        <h1 className="text-2xl font-semibold text-[#0B1F3A] mb-4">
          {locale === 'ar' ? 'القطاع غير موجود' : 'Sector Not Found'}
        </h1>
        <button
          type="button"
          onClick={() => navigate('/industries')}
          className="px-6 py-2.5 bg-[#0B1F3A] text-white text-sm font-medium cursor-pointer"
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
        title={`${name} — ${locale === 'ar' ? 'ETC' : 'ETC'}`}
        description={summary}
      />

      <section className="bg-[#0B1F3A] text-white py-20 lg:py-24">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <button
            type="button"
            onClick={() => navigate('/industries')}
            className="inline-flex items-center gap-1.5 text-sm text-[#BFDBFE] hover:text-white mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            <span>{t.industries.backToIndustries}</span>
          </button>

          <p className="text-xs font-mono text-[#93C5FD] tabular-nums mb-2">
            {t.industries.divisionTag} · {industry.index}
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
              onClick={() => navigate('/rfp')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <span>{t.servicesPage.requestProposal}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </button>
            <button
              type="button"
              onClick={() => navigate(`/contact?topic=${encodeURIComponent(name)}`)}
              className="inline-flex items-center px-6 py-3 border border-white/40 hover:bg-white/10 text-white text-sm font-medium transition-colors cursor-pointer"
            >
              {t.servicesPage.contactAdvisor}
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-8 space-y-12">
            <div>
              <h2 className="text-2xl font-semibold text-[#0B1F3A] mb-4">
                {t.industries.overviewHeading}
              </h2>
              <p className="text-[16px] text-slate-700 leading-[1.8]">{overview}</p>
            </div>

            <div className="border-t border-slate-200 pt-10">
              <h2 className="text-2xl font-semibold text-[#0B1F3A] mb-5">
                {t.industries.challengesHeading}
              </h2>
              <ul className="space-y-3.5">
                {challenges.map((ch, idx) => (
                  <li
                    key={idx}
                    className="flex items-baseline gap-4 text-[15px] text-slate-700 leading-relaxed"
                  >
                    <span className="text-xs font-mono text-[#174A8B] tabular-nums shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span>{ch}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-slate-200 pt-10">
              <h2 className="text-2xl font-semibold text-[#0B1F3A] mb-5">
                {t.industries.focusHeading}
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {servicesFocus.map((item, idx) => (
                  <li
                    key={idx}
                    className="border border-slate-200 bg-[#F5F7FA] p-4 text-sm text-[#172033] leading-relaxed"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-slate-200 pt-10">
              <h2 className="text-2xl font-semibold text-[#0B1F3A] mb-6">
                {t.industries.relevantHeading}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {relevantDivisions.map((div) => (
                  <a
                    key={div.id}
                    href={`/services/${div.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(`/services/${div.slug}`);
                    }}
                    className="group border border-slate-200 bg-white p-5 hover:border-[#174A8B] transition-colors flex flex-col justify-between"
                  >
                    <div>
                      <p className="text-xs font-mono text-slate-500 tabular-nums mb-1.5">
                        {div.index}
                      </p>
                      <h3 className="text-base font-semibold text-[#0B1F3A] group-hover:text-[#174A8B] transition-colors mb-1.5">
                        {div.name[locale]}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">
                        {div.tagline[locale]}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#174A8B] mt-4">
                      {t.home.exploreServices}
                      <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
            <div className="border border-slate-200 bg-[#F5F7FA] p-7">
              <h3 className="text-lg font-semibold text-[#0B1F3A] mb-3">
                {t.industries.discussSector}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                {t.home.industriesDisclaimer}
              </p>
              <button
                type="button"
                onClick={() => navigate('/rfp')}
                className="w-full py-3 bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#174A8B] transition-colors mb-3 cursor-pointer"
              >
                {t.servicesPage.requestProposal}
              </button>
              <button
                type="button"
                onClick={() => navigate(`/contact?topic=${encodeURIComponent(name)}`)}
                className="w-full py-3 border border-slate-300 bg-white text-[#0B1F3A] text-sm font-medium hover:border-[#0B1F3A] transition-colors cursor-pointer"
              >
                {t.servicesPage.contactAdvisor}
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
