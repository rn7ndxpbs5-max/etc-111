import { useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COMPANY_PROFILE, HERO_VISUALS } from '../data/companyProfile';
import { DIVISION_GROUPS, SERVICE_DIVISIONS } from '../data/serviceCatalog';
import { INDUSTRIES } from '../data/industries';
import { getGroupIcon } from '../utils/divisionIcons';
import { getGsap } from '../lib/gsap';
import { AmbientBackdrop } from '../components/AmbientBackdrop';
import { KineticHeading } from '../components/KineticHeading';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { ServicesShowcase } from '../components/ServicesShowcase';
import { LeadershipSection } from '../components/LeadershipSection';
import { SuccessPartnersSection } from '../components/SuccessPartnersSection';
import { ContactCardsSection } from '../components/ContactCardsSection';
import { EditableRegion } from '../components/EditableRegion';
import { resolveSiteContentImage } from '../utils/cmsHelpers';

export function HomePage() {
  const { locale, t, navigate, localizeHref, siteSettings, cmsContent } = useApp();
  const isAr = locale === 'ar';
  const heroBgSrc = resolveSiteContentImage(cmsContent, 'hero_image', HERO_VISUALS.heroMain, false);

  const pageRef = useRef<HTMLDivElement>(null);
  const heroSectionRef = useRef<HTMLElement>(null);
  const heroParallaxRef = useRef<HTMLDivElement>(null);
  const heroImageRef = useRef<HTMLDivElement>(null);

  // Single GSAP context for the 6-phase hero opening + unique ScrollTrigger section choreography
  useEffect(() => {
    const root = pageRef.current;
    if (!root || typeof window === 'undefined') return;

    const { gsap, ScrollTrigger } = getGsap();
    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const slideX = isAr ? -28 : 28;
        const ruleOrigin = isAr ? 'right center' : 'left center';

        // -----------------------------------------------------------
        // 1. 6-Phase Cinematic Hero Opening (non-blocking, ~1.65s)
        //    Phase 1: Gold light sweep (.hero-light-sweep CSS) + badge
        //    Phase 2: Masked kinetic word reveal (AR intact words)
        //    Phase 3: Hero backdrop clip-path reveal + slow zoom
        //    Phase 4: Gold rule draw + firm kicker + description rise
        //    Phase 5: Primary & secondary CTAs rise (+ gold CTA sheen)
        //    Phase 6: Ambient depth settle
        // -----------------------------------------------------------
        const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

        heroTl.from(
          '[data-hero="badge"]',
          { y: 14, opacity: 0, duration: 0.45, clearProps: 'transform,opacity' },
          0.02
        );

        if (heroImageRef.current) {
          heroTl.fromTo(
            heroImageRef.current,
            { clipPath: 'inset(0% 0% 8% 0%)', scale: 1.07, opacity: 0.25 },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              scale: 1.02,
              opacity: 0.52,
              duration: 1.35,
              ease: 'power2.out',
              clearProps: 'clipPath',
            },
            0.04
          );
        }

        heroTl.from(
          '[data-hero="headline"] .kinetic-token',
          {
            yPercent: 108,
            opacity: 0,
            duration: 0.68,
            stagger: 0.045,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
          0.1
        );

        heroTl.from(
          '[data-hero="kicker"]',
          { y: 12, opacity: 0, duration: 0.48, clearProps: 'transform,opacity' },
          0.18
        );

        heroTl.from(
          '[data-hero="rule"]',
          {
            scaleX: 0,
            opacity: 0.35,
            transformOrigin: ruleOrigin,
            duration: 0.72,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          },
          0.26
        );

        heroTl.from(
          '[data-hero="subheadline"]',
          { y: 18, opacity: 0, duration: 0.62, clearProps: 'transform,opacity' },
          0.34
        );

        heroTl.from(
          '[data-hero="cta"]',
          { y: 16, opacity: 0, duration: 0.58, stagger: 0.08, clearProps: 'transform,opacity' },
          0.54
        );

        heroTl.from(
          '[data-hero="bottom-rule"]',
          {
            scaleX: 0,
            opacity: 0.5,
            duration: 0.9,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          },
          0.42
        );

        // -----------------------------------------------------------
        // 2. About ETC — Editorial precision + side metrics entrance
        // -----------------------------------------------------------
        const aboutSection = root.querySelector('[data-gsap-section="about"]');
        if (aboutSection) {
          const aboutTl = gsap.timeline({
            scrollTrigger: { trigger: aboutSection, start: 'top 84%', once: true },
            defaults: { ease: 'power3.out' },
          });
          aboutTl
            .from(
              aboutSection.querySelectorAll('[data-gsap="about-copy"]'),
              { y: 24, opacity: 0, duration: 0.62, stagger: 0.08, clearProps: 'transform,opacity' },
              0
            )
            .from(
              aboutSection.querySelectorAll('[data-gsap="about-rule"]'),
              {
                scaleX: 0,
                transformOrigin: ruleOrigin,
                duration: 0.68,
                ease: 'power2.out',
                clearProps: 'transform',
              },
              0.12
            )
            .from(
              aboutSection.querySelectorAll('[data-gsap="about-metrics"]'),
              {
                x: window.innerWidth >= 1024 ? slideX : 0,
                y: window.innerWidth >= 1024 ? 0 : 20,
                opacity: 0,
                duration: 0.68,
                clearProps: 'transform,opacity',
              },
              0.14
            );
        }

        // -----------------------------------------------------------
        // 4. Services — Showcase depth reveal + wave category cascade
        // -----------------------------------------------------------
        const servicesSection = root.querySelector('[data-gsap-section="services"]');
        if (servicesSection) {
          const svcTl = gsap.timeline({
            scrollTrigger: { trigger: servicesSection, start: 'top 86%', once: true },
            defaults: { ease: 'power3.out' },
          });
          svcTl
            .from(
              servicesSection.querySelectorAll('[data-gsap="services-head"]'),
              { y: 22, opacity: 0, duration: 0.58, stagger: 0.08, clearProps: 'transform,opacity' },
              0
            )
            .from(
              servicesSection.querySelectorAll('[data-gsap="services-rule"]'),
              {
                scaleX: 0,
                transformOrigin: ruleOrigin,
                duration: 0.64,
                ease: 'power2.out',
                clearProps: 'transform',
              },
              0.1
            )
            .from(
              servicesSection.querySelectorAll('[data-gsap="services-showcase"]'),
              {
                y: 28,
                scale: 0.985,
                opacity: 0,
                duration: 0.72,
                ease: 'power2.out',
                clearProps: 'transform,opacity',
              },
              0.12
            )
            .from(
              servicesSection.querySelectorAll('[data-gsap="services-tile"]'),
              {
                y: 20,
                opacity: 0,
                duration: 0.52,
                stagger: 0.06,
                clearProps: 'transform,opacity',
              },
              0.24
            );
        }

        // -----------------------------------------------------------
        // 5. Why ETC — Executive hairline draw + progressive pillars
        // -----------------------------------------------------------
        const whySection = root.querySelector('[data-gsap-section="why"]');
        if (whySection) {
          const whyTl = gsap.timeline({
            scrollTrigger: { trigger: whySection, start: 'top 84%', once: true },
            defaults: { ease: 'power3.out' },
          });
          whyTl
            .from(
              whySection.querySelectorAll('[data-gsap="why-head"]'),
              { y: 22, opacity: 0, duration: 0.58, stagger: 0.08, clearProps: 'transform,opacity' },
              0
            )
            .from(
              whySection.querySelectorAll('[data-gsap="why-rule"]'),
              {
                scaleX: 0,
                transformOrigin: ruleOrigin,
                duration: 0.68,
                ease: 'power2.out',
                clearProps: 'transform',
              },
              0.1
            )
            .from(
              whySection.querySelectorAll('[data-gsap="why-divider"]'),
              {
                scaleX: 0,
                transformOrigin: ruleOrigin,
                duration: 0.85,
                ease: 'power2.inOut',
                clearProps: 'transform',
              },
              0.14
            )
            .from(
              whySection.querySelectorAll('[data-gsap="why-pillar"]'),
              {
                y: 24,
                opacity: 0,
                duration: 0.56,
                stagger: 0.085,
                clearProps: 'transform,opacity',
              },
              0.18
            );
        }

        // -----------------------------------------------------------
        // 6. Industries — Crisp diagonal grid stagger
        // -----------------------------------------------------------
        const industriesSection = root.querySelector('[data-gsap-section="industries"]');
        if (industriesSection) {
          const indTl = gsap.timeline({
            scrollTrigger: { trigger: industriesSection, start: 'top 86%', once: true },
            defaults: { ease: 'power2.out' },
          });
          indTl
            .from(
              industriesSection.querySelectorAll('[data-gsap="ind-head"]'),
              { y: 20, opacity: 0, duration: 0.54, stagger: 0.08, clearProps: 'transform,opacity' },
              0
            )
            .from(
              industriesSection.querySelectorAll('[data-gsap="ind-rule"]'),
              {
                scaleX: 0,
                transformOrigin: ruleOrigin,
                duration: 0.62,
                clearProps: 'transform',
              },
              0.1
            )
            .from(
              industriesSection.querySelectorAll('[data-gsap="ind-tile"]'),
              {
                y: 16,
                opacity: 0,
                duration: 0.48,
                stagger: { each: 0.045, from: 'start' },
                clearProps: 'transform,opacity',
              },
              0.16
            );
        }

        ScrollTrigger.refresh();
      });

      // Desktop-only gentle hero parallax (single scroll system, sibling query)
      mm.add('(prefers-reduced-motion: no-preference) and (min-width: 1024px)', () => {
        if (heroParallaxRef.current && heroSectionRef.current) {
          gsap.to(heroParallaxRef.current, {
            y: 68,
            ease: 'none',
            scrollTrigger: {
              trigger: heroSectionRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.45,
            },
          });
        }
      });
    }, root);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, [isAr, locale]);

  const establishedYear = siteSettings.establishedYear || '2009';
  const firmName = isAr
    ? 'المصرية للاستشارات الضريبية (ETC)'
    : 'Egyptian Tax for Consultation (ETC)';
  const establishedBadge = isAr
    ? `${siteSettings.brandName || 'ETC'} | تأسست عام ${establishedYear}`
    : `${siteSettings.brandName || 'ETC'} | Established in ${establishedYear}`;

  return (
    <div ref={pageRef} className="bg-white text-[#172033]">
      <SeoHead
        title={
          isAr
            ? 'المصرية للاستشارات الضريبية (ETC) — المحاسبة والضرائب والاستشارات المالية'
            : 'Egyptian Tax for Consultation (ETC) — Accounting, Tax & Financial Advisory'
        }
        description={t.hero.subheadline}
      />

      {/* 1. Premium Corporate Hero — 6-Phase Cinematic Opening */}
      <section
        ref={heroSectionRef}
        className="relative bg-[#071B34] text-white overflow-hidden"
      >
        <div
          ref={heroParallaxRef}
          className="absolute inset-0 will-change-transform"
        >
          <div
            ref={heroImageRef}
            className="absolute inset-0 opacity-[0.52] origin-center will-change-transform"
          >
            <SafeImage
              src={heroBgSrc}
              alt={isAr ? 'أفق مالي حديث في منطقة الأعمال' : 'Modern financial district skyline at twilight'}
              priority
              className="w-full h-full object-cover object-center"
            />
          </div>
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#071B34] via-[#071B34]/88 to-[#071B34]/48 rtl:bg-gradient-to-l"
            aria-hidden="true"
          />
        </div>

        {/* Ambient directional light, hairline geometry & desktop gold particles */}
        <AmbientBackdrop variant="hero" />

        {/* Phase 1 gold architectural light sweep */}
        <div
          aria-hidden="true"
          className="hero-light-sweep pointer-events-none absolute inset-y-0 w-1/2 z-10"
        />

        <div className="relative z-20 max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-24 sm:py-32 lg:py-36">
          <div className="max-w-2xl">
            <p
              data-hero="badge"
              className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C9A34E] mb-3"
            >
              {establishedBadge}
            </p>
            <p
              data-hero="kicker"
              className="text-xs font-medium text-slate-300 mb-4 tracking-wide"
            >
              <EditableRegion contentKey="hero_kicker" fallback={firmName} />
            </p>
            <span
              data-hero="rule"
              aria-hidden="true"
              className="block h-[2px] w-16 bg-gradient-to-r from-[#C9A34E] to-[#E7D5A3] rtl:bg-gradient-to-l mb-6"
            />
            <h1
              data-hero="headline"
              className="heading-balance text-[clamp(2.25rem,4.4vw,3.9rem)] font-semibold leading-[1.12] tracking-[-0.02em] text-white mb-6"
            >
              <EditableRegion contentKey="hero_headline" fallback={t.hero.headline}>
                {(value) => <KineticHeading text={value} locale={locale} mode="word" />}
              </EditableRegion>
            </h1>
            <p
              data-hero="subheadline"
              className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-xl mb-10"
            >
              <EditableRegion contentKey="hero_subheadline" fallback={t.hero.subheadline} multiline />
            </p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
              <button
                data-hero="cta"
                type="button"
                onClick={() => navigate('/contact')}
                className="btn-contact-gold btn-contact-gold-intro inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#C9A34E] hover:bg-[#B8923E] text-[#071B34] text-sm font-semibold whitespace-nowrap min-h-[48px] cursor-pointer"
              >
                <span>{t.hero.primaryCta}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>
              <button
                data-hero="cta"
                type="button"
                onClick={() => navigate('/services')}
                className="btn-contact-navy inline-flex items-center justify-center px-7 py-3.5 border border-white/35 text-white text-sm font-medium hover:bg-white/5 whitespace-nowrap min-h-[48px] cursor-pointer"
              >
                {t.hero.secondaryCta}
              </button>
            </div>
          </div>
        </div>
        <div
          data-hero="bottom-rule"
          className="relative z-20 h-[2px] bg-gradient-to-r from-[#071B34] via-[#C9A34E] to-[#071B34]"
        />
      </section>

      {/* 2. About ETC */}
      <section data-gsap-section="about" className="border-b border-slate-200 bg-white overflow-x-clip">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-7">
              <p
                data-gsap="about-copy"
                className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C9A34E] mb-3"
              >
                {t.home.introKicker}
              </p>
              <h2
                data-gsap="about-copy"
                className="heading-balance text-[clamp(1.75rem,3vw,2.65rem)] font-semibold leading-[1.18] tracking-[-0.015em] text-[#071B34] mb-4"
              >
                <EditableRegion contentKey="home_intro_title" fallback={t.home.introTitle} />
              </h2>
              <span
                data-gsap="about-rule"
                aria-hidden="true"
                className="block h-[2px] w-16 bg-[#C9A34E] mb-6"
              />
              <p
                data-gsap="about-copy"
                className="text-[16px] text-slate-600 leading-[1.75] max-w-2xl mb-7"
              >
                <EditableRegion contentKey="home_intro_body" fallback={t.home.introBody} multiline />
              </p>
              <button
                data-gsap="about-copy"
                type="button"
                onClick={() => navigate('/about')}
                className="group inline-flex items-center gap-2 text-sm font-semibold text-[#071B34] hover:text-[#102B50] transition-colors cursor-pointer"
              >
                <span>{t.home.introCta}</span>
                <ArrowRight className="w-4 h-4 text-[#C9A34E] transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
              </button>
            </div>

            <div
              data-gsap="about-metrics"
              className="lg:col-span-5 border-t lg:border-t-0 lg:border-s border-slate-200 pt-8 lg:pt-0 lg:ps-10 space-y-8"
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

      {/* 3. Core Services (2s Advanced 3D Showcase + Wave Category Strip) */}
      <section
        data-gsap-section="services"
        className="bg-[#F8FAFC] py-20 lg:py-24 border-b border-slate-200 overflow-x-clip"
      >
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p
                data-gsap="services-head"
                className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C9A34E] mb-2"
              >
                {t.home.servicesKicker}
              </p>
              <h2
                data-gsap="services-head"
                className="heading-balance text-[clamp(1.75rem,3vw,2.65rem)] font-semibold text-[#071B34] leading-tight mb-3"
              >
                {t.home.servicesTitle}
              </h2>
              <span
                data-gsap="services-rule"
                aria-hidden="true"
                className="block h-[2px] w-20 bg-[#C9A34E] mb-4"
              />
              <p
                data-gsap="services-head"
                className="text-[15.5px] text-slate-600 leading-relaxed"
              >
                {t.servicesPage.hubSubtitle}
              </p>
            </div>
            <button
              data-gsap="services-head"
              type="button"
              onClick={() => navigate('/services')}
              className="btn-contact-navy inline-flex items-center gap-2 px-5 py-2.5 bg-[#071B34] hover:bg-[#102B50] border border-[#071B34] text-white text-sm font-semibold whitespace-nowrap self-start md:self-auto cursor-pointer"
            >
              <span>{t.megaMenu.viewAll}</span>
              <ArrowRight className="w-4 h-4 text-[#C9A34E] rtl:rotate-180" />
            </button>
          </div>

          {/* Cinematic 3D Auto-Rotating Services Showcase (5000ms interval) */}
          <div data-gsap="services-showcase" className="mb-10">
            <ServicesShowcase />
          </div>

          {/* 5 Core Practice Categories Strip — Wave Stagger */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {DIVISION_GROUPS.map((group) => {
              const GroupIcon = getGroupIcon(group.id);
              const groupDivCount = SERVICE_DIVISIONS.filter((d) => d.group === group.id).length;
              return (
                <div key={group.id} data-gsap="services-tile">
                  <button
                    type="button"
                    onClick={() => navigate('/services')}
                    className="w-full h-full text-start bg-white border border-slate-200 hover:border-[#C9A34E] hover:shadow-sm hover:-translate-y-0.5 active:scale-[0.99] px-5 py-4 transition-[color,background-color,border-color,box-shadow,transform] duration-300 cursor-pointer group"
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
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Why ETC */}
      <section
        data-gsap-section="why"
        className="relative bg-[#071B34] text-white py-20 lg:py-24 overflow-hidden"
      >
        <AmbientBackdrop variant="dark-section" />

        <div className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="max-w-2xl mb-12">
            <p
              data-gsap="why-head"
              className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C9A34E] mb-2"
            >
              {t.home.whyKicker}
            </p>
            <h2
              data-gsap="why-head"
              className="heading-balance text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-tight mb-4"
            >
              {t.home.whyTitle}
            </h2>
            <span
              data-gsap="why-rule"
              aria-hidden="true"
              className="block h-[2px] w-20 bg-[#C9A34E]"
            />
          </div>

          <div
            data-gsap="why-divider"
            aria-hidden="true"
            className="h-px w-full bg-white/15 mb-10"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {COMPANY_PROFILE.whyEtc.map((item) => (
              <div
                key={item.index}
                data-gsap="why-pillar"
                className="space-y-3"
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
      <section
        data-gsap-section="industries"
        className="bg-white py-20 lg:py-24 border-b border-slate-200 overflow-x-clip"
      >
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p
                data-gsap="ind-head"
                className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C9A34E] mb-2"
              >
                {t.home.industriesKicker}
              </p>
              <h2
                data-gsap="ind-head"
                className="text-[clamp(1.75rem,3vw,2.5rem)] font-semibold text-[#071B34] leading-tight mb-3"
              >
                {t.home.industriesTitle}
              </h2>
              <span
                data-gsap="ind-rule"
                aria-hidden="true"
                className="block h-[2px] w-16 bg-[#C9A34E] mb-4"
              />
              <p
                data-gsap="ind-head"
                className="text-sm text-slate-600 leading-relaxed"
              >
                {t.home.industriesDisclaimer}
              </p>
            </div>
            <button
              data-gsap="ind-head"
              type="button"
              onClick={() => navigate('/industries')}
              className="group inline-flex items-center gap-2 text-sm font-semibold text-[#071B34] hover:text-[#102B50] whitespace-nowrap self-start md:self-auto cursor-pointer"
            >
              <span>{t.home.industriesCta}</span>
              <ArrowRight className="w-4 h-4 text-[#C9A34E] transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-slate-200">
            {INDUSTRIES.map((ind) => (
              <a
                key={ind.id}
                data-gsap="ind-tile"
                href={localizeHref(`/industries/${ind.slug}`)}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(`/industries/${ind.slug}`);
                }}
                className="group border-b border-slate-200 py-6 pe-6 hover:bg-[#F8FAFC] hover:border-[#C9A34E]/60 px-3 transition-[color,background-color,border-color] duration-300"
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

      {/* 7. Our Success Partners (Authentic logos from ETC company profile) */}
      <SuccessPartnersSection />

      {/* 8. Contact Us */}
      <ContactCardsSection />
    </div>
  );
}
