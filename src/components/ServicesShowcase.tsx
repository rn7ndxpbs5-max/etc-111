import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { HERO_VISUALS } from '../data/companyProfile';
import { DIVISION_GROUPS, getHomepageDivisions } from '../data/serviceCatalog';
import { getDivisionIcon } from '../utils/divisionIcons';
import { getGsap } from '../lib/gsap';
import { AmbientBackdrop } from './AmbientBackdrop';
import { KineticHeading } from './KineticHeading';
import { SafeImage } from './SafeImage';

const ROTATION_INTERVAL_MS = 5000;

const DIVISION_IMAGES: Record<string, string> = {
  'tax-services': HERO_VISUALS.taxGlass,
  'international-tax': HERO_VISUALS.heroMain,
  'accounting-bookkeeping': HERO_VISUALS.accountingMarble,
  'audit-assurance': HERO_VISUALS.auditAtrium,
  'financial-advisory': HERO_VISUALS.advisoryVista,
  'social-insurance': HERO_VISUALS.taxGlass,
};

// Dynamic deep corporate navy tones per service division (preserving ETC identity)
const DIVISION_BACKGROUNDS: Record<string, string> = {
  'tax-services': 'linear-gradient(135deg, #071B34 0%, #0E2A4D 60%, #071B34 100%)',
  'international-tax': 'linear-gradient(135deg, #06182F 0%, #102B50 55%, #0A213F 100%)',
  'accounting-bookkeeping': 'linear-gradient(135deg, #081D36 0%, #132C4A 60%, #07192E 100%)',
  'audit-assurance': 'linear-gradient(135deg, #05152A 0%, #0D2647 58%, #071B34 100%)',
  'financial-advisory': 'linear-gradient(135deg, #081C34 0%, #112A48 55%, #0F233B 100%)',
  'social-insurance': 'linear-gradient(135deg, #071B34 0%, #0F2948 58%, #081B30 100%)',
};

// Concise navigation tab labels (full official division names remain unchanged in headings/links/ARIA)
const SHORT_TAB_LABELS: Record<string, { en: string; ar: string }> = {
  'tax-services': { en: 'Tax Services', ar: 'الضرائب' },
  'international-tax': { en: 'International Tax', ar: 'الضرائب الدولية' },
  'accounting-bookkeeping': { en: 'Accounting', ar: 'المحاسبة' },
  'audit-assurance': { en: 'Internal Audit', ar: 'المراجعة الداخلية' },
  'financial-advisory': { en: 'Financial Advisory', ar: 'الاستشارات المالية' },
  'social-insurance': { en: 'Social Insurance', ar: 'التأمينات الاجتماعية' },
};

/**
 * Premium category-navigated 3D Services Showcase powered by a single GSAP controller.
 * - Advances automatically every 5000ms while autoplay is active.
 * - Coordinated ~720ms non-overlapping cinematic transitions:
 *   smooth outgoing title fade + upward description lift, directional image reveal mask,
 *   gold light sweep, dynamic navy backdrop shift, Arabic-safe kinetic title reveal,
 *   and animated gold accent line.
 * - Horizontal interactive category navigation strip with icons, short labels,
 *   active gold glow + 5s progress line, touch swiping, and compact circular arrows.
 * - Pauses safely on hover, keyboard focus, hidden tab, Space-key toggle, or reduced motion.
 */
