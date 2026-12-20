import { ExternalLink, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COMPANY_PROFILE, HERO_VISUALS } from '../data/companyProfile';
import { getOfficeAddress, toGoogleMapsSearchHref } from '../utils/address';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { LeadershipSection } from '../components/LeadershipSection';
import { EditableRegion } from '../components/EditableRegion';

export function AboutPage() {
  const { locale, t, navigate, siteSettings } = useApp();
  const officeAddress = getOfficeAddress(locale, siteSettings);
  const mapsSearchHref = toGoogleMapsSearchHref(officeAddress);
  const displayLegalName =
    locale === 'ar'
      ? siteSettings.legalNameAr || COMPANY_PROFILE.legalName.ar
      : siteSettings.legalName || COMPANY_PROFILE.legalName.en;

  const establishedYear = siteSettings.establishedYear || '2009';
  const establishedBadge =
    locale === 'ar'
      ? `${siteSettings.brandName || 'ETC'} | تأسست عام ${establishedYear}`
      : `${siteSettings.brandName || 'ETC'} | Established in ${establishedYear}`;

  return (
    <div className="bg-white text-[#172033]">
      <SeoHead title={t.about.title} description={t.about.subtitle} />

      <section className="bg-[#0B1F3A] text-white py-20 lg:py-24">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <p className="text-sm font-medium text-[#93C5FD] mb-2">
            {establishedBadge}
          </p>
          <p className="text-xs font-medium text-slate-300/90 mb-3">
            {displayLegalName}
          </p>
          <h1 className="heading-balance text-[clamp(2rem,3.8vw,3.3rem)] font-semibold leading-tight max-w-3xl mb-5">
            {t.about.title}
          </h1>
          <p className="text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed">
            {t.about.subtitle}
          </p>
        </div>
      </section>

      {/* Overview & Who We Are */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-7 space-y-6">
          <h2 className="text-2xl sm:text-3xl font-semibold text-[#0B1F3A]">
            {t.about.whoWeAreHeading}
          </h2>
          {COMPANY_PROFILE.whoWeAre[locale].map((para, i) => (
            <p key={i} className="text-[15.5px] text-slate-700 leading-[1.78]">
              {para}
            </p>
          ))}
          <div className="pt-4 border-t border-slate-200">
            <h3 className="text-lg font-semibold text-[#0B1F3A] mb-2">
              {t.about.overviewHeading}
            </h3>
            <p className="text-[15px] text-slate-700 leading-relaxed mb-3">
              <EditableRegion
                contentKey="about_overview"
                fallback={COMPANY_PROFILE.aboutUs[locale]}
                multiline
              />
            </p>
            <p className="text-sm text-slate-600 leading-relaxed">
              {COMPANY_PROFILE.parentAffiliationNote[locale]}
            </p>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#0B1F3A] text-white p-7 sm:p-8 flex items-end justify-between gap-6">
            <div>
              <p className="text-xs font-medium text-[#93C5FD] tracking-wide mb-2">
                {t.home.establishedLabel}
              </p>
              <p className="text-5xl sm:text-6xl font-semibold tabular-nums tracking-[-0.03em] leading-none">
                {establishedYear}
              </p>
            </div>
            <div className="text-end">
              <p className="text-sm font-semibold text-white">{siteSettings.brandName || 'ETC'}</p>
              <p className="text-xs text-slate-300 mt-0.5">{displayLegalName}</p>
            </div>
          </div>
          <div className="aspect-[4/3] bg-[#F5F7FA] overflow-hidden border border-slate-200">
            <SafeImage
              src={HERO_VISUALS.advisoryVista}
              alt={t.about.title}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="bg-[#F5F7FA] border border-slate-200 p-6 space-y-2.5">
            <p className="text-xs font-medium text-[#174A8B] uppercase tracking-[0.06em]">
              {t.contact.address}
            </p>
            <p className="flex items-start gap-2 text-sm font-medium text-[#0B1F3A] leading-relaxed">
              <MapPin className="w-4 h-4 text-[#174A8B] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{officeAddress}</span>
            </p>
            <a
              href={mapsSearchHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.contact.mapsSearchAria}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#174A8B] hover:text-[#0B1F3A] underline underline-offset-4 ps-6"
            >
              <span>{t.contact.openInMaps}</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </a>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            {COMPANY_PROFILE.sourceAttribution[locale]}
          </p>
        </div>
      </section>

      {/* Leadership (Owner & General Manager) */}
      <LeadershipSection />

      {/* Vision 2030 & Mission */}
      <section className="bg-white border-b border-slate-200 py-20">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="bg-white border border-slate-200 p-8 sm:p-10">
            <p className="text-xs font-medium text-[#174A8B] mb-2">
              {COMPANY_PROFILE.vision.note[locale]}
            </p>
            <h2 className="text-2xl font-semibold text-[#0B1F3A] mb-4">
              {t.about.visionHeading}
            </h2>
            <p className="text-[16px] text-slate-700 leading-relaxed">
              <EditableRegion
                contentKey="about_vision"
                fallback={COMPANY_PROFILE.vision.text[locale]}
                multiline
              />
            </p>
          </div>

          <div className="bg-white border border-slate-200 p-8 sm:p-10">
            <p className="text-xs font-medium text-[#174A8B] mb-2">
              {COMPANY_PROFILE.legalName[locale]}
            </p>
            <h2 className="text-2xl font-semibold text-[#0B1F3A] mb-4">
              {t.about.missionHeading}
            </h2>
            <p className="text-[16px] text-slate-700 leading-relaxed">
              <EditableRegion
                contentKey="about_mission"
                fallback={COMPANY_PROFILE.mission[locale]}
                multiline
              />
            </p>
          </div>
        </div>
      </section>

      {/* Why ETC */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-20">
        <h2 className="text-2xl sm:text-3xl font-semibold text-[#0B1F3A] mb-10">
          {t.about.whyHeading}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {COMPANY_PROFILE.whyEtc.map((item) => (
            <div key={item.index} className="border-t border-slate-300 pt-5">
              <p className="text-xs font-mono text-[#174A8B] tabular-nums mb-2">{item.index}</p>
              <h3 className="text-base font-semibold text-[#0B1F3A] mb-2">{item.title[locale]}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{item.description[locale]}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Credentials from PDF */}
      <section className="bg-[#0B1F3A] text-white py-20">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-semibold mb-3">
              {t.about.credentialsHeading}
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">{t.about.credentialsNote}</p>
          </div>
          <ol className="divide-y divide-white/15 border-t border-b border-white/15">
            {COMPANY_PROFILE.credentials.map((cred) => (
              <li key={cred.index} className="py-5 flex items-baseline gap-5">
                <span className="text-xs font-mono text-[#93C5FD] tabular-nums">{cred.index}</span>
                <span className="text-base sm:text-lg text-white">{cred.label[locale]}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Approach */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-20">
        <h2 className="text-2xl sm:text-3xl font-semibold text-[#0B1F3A] mb-10">
          {t.about.approachHeading}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-14">
          {COMPANY_PROFILE.approach.map((step) => (
            <div key={step.index} className="border-t border-[#174A8B] pt-4">
              <p className="text-xs font-mono text-[#2563EB] tabular-nums mb-2">{step.index}</p>
              <h3 className="text-base font-semibold text-[#0B1F3A] mb-2">{step.title[locale]}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{step.description[locale]}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => navigate('/services')}
            className="px-6 py-3 bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#174A8B] transition-colors cursor-pointer"
          >
            {t.hero.primaryCta}
          </button>
          <button
            type="button"
            onClick={() => navigate('/rfp')}
            className="px-6 py-3 border border-slate-300 text-[#0B1F3A] text-sm font-medium hover:border-[#0B1F3A] transition-colors cursor-pointer"
          >
            {t.nav.rfp}
          </button>
        </div>
      </section>
    </div>
  );
}
