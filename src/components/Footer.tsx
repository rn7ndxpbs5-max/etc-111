import { ExternalLink, Globe, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SERVICE_DIVISIONS } from '../data/serviceCatalog';
import { BrandMark } from './BrandMark';
import { isSafeHttpUrl } from '../utils/validation';
import { toTelHref, toWhatsAppHref, WHATSAPP_PREFILL } from '../utils/phone';
import { getOfficeAddress, toGoogleMapsSearchHref } from '../utils/address';
import { EditableRegion } from './EditableRegion';

export function Footer() {
  const { locale, t, navigate, toggleLocale, siteSettings } = useApp();
  const year = new Date().getFullYear();
  const officeAddress = getOfficeAddress(locale, siteSettings);
  const mapsSearchHref = toGoogleMapsSearchHref(officeAddress);

  return (
    <footer className="bg-[#0B1F3A] text-slate-200 border-t border-white/10">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 pt-16 pb-24 sm:pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          <div className="lg:col-span-4 space-y-5">
            <a
              href="/"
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
            <button
              type="button"
              onClick={toggleLocale}
              className="inline-flex items-center gap-2 text-xs font-medium text-white border border-white/25 px-3.5 py-2 hover:bg-white/10 transition-colors cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{t.nav.languageSwitch}</span>
            </button>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold text-white mb-4">{t.footer.servicesHeading}</h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              {SERVICE_DIVISIONS.slice(0, 6).map((div) => (
                <li key={div.id}>
                  <a
                    href={`/services/${div.slug}`}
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
                  href="/services"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/services');
                  }}
                  className="text-[#93C5FD] hover:text-white font-medium transition-colors"
                >
                  {t.footer.viewAllServices}
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold text-white mb-4">{t.footer.companyHeading}</h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <a href="/about" onClick={(e) => { e.preventDefault(); navigate('/about'); }} className="hover:text-white">
                  {t.nav.about}
                </a>
              </li>
              <li>
                <a href="/industries" onClick={(e) => { e.preventDefault(); navigate('/industries'); }} className="hover:text-white">
                  {t.nav.industries}
                </a>
              </li>
              <li>
                <a href="/insights" onClick={(e) => { e.preventDefault(); navigate('/insights'); }} className="hover:text-white">
                  {t.nav.insights}
                </a>
              </li>
              <li>
                <a href="/careers" onClick={(e) => { e.preventDefault(); navigate('/careers'); }} className="hover:text-white">
                  {t.nav.careers}
                </a>
              </li>
              <li>
                <a href="/rfp" onClick={(e) => { e.preventDefault(); navigate('/rfp'); }} className="hover:text-white">
                  {t.nav.rfp}
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-2.5 text-sm text-slate-300">
            <h3 className="text-sm font-semibold text-white mb-4">{t.contact.contactUsLabel}</h3>
            <p className="text-white font-medium">
              {locale === 'ar'
                ? siteSettings.legalNameAr || 'المصرية للاستشارات'
                : siteSettings.legalName || 'Egyptian For Consultations'}
            </p>
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <a
                href={toTelHref(siteSettings.primaryPhone || siteSettings.phone || '01004549800')}
                dir="ltr"
                className="hover:text-white tabular-nums inline-block underline underline-offset-4"
              >
                {siteSettings.primaryPhone || siteSettings.phone || '01004549800'}
              </a>
              <a
                href={toWhatsAppHref(siteSettings.primaryPhone || siteSettings.phone || '01004549800', WHATSAPP_PREFILL[locale])}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium text-[#86EFAC] hover:text-white underline underline-offset-4"
              >
                {t.contact.whatsapp}
              </a>
            </p>
            {siteSettings.secondaryPhone && (
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <a
                  href={toTelHref(siteSettings.secondaryPhone)}
                  dir="ltr"
                  className="hover:text-white tabular-nums inline-block underline underline-offset-4"
                >
                  {siteSettings.secondaryPhone}
                </a>
                <a
                  href={toWhatsAppHref(siteSettings.secondaryPhone, WHATSAPP_PREFILL[locale])}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-medium text-[#86EFAC] hover:text-white underline underline-offset-4"
                >
                  {t.contact.whatsapp}
                </a>
              </p>
            )}
            <p className="pt-1 space-y-1">
              <span className="text-slate-400 text-xs block mb-0.5">{t.contact.officialEmail}</span>
              <a
                href={`mailto:${siteSettings.officialEmail}`}
                dir="ltr"
                className="hover:text-white underline underline-offset-4 block"
              >
                {siteSettings.officialEmail}
              </a>
              {(siteSettings.secondaryEmail || 'mohamed@etc-et.com') && (
                <a
                  href={`mailto:${siteSettings.secondaryEmail || 'mohamed@etc-et.com'}`}
                  dir="ltr"
                  className="hover:text-white underline underline-offset-4 block"
                >
                  {siteSettings.secondaryEmail || 'mohamed@etc-et.com'}
                </a>
              )}
            </p>
            <div className="pt-2 space-y-1.5">
              <span className="text-slate-400 text-xs block">{t.contact.address}</span>
              <p className="flex items-start gap-2 text-slate-200 leading-relaxed">
                <MapPin className="w-4 h-4 text-[#93C5FD] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{officeAddress}</span>
              </p>
              <a
                href={mapsSearchHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.contact.mapsSearchAria}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#93C5FD] hover:text-white underline underline-offset-4 ps-6"
              >
                <span>{t.contact.openInMaps}</span>
                <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
              </a>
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
            <p className="text-xs text-slate-400 pt-2 leading-relaxed">{t.footer.verifiedOnly}</p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {year} {siteSettings.brandName} (
            {locale === 'ar'
              ? siteSettings.legalNameAr || 'المصرية للاستشارات'
              : siteSettings.legalName || 'Egyptian For Consultations'}
            ). {t.footer.rights}
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <a href="/privacy" onClick={(e) => { e.preventDefault(); navigate('/privacy'); }} className="hover:text-white">
              {t.footer.privacy}
            </a>
            <a href="/terms" onClick={(e) => { e.preventDefault(); navigate('/terms'); }} className="hover:text-white">
              {t.footer.terms}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
