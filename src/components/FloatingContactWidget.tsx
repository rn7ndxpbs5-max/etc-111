import { useEffect, useId, useRef, useState } from 'react';
import { ArrowUpRight, Mail, MessageCircle, Phone, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatEgyptPhoneIntl, toTelHref, toWhatsAppHref, WHATSAPP_PREFILL } from '../utils/phone';

/**
 * Corporate floating direct-contact menu anchored bottom-right in LTR English
 * and bottom-left in RTL Arabic. Provides immediate Call Now, WhatsApp, and
 * Email access to official ETC contact lines without cluttering page layouts.
 */
export function FloatingContactWidget() {
  const { locale, t, siteSettings, path, navigate } = useApp();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const containerRef = useRef<HTMLDivElement>(null);

  const primaryPhone = siteSettings.primaryPhone || siteSettings.phone || '01004549800';
  const secondaryPhone = siteSettings.secondaryPhone || '01027766844';
  const officialEmail = siteSettings.officialEmail || 'etc@etc-et.com';
  const prefill = WHATSAPP_PREFILL[locale];

  // Hide inside the admin dashboard so tables and toolbar buttons remain clear
  const hidden = path.startsWith('/admin');

  useEffect(() => {
    setOpen(false);
  }, [path]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    const onPointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [open]);

  if (hidden) return null;

  const isRtl = locale === 'ar';
  const phones = [
    {
      key: 'primary',
      label: t.contact.primaryContact,
      raw: primaryPhone,
      intl: formatEgyptPhoneIntl(primaryPhone),
      telHref: toTelHref(primaryPhone),
      waHref: toWhatsAppHref(primaryPhone, prefill),
    },
    ...(secondaryPhone
      ? [
          {
            key: 'secondary',
            label: t.contact.alternativeContact,
            raw: secondaryPhone,
            intl: formatEgyptPhoneIntl(secondaryPhone),
            telHref: toTelHref(secondaryPhone),
            waHref: toWhatsAppHref(secondaryPhone, prefill),
          },
        ]
      : []),
  ];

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
          aria-label={t.contact.floatingTitle}
          className="mb-3 w-[min(calc(100vw-2rem),340px)] bg-white border border-slate-200 shadow-2xl text-[#172033] overflow-hidden"
        >
          <div className="bg-[#0B1F3A] text-white px-5 py-4 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#93C5FD]">
                {t.brand}
              </p>
              <h2 className="text-base font-semibold leading-snug mt-0.5">
                {t.contact.floatingTitle}
              </h2>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                {t.contact.floatingSubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t.contact.floatingCloseLabel}
              className="p-1.5 text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0 min-h-[36px] min-w-[36px] flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-3">
            {phones.map((item) => (
              <div
                key={item.key}
                className="border border-slate-200 bg-[#F8FAFC] p-3.5 space-y-2.5"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-slate-500">
                    {item.label}
                  </span>
                  <span
                    dir="ltr"
                    className="text-sm font-semibold text-[#0B1F3A] tabular-nums"
                  >
                    {item.raw}
                  </span>
                </div>
                <p dir="ltr" className={`text-[11px] text-slate-500 tabular-nums -mt-1.5 ${isRtl ? 'text-start' : 'text-end'}`}>
                  {item.intl}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={item.telHref}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 bg-[#0B1F3A] hover:bg-[#174A8B] text-white text-xs font-semibold transition-colors min-h-[42px]"
                  >
                    <Phone className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.contact.callNow}</span>
                  </a>
                  <a
                    href={item.waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold transition-colors min-h-[42px]"
                  >
                    <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.contact.whatsapp}</span>
                  </a>
                </div>
              </div>
            ))}

            <a
              href={`mailto:${officialEmail}`}
              className="flex items-center justify-between gap-3 px-3.5 py-3 border border-slate-200 hover:border-[#174A8B] hover:bg-[#F5F7FA] transition-colors min-h-[48px]"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 bg-[#0B1F3A]/8 text-[#0B1F3A] flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <span className="block text-[11px] text-slate-500 leading-none mb-1">
                    {t.contact.sendEmail}
                  </span>
                  <span dir="ltr" className="block text-xs font-semibold text-[#0B1F3A] truncate">
                    {officialEmail}
                  </span>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-400 shrink-0" />
            </a>

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                navigate('/rfp');
              }}
              className="w-full text-center text-xs font-semibold text-[#174A8B] hover:text-[#0B1F3A] underline underline-offset-4 py-1.5 cursor-pointer"
            >
              {t.contact.requestProposalShort}
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? t.contact.floatingCloseLabel : t.contact.floatingContactLabel}
        className="group inline-flex items-center gap-2.5 bg-[#0B1F3A] hover:bg-[#174A8B] text-white border border-white/15 shadow-lg transition-colors cursor-pointer min-h-[50px] px-4 sm:px-5"
      >
        {open ? (
          <X className="w-5 h-5 shrink-0" />
        ) : (
          <span className="relative flex items-center justify-center shrink-0">
            <MessageCircle className="w-5 h-5 text-[#4ADE80]" strokeWidth={1.9} />
          </span>
        )}
        <span className="hidden sm:inline text-sm font-semibold whitespace-nowrap">
          {open ? t.contact.floatingCloseLabel : t.contact.contactUsLabel.replace(/:$/, '')}
        </span>
      </button>
    </div>
  );
}
