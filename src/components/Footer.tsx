import { ExternalLink, Globe, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { OFFICIAL_FACEBOOK_URL } from '../data/companyProfile';
import { SERVICE_DIVISIONS } from '../data/serviceCatalog';
import { BrandMark } from './BrandMark';
import { DirectContactButtons } from './DirectContactButtons';
import { FacebookIcon } from './FacebookIcon';
import { isSafeHttpUrl } from '../utils/validation';
import { toTelHref, toWhatsAppHref, WHATSAPP_PREFILL } from '../utils/phone';
import { getOfficeAddress, toGoogleMapsSearchHref } from '../utils/address';
import { EditableRegion } from './EditableRegion';

export function Footer() {
  const { locale, t, localizeHref, navigate, setLocale, siteSettings } = useApp();
  const year = new Date().getFullYear();
  const officeAddress = getOfficeAddress(locale, siteSettings);
  const mapsSearchHref = toGoogleMapsSearchHref(officeAddress);
  const primaryPhone = siteSettings.primaryPhone || siteSettings.phone || '01004549800';
  const secondaryPhone = siteSettings.secondaryPhone || '01027766844';
  const officialEmail = siteSettings.officialEmail || 'etc@etc-et.com';
  const secondaryEmail = siteSettings.secondaryEmail || 'mohamed@etc-et.com';
  const facebookUrl =
    siteSettings.facebookUrl && isSafeHttpUrl(siteSettings.facebookUrl)
      ? siteSettings.facebookUrl
      : OFFICIAL_FACEBOOK_URL;
  const rawEnglishName = (siteSettings.legalName || '').trim();
  const normalizedEnglishName =
    !rawEnglishName || /Egyptian Tax Consultants|Egyptian For Consultations/i.test(rawEnglishName)
      ? 'Egyptian Tax for Consultation (ETC)'
      : rawEnglishName;
  const firmName =
    locale === 'ar'
      ? siteSettings.legalNameAr || 'المصرية للاستشارات الضريبية (ETC)'
      : normalizedEnglishName;

  return (
    <footer className="bg-[#071B34] text-slate-200 border-t border-[#C9A34E]/35">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 pt-16 pb-24 sm:pb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          <div className="lg:col-span-4 space-y-5">
            <a
              href={localizeHref('/')}
              onClick={(e) => {
                e.preventDefault();
                navigate('/');
              }}
              className="inline-block"
            >
              <BrandMark inverted />
            </a>
            <p className="text-sm text-slate-300 leading-relaxed max-w-sm">
              <EditableRegion
                contentKey="footer_description"
                fallback={t.footer.description}
                multiline
              />
            </p>
            <div
              role="group"
              aria-label={locale === 'ar' ? 'اختيار اللغة' : 'Language selector'}
              className="inline-flex items-center border border-white/25 bg-[#102B50]/60 p-0.5"
            >
              <Globe className="w-3.5 h-3.5 text-[#C9A34E] mx-2 shrink-0" aria-hidden="true" />
              <button
                type="button"
                onClick={() => setLocale('en')}
                aria-pressed={locale === 'en'}
                className={`px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  locale === 'en' ? 'bg-[#C9A34E] text-[#071B34]' : 'text-slate-200 hover:text-white'
                }`}
              >
                EN
              </button>
              <span aria-hidden="true" className="text-white/30 text-xs px-0.5 select-none">
                |
              </span>
              <button
                type="button"
                onClick={() => setLocale('ar')}
                aria-pressed={locale === 'ar'}
                className={`px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  locale === 'ar' ? 'bg-[#C9A34E] text-[#071B34]' : 'text-slate-200 hover:text-white'
                }`}
              >
                العربية
              </button>
            </div>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A34E] mb-4">
              {t.footer.servicesHeading}
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              {SERVICE_DIVISIONS.slice(0, 6).map((div) => (
                <li key={div.id}>
                  <a
                    href={localizeHref(`/services/${div.slug}`)}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(`/services/${div.slug}`);
                    }}
                    className="hover:text-white transition-colors"
                  >
                    {div.name[locale]}
                  </a>
                </li>
              ))}
              <li className="pt-1">
                <a
                  href={localizeHref('/services')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/services');
                  }}
                  className="text-[#C9A34E] hover:text-white font-medium transition-colors"
                >
                  {t.footer.viewAllServices}
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A34E] mb-4">
              {t.footer.companyHeading}
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <a href={localizeHref('/about')} onClick={(e) => { e.preventDefault(); navigate('/about'); }} className="hover:text-white">
                  {t.nav.about}
                </a>
              </li>
              <li>
                <a href={localizeHref('/services')} onClick={(e) => { e.preventDefault(); navigate('/services'); }} className="hover:text-white">
                  {t.nav.services}
                </a>
              </li>
              <li>
                <a href={localizeHref('/industries')} onClick={(e) => { e.preventDefault(); navigate('/industries'); }} className="hover:text-white">
                  {t.nav.industries}
                </a>
              </li>
              <li>
                <a href={localizeHref('/why-etc')} onClick={(e) => { e.preventDefault(); navigate('/why-etc'); }} className="hover:text-white">
                  {t.nav.whyEtc}
                </a>
              </li>
              <li>
                <a href={localizeHref('/our-partners')} onClick={(e) => { e.preventDefault(); navigate('/our-partners'); }} className="hover:text-white">
                  {t.nav.partners}
                </a>
              </li>
              <li>
                <a href={localizeHref('/resources')} onClick={(e) => { e.preventDefault(); navigate('/resources'); }} className="hover:text-white">
                  {t.nav.resources}
                </a>
              </li>
              <li>
                <a href={localizeHref('/resources/tax-knowledge')} onClick={(e) => { e.preventDefault(); navigate('/resources/tax-knowledge'); }} className="hover:text-white text-xs text-slate-400">
                  {locale === 'ar' ? 'المركز المعرفي الضريبي' : 'Tax Knowledge'}
                </a>
              </li>
              <li>
                <a href={localizeHref('/resources/tax-guides')} onClick={(e) => { e.preventDefault(); navigate('/resources/tax-guides'); }} className="hover:text-white text-xs text-slate-400">
                  {locale === 'ar' ? 'الأدلة الضريبية' : 'Tax Guides'}
                </a>
              </li>
              <li>
                <a href={localizeHref('/resources/business-compliance')} onClick={(e) => { e.preventDefault(); navigate('/resources/business-compliance'); }} className="hover:text-white text-xs text-slate-400">
                  {locale === 'ar' ? 'الامتثال الضريبي' : 'Business Compliance'}
                </a>
              </li>
              <li>
                <a href={localizeHref('/resources/faqs')} onClick={(e) => { e.preventDefault(); navigate('/resources/faqs'); }} className="hover:text-white text-xs text-slate-400">
                  {locale === 'ar' ? 'الأسئلة الشائعة' : 'FAQs'}
                </a>
              </li>
              <li>
                <a href={localizeHref('/contact')} onClick={(e) => { e.preventDefault(); navigate('/contact'); }} className="text-[#C9A34E] hover:text-white font-medium">
                  {t.nav.contact}
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3 text-sm text-slate-300">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A34E] mb-4">
              {t.footer.contactHeading}
            </h3>
            <p className="text-white font-medium">{firmName}</p>
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <a
                href={toTelHref(primaryPhone)}
                className="hover:text-white tabular-nums inline-block underline underline-offset-4"
              >
                <bdi dir="ltr">{primaryPhone}</bdi>
              </a>
              <a
                href={toWhatsAppHref(primaryPhone, WHATSAPP_PREFILL[locale])}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium text-[#E7D5A3] hover:text-white underline underline-offset-4"
              >
                {t.contact.whatsapp}
              </a>
            </p>
            {secondaryPhone && (
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <a
                  href={toTelHref(secondaryPhone)}
                  className="hover:text-white tabular-nums inline-block underline underline-offset-4"
                >
                  <bdi dir="ltr">{secondaryPhone}</bdi>
                </a>
                <a
                  href={toWhatsAppHref(secondaryPhone, WHATSAPP_PREFILL[locale])}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-medium text-[#E7D5A3] hover:text-white underline underline-offset-4"
                >
                  {t.contact.whatsapp}
                </a>
              </p>
            )}
            <div className="pt-0.5 space-y-1.5">
              <a
                href={`mailto:${officialEmail}`}
                className="hover:text-white underline underline-offset-4 block break-all"
              >
                <bdi dir="ltr">{officialEmail}</bdi>
              </a>
              <a
                href={`mailto:${secondaryEmail}`}
                className="hover:text-white underline underline-offset-4 block break-all text-slate-200"
              >
                <bdi dir="ltr">{secondaryEmail}</bdi>
              </a>
            </div>
            <p>
              <a
                href={facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.contact.facebookOpenAria}
                className="inline-flex items-center gap-1.5 text-[#E7D5A3] hover:text-white underline underline-offset-4"
              >
                <FacebookIcon className="w-3.5 h-3.5 shrink-0" />
                <span>{t.contact.facebook}</span>
                <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
              </a>
            </p>
            <div className="pt-1.5 space-y-1.5">
              <p className="flex items-start gap-2 text-slate-200 leading-relaxed">
                <MapPin className="w-4 h-4 text-[#C9A34E] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{officeAddress}</span>
              </p>
              <a
                href={mapsSearchHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.contact.mapsSearchAria}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C9A34E] hover:text-white underline underline-offset-4 ps-6"
              >
                <span>{t.contact.openInMaps}</span>
                <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
              </a>
            </div>
            <div className="pt-2">
              <DirectContactButtons compact dark />
            </div>
            {siteSettings.linkedInUrl && isSafeHttpUrl(siteSettings.linkedInUrl) && (
              <p className="pt-1">
                <a
                  href={siteSettings.linkedInUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white underline underline-offset-4"
                >
                  LinkedIn
                </a>
              </p>
            )}
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {year} {firmName}. {t.footer.rights}
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <a href={localizeHref('/privacy')} onClick={(e) => { e.preventDefault(); navigate('/privacy'); }} className="hover:text-white">
              {t.footer.privacy}
            </a>
            <a href={localizeHref('/terms')} onClick={(e) => { e.preventDefault(); navigate('/terms'); }} className="hover:text-white">
              {t.footer.terms}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
