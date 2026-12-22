import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { HERO_VISUALS } from '../data/companyProfile';
import { DIVISION_GROUPS, getHomepageDivisions } from '../data/serviceCatalog';
import { getDivisionIcon } from '../utils/divisionIcons';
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

/**
 * Premium auto-rotating cinematic Services Showcase for the ETC homepage.
 * Displays only approved homepage-featured ETC service divisions with
 * 5-second auto-rotation, pause on hover/focus/hidden tab/reduced motion,
 * subtle 3D perspective transitions, RTL/LTR support, and accessible controls.
 */
export function ServicesShowcase() {
  const { locale, t, navigate, localizeHref, services } = useApp();
  const isAr = locale === 'ar';

  const slides = useMemo(() => {
    const featured = getHomepageDivisions();
    return featured.map((div) => {
      const group = DIVISION_GROUPS.find((g) => g.id === div.group);
      const count = services.filter((s) => s.divisionId === div.id).length;
      return {
        division: div,
        groupLabel: group ? group.name[locale] : '',
        serviceCount: count,
        imageSrc: DIVISION_IMAGES[div.id] || HERO_VISUALS.heroMain,
      };
    });
  }, [locale, services]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [userPaused, setUserPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocusedInside, setIsFocusedInside] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(
    () => typeof document !== 'undefined' && document.hidden
  );
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const containerRef = useRef<HTMLDivElement>(null);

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

  const isAutoPlaying =
    slides.length > 1 &&
    !userPaused &&
    !isHovered &&
    !isFocusedInside &&
    !isTabHidden &&
    !reducedMotion;

  const goToIndex = useCallback(
    (nextIndex: number, dir: 'next' | 'prev') => {
      if (slides.length === 0) return;
      const wrapped = ((nextIndex % slides.length) + slides.length) % slides.length;
      setDirection(dir);
      setActiveIndex(wrapped);
    },
    [slides.length]
  );

  const handleNext = useCallback(() => {
    goToIndex(activeIndex + 1, 'next');
  }, [activeIndex, goToIndex]);

  const handlePrev = useCallback(() => {
    goToIndex(activeIndex - 1, 'prev');
  }, [activeIndex, goToIndex]);

  useEffect(() => {
    if (!isAutoPlaying) return;
    const timerId = window.setInterval(() => {
      setDirection('next');
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, ROTATION_INTERVAL_MS);
    return () => window.clearInterval(timerId);
  }, [isAutoPlaying, slides.length]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      if (isAr) handlePrev();
      else handleNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      if (isAr) handleNext();
      else handlePrev();
    }
  };

  const handleBlurCapture = (e: React.FocusEvent<HTMLDivElement>) => {
    if (containerRef.current && !containerRef.current.contains(e.relatedTarget as Node | null)) {
      setIsFocusedInside(false);
    }
  };

  if (slides.length === 0) return null;

  const current = slides[activeIndex] || slides[0];
  const Icon = getDivisionIcon(current.division.id);
  const animClass = direction === 'next' ? 'showcase-content-next' : 'showcase-content-prev';
  const indexDisplay = `${String(activeIndex + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;

  return (
    <div
      ref={containerRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={isAr ? 'عرض الخدمات المهنية' : 'Featured Services Showcase'}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsFocusedInside(true)}
      onBlurCapture={handleBlurCapture}
      className="relative bg-[#071B34] border border-[#C9A34E]/45 shadow-2xl overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A34E] focus-visible:ring-offset-2"
    >
      {/* Top animated gold accent hairline */}
      <span
        key={`top-rule-${activeIndex}`}
        aria-hidden="true"
        className="hero-gold-line absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#C9A34E] via-[#E7D5A3] to-[#C9A34E] z-20"
      />

      {/* Split-screen composition: Image stacks above on mobile, sits on end side on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[440px] lg:min-h-[460px]">
        {/* Corporate Image Frame */}
        <div className="relative order-1 lg:order-2 lg:col-span-6 aspect-[16/10] lg:aspect-auto bg-[#102B50] overflow-hidden">
          <SafeImage
            key={`img-${current.division.id}`}
            src={current.imageSrc}
            alt={current.division.name[locale]}
            className="w-full h-full object-cover object-center showcase-image-active"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#071B34]/80 via-[#071B34]/25 to-transparent lg:bg-gradient-to-r lg:from-[#071B34]/80 lg:via-[#071B34]/20 lg:to-transparent rtl:lg:bg-gradient-to-l pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(circle_at_80%_22%,rgba(201,163,78,0.18),transparent_55%)] pointer-events-none"
          />

          {/* Subtle index badge inside frame corner */}
          <div className="absolute bottom-4 start-4 z-10 inline-flex items-center gap-2 bg-[#071B34]/85 backdrop-blur-xs border border-[#C9A34E]/50 px-3 py-1.5 text-xs font-mono text-[#E7D5A3] tabular-nums">
            <bdi dir="ltr">{indexDisplay}</bdi>
          </div>
        </div>

        {/* Service Details & CTAs */}
        <div className="relative order-2 lg:order-1 lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-8 text-white">
          <div
            key={`content-${current.division.id}`}
            aria-live="polite"
            className={animClass}
          >
            <div className="flex flex-wrap items-center gap-3 mb-5">
              <span className="w-12 h-12 bg-[#102B50] border border-[#C9A34E]/60 text-[#E7D5A3] inline-flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" strokeWidth={1.7} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C9A34E]">
                  {current.groupLabel}
                </p>
                <p className="text-xs text-slate-300 tabular-nums mt-0.5">
                  <bdi dir="ltr">{current.serviceCount}</bdi> {t.servicesPage.serviceCount}
                </p>
              </div>
            </div>

            <h3 className="heading-balance text-[clamp(1.6rem,2.6vw,2.25rem)] font-semibold leading-tight text-white mb-4">
              {current.division.name[locale]}
            </h3>
            <span
              aria-hidden="true"
              className="block h-[2px] w-16 bg-gradient-to-r from-[#C9A34E] to-[#E7D5A3] rtl:bg-gradient-to-l mb-5"
            />
            <p className="text-[15px] sm:text-base text-slate-200 leading-relaxed max-w-xl">
              {current.division.description[locale]}
            </p>
          </div>

          <div className="space-y-6">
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

            {/* Interactive Controls: Progress Indicators + Prev/Next + Pause/Play */}
            <div className="pt-5 border-t border-white/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div
                className="flex items-center gap-2 flex-1 max-w-xs"
                role="tablist"
                aria-label={isAr ? 'اختر الخدمة' : 'Select service slide'}
              >
                {slides.map((slide, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={slide.division.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`${idx + 1}: ${slide.division.name[locale]}`}
                      onClick={() => goToIndex(idx, idx >= activeIndex ? 'next' : 'prev')}
                      className="relative flex-1 h-1.5 bg-white/15 hover:bg-white/30 overflow-hidden cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A34E]"
                    >
                      {isActive && (
                        <span
                          key={`prog-${activeIndex}-${isAutoPlaying ? 'play' : 'pause'}`}
                          className={`absolute inset-0 bg-[#C9A34E] ${
                            isAutoPlaying ? 'showcase-progress-fill' : ''
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label={isAr ? 'الخدمة السابقة' : 'Previous service'}
                  className="w-9 h-9 inline-flex items-center justify-center border border-white/25 hover:border-[#C9A34E] hover:bg-[#102B50] text-white transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label={isAr ? 'الخدمة التالية' : 'Next service'}
                  className="w-9 h-9 inline-flex items-center justify-center border border-white/25 hover:border-[#C9A34E] hover:bg-[#102B50] text-white transition-colors cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setUserPaused((p) => !p)}
                  aria-pressed={userPaused}
                  aria-label={
                    userPaused
                      ? isAr
                        ? 'تشغيل التبديل التلقائي'
                        : 'Play automatic rotation'
                      : isAr
                        ? 'إيقاف التبديل التلقائي مؤقتًا'
                        : 'Pause automatic rotation'
                  }
                  className="inline-flex items-center gap-1.5 h-9 px-3 border border-[#C9A34E]/60 hover:border-[#C9A34E] bg-[#102B50] text-[#E7D5A3] text-xs font-semibold transition-colors cursor-pointer"
                >
                  {userPaused || reducedMotion ? (
                    <Play className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <Pause className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span className="hidden sm:inline">
                    {userPaused || reducedMotion
                      ? isAr
                        ? 'تشغيل'
                        : 'Play'
                      : isAr
                        ? 'إيقاف'
                        : 'Pause'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
