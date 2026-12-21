import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, Globe, Mail, Menu, MessageCircle, Phone, Search, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DIVISION_GROUPS, SERVICE_DIVISIONS } from '../data/serviceCatalog';
import { toTelHref, toWhatsAppHref, WHATSAPP_PREFILL } from '../utils/phone';
import { BrandMark } from './BrandMark';
import { createLogoClickState, registerLogoClick } from '../utils/cmsHelpers';

export function Header() {
  const { locale, t, path, navigate, toggleLocale, setSearchOpen, siteSettings, setLoginModalOpen, isAuthenticatedAdmin, setAdminMode } = useApp();
  const primaryPhone = siteSettings.primaryPhone || siteSettings.phone || '01004549800';
  const secondaryPhone = siteSettings.secondaryPhone || '01027766844';
  const officialEmail = siteSettings.officialEmail || 'etc@etc-et.com';
  const secondaryEmail = siteSettings.secondaryEmail || 'mohamed@etc-et.com';
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const logoClickRef = useRef(createLogoClickState());
  const logoNavTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const logoResetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (logoNavTimerRef.current) clearTimeout(logoNavTimerRef.current);
      if (logoResetTimerRef.current) clearTimeout(logoResetTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMegaOpen(false);
        setMobileOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMegaOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const navLinks = [
    { label: t.nav.about, to: '/about' },
    { label: t.nav.industries, to: '/industries' },
    { label: t.nav.insights, to: '/insights' },
    { label: t.nav.careers, to: '/careers' },
    { label: t.nav.contact, to: '/contact' },
  ];

  const isActive = (target: string) =>
    target === '/' ? path === '/' : path === target || path.startsWith(`${target}/`);

  return (
    <header
      ref={headerRef}
      className={`sticky top-0 z-40 w-full transition-colors duration-200 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-sm border-b border-slate-200'
          : 'bg-white border-b border-slate-200/80'
      }`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-50 focus:bg-[#0B1F3A] focus:text-white focus:px-4 focus:py-2 focus:text-sm"
      >
        {t.skipToContent}
      </a>

      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 h-[72px] flex items-center justify-between gap-6">
        {/* Zone 1: Brand wordmark only (silent 3-click within 2s opens hidden auth) */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            if (logoNavTimerRef.current) {
              clearTimeout(logoNavTimerRef.current);
              logoNavTimerRef.current = null;
            }
            if (logoResetTimerRef.current) {
              clearTimeout(logoResetTimerRef.current);
              logoResetTimerRef.current = null;
            }
            const result = registerLogoClick(logoClickRef.current, Date.now());
            logoClickRef.current = result.nextState;
            setMegaOpen(false);
            if (result.triggered) {
              if (isAuthenticatedAdmin) {
                setAdminMode(true);
                navigate('/admin');
              } else {
                setLoginModalOpen(true);
              }
              return;
            }
            logoResetTimerRef.current = setTimeout(() => {
              logoClickRef.current = createLogoClickState();
              logoResetTimerRef.current = null;
            }, 2000);
            if (result.count === 1 && path !== '/') {
              logoNavTimerRef.current = setTimeout(() => {
                logoNavTimerRef.current = null;
                navigate('/');
              }, 380);
            }
          }}
          className="whitespace-nowrap shrink-0 focus-visible:outline-2 select-none touch-manipulation"
        >
          <BrandMark />
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden xl:flex items-center gap-6 text-[14px] font-medium text-[#172033]"
        >
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              path === '/' ? 'border-[#2563EB] text-[#0B1F3A]' : 'border-transparent hover:border-slate-300'
            }`}
          >
            {t.nav.home}
          </a>

          <a
            href="/about"
            onClick={(e) => {
              e.preventDefault();
              navigate('/about');
            }}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              isActive('/about') ? 'border-[#2563EB] text-[#0B1F3A]' : 'border-transparent hover:border-slate-300'
            }`}
          >
            {t.nav.about}
          </a>

          <button
            type="button"
            aria-expanded={megaOpen}
            aria-haspopup="true"
            onClick={() => setMegaOpen((prev) => !prev)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setMegaOpen(true);
              }
            }}
            className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              megaOpen || isActive('/services')
                ? 'border-[#2563EB] text-[#0B1F3A]'
                : 'border-transparent hover:border-slate-300'
            }`}
          >
            <span>{t.nav.services}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${megaOpen ? 'rotate-180' : ''}`}
            />
          </button>

          {navLinks.slice(1).map((item) => (
            <a
              key={item.to}
              href={item.to}
              onClick={(e) => {
                e.preventDefault();
                navigate(item.to);
                setMegaOpen(false);
              }}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                isActive(item.to)
                  ? 'border-[#2563EB] text-[#0B1F3A]'
                  : 'border-transparent hover:border-slate-300'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <a
            href={toTelHref(primaryPhone)}
            aria-label={`${t.contact.callNow} ${primaryPhone}`}
            title={`${t.contact.callNow}: ${primaryPhone}`}
            className="hidden md:inline-flex min-w-[38px] min-h-[38px] items-center justify-center text-[#0B1F3A] hover:text-[#2563EB] transition-colors"
          >
            <Phone className="w-[17px] h-[17px]" />
          </a>

          <a
            href={toWhatsAppHref(primaryPhone, WHATSAPP_PREFILL[locale])}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${t.contact.whatsapp} ${primaryPhone}`}
            title={`${t.contact.whatsapp}: ${primaryPhone}`}
            className="hidden md:inline-flex min-w-[38px] min-h-[38px] items-center justify-center text-[#15803D] hover:text-[#166534] transition-colors"
          >
            <MessageCircle className="w-[18px] h-[18px]" />
          </a>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label={t.nav.search}
            className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-[#172033] hover:text-[#2563EB] transition-colors cursor-pointer"
          >
            <Search className="w-[18px] h-[18px]" />
          </button>

          <button
            type="button"
            onClick={toggleLocale}
            aria-label={`Switch language to ${t.nav.languageSwitch}`}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-2 text-[13px] font-medium text-[#172033] hover:text-[#2563EB] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Globe className="w-4 h-4" />
            <span>{t.nav.languageSwitch}</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/rfp')}
            className="hidden sm:inline-flex items-center px-4 py-2.5 bg-[#0B1F3A] text-white text-[13px] font-medium hover:bg-[#174A8B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.nav.rfp}
          </button>

          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="xl:hidden min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#0B1F3A] cursor-pointer"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Desktop Mega Menu — 5 Grouped Practice Columns (18 Divisions + Division 19 Sectors) */}
      {megaOpen && (
        <div
          className="hidden xl:block absolute inset-x-0 top-[72px] bg-white border-b border-slate-200 shadow-xl animate-fade-up"
          role="region"
          aria-label={t.megaMenu.heading}
        >
          <div className="max-w-[1380px] mx-auto px-8 py-7">
            <div className="grid grid-cols-5 gap-6">
              {DIVISION_GROUPS.map((group) => {
                const groupDivs = SERVICE_DIVISIONS.filter((d) => d.group === group.id);
                return (
                  <div key={group.id} className="min-w-0">
                    <h3 className="text-[11px] font-semibold uppercase tracking-wide text-[#174A8B] border-b border-slate-200 pb-2 mb-3">
                      {group.name[locale]}
                    </h3>
                    <ul className="space-y-2.5">
                      {groupDivs.map((div) => (
                        <li key={div.id}>
                          <a
                            href={`/services/${div.slug}`}
                            onClick={(e) => {
                              e.preventDefault();
                              navigate(`/services/${div.slug}`);
                              setMegaOpen(false);
                            }}
                            className="group block"
                          >
                            <span className="block text-[13px] font-semibold text-[#0B1F3A] group-hover:text-[#2563EB] transition-colors leading-snug">
                              <span className="font-mono text-[11px] text-slate-400 tabular-nums me-1.5">
                                {div.index}
                              </span>
                              {div.name[locale]}
                            </span>
                            {div.regulatedDivision && (
                              <span className="block text-[10.5px] text-slate-500 mt-0.5">
                                {t.megaMenu.regulatedTag}
                              </span>
                            )}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-between gap-6">
              <p className="text-xs text-slate-600">{t.megaMenu.subheading}</p>
              <div className="flex items-center gap-6 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    navigate('/industries');
                    setMegaOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1F3A] hover:text-[#2563EB] cursor-pointer whitespace-nowrap"
                >
                  <span>{t.megaMenu.industriesLink}</span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigate('/services');
                    setMegaOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:text-[#0B1F3A] cursor-pointer whitespace-nowrap"
                >
                  <span>{t.megaMenu.viewAll}</span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="xl:hidden fixed inset-x-0 top-[72px] bottom-0 bg-white overflow-y-auto z-50 border-t border-slate-200 px-5 py-6">
          <div className="flex flex-col space-y-1">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigate('/');
                setMobileOpen(false);
              }}
              className="py-3 text-base font-medium text-[#0B1F3A] border-b border-slate-100"
            >
              {t.nav.home}
            </a>
            <a
              href="/about"
              onClick={(e) => {
                e.preventDefault();
                navigate('/about');
                setMobileOpen(false);
              }}
              className="py-3 text-base font-medium text-[#0B1F3A] border-b border-slate-100"
            >
              {t.nav.about}
            </a>

            <div className="py-3 border-b border-slate-100">
              <button
                type="button"
                onClick={() => {
                  navigate('/services');
                  setMobileOpen(false);
                }}
                className="text-base font-semibold text-[#0B1F3A] mb-3 block"
              >
                {t.nav.services}
              </button>
              <div className="space-y-4 ps-2">
                {DIVISION_GROUPS.map((group) => (
                  <div key={group.id}>
                    <p className="text-[11px] font-semibold text-[#174A8B] mb-1.5">
                      {group.name[locale]}
                    </p>
                    <div className="grid grid-cols-1 gap-1 ps-2 border-s border-slate-200">
                      {SERVICE_DIVISIONS.filter((d) => d.group === group.id).map((div) => (
                        <a
                          key={div.id}
                          href={`/services/${div.slug}`}
                          onClick={(e) => {
                            e.preventDefault();
                            navigate(`/services/${div.slug}`);
                            setMobileOpen(false);
                          }}
                          className="py-1.5 text-sm text-slate-700 hover:text-[#2563EB]"
                        >
                          <span className="font-mono text-xs text-slate-400 tabular-nums me-1.5">
                            {div.index}
                          </span>
                          {div.name[locale]}
                        </a>
                      ))}
                    </div>
                  </div>
                ))}
                <a
                  href="/industries"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/industries');
                    setMobileOpen(false);
                  }}
                  className="block pt-1 text-sm font-semibold text-[#174A8B]"
                >
                  {t.megaMenu.industriesLink}
                </a>
              </div>
            </div>

            {navLinks.slice(1).map((item) => (
              <a
                key={item.to}
                href={item.to}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(item.to);
                  setMobileOpen(false);
                }}
                className="py-3 text-base font-medium text-[#0B1F3A] border-b border-slate-100"
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="mt-6 pt-5 border-t border-slate-200 space-y-2.5 text-sm">
            <p className="text-xs font-semibold text-[#0B1F3A]">{t.contact.contactUsLabel}</p>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                <a
                  href={toTelHref(primaryPhone)}
                  dir="ltr"
                  className="inline-flex items-center gap-1.5 text-[#174A8B] font-medium tabular-nums"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>{primaryPhone}</span>
                </a>
                <a
                  href={toWhatsAppHref(primaryPhone, WHATSAPP_PREFILL[locale])}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D] hover:text-[#166534] underline underline-offset-4"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>{t.contact.whatsapp}</span>
                </a>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                <a
                  href={toTelHref(secondaryPhone)}
                  dir="ltr"
                  className="inline-flex items-center gap-1.5 text-[#174A8B] font-medium tabular-nums"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>{secondaryPhone}</span>
                </a>
                <a
                  href={toWhatsAppHref(secondaryPhone, WHATSAPP_PREFILL[locale])}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D] hover:text-[#166534] underline underline-offset-4"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>{t.contact.whatsapp}</span>
                </a>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <a
                href={`mailto:${officialEmail}`}
                dir="ltr"
                className="inline-flex items-center gap-1.5 text-[#174A8B] font-medium underline underline-offset-4"
              >
                <Mail className="w-3.5 h-3.5 shrink-0" />
                <span>{officialEmail}</span>
              </a>
              {secondaryEmail && (
                <a
                  href={`mailto:${secondaryEmail}`}
                  dir="ltr"
                  className="inline-flex items-center gap-1.5 text-[#174A8B] font-medium underline underline-offset-4"
                >
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  <span>{secondaryEmail}</span>
                </a>
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => {
                navigate('/rfp');
                setMobileOpen(false);
              }}
              className="w-full py-3 bg-[#0B1F3A] text-white text-sm font-medium min-h-[44px]"
            >
              {t.nav.rfp}
            </button>
            <button
              type="button"
              onClick={() => {
                toggleLocale();
                setMobileOpen(false);
              }}
              className="w-full py-3 border border-slate-300 text-[#0B1F3A] text-sm font-medium min-h-[44px] inline-flex items-center justify-center gap-2"
            >
              <Globe className="w-4 h-4" />
              <span>{t.nav.languageSwitch}</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
