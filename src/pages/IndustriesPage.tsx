import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { INDUSTRIES } from '../data/industries';
import { getDivisionById } from '../data/serviceCatalog';
import { SeoHead } from '../components/SeoHead';
import { Breadcrumbs } from '../components/Breadcrumbs';

export function IndustriesPage() {
  const { locale, t, navigate, localizeHref } = useApp();

  return (
    <div className="bg-white text-[#172033]">
      <SeoHead title={t.industries.title} description={t.industries.subtitle} />

      <section className="bg-[#071B34] text-white py-20 border-b-2 border-[#C9A34E]/60">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <Breadcrumbs items={[{ label: t.nav.home, to: '/' }, { label: t.nav.industries }]} />
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C9A34E] mb-3">{t.nav.industries}</p>
          <h1 className="heading-balance text-[clamp(2rem,3.6vw,3.2rem)] font-semibold leading-tight max-w-3xl mb-4">
            {t.industries.title}
          </h1>
          <p className="text-base text-slate-200 max-w-2xl leading-relaxed">
            {t.industries.subtitle}
          </p>
        </div>
      </section>

      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-14">
        <div className="divide-y divide-slate-200">
          {INDUSTRIES.map((ind) => (
            <article
              key={ind.id}
              id={ind.slug}
              className="py-12 scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              <div className="lg:col-span-4">
                <p className="text-xs font-mono font-semibold text-[#C9A34E] tabular-nums mb-2">
                  <bdi dir="ltr">{ind.index}</bdi>
                </p>
                <h2 className="text-2xl font-semibold text-[#071B34] mb-3">
                  <a
                    href={localizeHref(`/industries/${ind.slug}`)}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(`/industries/${ind.slug}`);
                    }}
                    className="hover:text-[#102B50] transition-colors"
                  >
                    {ind.name[locale]}
                  </a>
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed mb-5">{ind.summary[locale]}</p>
                <div className="flex flex-wrap items-center gap-5">
                  <a
                    href={localizeHref(`/industries/${ind.slug}`)}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(`/industries/${ind.slug}`);
                    }}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#071B34] hover:text-[#102B50] transition-colors"
                  >
                    <span>{t.industries.viewSector}</span>
                    <ArrowRight className="w-4 h-4 text-[#C9A34E] rtl:rotate-180" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={() => navigate(`/contact?topic=${encodeURIComponent(ind.name.en)}`)}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#102B50] hover:text-[#071B34] underline underline-offset-4 cursor-pointer"
                  >
                    <span>{t.industries.discussSector}</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-5">
                <div>
                  <h3 className="text-xs font-semibold text-slate-500 mb-3">
                    {t.industries.challengesHeading}
                  </h3>
                  <ul className="space-y-2.5 text-sm text-slate-700 leading-relaxed">
                    {ind.challenges[locale].map((ch, idx) => (
                      <li key={idx} className="flex items-baseline gap-3">
                        <span className="text-[#C9A34E] shrink-0">—</span>
                        <span>{ch}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-xs font-semibold text-slate-500 mb-2">
                    {t.industries.focusHeading}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {ind.servicesFocus[locale].join(' · ')}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-3">
                <h3 className="text-xs font-semibold text-slate-500 mb-3">
                  {t.industries.relevantHeading}
                </h3>
                <ul className="space-y-2">
                  {ind.relevantDivisionIds.map((divId) => {
                    const div = getDivisionById(divId);
                    if (!div) return null;
                    return (
                      <li key={divId}>
                        <a
                          href={localizeHref(`/services/${div.slug}`)}
                          onClick={(e) => {
                            e.preventDefault();
                            navigate(`/services/${div.slug}`);
                          }}
                          className="text-sm font-medium text-[#071B34] hover:text-[#102B50] underline underline-offset-4 decoration-[#C9A34E]/60 hover:decoration-[#C9A34E]"
                        >
                          {div.name[locale]}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
