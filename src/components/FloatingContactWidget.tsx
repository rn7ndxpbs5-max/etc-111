import { useEffect, useId, useRef, useState } from 'react';
import { ArrowUpRight, ExternalLink, Mail, MessageCircle, Phone, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { OFFICIAL_FACEBOOK_URL } from '../data/companyProfile';
import { isSafeHttpUrl } from '../utils/validation';
import { toTelHref, toWhatsAppHref, WHATSAPP_PREFILL } from '../utils/phone';
import { FacebookIcon } from './FacebookIcon';

/**
 * Premium four-channel floating contact menu visible across all public pages.
 * Anchored bottom-right in English (LTR) and bottom-left in Arabic (RTL).
 * Includes Email, WhatsApp (both official numbers), Facebook, and Phone
 * (both official numbers), plus a shortcut to the Contact Us form.
 */
export function FloatingContactWidget() {
  const { locale, t, siteSettings, routePath, navigate } = useApp();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const primaryPhone = siteSettings.primaryPhone || siteSettings.phone || '01004549800';
  const secondaryPhone = siteSettings.secondaryPhone || '01027766844';
  const officialEmail = siteSettings.officialEmail || 'etc@etc-et.com';
  const secondaryEmail = siteSettings.secondaryEmail || 'mohamed@etc-et.com';
  const facebookUrl =
    siteSettings.facebookUrl && isSafeHttpUrl(siteSettings.facebookUrl)
      ? siteSettings.facebookUrl
      : OFFICIAL_FACEBOOK_URL;
  const prefill = WHATSAPP_PREFILL[locale];

  const isRtl = locale === 'ar';
  const numbers = [
    { key: 'primary', label: t.contact.primaryContact, display: primaryPhone },
    ...(secondaryPhone && secondaryPhone !== primaryPhone
      ? [{ key: 'secondary', label: t.contact.alternativeContact, display: secondaryPhone }]
      : []),
  ];

  useEffect(() => {
    setOpen(false);
  }, [routePath]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onOutside = (event: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('touchstart', onOutside, { passive: true });
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('touchstart', onOutside);
    };
  }, [open]);

  return (
    <div
      ref={containerRef}
      className={`fixed bottom-4 sm:bottom-6 z-40 flex flex-col ${
        isRtl ? 'left-4 sm:left-6 items-start' : 'right-4 sm:right-6 items-end'
      }`}
    >
      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-modal="false"
          aria-label={t.contact.floatingTitle}
          className="mb-3 w-[min(calc(100vw-2rem),312px)] max-h-[calc(100vh-7rem)] overflow-y-auto bg-[#071B34] border border-[#C9A34E]/60 shadow-2xl text-white animate-fade-up"
        >
          <div className="px-4 py-3 flex items-start justify-between gap-3 border-b border-white/10 bg-[#102B50]/70">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold tracking-wider text-[#E7D5A3]">{t.brand}</p>
              <h2 className="text-sm font-semibold leading-snug text-white mt-0.5">
                {t.contact.floatingTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                triggerRef.current?.focus();
              }}
              aria-label={t.contact.floatingCloseLabel}
              className="p-1.5 text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0 flex items-center justify-center focus-visible:outline-2 focus-visible:outline-[#C9A34E]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3.5 space-y-2.5">
            {/* 1. Email (Both official addresses) */}
            <div className="bg-[#102B50]/60 border border-white/10 p-2.5 space-y-1.5">
              <div className="flex items-center gap-2 px-1">
                <Mail className="w-3.5 h-3.5 text-[#C9A34E] shrink-0" aria-hidden="true" />
                <span className="text-[11px] font-semibold text-[#E7D5A3]">
                  {t.contact.sendEmail}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                <a
                  href={`mailto:${officialEmail}`}
                  className="flex items-center justify-between gap-2 px-3 py-2 bg-[#071B34] hover:bg-[#153966] border border-white/10 hover:border-[#C9A34E]/60 text-white text-xs font-semibold transition-colors min-h-[38px] focus-visible:outline-2 focus-visible:outline-[#C9A34E]"
                >
                  <bdi dir="ltr" className="truncate text-white">
                    {officialEmail}
                  </bdi>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#C9A34E] shrink-0" aria-hidden="true" />
                </a>
                <a
                  href={`mailto:${secondaryEmail}`}
                  className="flex items-center justify-between gap-2 px-3 py-2 bg-[#071B34] hover:bg-[#153966] border border-white/10 hover:border-[#C9A34E]/60 text-white text-xs font-semibold transition-colors min-h-[38px] focus-visible:outline-2 focus-visible:outline-[#C9A34E]"
                >
                  <bdi dir="ltr" className="truncate text-[#E7D5A3]">
                    {secondaryEmail}
                  </bdi>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#C9A34E] shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* 2. WhatsApp (Both official numbers) */}
            <div className="bg-[#102B50]/60 border border-white/10 p-2.5 space-y-1.5">
              <div className="flex items-center gap-2 px-1">
                <MessageCircle className="w-3.5 h-3.5 text-[#C9A34E] shrink-0" aria-hidden="true" />
                <span className="text-[11px] font-semibold text-[#E7D5A3]">
                  {t.contact.whatsapp}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {numbers.map((num) => (
                  <a
                    key={`wa-${num.key}`}
                    href={toWhatsAppHref(num.display, prefill)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 px-3 py-2 bg-[#071B34] hover:bg-[#153966] border border-white/10 hover:border-[#C9A34E]/60 text-white text-xs font-semibold transition-colors min-h-[38px] focus-visible:outline-2 focus-visible:outline-[#C9A34E]"
                  >
                    <span className="text-[11px] text-slate-300 font-medium">{num.label}</span>
                    <bdi dir="ltr" className="tabular-nums text-white">
                      {num.display}
                    </bdi>
                  </a>
                ))}
              </div>
            </div>

            {/* 3. Facebook */}
            <a
              href={facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.contact.facebookOpenAria}
              className="flex items-center justify-between gap-2.5 px-3 py-2.5 bg-[#102B50] hover:bg-[#163866] border border-white/10 hover:border-[#C9A34E]/70 transition-colors focus-visible:outline-2 focus-visible:outline-[#C9A34E]"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 bg-[#071B34] border border-[#C9A34E]/45 text-white inline-flex items-center justify-center shrink-0">
                  <FacebookIcon className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-[#E7D5A3]">{t.contact.facebook}</p>
                  <p className="text-xs font-semibold text-white truncate">{t.contact.facebookCta}</p>
                </div>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-[#C9A34E] shrink-0" aria-hidden="true" />
            </a>

            {/* 4. Phone (Both official numbers) */}
            <div className="bg-[#102B50]/60 border border-white/10 p-2.5 space-y-1.5">
              <div className="flex items-center gap-2 px-1">
                <Phone className="w-3.5 h-3.5 text-[#C9A34E] shrink-0" aria-hidden="true" />
                <span className="text-[11px] font-semibold text-[#E7D5A3]">
                  {t.contact.callNow}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {numbers.map((num) => (
                  <a
                    key={`tel-${num.key}`}
                    href={toTelHref(num.display)}
                    className="flex items-center justify-between gap-2 px-3 py-2 bg-[#071B34] hover:bg-[#153966] border border-white/10 hover:border-[#C9A34E]/60 text-white text-xs font-semibold transition-colors min-h-[38px] focus-visible:outline-2 focus-visible:outline-[#C9A34E]"
                  >
                    <span className="text-[11px] text-slate-300 font-medium">{num.label}</span>
                    <bdi dir="ltr" className="tabular-nums text-white">
                      {num.display}
                    </bdi>
                  </a>
                ))}
              </div>
            </div>

            {routePath !== '/contact' && routePath !== '/rfp' && (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  navigate('/contact');
                }}
                className="w-full py-2.5 bg-[#C9A34E] hover:bg-[#B8923E] text-[#071B34] text-xs font-semibold transition-colors cursor-pointer min-h-[40px] focus-visible:outline-2 focus-visible:outline-[#E7D5A3]"
              >
                {t.nav.contact}
              </button>
            )}
          </div>
        </div>
      )}

      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? t.contact.floatingCloseLabel : t.contact.floatingContactLabel}
        className="btn-contact-navy inline-flex items-center justify-center gap-2 bg-[#071B34] hover:bg-[#102B50] text-white border border-[#C9A34E] shadow-xl cursor-pointer min-h-[48px] min-w-[48px] px-3.5 sm:px-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A34E]"
      >
        {open ? (
          <X className="w-5 h-5 text-white shrink-0" aria-hidden="true" />
        ) : (
          <MessageCircle className="w-5 h-5 text-white shrink-0" strokeWidth={1.85} aria-hidden="true" />
        )}
        <span className="hidden sm:inline text-xs font-semibold text-[#E7D5A3] whitespace-nowrap">
          {open ? t.contact.floatingCloseLabel : t.nav.contact}
        </span>
      </button>
    </div>
  );
}
