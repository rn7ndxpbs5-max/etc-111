import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  getActivePartnerIndustries,
  getPublishedPartners,
  type PartnerIndustryId,
} from '../data/partnersCatalog';
import { getGsap } from '../lib/gsap';
import { AmbientBackdrop } from '../components/AmbientBackdrop';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { KineticHeading } from '../components/KineticHeading';
import { PartnerLogoCard } from '../components/PartnerLogoCard';
import { SeoHead } from '../components/SeoHead';

type FilterValue = 'all' | PartnerIndustryId;

export function PartnersPage() {
  const { locale, t, navigate, localizeHref } = useApp();
  const isAr = locale === 'ar';
  const [selectedIndustry, setSelectedIndustry] = useState<FilterValue>('all');
  const pageRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLUListElement>(null);

  const publishedPartners = useMemo(() => getPublishedPartners(), []);
  const activeIndustries = useMemo(() => getActivePartnerIndustries(), []);

  const filteredPartners = useMemo(() => {
    if (selectedIndustry === 'all') return publishedPartners;
    return publishedPartners.filter((p) => p.industry === selectedIndustry);
  }, [publishedPartners, selectedIndustry]);

  const industryCounts = useMemo(() => {
    const counts = new Map<PartnerIndustryId, number>();
    for (const p of publishedPartners) {
      if (p.industry) counts.set(p.industry, (counts.get(p.industry) || 0) + 1);
    }
    return counts;
  }, [publishedPartners]);

  useEffect(() => {
    const root = pageRef.current;
    if (!root || typeof window === 'undefined') return;
    const { gsap } = getGsap();
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const ruleOrigin = isAr ? 'right center' : 'left center';
        const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        heroTl
          .from(
            root.querySelectorAll('[data-hero="kicker"]'),
            { y: 12, opacity: 0, duration: 0.45, clearProps: 'transform,opacity' },
            0.04
          )
          .from(
            root.querySelectorAll('[data-hero="headline"] .kinetic-token'),
            {
              yPercent: 105,
              opacity: 0,
              duration: 0.65,
              stagger: 0.04,
              clearProps: 'transform,opacity',
            },
            0.1
          )
          .from(
            root.querySelectorAll('[data-hero="rule"]'),
            {
              scaleX: 0,
              transformOrigin: ruleOrigin,
              duration: 0.68,
              clearProps: 'transform',
            },
            0.22
          )
          .from(
            root.querySelectorAll('[data-hero="subheadline"]'),
            { y: 16, opacity: 0, duration: 0.56, clearProps: 'transform,opacity' },
            0.28
          );
      });
    }, root);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, [isAr]);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || typeof window === 'undefined') return;
    const { gsap } = getGsap();
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          grid.querySelectorAll('[data-partner-card]'),
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.48,
            stagger: { amount: 0.36, from: 'start' },
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          }
        );
      });
    }, grid);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, [selectedIndustry]);

  return (
    <div ref={pageRef} className="bg-white text-[#172033]">
      <SeoHead
        title={t.partners.seoTitle}
        description={t.partners.seoDescription}
      />

      {/* Cinematic Navy Hero */}
      <section className="relative bg-[#071B34] text-white overflow-hidden">
        <AmbientBackdrop variant="hero" />
        <div className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-18 sm:py-22 lg:py-26">
          <Breadcrumbs
            dark
            items={[
              { label: t.nav.home, to: '/' },
              { label: t.partners.title },
            ]}
          />
          <div className="max-w-3xl">
            <p
              data-hero="kicker"
              className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C9A34E] mb-3"
            >
              {t.partners.kicker}
            </p>
            <h1
              data-hero="headline"
              className="heading-balance text-[clamp(2.1rem,4vw,3.45rem)] font-semibold leading-[1.14] tracking-[-0.02em] text-white mb-5"
            >
              <KineticHeading text={t.partners.title} locale={locale} mode="word" />
            </h1>
            <span
              data-hero="rule"
              aria-hidden="true"
              className="block h-[2px] w-20 bg-gradient-to-r from-[#C9A34E] to-[#E7D5A3] rtl:bg-gradient-to-l mb-6"
            />
            <p
              data-hero="subheadline"
              className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl"
            >
              {t.partners.subtitle}
            </p>
          </div>
        </div>
        <div className="relative z-10 h-[2px] bg-gradient-to-r from-[#071B34] via-[#C9A34E] to-[#071B34]" />
      </section>

      {/* Introduction & Interactive Sector Filter */}
      <section className="bg-[#FAF8F4] border-b border-slate-200/90">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7">
              <p className="text-[15.5px] sm:text-base text-slate-700 leading-[1.75] max-w-2xl">
                {t.partners.pageIntro}
              </p>
            </div>
            <div className="lg:col-span-5 lg:text-end">
              <p className="text-xs text-slate-500 uppercase tracking-[0.14em] mb-1">
                {t.partners.countLabel}
              </p>
              <p className="text-3xl sm:text-4xl font-semibold text-[#071B34] tabular-nums">
                <bdi dir="ltr">{publishedPartners.length}</bdi>
              </p>
            </div>
          </div>

          {/* Sector filters derived strictly from text printed on authentic logos */}
          <div className="mt-8 pt-6 border-t border-slate-200/80">
            <p className="text-xs font-medium text-slate-500 mb-3">
              {t.partners.filterLabel}
            </p>
            <div
              role="group"
              aria-label={t.partners.filterLabel}
              className="flex flex-wrap gap-2"
            >
              <button
                type="button"
                aria-pressed={selectedIndustry === 'all'}
                onClick={() => setSelectedIndustry('all')}
                className={`px-3.5 py-2 text-xs font-semibold border transition-colors whitespace-nowrap min-h-[38px] cursor-pointer ${
                  selectedIndustry === 'all'
                    ? 'bg-[#071B34] text-white border-[#071B34]'
                    : 'bg-white text-[#172033] border-slate-200 hover:border-[#C9A34E]'
                }`}
              >
                <span>{t.partners.filterAll}</span>{' '}
                <span className="tabular-nums opacity-75">({publishedPartners.length})</span>
              </button>

              {activeIndustries.map((ind) => {
                const count = industryCounts.get(ind.id) || 0;
                const active = selectedIndustry === ind.id;
                return (
                  <button
                    key={ind.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedIndustry(ind.id)}
                    className={`px-3.5 py-2 text-xs font-semibold border transition-colors whitespace-nowrap min-h-[38px] cursor-pointer ${
                      active
                        ? 'bg-[#071B34] text-white border-[#071B34]'
                        : 'bg-white text-[#172033] border-slate-200 hover:border-[#C9A34E]'
                    }`}
                  >
                    <span>{ind.label[locale]}</span>{' '}
                    <span className="tabular-nums opacity-75">({count})</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Static Accessible Responsive Partner Logo Grid */}
      <section className="bg-white py-16 lg:py-20">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <ul
            ref={gridRef}
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-5 list-none m-0 p-0"
          >
            {filteredPartners.map((partner) => (
              <li key={partner.id} data-partner-card>
                <PartnerLogoCard
                  partner={partner}
                  locale={locale}
                  showCaption
                />
              </li>
            ))}
          </ul>

          <div className="mt-12 pt-8 border-t border-slate-200/80 space-y-2 max-w-3xl">
            <p className="text-xs text-slate-600 leading-relaxed">
              {t.partners.disclaimer}
            </p>
            <p className="text-xs text-slate-500 leading-relaxed">
              {t.partners.sectorNote}
            </p>
          </div>
        </div>
      </section>

      {/* Corporate Contact CTA */}
      <section className="relative bg-[#071B34] text-white py-16 lg:py-20 overflow-hidden">
        <AmbientBackdrop variant="dark-section" />
        <div className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C9A34E] mb-2">
              {t.home.rfpBannerKicker}
            </p>
            <h2 className="heading-balance text-[clamp(1.6rem,2.8vw,2.25rem)] font-semibold leading-tight mb-3">
              {t.partners.ctaTitle}
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {t.partners.ctaBody}
            </p>
          </div>
          <a
            href={localizeHref('/contact')}
            onClick={(e) => {
              e.preventDefault();
              navigate('/contact');
            }}
            className="btn-contact-gold inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#C9A34E] hover:bg-[#B8923E] text-[#071B34] text-sm font-semibold whitespace-nowrap min-h-[48px] self-start md:self-auto"
          >
            <span>{t.partners.ctaButton}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  );
}
