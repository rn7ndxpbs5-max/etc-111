import { ExternalLink, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COMPANY_PROFILE, HERO_VISUALS } from '../data/companyProfile';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { getOfficeAddress, toGoogleMapsSearchHref } from '../utils/address';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { LeadershipSection } from '../components/LeadershipSection';
import { EditableRegion } from '../components/EditableRegion';
import { Breadcrumbs } from '../components/Breadcrumbs';

export function AboutPage() {
  const { locale, t, navigate, siteSettings } = useApp();
  const { ref: aboutImgRef, revealed: aboutImgRevealed } = useScrollReveal<HTMLDivElement>({
    threshold: 0.15,
  });
  const officeAddress = getOfficeAddress(locale, siteSettings);
  const mapsSearchHref = toGoogleMapsSearchHref(officeAddress);
  const displayLegalName =
    locale === 'ar'
      ? 'المصرية للاستشارات الضريبية (ETC)'
      : 'Egyptian Tax for Consultation (ETC)';

  const establishedYear = siteSettings.establishedYear || '2009';
  const establishedBadge =
    locale === 'ar'
      ? `${siteSettings.brandName || 'ETC'} | تأسست عام ${establishedYear}`
      : `${siteSettings.brandName || 'ETC'} | Established in ${establishedYear}`;

  return (
    <div className="bg-white text-[#172033]">
      <SeoHead title={t.about.title} description={t.about.subtitle} />

      <section className="bg-[#071B34] text-white py-20 lg:py-24 border-b-2 border-[#C9A34E]/60">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <Breadcrumbs items={[{ label: t.nav.home, to: '/' }, { label: t.nav.about }]} />
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C9A34E] mb-2">{establishedBadge}</p>
          <p className="text-xs font-medium text-slate-300/90 mb-3">{displayLegalName}</p>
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
          <h2 className="text-2xl sm:text-3xl font-semibold text-[#071B34]">
            {t.about.whoWeAreHeading}
          </h2>
          {COMPANY_PROFILE.whoWeAre[locale].map((para, i) => (
            <p key={i} className="text-[15.5px] text-slate-700 leading-[1.78]">
              {para}
            </p>
          ))}
          <div className="pt-4 border-t border-slate-200">
            <h3 className="text-lg font-semibold text-[#071B34] mb-2">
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
              {locale === 'ar' ? (
                <>
                  {COMPANY_PROFILE.parentAffiliationNote.ar}{' '}
                  <bdi dir="ltr">{COMPANY_PROFILE.parentAffiliationName}</bdi>.
                </>
              ) : (
                COMPANY_PROFILE.parentAffiliationNote.en
              )}
            </p>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#071B34] text-white p-7 sm:p-8 flex items-end justify-between gap-6 border-b-2 border-[#C9A34E]">
            <div>
              <p className="text-xs font-semibold text-[#E7D5A3] tracking-wide mb-2">
                {t.home.establishedLabel}
              </p>
              <p className="text-5xl sm:text-6xl font-semibold tabular-nums tracking-[-0.03em] leading-none">
                <bdi dir="ltr">{establishedYear}</bdi>
              </p>
            </div>
            <div className="text-end">
              <p className="text-sm font-semibold text-white">{siteSettings.brandName || 'ETC'}</p>
              <p className="text-xs text-slate-300 mt-0.5">{displayLegalName}</p>
            </div>
          </div>

          <div
            ref={aboutImgRef}
            className={`img-cinematic-frame reveal-mask-image relative aspect-[1200/896] bg-[#071B34] overflow-hidden border border-slate-200 hover:border-[#C9A34E] shadow-sm hover:shadow-lg ${
              aboutImgRevealed ? 'is-revealed' : ''
            }`}
          >
            <SafeImage
              src={HERO_VISUALS.advisoryVista}
              alt={t.about.title}
              className="w-full h-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-tr from-[#071B34]/45 via-transparent to-[#C9A34E]/12 pointer-events-none"
            />
            <span
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-[#C9A34E] to-[#E7D5A3]"
            />
          </div>

          <div className="bg-[#F8FAFC] border border-slate-200 p-6 space-y-3 text-sm">
            <div>
              <p className="text-xs font-semibold text-[#C9A34E] mb-1">{t.contact.address}</p>
              <p className="flex items-start gap-2 font-medium text-[#071B34] leading-relaxed">
                <MapPin className="w-4 h-4 text-[#C9A34E] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{officeAddress}</span>
              </p>
              <a
                href={mapsSearchHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.contact.mapsSearchAria}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#102B50] hover:text-[#071B34] underline underline-offset-4 ps-6 mt-1.5"
              >
                <span>{t.contact.openInMaps}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Leadership */}
      <LeadershipSection />

      {/* Vision 2030 & Mission */}
      <section className="bg-white border-b border-slate-200 py-20">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="bg-white border border-slate-200 p-8 sm:p-10">
            <p className="text-xs font-semibold text-[#C9A34E] mb-2">
              {COMPANY_PROFILE.vision.note[locale]}
            </p>
            <h2 className="text-2xl font-semibold text-[#071B34] mb-4">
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
            <p className="text-xs font-semibold text-[#C9A34E] mb-2">
              {COMPANY_PROFILE.legalName[locale]}
            </p>
            <h2 className="text-2xl font-semibold text-[#071B34] mb-4">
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

      {/* Professional Memberships */}
      <section className="bg-[#071B34] text-white py-20">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-semibold mb-3">
              {t.about.credentialsHeading}
            </h2>
          </div>
          <ol className="divide-y divide-white/15 border-t border-b border-white/15">
            {COMPANY_PROFILE.credentials.map((cred) => (
              <li key={cred.index} className="py-5 flex items-baseline gap-5">
                <span className="text-xs font-mono font-semibold text-[#C9A34E] tabular-nums">
                  <bdi dir="ltr">{cred.index}</bdi>
                </span>
                <span className="text-base sm:text-lg text-white">{cred.label[locale]}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Four-Stage Advisory Methodology */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-20 border-b border-slate-200">
        <h2 className="text-2xl sm:text-3xl font-semibold text-[#071B34] mb-10">
          {t.about.approachHeading}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {COMPANY_PROFILE.approach.map((step) => (
            <div key={step.index} className="border-t-2 border-[#C9A34E] pt-4">
              <p className="text-xs font-mono font-semibold text-[#102B50] tabular-nums mb-2">
                <bdi dir="ltr">{step.index}</bdi>
              </p>
              <h3 className="text-base font-semibold text-[#071B34] mb-2">{step.title[locale]}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{step.description[locale]}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTAs */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-16">
        <div className="bg-[#071B34] text-white p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-t-2 border-[#C9A34E]">
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold mb-2">{t.home.rfpBannerTitle}</h2>
            <p className="text-sm text-slate-300 leading-relaxed max-w-xl">{t.home.rfpBannerBody}</p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="px-7 py-3 bg-[#C9A34E] hover:bg-[#B8923E] text-[#071B34] text-sm font-semibold transition-colors cursor-pointer"
            >
              {t.nav.contact}
            </button>
            <button
              type="button"
              onClick={() => navigate('/services')}
              className="px-6 py-3 border border-white/35 hover:border-[#C9A34E] text-white text-sm font-medium transition-colors cursor-pointer"
            >
              {t.hero.secondaryCta}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
