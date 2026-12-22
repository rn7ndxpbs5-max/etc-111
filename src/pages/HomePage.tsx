import { useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COMPANY_PROFILE, HERO_VISUALS } from '../data/companyProfile';
import { DIVISION_GROUPS, SERVICE_DIVISIONS } from '../data/serviceCatalog';
import { INDUSTRIES } from '../data/industries';
import { getGroupIcon } from '../utils/divisionIcons';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { ServicesShowcase } from '../components/ServicesShowcase';
import { LeadershipSection } from '../components/LeadershipSection';
import { ContactCardsSection } from '../components/ContactCardsSection';
import { EditableRegion } from '../components/EditableRegion';
import { resolveSiteContentImage } from '../utils/cmsHelpers';

export function HomePage() {
  const { locale, t, navigate, localizeHref, siteSettings, cmsContent } = useApp();
  const isAr = locale === 'ar';
  const heroBgSrc = resolveSiteContentImage(cmsContent, 'hero_image', HERO_VISUALS.heroMain, false);
  const heroParallaxRef = useRef<HTMLDivElement>(null);
  const { ref: aboutSectionRef, revealed: aboutRevealed } = useScrollReveal<HTMLElement>({
    threshold: 0.14,
  });
  const { ref: servicesSectionRef, revealed: servicesRevealed } = useScrollReveal<HTMLElement>({
    threshold: 0.1,
    rootMargin: '0px 0px -48px 0px',
  });
  const { ref: whySectionRef, revealed: whyRevealed } = useScrollReveal<HTMLElement>({
    threshold: 0.12,
  });
  const { ref: industriesSectionRef, revealed: industriesRevealed } = useScrollReveal<HTMLElement>({
    threshold: 0.1,
  });

  // Gentle desktop-only parallax on the hero backdrop (disabled on mobile & reduced-motion)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isDesktop = window.matchMedia('(min-width: 1024px)').matches;
    if (reduced || !isDesktop) return;

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const el = heroParallaxRef.current;
      if (!el) return;
      const y = Math.min(window.scrollY, 640);
      el.style.transform = `translate3d(0, ${(y * 0.12).toFixed(1)}px, 0)`;
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const establishedYear = siteSettings.establishedYear || '2009';
  const firmName = isAr
    ? 'المصرية للاستشارات الضريبية (ETC)'
    : 'Egyptian Tax for Consultation (ETC)';
  const establishedBadge = isAr
    ? `${siteSettings.brandName || 'ETC'} | تأسست عام ${establishedYear}`
    : `${siteSettings.brandName || 'ETC'} | Established in ${establishedYear}`;

  return (
    <div className="bg-white text-[#172033]">
      <SeoHead
        title={
          isAr
            ? 'المصرية للاستشارات الضريبية (ETC) — المحاسبة والضرائب والاستشارات المالية'
            : 'Egyptian Tax for Consultation (ETC) — Accounting, Tax & Financial Advisory'
        }
        description={t.hero.subheadline}
      />

      {/* 1. Premium Corporate Hero */}
      <section className="relative bg-[#071B34] text-white overflow-hidden">
        <div
          ref={heroParallaxRef}
          className="absolute inset-0 will-change-transform"
        >
          <SafeImage
            src={heroBgSrc}
            alt={isAr ? 'أفق مالي حديث في منطقة الأعمال' : 'Modern financial district skyline at twilight'}
            priority
            className="w-full h-full object-cover object-center hero-cinematic-img"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#071B34] via-[#071B34]/88 to-[#071B34]/50 rtl:bg-gradient-to-l"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_82%_24%,rgba(201,163,78,0.16),transparent_52%)] rtl:bg-[radial-gradient(ellipse_at_18%_24%,rgba(201,163,78,0.16),transparent_52%)] pointer-events-none"
            aria-hidden="true"
          />
        </div>

        <div className="relative max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-24 sm:py-32 lg:py-36">
          <div className="max-w-2xl">
            <p
              style={{ '--stagger-delay': '40ms' } as React.CSSProperties}
              className="hero-stagger text-xs font-semibold uppercase tracking-[0.18em] text-[#C9A34E] mb-3"
            >
              {establishedBadge}
            </p>
            <p
              style={{ '--stagger-delay': '100ms' } as React.CSSProperties}
              className="hero-stagger text-xs font-medium text-slate-300 mb-4 tracking-wide"
            >
              <EditableRegion contentKey="hero_kicker" fallback={firmName} />
            </p>
            <span
              aria-hidden="true"
              className="hero-gold-line block h-[2px] w-16 bg-gradient-to-r from-[#C9A34E] to-[#E7D5A3] rtl:bg-gradient-to-l mb-6"
            />
            <h1 className="hero-headline-reveal heading-balance text-[clamp(2.25rem,4.4vw,3.9rem)] font-semibold leading-[1.12] tracking-[-0.02em] text-white mb-6">
              <EditableRegion contentKey="hero_headline" fallback={t.hero.headline} />
            </h1>
            <p
              style={{ '--stagger-delay': '280ms' } as React.CSSProperties}
              className="hero-stagger text-base sm:text-lg text-slate-200 leading-relaxed max-w-xl mb-10"
            >
              <EditableRegion contentKey="hero_subheadline" fallback={t.hero.subheadline} multiline />
            </p>
            <div className="hero-cta-reveal flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
              <button
                type="button"
                onClick={() => navigate('/contact')}
                className="btn-contact-gold inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#C9A34E] hover:bg-[#B8923E] text-[#071B34] text-sm font-semibold whitespace-nowrap min-h-[48px] cursor-pointer"
              >
                <span>{t.hero.primaryCta}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/services')}
                className="btn-contact-navy inline-flex items-center justify-center px-7 py-3.5 border border-white/35 text-white text-sm font-medium hover:bg-white/5 whitespace-nowrap min-h-[48px] cursor-pointer"
              >
                {t.hero.secondaryCta}
              </button>
            </div>
          </div>
        </div>
        <div className="relative h-[2px] hero-gold-line bg-gradient-to-r from-[#071B34] via-[#C9A34E] to-[#071B34]" />
      </section>

      {/* 2. About ETC */}
      <section ref={aboutSectionRef} className="border-b border-slate-200 bg-white overflow-x-clip">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className={`lg:col-span-7 reveal-up ${aboutRevealed ? 'is-revealed' : ''}`}>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C9A34E] mb-3">
                {t.home.introKicker}
              </p>
              <h2 className="heading-balance text-[clamp(1.75rem,3vw,2.65rem)] font-semibold leading-[1.18] tracking-[-0.015em] text-[#071B34] mb-4">
                <EditableRegion contentKey="home_intro_title" fallback={t.home.introTitle} />
              </h2>
              <span
                aria-hidden="true"
                className="block h-[2px] w-16 bg-[#C9A34E] mb-6 gold-rule-reveal"
              />
              <p className="text-[16px] text-slate-600 leading-[1.75] max-w-2xl mb-7">
                <EditableRegion contentKey="home_intro_body" fallback={t.home.introBody} multiline />
              </p>
              <button
                type="button"
                onClick={() => navigate('/about')}
                className="group inline-flex items-center gap-2 text-sm font-semibold text-[#071B34] hover:text-[#102B50] transition-colors cursor-pointer"
              >
                <span>{t.home.introCta}</span>
                <ArrowRight className="w-4 h-4 text-[#C9A34E] transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
              </button>
            </div>

            <div
              style={{ '--reveal-delay': '140ms' } as React.CSSProperties}
              className={`lg:col-span-5 border-t lg:border-t-0 lg:border-s border-slate-200 pt-8 lg:pt-0 lg:ps-10 space-y-8 reveal-slide-side ${
                aboutRevealed ? 'is-revealed' : ''
              }`}
            >
              <div className="border-b border-slate-200 pb-6 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#C9A34E] mb-1">
                    {t.home.establishedLabel}
                  </p>
                  <p className="text-5xl sm:text-6xl font-semibold text-[#071B34] tabular-nums tracking-[-0.03em] leading-none">
                    <bdi dir="ltr">{establishedYear}</bdi>
                  </p>
                </div>
                <p className="text-xs text-slate-500 whitespace-nowrap">{establishedBadge}</p>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-3xl font-semibold text-[#071B34] tabular-nums">
                    <bdi dir="ltr">{DIVISION_GROUPS.length}</bdi>
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-snug">
                    {t.home.profileFact2Label}
                  </p>
                </div>
                <div>
                  <p className="text-3xl font-semibold text-[#071B34] tabular-nums">
                    <bdi dir="ltr">{SERVICE_DIVISIONS.length}</bdi>
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-snug">
                    {t.home.profileFact3Label}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Core Services (Premium Scroll Reveal & Hover Motion) */}
      <section
        ref={servicesSectionRef}
        className="bg-[#F8FAFC] py-20 lg:py-24 border-b border-slate-200 overflow-x-clip"
      >
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <div
            className={`flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 reveal-up ${
              servicesRevealed ? 'is-revealed' : ''
            }`}
          >
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C9A34E] mb-2">
                {t.home.servicesKicker}
              </p>
              <h2 className="heading-balance text-[clamp(1.75rem,3vw,2.65rem)] font-semibold text-[#071B34] leading-tight mb-3">
                {t.home.servicesTitle}
              </h2>
              <span
                aria-hidden="true"
                className="block h-[2px] w-20 bg-[#C9A34E] mb-4 gold-rule-reveal"
              />
              <p className="text-[15.5px] text-slate-600 leading-relaxed">
                {t.servicesPage.hubSubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/services')}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#071B34] hover:bg-[#102B50] text-white text-sm font-semibold transition-colors whitespace-nowrap self-start md:self-auto cursor-pointer"
            >
              <span>{t.megaMenu.viewAll}</span>
              <ArrowRight className="w-4 h-4 text-[#C9A34E] rtl:rotate-180" />
            </button>
          </div>

          {/* Cinematic Auto-Rotating Services Showcase */}
          <div className={`mb-10 reveal-up ${servicesRevealed ? 'is-revealed' : ''}`}>
            <ServicesShowcase />
          </div>

          {/* 5 Core Practice Categories Strip — Subtle Stagger */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {DIVISION_GROUPS.map((group, idx) => {
              const GroupIcon = getGroupIcon(group.id);
              const groupDivCount = SERVICE_DIVISIONS.filter((d) => d.group === group.id).length;
              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => navigate('/services')}
                  style={{ '--reveal-delay': `${180 + idx * 80}ms` } as React.CSSProperties}
                  className={`reveal-up ${
                    servicesRevealed ? 'is-revealed' : ''
                  } text-start bg-white border border-slate-200 hover:border-[#C9A34E] hover:shadow-sm px-5 py-4 transition-all duration-300 cursor-pointer group`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <GroupIcon
                      className="w-4 h-4 text-[#C9A34E] transition-transform duration-300 group-hover:-translate-y-0.5"
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                    <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                      <bdi dir="ltr">{groupDivCount}</bdi>
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-[#071B34] group-hover:text-[#102B50] leading-snug">
                    {group.name[locale]}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Why ETC */}
      <section ref={whySectionRef} className="bg-[#071B34] text-white py-20 lg:py-24 overflow-x-clip">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className={`max-w-2xl mb-12 reveal-up ${whyRevealed ? 'is-revealed' : ''}`}>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C9A34E] mb-2">
              {t.home.whyKicker}
            </p>
            <h2 className="heading-balance text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-tight mb-4">
              {t.home.whyTitle}
            </h2>
            <span
              aria-hidden="true"
              className="block h-[2px] w-20 bg-[#C9A34E] gold-rule-reveal"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 border-t border-white/15 pt-10">
            {COMPANY_PROFILE.whyEtc.map((item, idx) => (
              <div
                key={item.index}
                style={{ '--reveal-delay': `${idx * 95}ms` } as React.CSSProperties}
                className={`space-y-3 reveal-up ${whyRevealed ? 'is-revealed' : ''}`}
              >
                <p className="text-sm font-mono font-semibold text-[#C9A34E] tabular-nums">
                  <bdi dir="ltr">{item.index}</bdi>
                </p>
                <h3 className="text-lg font-semibold text-white">{item.title[locale]}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">{item.description[locale]}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Industries We Serve */}
      <section ref={industriesSectionRef} className="bg-white py-20 lg:py-24 border-b border-slate-200 overflow-x-clip">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <div
            className={`flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 reveal-up ${
              industriesRevealed ? 'is-revealed' : ''
            }`}
          >
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C9A34E] mb-2">
                {t.home.industriesKicker}
              </p>
              <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-semibold text-[#071B34] leading-tight mb-3">
                {t.home.industriesTitle}
              </h2>
              <span
                aria-hidden="true"
                className="block h-[2px] w-16 bg-[#C9A34E] mb-4 gold-rule-reveal"
              />
              <p className="text-sm text-slate-600 leading-relaxed">
                {t.home.industriesDisclaimer}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/industries')}
              className="group inline-flex items-center gap-2 text-sm font-semibold text-[#071B34] hover:text-[#102B50] whitespace-nowrap self-start md:self-auto cursor-pointer"
            >
              <span>{t.home.industriesCta}</span>
              <ArrowRight className="w-4 h-4 text-[#C9A34E] transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-slate-200">
            {INDUSTRIES.map((ind, idx) => (
              <a
                key={ind.id}
                href={localizeHref(`/industries/${ind.slug}`)}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(`/industries/${ind.slug}`);
                }}
                style={{ '--reveal-delay': `${Math.min(idx * 55, 360)}ms` } as React.CSSProperties}
                className={`group reveal-up ${
                  industriesRevealed ? 'is-revealed' : ''
                } border-b border-slate-200 py-6 pe-6 hover:bg-[#F8FAFC] hover:border-[#C9A34E]/60 px-3 transition-colors`}
              >
                <p className="text-xs font-mono font-semibold text-[#C9A34E] tabular-nums mb-1.5">
                  <bdi dir="ltr">{ind.index}</bdi>
                </p>
                <h3 className="text-base font-semibold text-[#071B34] group-hover:text-[#102B50] transition-colors">
                  {ind.name[locale]}
                </h3>
                <p className="text-sm text-slate-600 mt-1.5 line-clamp-2 leading-relaxed">
                  {ind.summary[locale]}
                </p>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Leadership (Real portrait of Mohamed Abdel Ghany) */}
      <LeadershipSection compact />

      {/* 7. Contact Us */}
      <ContactCardsSection />
    </div>
  );
}
