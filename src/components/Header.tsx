import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  ClipboardCheck,
  FileText,
  FolderKanban,
  Globe,
  HelpCircle,
  Mail,
  Menu,
  MessageCircle,
  Phone,
  Search,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { OFFICIAL_FACEBOOK_URL } from '../data/companyProfile';
import { RESOURCES_NAV_ITEMS } from '../data/resourcesCatalog';
import { DIVISION_GROUPS, SERVICE_DIVISIONS } from '../data/serviceCatalog';
import { isSafeHttpUrl } from '../utils/validation';
import { toTelHref, toWhatsAppHref, WHATSAPP_PREFILL } from '../utils/phone';
import { getDivisionIcon } from '../utils/divisionIcons';
import { BrandMark } from './BrandMark';
import { FacebookIcon } from './FacebookIcon';

const RESOURCE_MENU_ICONS: Record<string, typeof BookOpen> = {
  'tax-knowledge': BookOpen,
  'tax-guides': FileText,
  'business-compliance': ClipboardCheck,
  faqs: HelpCircle,
  'business-resources': FolderKanban,
};

export function Header() {
  const {
    locale,
    t,
    routePath,
    localizeHref,
    navigate,
    setLocale,
    setSearchOpen,
    siteSettings,
  } = useApp();

  const primaryPhone = siteSettings.primaryPhone || siteSettings.phone || '01004549800';
  const secondaryPhone = siteSettings.secondaryPhone || '01027766844';
  const officialEmail = siteSettings.officialEmail || 'etc@etc-et.com';
  const facebookUrl =
    siteSettings.facebookUrl && isSafeHttpUrl(siteSettings.facebookUrl)
      ? siteSettings.facebookUrl
      : OFFICIAL_FACEBOOK_URL;

  const [megaOpen, setMegaOpen] = useState(false);
  const [resourcesOpen, setResourcesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMobileGroup, setOpenMobileGroup] = useState<string | null>(null);
  const [mobileResourcesOpen, setMobileResourcesOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setMegaOpen(false);
    setResourcesOpen(false);
  }, [routePath]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMegaOpen(false);
        setResourcesOpen(false);
        setMobileOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMegaOpen(false);
        setResourcesOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const secondaryNavLinks = [
    { label: t.nav.industries, to: '/industries' },
    { label: t.nav.whyEtc, to: '/why-etc' },
  ];

  const isActive = (target: string) =>
    target === '/' ? routePath === '/' : routePath === target || routePath.startsWith(`${target}/`);

  const primaryNavAria = locale === 'ar' ? 'القائمة الرئيسية' : 'Primary navigation';
  const toggleMenuAria =
    locale === 'ar'
      ? mobileOpen
        ? 'إغلاق القائمة'
        : 'فتح القائمة'
      : mobileOpen
        ? 'Close menu'
        : 'Open menu';
  const langGroupAria = locale === 'ar' ? 'اختيار اللغة' : 'Language selector';

  return (
    <header
      ref={headerRef}
      className={`sticky top-0 z-40 w-full transition-colors duration-200 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-sm border-b border-slate-200 shadow-xs'
          : 'bg-white border-b border-slate-200/80'
      }`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-50 focus:bg-[#071B34] focus:text-white focus:px-4 focus:py-2 focus:text-sm"
      >
        {t.skipToContent}
      </a>

      <div className="max-w-[1380px] mx-auto px-2.5 sm:px-6 lg:px-10 h-[74px] flex items-center justify-between gap-2 sm:gap-4">
        {/* Official ETC logo — strictly a standard homepage link */}
        <a
          href={localizeHref('/')}
          onClick={(e) => {
            e.preventDefault();
            setMegaOpen(false);
            setMobileOpen(false);
            navigate('/');
          }}
          aria-label={
            locale === 'ar'
              ? 'المصرية للاستشارات الضريبية (ETC) — الصفحة الرئيسية'
              : 'Egyptian Tax for Consultation (ETC) — Home'
          }
          className="whitespace-nowrap shrink-0 focus-visible:outline-2"
        >
          <BrandMark />
        </a>

        {/* Clean single-row desktop navigation: HOME | ABOUT ETC | SERVICES | INDUSTRIES | WHY ETC | RESOURCES | CONTACT US */}
        <nav
          aria-label={primaryNavAria}
          className="hidden xl:flex items-center gap-5 text-[14px] font-medium text-[#172033]"
        >
          <a
            href={localizeHref('/')}
            onClick={(e) => {
              e.preventDefault();
              setMegaOpen(false);
              setResourcesOpen(false);
              navigate('/');
            }}
            data-active={routePath === '/' ? 'true' : 'false'}
            className={`nav-link-gold whitespace-nowrap shrink-0 py-1.5 transition-colors ${
              routePath === '/'
                ? 'text-[#071B34] font-semibold'
                : 'hover:text-[#071B34]'
            }`}
          >
            {t.nav.home}
          </a>

          <a
            href={localizeHref('/about')}
            onClick={(e) => {
              e.preventDefault();
              setMegaOpen(false);
              setResourcesOpen(false);
              navigate('/about');
            }}
            data-active={isActive('/about') ? 'true' : 'false'}
            className={`nav-link-gold whitespace-nowrap shrink-0 py-1.5 transition-colors ${
              isActive('/about')
                ? 'text-[#071B34] font-semibold'
                : 'hover:text-[#071B34]'
            }`}
          >
            {t.nav.about}
          </a>

          <button
            type="button"
            aria-expanded={megaOpen}
            aria-haspopup="true"
            onClick={() => {
              setResourcesOpen(false);
              setMegaOpen((prev) => !prev);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setResourcesOpen(false);
                setMegaOpen(true);
              }
            }}
            data-active={megaOpen || isActive('/services') ? 'true' : 'false'}
            className={`nav-link-gold inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-1.5 transition-colors cursor-pointer ${
              megaOpen || isActive('/services')
                ? 'text-[#071B34] font-semibold'
                : 'hover:text-[#071B34]'
            }`}
          >
            <span>{t.nav.services}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${megaOpen ? 'rotate-180 text-[#C9A34E]' : ''}`}
            />
          </button>

          {secondaryNavLinks.map((item) => (
            <a
              key={item.to}
              href={localizeHref(item.to)}
              onClick={(e) => {
                e.preventDefault();
                setMegaOpen(false);
                setResourcesOpen(false);
                navigate(item.to);
              }}
              data-active={isActive(item.to) ? 'true' : 'false'}
              className={`nav-link-gold whitespace-nowrap shrink-0 py-1.5 transition-colors ${
                isActive(item.to)
                  ? 'text-[#071B34] font-semibold'
                  : 'hover:text-[#071B34]'
              }`}
            >
              {item.label}
            </a>
          ))}

          <button
            type="button"
            aria-expanded={resourcesOpen}
            aria-haspopup="true"
            onClick={() => {
              setMegaOpen(false);
              setResourcesOpen((prev) => !prev);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setMegaOpen(false);
                setResourcesOpen(true);
              }
            }}
            data-active={resourcesOpen || isActive('/resources') ? 'true' : 'false'}
            className={`nav-link-gold inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-1.5 transition-colors cursor-pointer ${
              resourcesOpen || isActive('/resources')
                ? 'text-[#071B34] font-semibold'
                : 'hover:text-[#071B34]'
            }`}
          >
            <span>{t.nav.resources}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${resourcesOpen ? 'rotate-180 text-[#C9A34E]' : ''}`}
            />
          </button>
        </nav>

        {/* Actions: Search, Language Switcher, prominent Gold Contact Us button */}
        <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label={t.nav.search}
            className="min-w-[36px] min-h-[36px] sm:min-w-[40px] sm:min-h-[40px] inline-flex items-center justify-center text-[#071B34] hover:text-[#102B50] hover:bg-slate-100 rounded-sm transition-colors cursor-pointer"
          >
            <Search className="w-[18px] h-[18px]" />
          </button>

          <div
            role="group"
            aria-label={langGroupAria}
            className="inline-flex items-center border border-slate-200 bg-slate-50/70 p-0.5 shrink-0"
          >
            <button
              type="button"
              onClick={() => setLocale('en')}
              aria-pressed={locale === 'en'}
              aria-label="English"
              className={`px-1.5 sm:px-2.5 py-1 sm:py-1.5 text-[11px] sm:text-[12px] font-semibold transition-colors whitespace-nowrap cursor-pointer min-h-[32px] ${
                locale === 'en'
                  ? 'bg-[#071B34] text-[#E7D5A3]'
                  : 'text-[#071B34] hover:text-[#102B50]'
              }`}
            >
              EN
            </button>
            <span aria-hidden="true" className="text-slate-300 text-[10px] sm:text-xs select-none px-0.5">
              |
            </span>
            <button
              type="button"
              onClick={() => setLocale('ar')}
              aria-pressed={locale === 'ar'}
              aria-label="العربية"
              className={`px-1.5 sm:px-2.5 py-1 sm:py-1.5 text-[11px] sm:text-[12px] font-semibold transition-colors whitespace-nowrap cursor-pointer min-h-[32px] ${
                locale === 'ar'
                  ? 'bg-[#071B34] text-[#E7D5A3]'
                  : 'text-[#071B34] hover:text-[#102B50]'
              }`}
            >
              العربية
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setMegaOpen(false);
              setResourcesOpen(false);
              navigate('/contact');
            }}
            className="btn-contact-gold hidden sm:inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#C9A34E] hover:bg-[#B8923E] text-[#071B34] text-[13px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{t.nav.contact}</span>
            <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
          </button>

          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-label={toggleMenuAria}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="xl:hidden min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#071B34] cursor-pointer"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Desktop Mega Menu — 5 Practice Groups with Lucide icons */}
      {megaOpen && (
        <div
          className="hidden xl:block absolute inset-x-0 top-[74px] bg-white border-b border-slate-200 shadow-2xl mega-menu-enter"
          role="region"
          aria-label={t.megaMenu.heading}
        >
          <div className="h-[2px] bg-gradient-to-r from-[#071B34] via-[#C9A34E] to-[#071B34]" />
          <div className="max-w-[1380px] mx-auto px-8 py-8">
            <div className="grid grid-cols-5 gap-6">
              {DIVISION_GROUPS.map((group) => {
                const groupDivs = SERVICE_DIVISIONS.filter((d) => d.group === group.id);
                return (
                  <div key={group.id} className="min-w-0">
                    <h3 className="text-[11px] font-semibold uppercase tracking-wide text-[#071B34] border-b border-[#C9A34E]/60 pb-2 mb-3.5">
                      {group.name[locale]}
                    </h3>
                    <ul className="space-y-2">
                      {groupDivs.map((div) => {
                        const Icon = getDivisionIcon(div.id);
                        return (
                          <li key={div.id}>
                            <a
                              href={localizeHref(`/services/${div.slug}`)}
                              onClick={(e) => {
                                e.preventDefault();
                                navigate(`/services/${div.slug}`);
                                setMegaOpen(false);
                              }}
                              className="group flex items-start gap-2 py-1"
                            >
                              <Icon
                                className="w-3.5 h-3.5 text-[#C9A34E] shrink-0 mt-0.5"
                                strokeWidth={1.75}
                                aria-hidden="true"
                              />
                              <span className="text-[13px] font-medium text-[#071B34] group-hover:text-[#102B50] group-hover:underline underline-offset-4 leading-snug">
                                {div.name[locale]}
                              </span>
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>

            <div className="mt-7 pt-4 border-t border-slate-200 flex items-center justify-between gap-6">
              <p className="text-xs text-slate-600">{t.megaMenu.subheading}</p>
              <div className="flex items-center gap-6 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    navigate('/industries');
                    setMegaOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#071B34] hover:text-[#102B50] cursor-pointer whitespace-nowrap"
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
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#071B34] hover:bg-[#102B50] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{t.megaMenu.viewAll}</span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180 text-[#C9A34E]" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Desktop Resources Mega Menu — 5 Structured Knowledge Pillars + Hub */}
      {resourcesOpen && (
        <div
          className="hidden xl:block absolute inset-x-0 top-[74px] bg-white border-b border-slate-200 shadow-2xl mega-menu-enter"
          role="region"
          aria-label={t.resourcesMenu.heading}
        >
          <div className="h-[2px] bg-gradient-to-r from-[#071B34] via-[#C9A34E] to-[#071B34]" />
          <div className="max-w-[1380px] mx-auto px-8 py-8">
            <div className="grid grid-cols-5 gap-5">
              {RESOURCES_NAV_ITEMS.map((item) => {
                const Icon = RESOURCE_MENU_ICONS[item.id] || BookOpen;
                return (
                  <a
                    key={item.id}
                    href={localizeHref(item.to)}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(item.to);
                      setResourcesOpen(false);
                    }}
                    className="group flex flex-col justify-between p-5 border border-slate-200 hover:border-[#C9A34E] bg-[#F8FAFC]/60 hover:bg-white transition-all hover:shadow-[0_10px_24px_rgba(7,27,52,0.08)]"
                  >
                    <div>
                      <div className="w-9 h-9 bg-[#071B34] text-[#E7D5A3] flex items-center justify-center mb-3.5 group-hover:bg-[#102B50] transition-colors">
                        <Icon className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                      </div>
                      <h3 className="text-[14px] font-semibold text-[#071B34] group-hover:text-[#102B50] mb-2 leading-snug">
                        {item.title[locale]}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                        {item.description[locale]}
                      </p>
                    </div>
                    <div className="mt-4 inline-flex items-center gap-1 text-[11px] font-semibold text-[#C9A34E]">
                      <span>{locale === 'ar' ? 'فتح القسم' : 'Explore'}</span>
                      <ArrowRight
                        className="w-3 h-3 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                        aria-hidden="true"
                      />
                    </div>
                  </a>
                );
              })}
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-between gap-6">
              <p className="text-xs text-slate-600">{t.resourcesMenu.subheading}</p>
              <button
                type="button"
                onClick={() => {
                  navigate('/resources');
                  setResourcesOpen(false);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#071B34] hover:bg-[#102B50] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{t.resourcesMenu.viewHub}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180 text-[#C9A34E]" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="xl:hidden fixed inset-x-0 top-[74px] bottom-0 bg-white overflow-y-auto z-50 border-t border-slate-200 px-5 py-6 mobile-drawer-enter">
          <div className="flex flex-col space-y-1">
            <a
              href={localizeHref('/')}
              onClick={(e) => {
                e.preventDefault();
                navigate('/');
                setMobileOpen(false);
              }}
              className="py-3 text-base font-medium text-[#071B34] border-b border-slate-100"
            >
              {t.nav.home}
            </a>
            <a
              href={localizeHref('/about')}
              onClick={(e) => {
                e.preventDefault();
                navigate('/about');
                setMobileOpen(false);
              }}
              className="py-3 text-base font-medium text-[#071B34] border-b border-slate-100"
            >
              {t.nav.about}
            </a>

            <div className="py-3 border-b border-slate-100">
              <div className="flex items-center justify-between mb-2">
                <button
                  type="button"
                  onClick={() => {
                    navigate('/services');
                    setMobileOpen(false);
                  }}
                  className="text-base font-semibold text-[#071B34] cursor-pointer"
                >
                  {t.nav.services}
                </button>
                <a
                  href={localizeHref('/services')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/services');
                    setMobileOpen(false);
                  }}
                  className="text-xs font-semibold text-[#102B50] underline underline-offset-4"
                >
                  {t.megaMenu.viewAll}
                </a>
              </div>
              <div className="divide-y divide-slate-100">
                {DIVISION_GROUPS.map((group) => {
                  const isOpen = openMobileGroup === group.id;
                  const groupDivs = SERVICE_DIVISIONS.filter((d) => d.group === group.id);
                  return (
                    <div key={group.id} className="py-1.5">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenMobileGroup(isOpen ? null : group.id)}
                        className="w-full flex items-center justify-between py-2 text-start text-sm font-medium text-[#102B50] cursor-pointer"
                      >
                        <span>{group.name[locale]}</span>
                        <ChevronDown
                          className={`w-4 h-4 shrink-0 text-[#C9A34E] transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="flex flex-col gap-1 ps-3 pb-2 border-s border-[#C9A34E]/60 ms-1">
                          {groupDivs.map((div) => (
                            <a
                              key={div.id}
                              href={localizeHref(`/services/${div.slug}`)}
                              onClick={(e) => {
                                e.preventDefault();
                                navigate(`/services/${div.slug}`);
                                setMobileOpen(false);
                              }}
                              className="py-1.5 text-sm text-slate-700 hover:text-[#071B34]"
                            >
                              {div.name[locale]}
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {secondaryNavLinks.map((item) => (
              <a
                key={item.to}
                href={localizeHref(item.to)}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(item.to);
                  setMobileOpen(false);
                }}
                className="py-3 text-base font-medium text-[#071B34] border-b border-slate-100"
              >
                {item.label}
              </a>
            ))}

            {/* Mobile Resources Accordion */}
            <div className="py-2 border-b border-slate-100">
              <button
                type="button"
                aria-expanded={mobileResourcesOpen}
                onClick={() => setMobileResourcesOpen((prev) => !prev)}
                className="w-full flex items-center justify-between py-2 text-start text-base font-medium text-[#071B34] cursor-pointer"
              >
                <span>{t.nav.resources}</span>
                <ChevronDown
                  className={`w-4 h-4 shrink-0 text-[#C9A34E] transition-transform duration-200 ${
                    mobileResourcesOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {mobileResourcesOpen && (
                <div className="flex flex-col gap-1 ps-3 pb-2 border-s border-[#C9A34E]/60 ms-1">
                  <a
                    href={localizeHref('/resources')}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('/resources');
                      setMobileOpen(false);
                    }}
                    className="py-1.5 text-sm font-semibold text-[#071B34]"
                  >
                    {t.resourcesMenu.viewHub}
                  </a>
                  {RESOURCES_NAV_ITEMS.map((item) => (
                    <a
                      key={item.id}
                      href={localizeHref(item.to)}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(item.to);
                        setMobileOpen(false);
                      }}
                      className="py-1.5 text-sm text-slate-700 hover:text-[#071B34]"
                    >
                      {item.title[locale]}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => {
                navigate('/contact');
                setMobileOpen(false);
              }}
              className="w-full py-3.5 bg-[#C9A34E] hover:bg-[#B8923E] text-[#071B34] text-sm font-semibold min-h-[46px] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{t.nav.contact}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </button>
            <div
              role="group"
              aria-label={langGroupAria}
              className="w-full grid grid-cols-2 border border-slate-300 overflow-hidden"
            >
              <button
                type="button"
                onClick={() => {
                  setLocale('en');
                  setMobileOpen(false);
                }}
                aria-pressed={locale === 'en'}
                className={`py-3 text-sm font-semibold min-h-[44px] inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                  locale === 'en'
                    ? 'bg-[#071B34] text-[#E7D5A3]'
                    : 'bg-white text-[#071B34] hover:bg-slate-50'
                }`}
              >
                <Globe className="w-4 h-4" aria-hidden="true" />
                <span>EN</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setLocale('ar');
                  setMobileOpen(false);
                }}
                aria-pressed={locale === 'ar'}
                className={`py-3 text-sm font-semibold min-h-[44px] inline-flex items-center justify-center gap-2 cursor-pointer border-s border-slate-300 transition-colors ${
                  locale === 'ar'
                    ? 'bg-[#071B34] text-[#E7D5A3]'
                    : 'bg-white text-[#071B34] hover:bg-slate-50'
                }`}
              >
                <span>العربية</span>
              </button>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-slate-200 space-y-3 text-xs">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <a
                href={toTelHref(primaryPhone)}
                className="inline-flex items-center gap-1.5 text-[#071B34] font-semibold tabular-nums"
              >
                <Phone className="w-3.5 h-3.5 text-[#C9A34E]" />
                <bdi dir="ltr">{primaryPhone}</bdi>
              </a>
              <a
                href={toTelHref(secondaryPhone)}
                className="inline-flex items-center gap-1.5 text-[#071B34] font-semibold tabular-nums"
              >
                <Phone className="w-3.5 h-3.5 text-[#C9A34E]" />
                <bdi dir="ltr">{secondaryPhone}</bdi>
              </a>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <a
                href={toWhatsAppHref(primaryPhone, WHATSAPP_PREFILL[locale])}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#102B50]"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#C9A34E]" />
                <span>{t.contact.whatsapp}</span>
              </a>
              <a
                href={facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.contact.facebookOpenAria}
                className="inline-flex items-center gap-1 font-semibold text-[#102B50]"
              >
                <FacebookIcon className="w-3.5 h-3.5 text-[#C9A34E]" />
                <span>{t.contact.facebook}</span>
              </a>
              <a
                href={`mailto:${officialEmail}`}
                className="inline-flex items-center gap-1.5 text-[#102B50] font-medium"
              >
                <Mail className="w-3.5 h-3.5 text-[#C9A34E]" />
                <bdi dir="ltr">{officialEmail}</bdi>
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