export function ServicesShowcase() {
  const { locale, t, navigate, localizeHref, services } = useApp();
  const isAr = locale === 'ar';

  const slides = useMemo(() => {
    const featured = getHomepageDivisions();
    return featured.map((div) => {
      const group = DIVISION_GROUPS.find((g) => g.id === div.group);
      const count = services.filter((s) => s.divisionId === div.id).length;
      const short = SHORT_TAB_LABELS[div.id];
      return {
        division: div,
        shortLabel: short ? short[locale] : div.name[locale],
        groupLabel: group ? group.name[locale] : '',
        serviceCount: count,
        imageSrc: DIVISION_IMAGES[div.id] || HERO_VISUALS.heroMain,
        bgGradient: DIVISION_BACKGROUNDS[div.id] || DIVISION_BACKGROUNDS['tax-services'],
      };
    });
  }, [locale, services]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [cycleTick, setCycleTick] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isKeyboardFocused, setIsKeyboardFocused] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(
    () => typeof document !== 'undefined' && document.hidden
  );
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const sweepRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const navStripRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const prevIndexRef = useRef(0);
  const isTransitioningRef = useRef(false);
  const activeTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const exitTweenRef = useRef<gsap.core.Tween | null>(null);
  const hasMountedRef = useRef(false);

  const safeActiveIndex = slides.length > 0 ? activeIndex % slides.length : 0;

  // Preload unique showcase images once for zero-flash mask reveals
  useEffect(() => {
    if (typeof Image === 'undefined') return;
    new Set(Object.values(DIVISION_IMAGES)).forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVisibility = () => setIsTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // Keep active category tab visible horizontally WITHOUT scrolling the page vertically
  useEffect(() => {
    const strip = navStripRef.current;
    const tab = tabRefs.current[safeActiveIndex];
    if (!strip || !tab) return;
    if (strip.scrollWidth <= strip.clientWidth + 2) return;

    const stripRect = strip.getBoundingClientRect();
    const tabRect = tab.getBoundingClientRect();
    const tabCenter = tabRect.left + tabRect.width / 2;
    const stripCenter = stripRect.left + stripRect.width / 2;
    const delta = tabCenter - stripCenter;

    strip.scrollTo({
      left: strip.scrollLeft + delta,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  }, [safeActiveIndex, locale, reducedMotion]);

  // Clean up any running exit tween on unmount
  useEffect(() => {
    return () => {
      if (exitTweenRef.current) {
        exitTweenRef.current.kill();
        exitTweenRef.current = null;
      }
      if (activeTimelineRef.current) {
        activeTimelineRef.current.kill();
        activeTimelineRef.current = null;
      }
    };
  }, []);

  // Ensure proper initial layer opacity on mount
  useEffect(() => {
    const { gsap } = getGsap();
    layerRefs.current.forEach((layer, idx) => {
      if (!layer) return;
      gsap.set(layer, {
        opacity: idx === safeActiveIndex ? 1 : 0,
        scale: idx === safeActiveIndex ? 1 : 1.07,
        clipPath: idx === safeActiveIndex ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 0% 100%)',
        zIndex: idx === safeActiveIndex ? 2 : 0,
      });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slides.length]);

  // Run coordinated ~720ms GSAP cinematic reveal whenever safeActiveIndex changes
  useEffect(() => {
    if (slides.length === 0) return;
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      prevIndexRef.current = safeActiveIndex;
      return;
    }
    const prevIdx = prevIndexRef.current;
    prevIndexRef.current = safeActiveIndex;

    const { gsap } = getGsap();
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 1024;
    const incomingLayer = layerRefs.current[safeActiveIndex];
    const outgoingLayer = prevIdx !== safeActiveIndex ? layerRefs.current[prevIdx] : null;
    const contentEl = contentRef.current;
    const sweepEl = sweepRef.current;

    if (activeTimelineRef.current) {
      activeTimelineRef.current.kill();
      activeTimelineRef.current = null;
    }

    if (reducedMotion) {
      layerRefs.current.forEach((layer, idx) => {
        if (!layer) return;
        gsap.set(layer, {
          opacity: idx === safeActiveIndex ? 1 : 0,
          scale: 1,
          clipPath: 'inset(0% 0% 0% 0%)',
          zIndex: idx === safeActiveIndex ? 2 : 0,
        });
      });
      if (contentEl) {
        gsap.set(
          contentEl.querySelectorAll('.kinetic-token, .showcase-meta, .showcase-desc, .showcase-icon, .showcase-rule'),
          { opacity: 1, y: 0, x: 0, scale: 1, clearProps: 'transform,clipPath' }
        );
      }
      isTransitioningRef.current = false;
      return;
    }

    const tl = gsap.timeline({
      defaults: { ease: 'power3.out' },
      onStart: () => {
        isTransitioningRef.current = true;
      },
      onComplete: () => {
        isTransitioningRef.current = false;
        if (outgoingLayer) {
          gsap.set(outgoingLayer, { zIndex: 0, opacity: 0 });
        }
      },
    });
    activeTimelineRef.current = tl;

    // 1. Outgoing image eases softly back beneath reveal mask
    if (outgoingLayer) {
      tl.set(outgoingLayer, { zIndex: 1 }, 0).to(
        outgoingLayer,
        {
          opacity: 0,
          scale: isMobile ? 0.98 : 0.95,
          duration: 0.62,
          ease: 'power2.inOut',
        },
        0
      );
    }

    // 2. Subtle champagne-gold sweep beam
    if (sweepEl) {
      tl.fromTo(
        sweepEl,
        { xPercent: isAr ? 130 : -130, opacity: 0 },
        {
          xPercent: isAr ? -130 : 130,
          opacity: 0.72,
          duration: 0.68,
          ease: 'power2.inOut',
          onComplete: () => {
            gsap.set(sweepEl, { opacity: 0 });
          },
        },
        0
      );
    }

    // 3. Incoming image unveils with smooth directional clip-path reveal mask
    if (incomingLayer) {
      const startClip =
        direction === 'next'
          ? isAr
            ? 'inset(0% 100% 0% 0%)'
            : 'inset(0% 0% 0% 100%)'
          : isAr
            ? 'inset(0% 0% 0% 100%)'
            : 'inset(0% 100% 0% 0%)';
      tl.set(incomingLayer, { zIndex: 2 }, 0).fromTo(
        incomingLayer,
        {
          opacity: 0.7,
          scale: isMobile ? 1.04 : 1.07,
          clipPath: startClip,
        },
        {
          opacity: 1,
          scale: 1,
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 0.72,
          ease: 'power3.out',
        },
        0
      );
    }

    // 4. Content entrance: icon, meta, masked title (AR intact words), gold rule, description
    if (contentEl) {
      gsap.set(contentEl, { opacity: 1, y: 0 });
      const iconEl = contentEl.querySelector('.showcase-icon');
      const metaEl = contentEl.querySelector('.showcase-meta');
      const tokens = contentEl.querySelectorAll('.kinetic-token');
      const ruleEl = contentEl.querySelector('.showcase-rule');
      const descEl = contentEl.querySelector('.showcase-desc');

      if (iconEl) {
        tl.fromTo(
          iconEl,
          { opacity: 0, scale: 0.9 },
          { opacity: 1, scale: 1, duration: 0.44 },
          0.06
        );
      }
      if (metaEl) {
        tl.fromTo(
          metaEl,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.42 },
          0.08
        );
      }
      if (tokens.length > 0) {
        tl.fromTo(
          tokens,
          { yPercent: 108, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.54,
            stagger: isAr ? 0.05 : 0.032,
            ease: 'power3.out',
          },
          0.1
        );
      }
      if (ruleEl) {
        tl.fromTo(
          ruleEl,
          { scaleX: 0, opacity: 0.35 },
          { scaleX: 1, opacity: 1, duration: 0.54, ease: 'power2.out' },
          0.18
        );
      }
      if (descEl) {
        tl.fromTo(
          descEl,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' },
          0.2
        );
      }
    }

    return () => {
      if (activeTimelineRef.current) {
        activeTimelineRef.current.kill();
        activeTimelineRef.current = null;
      }
      isTransitioningRef.current = false;
    };
  }, [safeActiveIndex, direction, isAr, reducedMotion, slides.length]);

  const isAutoPlaying =
    slides.length > 1 &&
    !userPaused &&
    !isHovered &&
    !isKeyboardFocused &&
    !isTabHidden &&
    !reducedMotion;

  // Cancel any in-flight animations safely and transition smoothly to the chosen service
  const transitionToIndex = useCallback(
    (targetIndex: number, dir: 'next' | 'prev', immediate: boolean) => {
      if (slides.length === 0) return;
      const wrapped = ((targetIndex % slides.length) + slides.length) % slides.length;
      if (wrapped === safeActiveIndex && !exitTweenRef.current) return;

      // Always stop any running exit tween or timeline safely so animations never overlap
      if (exitTweenRef.current) {
        exitTweenRef.current.kill();
        exitTweenRef.current = null;
      }
      if (activeTimelineRef.current) {
        activeTimelineRef.current.kill();
        activeTimelineRef.current = null;
      }
      isTransitioningRef.current = false;

      if (reducedMotion || immediate) {
        if (contentRef.current) {
          const { gsap } = getGsap();
          gsap.set(contentRef.current, { opacity: 1, y: 0 });
        }
        setDirection(dir);
        setActiveIndex(wrapped);
        setCycleTick((k) => k + 1);
        return;
      }

      // Smooth outgoing fade + gentle upward lift before revealing the next slide
      const contentEl = contentRef.current;
      if (!contentEl) {
        setDirection(dir);
        setActiveIndex(wrapped);
        setCycleTick((k) => k + 1);
        return;
      }

      const { gsap } = getGsap();
      isTransitioningRef.current = true;
      exitTweenRef.current = gsap.to(contentEl, {
        opacity: 0,
        y: -12,
        duration: 0.2,
        ease: 'power2.in',
        onComplete: () => {
          exitTweenRef.current = null;
          setDirection(dir);
          setActiveIndex(wrapped);
          setCycleTick((k) => k + 1);
        },
      });
    },
    [slides.length, safeActiveIndex, reducedMotion]
  );

  // Manual selection displays the selected service immediately and resets the 5s timer
  const handleSelectCategory = useCallback(
    (idx: number) => {
      if (idx === safeActiveIndex) {
        setCycleTick((k) => k + 1);
        return;
      }
      transitionToIndex(idx, idx > safeActiveIndex ? 'next' : 'prev', true);
    },
    [safeActiveIndex, transitionToIndex]
  );

  const handleNext = useCallback(() => {
    transitionToIndex(safeActiveIndex + 1, 'next', true);
  }, [safeActiveIndex, transitionToIndex]);

  const handlePrev = useCallback(() => {
    transitionToIndex(safeActiveIndex - 1, 'prev', true);
  }, [safeActiveIndex, transitionToIndex]);

  // Single managed 5000ms autoplay timer — cleaned up properly & reset after every manual navigation
  useEffect(() => {
    if (!isAutoPlaying) return;
    const timerId = window.setInterval(() => {
      if (isTransitioningRef.current) return;
      transitionToIndex((safeActiveIndex + 1) % slides.length, 'next', false);
    }, ROTATION_INTERVAL_MS);
    return () => window.clearInterval(timerId);
  }, [isAutoPlaying, safeActiveIndex, slides.length, cycleTick, transitionToIndex]);

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse') setIsHovered(true);
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse') setIsHovered(false);
  };

  const handleFocusCapture = (e: React.FocusEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    try {
      if (target && target.matches(':focus-visible')) {
        setIsKeyboardFocused(true);
      }
    } catch {
      // Ignore unsupported selector gracefully
    }
  };

  const handleBlurCapture = (e: React.FocusEvent<HTMLDivElement>) => {
    if (containerRef.current && !containerRef.current.contains(e.relatedTarget as Node | null)) {
      setIsKeyboardFocused(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      if (isAr) handlePrev();
      else handleNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      if (isAr) handleNext();
      else handlePrev();
    } else if (e.key === ' ' && e.target === e.currentTarget && !reducedMotion) {
      e.preventDefault();
      setUserPaused((p) => !p);
      setCycleTick((k) => k + 1);
    }
  };

  if (slides.length === 0) return null;

  const current = slides[safeActiveIndex] || slides[0];
  const Icon = getDivisionIcon(current.division.id);
  const indexDisplay = `${String(safeActiveIndex + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;

  return (
    <div
      ref={containerRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={isAr ? 'عرض الخدمات المهنية' : 'Featured Services Showcase'}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onFocusCapture={handleFocusCapture}
      onBlurCapture={handleBlurCapture}
      style={{ backgroundImage: current.bgGradient }}
      className="relative bg-[#071B34] border border-[#C9A34E]/45 shadow-2xl overflow-hidden transition-[background-image] duration-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A34E] focus-visible:ring-offset-2"
    >
      <AmbientBackdrop variant="showcase" />

      {/* Sweeping champagne-gold light beam on slide change */}
      <div
        ref={sweepRef}
        aria-hidden="true"
        className="showcase-gold-sweep absolute inset-y-0 w-1/2 z-30"
      />

      {/* Top gold accent hairline */}
      <span
        key={`top-rule-${safeActiveIndex}`}
        aria-hidden="true"
        className="hero-gold-line absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#C9A34E] via-[#E7D5A3] to-[#C9A34E] z-30"
      />

      {/* Split-screen featured service stage */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 min-h-[410px] lg:min-h-[440px]">
        {/* Preloaded reveal-mask image layers */}
        <div className="showcase-stage-3d relative order-1 lg:order-2 lg:col-span-6 aspect-[16/10] lg:aspect-auto bg-[#0B203D] overflow-hidden">
          {slides.map((slide, idx) => {
            const isActive = idx === safeActiveIndex;
            return (
              <div
                key={`img-layer-${slide.division.id}`}
                ref={(el) => {
                  layerRefs.current[idx] = el;
                }}
                aria-hidden={!isActive}
                className="showcase-image-layer absolute inset-0"
              >
                <SafeImage
                  src={slide.imageSrc}
                  alt={isActive ? slide.division.name[locale] : ''}
                  priority={idx === 0}
                  className="w-full h-full object-cover object-center"
                />
              </div>
            );
          })}

          {/* Gold directional vignette & depth lighting */}
          <div
            aria-hidden="true"
            className="absolute inset-0 z-10 bg-gradient-to-t from-[#071B34]/82 via-[#071B34]/20 to-transparent lg:bg-gradient-to-r lg:from-[#071B34]/82 lg:via-[#071B34]/18 lg:to-transparent rtl:lg:bg-gradient-to-l pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 z-10 bg-[radial-gradient(circle_at_80%_22%,rgba(201,163,78,0.18),transparent_55%)] pointer-events-none"
          />

          <div className="hidden md:inline-flex absolute bottom-4 start-4 z-20 items-center gap-2 bg-[#071B34]/85 backdrop-blur-xs border border-[#C9A34E]/50 px-3 py-1 text-xs font-mono text-[#E7D5A3] tabular-nums">
            <bdi dir="ltr">{indexDisplay}</bdi>
          </div>
        </div>

        {/* Service Typography & Primary CTAs */}
        <div className="relative order-2 lg:order-1 lg:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col justify-between gap-7 text-white">
          <div ref={contentRef} aria-live="polite">
            <div className="flex flex-wrap items-center gap-3 mb-5">
              <span className="showcase-icon w-11 h-11 bg-[#102B50] border border-[#C9A34E]/60 text-[#E7D5A3] inline-flex items-center justify-center shrink-0 shadow-md">
                <Icon className="w-5 h-5" strokeWidth={1.7} aria-hidden="true" />
              </span>
              <div className="showcase-meta min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C9A34E]">
                  {current.groupLabel}
                </p>
                <p className="text-xs text-slate-300 tabular-nums mt-0.5">
                  <bdi dir="ltr">{current.serviceCount}</bdi> {t.servicesPage.serviceCount}
                </p>
              </div>
            </div>

            <h3 className="heading-balance text-[clamp(1.65rem,2.7vw,2.35rem)] font-semibold leading-tight text-white mb-4">
              <KineticHeading
                key={`title-${current.division.id}-${locale}`}
                text={current.division.name[locale]}
                locale={locale}
                mode="word"
              />
            </h3>
            <span
              aria-hidden="true"
              className="showcase-rule block h-[2px] w-16 bg-gradient-to-r from-[#C9A34E] to-[#E7D5A3] rtl:bg-gradient-to-l origin-left rtl:origin-right mb-5"
            />
            <p className="showcase-desc text-[15px] sm:text-base text-slate-200 leading-relaxed max-w-xl">
              {current.division.description[locale]}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={localizeHref(`/services/${current.division.slug}`)}
              onClick={(e) => {
                e.preventDefault();
                navigate(`/services/${current.division.slug}`);
              }}
              className="btn-contact-gold inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#C9A34E] hover:bg-[#B8923E] text-[#071B34] text-sm font-semibold whitespace-nowrap min-h-[44px]"
            >
              <span>{t.servicesPage.viewDetails}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() =>
                navigate(`/contact?division=${encodeURIComponent(current.division.id)}`)
              }
              className="btn-contact-navy inline-flex items-center justify-center px-6 py-3 border border-white/35 text-white text-sm font-semibold hover:bg-white/5 whitespace-nowrap min-h-[44px] cursor-pointer"
            >
              {t.nav.contact}
            </button>
          </div>
        </div>
      </div>

      {/* Screen-reader accessibility hint (zero visual clutter) */}
      <span className="sr-only">
        {reducedMotion
          ? isAr
            ? 'التبديل التلقائي متوقف لاحترام تفضيل تقليل الحركة.'
            : 'Automatic rotation is paused for reduced motion.'
          : isAr
            ? 'يتغير العرض تلقائيًا كل 5 ثوانٍ ويتوقف عند التمرير أو التركيز بلوحة المفاتيح. اضغط مسافة لإيقاف أو تشغيل العرض.'
            : 'Slides advance automatically every 5 seconds and pause on hover or keyboard focus. Press Space while focused on the showcase to pause or resume.'}
      </span>

      {/* Premium Horizontal Service Category Navigation Rail */}
      <div className="relative z-20 bg-[#051428]/95 border-t border-[#C9A34E]/28">
        <div className="px-3 sm:px-5 lg:px-6 py-3 sm:py-3.5 flex flex-col md:flex-row md:items-center gap-3 md:gap-4">
          {/* Swipeable / Horizontally Scrollable Category Tabs */}
          <div
            ref={navStripRef}
            role="tablist"
            aria-label={isAr ? 'أقسام الخدمات الرئيسية' : 'Service categories'}
            className="carousel-nav-scroll flex items-stretch gap-2 flex-1 min-w-0 overflow-x-auto pb-1 md:pb-0 snap-x snap-mandatory"
          >
            {slides.map((slide, idx) => {
              const isActive = idx === safeActiveIndex;
              const TabIcon = getDivisionIcon(slide.division.id);
              return (
                <button
                  key={slide.division.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={slide.division.name[locale]}
                  onClick={() => handleSelectCategory(idx)}
                  className={`carousel-cat-tab relative shrink-0 snap-center flex items-center gap-2.5 px-3.5 py-2.5 border text-start overflow-hidden cursor-pointer min-h-[46px] md:flex-1 md:min-w-[140px] lg:min-w-0 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#E7D5A3] ${
                    isActive
                      ? 'bg-[#C9A34E]/[0.12] border-[#C9A34E]/80 text-white shadow-[inset_0_0_24px_rgba(201,163,78,0.12)]'
                      : 'bg-white/[0.02] border-white/[0.08] text-slate-300/80 hover:bg-white/[0.06] hover:border-[#C9A34E]/40 hover:text-white'
                  }`}
                >
                  <TabIcon
                    className={`w-4 h-4 shrink-0 transition-colors duration-300 ${
                      isActive ? 'text-[#E7D5A3]' : 'text-[#C9A34E]/65'
                    }`}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span
                    className={`text-xs leading-snug whitespace-nowrap ${
                      isActive ? 'font-semibold text-white' : 'font-medium'
                    }`}
                  >
                    {slide.shortLabel}
                  </span>

                  {/* Active category animated 5-second gold progress bar */}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[2.5px] bg-[#C9A34E]/20"
                    >
                      <span
                        key={`tab-prog-${safeActiveIndex}-${cycleTick}-${isAutoPlaying ? 'play' : 'pause'}`}
                        className={`block w-full h-full bg-gradient-to-r from-[#C9A34E] to-[#E7D5A3] rtl:bg-gradient-to-l ${
                          isAutoPlaying ? 'showcase-progress-fill-5s' : ''
                        }`}
                      />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Compact Circular Previous / Next Controls */}
          <div className="flex items-center justify-between md:justify-end gap-2.5 shrink-0 pt-0.5 md:pt-0">
            <span className="md:hidden font-mono text-[11px] text-[#E7D5A3]/85 tabular-nums ps-1">
              <bdi dir="ltr">{indexDisplay}</bdi>
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handlePrev}
                aria-label={isAr ? 'الخدمة السابقة' : 'Previous service'}
                className="carousel-nav-circle w-10 h-10 lg:w-11 lg:h-11 rounded-full inline-flex items-center justify-center shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E7D5A3]"
              >
                <ArrowLeft className="w-4 h-4 rtl:rotate-180" strokeWidth={1.75} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label={isAr ? 'الخدمة التالية' : 'Next service'}
                className="carousel-nav-circle w-10 h-10 lg:w-11 lg:h-11 rounded-full inline-flex items-center justify-center shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E7D5A3]"
              >
                <ArrowRight className="w-4 h-4 rtl:rotate-180" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
