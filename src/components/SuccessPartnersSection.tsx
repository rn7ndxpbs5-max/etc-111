import { useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getFeaturedPartners, getPublishedPartners } from '../data/partnersCatalog';
import { getGsap } from '../lib/gsap';
import { PartnerLogoCard } from './PartnerLogoCard';

/**
 * Homepage "OUR SUCCESS PARTNERS" showcase.
 * Features a smooth, dual-track horizontal marquee (pauses on hover/focus,
 * disables auto-movement under prefers-reduced-motion, no visible Pause button,
 * and zero duplicate accessible nodes).
 */
export function SuccessPartnersSection() {
  const { locale, t, navigate, localizeHref } = useApp();
  const isAr = locale === 'ar';
  const sectionRef = useRef<HTMLElement>(null);

  const featuredPartners = getFeaturedPartners();
  const totalPublished = getPublishedPartners().length;

  useEffect(() => {
    const root = sectionRef.current;
    if (!root || typeof window === 'undefined') return;

    const { gsap } = getGsap();
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const ruleOrigin = isAr ? 'right center' : 'left center';
        const tl = gsap.timeline({
          scrollTrigger: { trigger: root, start: 'top 86%', once: true },
          defaults: { ease: 'power3.out' },
        });
        tl.from(
          root.querySelectorAll('[data-gsap="partners-head"]'),
          { y: 20, opacity: 0, duration: 0.58, stagger: 0.08, clearProps: 'transform,opacity' },
          0
        )
          .from(
            root.querySelectorAll('[data-gsap="partners-rule"]'),
            {
              scaleX: 0,
              transformOrigin: ruleOrigin,
              duration: 0.64,
              ease: 'power2.out',
              clearProps: 'transform',
            },
            0.12
          )
          .from(
            root.querySelectorAll('[data-gsap="partners-rail"]'),
            { y: 18, opacity: 0, duration: 0.66, ease: 'power2.out', clearProps: 'transform,opacity' },
            0.18
          );
      });
    }, root);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, [isAr]);

  if (featuredPartners.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="home-partners-heading"
      className="relative bg-[#FAF8F4] py-20 lg:py-24 border-b border-slate-200/90 overflow-x-clip"
    >
      {/* Subtle champagne-gold ambient illumination */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(201,163,78,0.09),transparent_62%)]"
      />

      <div className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p
              data-gsap="partners-head"
              className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C9A34E] mb-2"
            >
              {t.partners.kicker}
            </p>
            <h2
              id="home-partners-heading"
              data-gsap="partners-head"
              className="heading-balance text-[clamp(1.75rem,3vw,2.6rem)] font-semibold text-[#071B34] leading-tight mb-3"
            >
              {t.partners.title}
            </h2>
            <span
              data-gsap="partners-rule"
              aria-hidden="true"
              className="block h-[2px] w-20 bg-gradient-to-r from-[#C9A34E] to-[#E7D5A3] rtl:bg-gradient-to-l mb-4"
            />
            <p
              data-gsap="partners-head"
              className="text-[15.5px] text-slate-600 leading-relaxed"
            >
              {t.partners.subtitle}
            </p>
          </div>

          <div data-gsap="partners-head" className="flex flex-col items-start md:items-end gap-2 shrink-0">
            <a
              href={localizeHref('/our-partners')}
              onClick={(e) => {
                e.preventDefault();
                navigate('/our-partners');
              }}
              className="btn-contact-navy inline-flex items-center gap-2 px-6 py-3 bg-[#071B34] hover:bg-[#102B50] border border-[#071B34] text-white text-sm font-semibold whitespace-nowrap min-h-[44px]"
            >
              <span>{t.partners.viewAllCta}</span>
              <ArrowRight className="w-4 h-4 text-[#C9A34E] rtl:rotate-180" aria-hidden="true" />
            </a>
            <p className="text-xs text-slate-500 tabular-nums">
              {isAr
                ? `${totalPublished} شريكًا موثقًا من ملف الشركة`
                : `${totalPublished} verified organizations from ETC’s profile`}
            </p>
          </div>
        </div>
      </div>

      {/* Seamless horizontal showcase (auto-pauses on hover/focus; static wrapped grid under reduced motion) */}
      <div
        data-gsap="partners-rail"
        className="partners-marquee-shell relative z-10 max-w-[1600px] mx-auto overflow-hidden"
        role="region"
        aria-label={t.partners.carouselAria}
      >
        {/* Edge fade gradients blending into soft ivory */}
        <div
          aria-hidden="true"
          className="partners-edge-fade pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-20 lg:w-28 z-20 bg-gradient-to-r from-[#FAF8F4] to-transparent"
        />
        <div
          aria-hidden="true"
          className="partners-edge-fade pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-20 lg:w-28 z-20 bg-gradient-to-l from-[#FAF8F4] to-transparent"
        />

        <div className="partners-marquee-track flex w-max">
          {/* Primary accessible group */}
          <ul
            className="partners-marquee-group flex items-center gap-4 sm:gap-5 pe-4 sm:pe-5 list-none m-0 p-0"
          >
            {featuredPartners.map((partner) => (
              <li key={partner.id} className="shrink-0">
                <PartnerLogoCard
                  partner={partner}
                  locale={locale}
                  compact
                  tabIndex={0}
                />
              </li>
            ))}
          </ul>

          {/* Visual clone solely for seamless loop continuity — completely hidden from assistive tech & tab order */}
          <div
            aria-hidden="true"
            className="partners-marquee-clone flex items-center gap-4 sm:gap-5 pe-4 sm:pe-5"
          >
            {featuredPartners.map((partner) => (
              <div key={`clone-${partner.id}`} className="shrink-0">
                <PartnerLogoCard partner={partner} locale={locale} compact />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Discreet compliance note */}
      <div className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 mt-8">
        <p className="text-xs text-slate-500 max-w-3xl leading-relaxed">
          {t.partners.disclaimer}
        </p>
      </div>
    </section>
  );
}
