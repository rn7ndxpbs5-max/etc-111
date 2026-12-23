import { ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { OFFICIAL_FACEBOOK_URL } from '../data/companyProfile';
import { isSafeHttpUrl } from '../utils/validation';
import { toTelHref, toWhatsAppHref, WHATSAPP_PREFILL } from '../utils/phone';
import { getOfficeAddress, toGoogleMapsSearchHref } from '../utils/address';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { FacebookIcon } from './FacebookIcon';

interface ContactCardsSectionProps {
  asHeading?: 'h1' | 'h2';
  compactTop?: boolean;
}

/**
 * Four-card official communication hub for ETC:
 * 1. Email, 2. WhatsApp, 3. Facebook, 4. Phone — plus El Agouza office bar.
 */
export function ContactCardsSection({
  asHeading = 'h2',
  compactTop = false,
}: ContactCardsSectionProps) {
  const { locale, t, siteSettings } = useApp();
  const isAr = locale === 'ar';
  const { ref: sectionRef, revealed } = useScrollReveal<HTMLElement>({ threshold: 0.06 });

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
  const prefill = WHATSAPP_PREFILL[locale];

  const numbers = [
    { key: 'primary', label: t.contact.primaryContact, display: primaryPhone },
    ...(secondaryPhone && secondaryPhone !== primaryPhone
      ? [{ key: 'secondary', label: t.contact.alternativeContact, display: secondaryPhone }]
      : []),
  ];

  const HeadingTag = asHeading;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="contact-cards-heading"
      className={`bg-[#071B34] text-white overflow-x-clip ${compactTop ? 'py-14 lg:py-16 border-b border-[#C9A34E]/35' : 'py-16 lg:py-20'}`}
    >
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className={`max-w-2xl mb-10 reveal-up ${revealed ? 'is-revealed' : ''}`}>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C9A34E] mb-2.5">
            {t.contact.verifiedDetails}
          </p>
          <HeadingTag
            id="contact-cards-heading"
            className="heading-balance text-[clamp(1.85rem,3.2vw,2.75rem)] font-semibold leading-tight text-white mb-3"
          >
            {asHeading === 'h1' ? t.contact.title : t.contact.cardsTitle}
          </HeadingTag>
          <span
            aria-hidden="true"
            className="block h-[2px] w-16 bg-[#C9A34E] mb-4 gold-rule-reveal"
          />
          <p className="text-[15.5px] text-slate-300 leading-relaxed">
            {asHeading === 'h1' ? t.contact.subtitle : t.contact.cardsSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* CARD 1: Email */}
          <div
            style={{ '--reveal-delay': '40ms' } as React.CSSProperties}
            className={`reveal-up ${revealed ? 'is-revealed' : ''} min-w-0`}
          >
            <article className="contact-channel-card h-full bg-[#102B50]/70 border border-white/12 p-6 flex flex-col justify-between min-w-0">
            <div className="min-w-0">
              <div className="w-11 h-11 bg-[#071B34] border border-[#C9A34E]/50 text-[#C9A34E] flex items-center justify-center mb-5">
                <Mail className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
              </div>
              <p className="text-xs font-semibold text-[#E7D5A3] mb-2">{t.contact.emailCard}</p>
              <p className="text-xs text-slate-300 leading-relaxed">
                {isAr
                  ? 'راسل فريقنا مباشرة عبر البريد الرسمي للشركة أو بريد الإدارة.'
                  : 'Email our team directly via our company or management address.'}
              </p>
            </div>
            <div className="mt-6 space-y-2">
              <a
                href={`mailto:${officialEmail}`}
                className="btn-contact-gold inline-flex items-center justify-between gap-2 w-full px-3.5 py-2.5 bg-[#C9A34E] hover:bg-[#B8923E] text-[#071B34] text-xs font-semibold min-h-[42px]"
              >
                <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <bdi dir="ltr" className="truncate">{officialEmail}</bdi>
              </a>
              <a
                href={`mailto:${secondaryEmail}`}
                className="btn-contact-navy inline-flex items-center justify-between gap-2 w-full px-3.5 py-2.5 bg-[#071B34] hover:bg-[#163866] border border-[#C9A34E]/45 text-[#E7D5A3] text-xs font-semibold min-h-[42px]"
              >
                <Mail className="w-3.5 h-3.5 text-[#C9A34E] shrink-0" aria-hidden="true" />
                <bdi dir="ltr" className="truncate">{secondaryEmail}</bdi>
              </a>
            </div>
            </article>
          </div>

          {/* CARD 2: WhatsApp */}
          <div
            style={{ '--reveal-delay': '110ms' } as React.CSSProperties}
            className={`reveal-up ${revealed ? 'is-revealed' : ''} min-w-0`}
          >
            <article className="contact-channel-card h-full bg-[#102B50]/70 border border-white/12 p-6 flex flex-col justify-between min-w-0">
            <div className="min-w-0">
              <div className="w-11 h-11 bg-[#071B34] border border-[#C9A34E]/50 text-[#C9A34E] flex items-center justify-center mb-5">
                <MessageCircle className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
              </div>
              <p className="text-xs font-semibold text-[#E7D5A3] mb-2">{t.contact.whatsappCard}</p>
              <p className="text-xs text-slate-300 leading-relaxed">
                {isAr
                  ? 'راسل فريقنا مباشرة عبر واتساب على أحد الرقمين الرسميين.'
                  : 'Message our team directly on WhatsApp via either official number.'}
              </p>
            </div>
            <div className="mt-6 space-y-2">
              {numbers.map((num) => (
                <a
                  key={`card-wa-${num.key}`}
                  href={toWhatsAppHref(num.display, prefill)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-contact-navy inline-flex items-center justify-between gap-2 w-full px-3.5 py-2.5 bg-[#071B34] hover:bg-[#163866] border border-[#C9A34E]/45 text-white text-xs sm:text-sm font-semibold min-h-[42px]"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <MessageCircle className="w-3.5 h-3.5 text-[#C9A34E] shrink-0" aria-hidden="true" />
                    <span>{t.contact.whatsapp}</span>
                  </span>
                  <bdi dir="ltr" className="tabular-nums text-[#E7D5A3]">
                    {num.display}
                  </bdi>
                </a>
              ))}
            </div>
            </article>
          </div>

          {/* CARD 3: Facebook */}
          <div
            style={{ '--reveal-delay': '180ms' } as React.CSSProperties}
            className={`reveal-up ${revealed ? 'is-revealed' : ''} min-w-0`}
          >
            <article className="contact-channel-card h-full bg-[#102B50]/70 border border-white/12 p-6 flex flex-col justify-between min-w-0">
            <div className="min-w-0">
              <div className="w-11 h-11 bg-[#071B34] border border-[#C9A34E]/50 text-[#C9A34E] flex items-center justify-center mb-5">
                <FacebookIcon className="w-5 h-5" />
              </div>
              <p className="text-xs font-semibold text-[#E7D5A3] mb-2">{t.contact.facebookCard}</p>
              <p className="text-xs text-slate-300 leading-relaxed">
                {t.contact.facebookDescription}
              </p>
            </div>
            <a
              href={facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.contact.facebookOpenAria}
              className="btn-contact-gold mt-6 inline-flex items-center justify-center gap-2 w-full px-4 py-3 bg-[#C9A34E] hover:bg-[#B8923E] text-[#071B34] text-sm font-semibold min-h-[44px]"
            >
              <FacebookIcon className="w-4 h-4 shrink-0" />
              <span>{t.contact.facebook}</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </a>
            </article>
          </div>

          {/* CARD 4: Phone */}
          <div
            style={{ '--reveal-delay': '250ms' } as React.CSSProperties}
            className={`reveal-up ${revealed ? 'is-revealed' : ''} min-w-0`}
          >
            <article className="contact-channel-card h-full bg-[#102B50]/70 border border-white/12 p-6 flex flex-col justify-between min-w-0">
            <div className="min-w-0">
              <div className="w-11 h-11 bg-[#071B34] border border-[#C9A34E]/50 text-[#C9A34E] flex items-center justify-center mb-5">
                <Phone className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
              </div>
              <p className="text-xs font-semibold text-[#E7D5A3] mb-2">{t.contact.phoneCard}</p>
              <p className="text-xs text-slate-300 leading-relaxed">
                {isAr
                  ? 'اتصل بنا مباشرة على أحد خطي المكتب الرسميين.'
                  : 'Speak with our office directly on either official line.'}
              </p>
            </div>
            <div className="mt-6 space-y-2">
              {numbers.map((num) => (
                <a
                  key={`card-tel-${num.key}`}
                  href={toTelHref(num.display)}
                  className="btn-contact-navy inline-flex items-center justify-between gap-2 w-full px-3.5 py-2.5 bg-[#071B34] hover:bg-[#163866] border border-[#C9A34E]/45 text-white text-xs sm:text-sm font-semibold min-h-[42px]"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#C9A34E] shrink-0" aria-hidden="true" />
                    <span>{t.contact.callNow}</span>
                  </span>
                  <bdi dir="ltr" className="tabular-nums text-[#E7D5A3]">
                    {num.display}
                  </bdi>
                </a>
              ))}
            </div>
            </article>
          </div>
        </div>

        {/* Official Office Address Bar */}
        <div className="mt-6 bg-[#102B50]/45 border border-white/12 px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 bg-[#071B34] border border-[#C9A34E]/45 text-[#C9A34E] flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#E7D5A3] mb-1">{t.contact.address}</p>
              <p className="text-sm sm:text-[15px] font-medium text-white leading-relaxed">
                {officeAddress}
              </p>
            </div>
          </div>
          <a
            href={mapsSearchHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t.contact.mapsSearchAria}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 border border-white/25 hover:border-[#C9A34E] hover:bg-white/5 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[42px]"
          >
            <span>{t.contact.openInMaps}</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
