import { ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatEgyptPhoneIntl, toTelHref, toWhatsAppHref, WHATSAPP_PREFILL } from '../utils/phone';
import { getOfficeAddress, toGoogleMapsSearchHref } from '../utils/address';

interface ContactCardsSectionProps {
  asHeading?: 'h1' | 'h2';
  compactTop?: boolean;
}

/**
 * Premium deep-navy Contact Us band featuring clickable action cards
 * driven strictly from centralized siteSettings (both mobile numbers with
 * Call Now + WhatsApp actions, plus both official email addresses).
 */
export function ContactCardsSection({
  asHeading = 'h2',
  compactTop = false,
}: ContactCardsSectionProps) {
  const { locale, t, siteSettings } = useApp();

  const primaryPhone = siteSettings.primaryPhone || siteSettings.phone || '01004549800';
  const secondaryPhone = siteSettings.secondaryPhone || '01027766844';
  const officialEmail = siteSettings.officialEmail || 'etc@etc-et.com';
  const secondaryEmail = siteSettings.secondaryEmail || 'mohamed@etc-et.com';
  const officeAddress = getOfficeAddress(locale, siteSettings);
  const mapsSearchHref = toGoogleMapsSearchHref(officeAddress);
  const prefill = WHATSAPP_PREFILL[locale];
  const entitySub =
    locale === 'ar'
      ? siteSettings.legalNameAr || 'المصرية للاستشارات'
      : siteSettings.legalName || 'Egyptian For Consultations';

  const cards = [
    {
      key: 'primary',
      icon: Phone,
      label: t.contact.primaryContact,
      value: primaryPhone,
      subValue: formatEgyptPhoneIntl(primaryPhone),
      href: toTelHref(primaryPhone),
      whatsappHref: toWhatsAppHref(primaryPhone, prefill),
      cta: t.contact.callNow,
      isEmail: false,
    },
    {
      key: 'alternative',
      icon: Phone,
      label: t.contact.alternativeContact,
      value: secondaryPhone,
      subValue: formatEgyptPhoneIntl(secondaryPhone),
      href: toTelHref(secondaryPhone),
      whatsappHref: toWhatsAppHref(secondaryPhone, prefill),
      cta: t.contact.callNow,
      isEmail: false,
    },
    {
      key: 'email',
      icon: Mail,
      label: t.contact.emailCard,
      value: officialEmail,
      subValue: entitySub,
      href: `mailto:${officialEmail}`,
      whatsappHref: '',
      cta: t.contact.sendEmail,
      isEmail: true,
    },
    ...(secondaryEmail
      ? [
          {
            key: 'direct-email',
            icon: Mail,
            label: t.contact.directEmailCard,
            value: secondaryEmail,
            subValue: entitySub,
            href: `mailto:${secondaryEmail}`,
            whatsappHref: '',
            cta: t.contact.sendEmail,
            isEmail: true,
          },
        ]
      : []),
  ];

  const HeadingTag = asHeading;

  return (
    <section
      aria-labelledby="contact-cards-heading"
      className={`bg-[#0B1F3A] text-white ${compactTop ? 'py-16 lg:py-20' : 'py-20 lg:py-24'}`}
    >
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="max-w-2xl mb-12">
          <p className="text-sm font-medium text-[#93C5FD] mb-2.5">{t.contact.contactUsLabel}</p>
          <HeadingTag
            id="contact-cards-heading"
            className="heading-balance text-[clamp(1.85rem,3.2vw,2.75rem)] font-semibold leading-tight text-white mb-4"
          >
            {t.contact.cardsTitle}
          </HeadingTag>
          <p className="text-[15.5px] text-slate-300 leading-relaxed">
            {t.contact.cardsSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <article
                key={card.key}
                className="bg-white/[0.04] border border-white/15 hover:border-[#60A5FA]/70 transition-colors p-6 sm:p-7 flex flex-col justify-between min-w-0"
              >
                <div className="min-w-0">
                  <div className="w-11 h-11 bg-[#174A8B]/40 border border-[#60A5FA]/40 text-[#93C5FD] flex items-center justify-center mb-5">
                    <Icon className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#93C5FD] mb-2">
                    {card.label}
                  </p>
                  <p
                    dir="ltr"
                    className={`font-semibold text-white tabular-nums ${
                      card.isEmail
                        ? 'text-[17px] sm:text-[18px] break-all'
                        : 'text-xl sm:text-2xl'
                    } ${locale === 'ar' ? 'text-end' : 'text-start'}`}
                  >
                    {card.value}
                  </p>
                  <p
                    dir={card.isEmail ? undefined : 'ltr'}
                    className={`text-xs text-slate-300 mt-1.5 tabular-nums ${
                      locale === 'ar' && !card.isEmail ? 'text-end' : 'text-start'
                    }`}
                  >
                    {card.subValue}
                  </p>
                </div>

                {card.isEmail ? (
                  <a
                    href={card.href}
                    className="mt-7 inline-flex items-center justify-center gap-2 w-full px-4 py-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors min-h-[46px]"
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{card.cta}</span>
                  </a>
                ) : (
                  <div className="mt-7 grid grid-cols-2 gap-2.5">
                    <a
                      href={card.href}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-semibold transition-colors min-h-[46px] whitespace-nowrap"
                    >
                      <Phone className="w-4 h-4 shrink-0" />
                      <span>{card.cta}</span>
                    </a>
                    <a
                      href={card.whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-3 bg-[#15803D] hover:bg-[#166534] text-white text-xs sm:text-sm font-semibold transition-colors min-h-[46px] whitespace-nowrap"
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" />
                      <span>{t.contact.whatsapp}</span>
                    </a>
                  </div>
                )}
              </article>
            );
          })}
        </div>

        <div className="mt-6 bg-white/[0.04] border border-white/15 px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 bg-[#174A8B]/40 border border-[#60A5FA]/40 text-[#93C5FD] flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#93C5FD] mb-1">
                {t.contact.address}
              </p>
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
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 border border-white/25 hover:border-[#60A5FA] hover:bg-white/10 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[42px]"
          >
            <span>{t.contact.openInMaps}</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
