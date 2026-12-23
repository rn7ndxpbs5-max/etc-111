import { ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { OFFICIAL_FACEBOOK_URL } from '../data/companyProfile';
import { isSafeHttpUrl } from '../utils/validation';
import { toTelHref, toWhatsAppHref, WHATSAPP_PREFILL } from '../utils/phone';
import { getOfficeAddress, toGoogleMapsSearchHref } from '../utils/address';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { ContactCardsSection } from '../components/ContactCardsSection';
import { DirectContactButtons } from '../components/DirectContactButtons';
import { FacebookIcon } from '../components/FacebookIcon';
import { SeoHead } from '../components/SeoHead';
import { Breadcrumbs } from '../components/Breadcrumbs';

export function ContactPage() {
  const { locale, t, siteSettings } = useApp();
  const isAr = locale === 'ar';
  const { ref: detailsRef, revealed: detailsRevealed } = useScrollReveal<HTMLElement>({
    threshold: 0.12,
  });

  const primaryPhone = siteSettings.primaryPhone || siteSettings.phone || '01004549800';
  const secondaryPhone = siteSettings.secondaryPhone || '01027766844';
  const officialEmail = siteSettings.officialEmail || 'etc@etc-et.com';
  const secondaryEmail = siteSettings.secondaryEmail || 'mohamed@etc-et.com';
  const facebookUrl =
    siteSettings.facebookUrl && isSafeHttpUrl(siteSettings.facebookUrl)
      ? siteSettings.facebookUrl
      : OFFICIAL_FACEBOOK_URL;
  const officeAddress = getOfficeAddress(locale, siteSettings);
  const mapsSearchHref = toGoogleMapsSearchHref(officeAddress);
  const companyName = isAr
    ? 'المصرية للاستشارات الضريبية (ETC)'
    : 'Egyptian Tax for Consultation (ETC)';

  return (
    <div className="bg-white text-[#172033]">
      <SeoHead title={t.contact.title} description={t.contact.subtitle} />

      {/* Breadcrumb strip */}
      <div className="bg-[#071B34] border-b border-white/5 pt-6">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <Breadcrumbs
            items={[{ label: t.nav.home, to: '/' }, { label: t.nav.contact }]}
            className="!mb-0"
          />
        </div>
      </div>

      {/* 1. Primary Four-Card Direct Contact Hub (Email, WhatsApp, Facebook, Phone + Address) */}
      <ContactCardsSection asHeading="h1" compactTop />

      {/* 2. Balanced Giza Office & Official Directory Section */}
      <section
        ref={detailsRef}
        className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-20 overflow-x-clip"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left column: Office overview & direct action buttons */}
          <div className={`lg:col-span-5 space-y-6 reveal-up ${detailsRevealed ? 'is-revealed' : ''}`}>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C9A34E] mb-2">
                {isAr ? 'مكتب الجيزة' : 'Giza Office'}
              </p>
              <h2 className="heading-balance text-2xl sm:text-3xl font-semibold text-[#071B34] leading-tight mb-3">
                {isAr ? 'يسعدنا تواصلك معنا' : 'Speak with Our Team'}
              </h2>
              <span
                aria-hidden="true"
                className="block h-[2px] w-16 bg-[#C9A34E] mb-4 gold-rule-reveal"
              />
              <p className="text-[15px] text-slate-600 leading-relaxed">
                {isAr
                  ? `تواصل مباشرة مع فريق ${companyName} عبر البريد الإلكتروني أو الهاتف أو واتساب أو صفحتنا الرسمية على فيسبوك.`
                  : `Reach the ${companyName} team directly via email, phone, WhatsApp, or our official Facebook page.`}
              </p>
            </div>

            <DirectContactButtons compact />

            <div className="bg-[#071B34] text-white p-6 border-t-2 border-[#C9A34E] space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-[#102B50] border border-[#C9A34E]/50 text-[#C9A34E] flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#E7D5A3] mb-1">{t.contact.address}</p>
                  <p className="text-sm font-medium text-white leading-relaxed">{officeAddress}</p>
                </div>
              </div>
              <a
                href={mapsSearchHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.contact.mapsSearchAria}
                className="btn-contact-gold inline-flex items-center justify-center gap-2 w-full sm:w-auto px-5 py-2.5 bg-[#C9A34E] hover:bg-[#B8923E] text-[#071B34] text-xs font-semibold mt-1"
              >
                <span>{t.contact.openInMaps}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Right column: Full structured direct directory card */}
          <div
            style={{ '--reveal-delay': '120ms' } as React.CSSProperties}
            className={`lg:col-span-7 bg-[#F8FAFC] border border-slate-200 p-7 sm:p-9 reveal-slide-side ${
              detailsRevealed ? 'is-revealed' : ''
            }`}
          >
            <div className="border-b border-slate-200 pb-4 mb-6 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-semibold text-[#071B34]">
                {isAr ? 'قنوات التواصل الرسمية' : 'Official Contact Directory'}
              </h2>
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#C9A34E]">
                {siteSettings.brandName || 'ETC'}
              </span>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              {/* Official Emails */}
              <div className="bg-white border border-slate-200 hover:border-[#C9A34E]/75 transition-colors p-5 space-y-3 sm:col-span-2">
                <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#C9A34E]">
                  <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t.contact.officialEmail}</span>
                </dt>
                <dd className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <a
                    href={`mailto:${officialEmail}`}
                    className="btn-contact-gold inline-flex items-center justify-between gap-2 px-4 py-3 bg-[#C9A34E] hover:bg-[#B8923E] text-[#071B34] text-xs sm:text-sm font-semibold min-h-[44px]"
                  >
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <bdi dir="ltr" className="truncate">{officialEmail}</bdi>
                    </span>
                  </a>
                  <a
                    href={`mailto:${secondaryEmail}`}
                    className="btn-contact-navy inline-flex items-center justify-between gap-2 px-4 py-3 bg-[#071B34] hover:bg-[#102B50] border border-[#071B34] text-[#E7D5A3] text-xs sm:text-sm font-semibold min-h-[44px]"
                  >
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <Mail className="w-4 h-4 text-[#C9A34E] shrink-0" aria-hidden="true" />
                      <bdi dir="ltr" className="truncate">{secondaryEmail}</bdi>
                    </span>
                  </a>
                </dd>
              </div>

              {/* Primary Phone & WhatsApp */}
              <div className="bg-white border border-slate-200 hover:border-[#C9A34E]/75 transition-colors p-5 space-y-3">
                <dt className="text-xs font-semibold uppercase tracking-wide text-[#C9A34E]">
                  {t.contact.primaryContact}
                </dt>
                <dd className="space-y-2.5">
                  <a
                    href={toTelHref(primaryPhone)}
                    className="flex items-center gap-2 text-base font-semibold text-[#071B34] hover:text-[#102B50] tabular-nums"
                  >
                    <Phone className="w-4 h-4 text-[#C9A34E] shrink-0" aria-hidden="true" />
                    <bdi dir="ltr">{primaryPhone}</bdi>
                  </a>
                  <a
                    href={toWhatsAppHref(primaryPhone, WHATSAPP_PREFILL[locale])}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-contact-navy inline-flex items-center justify-center gap-2 w-full px-3.5 py-2 bg-[#071B34] hover:bg-[#102B50] border border-[#071B34] text-white text-xs font-semibold min-h-[40px]"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-[#C9A34E] shrink-0" aria-hidden="true" />
                    <span>{t.contact.whatsapp}</span>
                  </a>
                </dd>
              </div>

              {/* Secondary Phone & WhatsApp */}
              {secondaryPhone && secondaryPhone !== primaryPhone && (
                <div className="bg-white border border-slate-200 hover:border-[#C9A34E]/75 transition-colors p-5 space-y-3">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-[#C9A34E]">
                    {t.contact.alternativeContact}
                  </dt>
                  <dd className="space-y-2.5">
                    <a
                      href={toTelHref(secondaryPhone)}
                      className="flex items-center gap-2 text-base font-semibold text-[#071B34] hover:text-[#102B50] tabular-nums"
                    >
                      <Phone className="w-4 h-4 text-[#C9A34E] shrink-0" aria-hidden="true" />
                      <bdi dir="ltr">{secondaryPhone}</bdi>
                    </a>
                    <a
                      href={toWhatsAppHref(secondaryPhone, WHATSAPP_PREFILL[locale])}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-contact-navy inline-flex items-center justify-center gap-2 w-full px-3.5 py-2 bg-[#071B34] hover:bg-[#102B50] border border-[#071B34] text-white text-xs font-semibold min-h-[40px]"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-[#C9A34E] shrink-0" aria-hidden="true" />
                      <span>{t.contact.whatsapp}</span>
                    </a>
                  </dd>
                </div>
              )}

              {/* Facebook Official Page */}
              <div className="bg-white border border-slate-200 hover:border-[#C9A34E]/75 transition-colors p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:col-span-2">
                <div className="space-y-1">
                  <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#C9A34E]">
                    <FacebookIcon className="w-4 h-4 shrink-0" />
                    <span>{t.contact.facebookCard}</span>
                  </dt>
                  <dd className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {t.contact.facebookDescription}
                  </dd>
                </div>
                <a
                  href={facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t.contact.facebookOpenAria}
                  className="btn-contact-gold inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#C9A34E] hover:bg-[#B8923E] text-[#071B34] text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 min-h-[42px]"
                >
                  <FacebookIcon className="w-4 h-4 shrink-0" />
                  <span>{t.contact.facebookCta}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </dl>
          </div>
        </div>
      </section>
    </div>
  );
}
