import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpenCheck,
  Compass,
  Ear,
  Lightbulb,
  Lock,
  Mail,
  MessageCircle,
  Phone,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COMPANY_PROFILE, HERO_VISUALS } from '../data/companyProfile';
import { DIVISION_GROUPS, SERVICE_DIVISIONS } from '../data/serviceCatalog';
import { getDivisionIcon, getGroupIcon } from '../utils/divisionIcons';
import { toTelHref, toWhatsAppHref, WHATSAPP_PREFILL } from '../utils/phone';
import { useCardTilt } from '../hooks/useCardTilt';
import { getGsap } from '../lib/gsap';
import { AmbientBackdrop } from '../components/AmbientBackdrop';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { KineticHeading } from '../components/KineticHeading';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';

interface ApproachPillar {
  index: string;
  icon: typeof BookOpenCheck;
  title: { en: string; ar: string };
  description: { en: string; ar: string };
}

interface ProcessStage {
  index: string;
  icon: typeof Ear;
  title: { en: string; ar: string };
  description: { en: string; ar: string };
}

const APPROACH_PILLARS: ApproachPillar[] = [
  {
    index: '01',
    icon: BookOpenCheck,
    title: { en: 'Technical Expertise', ar: 'الخبرة الفنية المتخصصة' },
    description: {
      en: 'Structured advisory grounded in Egyptian tax legislation, accounting practice, and practical cross-border considerations.',
      ar: 'استشارات منظمة تستند إلى التشريعات الضريبية المصرية والممارسات المحاسبية والاعتبارات العملية للمعاملات العابرة للحدود.',
    },
  },
  {
    index: '02',
    icon: ShieldCheck,
    title: { en: 'Professional Integrity', ar: 'النزاهة المهنية' },
    description: {
      en: 'Clear, balanced guidance built around regulatory discipline, honest communication, and careful professional judgment.',
      ar: 'توجيه واضح ومتوازن قائم على الانضباط التنظيمي والتواصل الصريح والتقدير المهني الدقيق.',
    },
  },
  {
    index: '03',
    icon: Compass,
    title: { en: 'Client-Focused Solutions', ar: 'حلول مصممة لاحتياجات العميل' },
    description: {
      en: 'Every engagement begins with your operating context, priorities, and commercial objectives rather than generic templates.',
      ar: 'يبدأ كل تكليف بفهم واقع أعمالك وأولوياتك وأهدافك التجارية بدلًا من الاعتماد على قوالب نمطية.',
    },
  },
  {
    index: '04',
    icon: Lock,
    title: { en: 'Confidentiality & Accuracy', ar: 'السرية والدقة' },
    description: {
      en: 'Discreet handling of sensitive financial and corporate information paired with attentive documentation and review.',
      ar: 'تعامل مسؤول وسري مع المعلومات المالية والمؤسسية الحساسة مقترن بالعناية بالتوثيق والمراجعة.',
    },
  },
];

const WORK_STAGES: ProcessStage[] = [
  {
    index: '01',
    icon: Ear,
    title: { en: 'Understand', ar: 'الفهم' },
    description: {
      en: 'Listening to your objectives, reviewing entity structure, and mapping relevant financial and regulatory obligations.',
      ar: 'الاستماع إلى أهدافك ومراجعة هيكل الكيان وحصر الالتزامات المالية والتنظيمية ذات الصلة.',
    },
  },
  {
    index: '02',
    icon: Search,
    title: { en: 'Analyze', ar: 'التحليل' },
    description: {
      en: 'Examining records, transaction flows, and applicable tax or accounting requirements with structured care.',
      ar: 'فحص السجلات وتدفقات المعاملات والمتطلبات الضريبية والمحاسبية المعمول بها بعناية منهجية.',
    },
  },
  {
    index: '03',
    icon: Lightbulb,
    title: { en: 'Advise', ar: 'تقديم المشورة' },
    description: {
      en: 'Presenting practical, well-reasoned options and clear documentation to support informed business decisions.',
      ar: 'تقديم خيارات عملية ومدروسة وتوثيق واضح لدعم اتخاذ قرارات تجارية مستنيرة.',
    },
  },
  {
    index: '04',
    icon: ShieldCheck,
    title: { en: 'Support', ar: 'المتابعة والدعم' },
    description: {
      en: 'Coordinating alongside your team as filings, inquiries, and evolving regulatory priorities unfold over time.',
      ar: 'التنسيق المستمر مع فريقك أثناء إعداد الإقرارات والرد على الاستفسارات ومواكبة التطورات التنظيمية.',
    },
  },
];

function ApproachCard({
  pillar,
  locale,
}: {
  pillar: ApproachPillar;
  locale: 'en' | 'ar';
}) {
  const tilt = useCardTilt<HTMLDivElement>();
  const Icon = pillar.icon;

  return (
    <div
      data-why-gsap="approach-card"
      {...tilt}
      className="service-card-premium bg-white border border-slate-200 p-7 sm:p-8 flex flex-col gap-5 h-full"
    >
      <div className="flex items-center justify-between gap-4">
        <span className="service-icon-box w-12 h-12 bg-[#EEF4FB] border border-[#C9A34E]/45 text-[#071B34] inline-flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <span className="font-mono text-sm font-semibold text-[#C9A34E] tabular-nums">
          <bdi dir="ltr">{pillar.index}</bdi>
        </span>
      </div>
      <div>
        <h3 className="text-lg font-semibold text-[#071B34] mb-2.5 leading-snug">
          {pillar.title[locale]}
        </h3>
        <span
          aria-hidden="true"
          className="block h-[2px] w-10 bg-[#C9A34E]/80 mb-3.5"
        />
        <p className="text-sm text-slate-600 leading-[1.72]">
          {pillar.description[locale]}
        </p>
      </div>
    </div>
  );
}

export function WhyEtcPage() {
  const { locale, navigate, localizeHref, services, siteSettings } = useApp();
  const isAr = locale === 'ar';
  const [selectedGroup, setSelectedGroup] = useState<string>('all');

  const pageRef = useRef<HTMLDivElement>(null);
  const heroSectionRef = useRef<HTMLElement>(null);
  const heroParallaxRef = useRef<HTMLDivElement>(null);
  const heroImageRef = useRef<HTMLDivElement>(null);

  const visibleDivisions = useMemo(() => {
    if (selectedGroup === 'all') return SERVICE_DIVISIONS;
    return SERVICE_DIVISIONS.filter((d) => d.group === selectedGroup);
  }, [selectedGroup]);

  const establishedYear = siteSettings.establishedYear || COMPANY_PROFILE.establishedYear || '2009';
  const primaryPhone = siteSettings.primaryPhone || '01004549800';
  const secondaryPhone = siteSettings.secondaryPhone || '01027766844';
  const officialEmail = siteSettings.officialEmail || 'etc@etc-et.com';
  const secondaryEmail = siteSettings.secondaryEmail || 'mohamed@etc-et.com';

  // Single GSAP context for hero choreography, image mask reveal, approach cards, timeline, and CTA
  useEffect(() => {
    const root = pageRef.current;
    if (!root || typeof window === 'undefined') return;

    const { gsap, ScrollTrigger } = getGsap();
    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const ruleOrigin = isAr ? 'right center' : 'left center';

        // 1. Cinematic Hero Opening (non-blocking)
        const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

        if (heroImageRef.current) {
          heroTl.fromTo(
            heroImageRef.current,
            { clipPath: 'inset(0% 0% 8% 0%)', scale: 1.07, opacity: 0.25 },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              scale: 1.02,
              opacity: 0.48,
              duration: 1.25,
              ease: 'power2.out',
              clearProps: 'clipPath',
            },
            0
          );
        }

        heroTl
          .from(
            '[data-why-hero="kicker"]',
            { y: 12, opacity: 0, duration: 0.45, clearProps: 'transform,opacity' },
            0.04
          )
          .from(
            '[data-why-hero="title"] .kinetic-token',
            {
              yPercent: 108,
              opacity: 0,
              duration: 0.65,
              stagger: 0.055,
              clearProps: 'transform,opacity',
            },
            0.1
          )
          .from(
            '[data-why-hero="rule"]',
            {
              scaleX: 0,
              transformOrigin: ruleOrigin,
              duration: 0.68,
              ease: 'power2.out',
              clearProps: 'transform',
            },
            0.22
          )
          .from(
            '[data-why-hero="subtitle"]',
            { y: 14, opacity: 0, duration: 0.55, clearProps: 'transform,opacity' },
            0.26
          )
          .from(
            '[data-why-hero="desc"]',
            { y: 16, opacity: 0, duration: 0.58, clearProps: 'transform,opacity' },
            0.34
          )
          .from(
            '[data-why-hero="cta"]',
            { y: 14, opacity: 0, duration: 0.52, stagger: 0.08, clearProps: 'transform,opacity' },
            0.46
          );

        // 2. Our Approach — 4 interactive 3D cards
        const approachSection = root.querySelector('[data-why-section="approach"]');
        if (approachSection) {
          gsap
            .timeline({
              scrollTrigger: { trigger: approachSection, start: 'top 84%', once: true },
              defaults: { ease: 'power3.out' },
            })
            .from(
              approachSection.querySelectorAll('[data-why-gsap="approach-head"]'),
              { y: 20, opacity: 0, duration: 0.55, stagger: 0.08, clearProps: 'transform,opacity' },
              0
            )
            .from(
              approachSection.querySelectorAll('[data-why-gsap="approach-rule"]'),
              { scaleX: 0, transformOrigin: ruleOrigin, duration: 0.62, clearProps: 'transform' },
              0.1
            )
            .from(
              approachSection.querySelectorAll('[data-why-gsap="approach-card"]'),
              {
                y: 26,
                opacity: 0,
                duration: 0.6,
                stagger: 0.08,
                clearProps: 'transform,opacity',
              },
              0.14
            );
        }

        // 3. Firm context masked image reveal
        const contextSection = root.querySelector('[data-why-section="context"]');
        if (contextSection) {
          gsap
            .timeline({
              scrollTrigger: { trigger: contextSection, start: 'top 84%', once: true },
              defaults: { ease: 'power3.out' },
            })
            .fromTo(
              contextSection.querySelectorAll('[data-why-gsap="context-image"]'),
              { clipPath: 'inset(0% 0% 10% 0%)', opacity: 0.35, scale: 1.05 },
              {
                clipPath: 'inset(0% 0% 0% 0%)',
                opacity: 1,
                scale: 1,
                duration: 0.9,
                ease: 'power2.out',
                clearProps: 'clipPath,transform,opacity',
              },
              0
            )
            .from(
              contextSection.querySelectorAll('[data-why-gsap="context-copy"]'),
              { y: 22, opacity: 0, duration: 0.58, stagger: 0.08, clearProps: 'transform,opacity' },
              0.12
            );
        }

        // 4. Our Expertise header
        const expertiseSection = root.querySelector('[data-why-section="expertise"]');
        if (expertiseSection) {
          gsap
            .timeline({
              scrollTrigger: { trigger: expertiseSection, start: 'top 85%', once: true },
              defaults: { ease: 'power3.out' },
            })
            .from(
              expertiseSection.querySelectorAll('[data-why-gsap="exp-head"]'),
              { y: 20, opacity: 0, duration: 0.55, stagger: 0.08, clearProps: 'transform,opacity' },
              0
            )
            .from(
              expertiseSection.querySelectorAll('[data-why-gsap="exp-rule"]'),
              { scaleX: 0, transformOrigin: ruleOrigin, duration: 0.62, clearProps: 'transform' },
              0.1
            );
        }

        // 5. How We Work — Animated 4-stage timeline
        const processSection = root.querySelector('[data-why-section="process"]');
        if (processSection) {
          gsap
            .timeline({
              scrollTrigger: { trigger: processSection, start: 'top 82%', once: true },
              defaults: { ease: 'power3.out' },
            })
            .from(
              processSection.querySelectorAll('[data-why-gsap="proc-head"]'),
              { y: 20, opacity: 0, duration: 0.55, stagger: 0.08, clearProps: 'transform,opacity' },
              0
            )
            .from(
              processSection.querySelectorAll('[data-why-gsap="proc-line-h"]'),
              {
                scaleX: 0,
                transformOrigin: ruleOrigin,
                duration: 1.0,
                ease: 'power2.inOut',
                clearProps: 'transform',
              },
              0.15
            )
            .from(
              processSection.querySelectorAll('[data-why-gsap="proc-line-v"]'),
              {
                scaleY: 0,
                transformOrigin: 'top center',
                duration: 0.9,
                ease: 'power2.inOut',
                clearProps: 'transform',
              },
              0.15
            )
            .from(
              processSection.querySelectorAll('[data-why-gsap="proc-stage"]'),
              {
                y: 24,
                opacity: 0,
                duration: 0.58,
                stagger: 0.11,
                clearProps: 'transform,opacity',
              },
              0.2
            );
        }

        // 6. Final CTA entrance
        const ctaSection = root.querySelector('[data-why-section="cta"]');
        if (ctaSection) {
          gsap
            .timeline({
              scrollTrigger: { trigger: ctaSection, start: 'top 86%', once: true },
              defaults: { ease: 'power3.out' },
            })
            .from(
              ctaSection.querySelectorAll('[data-why-gsap="cta-item"]'),
              { y: 20, opacity: 0, duration: 0.58, stagger: 0.08, clearProps: 'transform,opacity' },
              0
            );
        }

        ScrollTrigger.refresh();
      });

      mm.add('(prefers-reduced-motion: no-preference) and (min-width: 1024px)', () => {
        if (heroParallaxRef.current && heroSectionRef.current) {
          gsap.to(heroParallaxRef.current, {
            y: 64,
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

  const pageTitle = isAr
    ? 'لماذا تختار ETC؟ — المصرية للاستشارات الضريبية'
    : 'Why ETC? — Egyptian Tax for Consultation';
  const pageDescription = isAr
    ? 'تعرّف على منهجية المصرية للاستشارات الضريبية (ETC) في تقديم الخدمات الضريبية والمحاسبية والاستشارية التي تجمع بين الخبرة الفنية والتحليل الدقيق ودعم أهداف أعمال عملائنا.'
    : "Discover ETC's approach to professional advisory services, combining technical expertise, careful analysis, and a commitment to supporting clients' business objectives.";

  return (
    <div ref={pageRef} className="bg-white text-[#172033]">
      <SeoHead title={pageTitle} description={pageDescription} />

      {/* 1. Cinematic Hero Section */}
      <section
        ref={heroSectionRef}
        className="relative bg-[#071B34] text-white overflow-hidden"
      >
        <div ref={heroParallaxRef} className="absolute inset-0 will-change-transform">
          <div
            ref={heroImageRef}
            className="absolute inset-0 opacity-[0.48] origin-center will-change-transform"
          >
            <SafeImage
              src={HERO_VISUALS.auditAtrium}
              alt={
                isAr
                  ? 'ردهة معمارية حديثة تعكس الدقة والحوكمة المؤسسية'
                  : 'Modern architectural atrium reflecting corporate governance and discipline'
              }
              priority
              className="w-full h-full object-cover object-center"
            />
          </div>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#071B34] via-[#071B34]/90 to-[#071B34]/55 rtl:bg-gradient-to-l"
          />
        </div>

        <AmbientBackdrop variant="hero" />

        <div
          aria-hidden="true"
          className="hero-light-sweep pointer-events-none absolute inset-y-0 w-1/2 z-10"
        />

        <div className="relative z-20 max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-24 sm:py-28 lg:py-32">
          <Breadcrumbs
            items={[
              { label: isAr ? 'الرئيسية' : 'Home', to: '/' },
              { label: isAr ? 'لماذا ETC؟' : 'Why ETC' },
            ]}
          />
          <div className="max-w-3xl">
            <p
              data-why-hero="kicker"
              className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C9A34E] mb-4"
            >
              {isAr
                ? `المصرية للاستشارات الضريبية (ETC) | تأسست عام ${establishedYear}`
                : `Egyptian Tax for Consultation (ETC) | Established ${establishedYear}`}
            </p>
            <h1
              data-why-hero="title"
              className="heading-balance text-[clamp(2.4rem,5vw,4.35rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-white mb-5"
            >
              <KineticHeading
                key={`why-hero-${locale}`}
                text={isAr ? 'لماذا تختار ETC؟' : 'WHY ETC?'}
                locale={locale}
                mode="word"
              />
            </h1>
            <span
              data-why-hero="rule"
              aria-hidden="true"
              className="block h-[2px] w-20 bg-gradient-to-r from-[#C9A34E] to-[#E7D5A3] rtl:bg-gradient-to-l mb-6"
            />
            <p
              data-why-hero="subtitle"
              className="text-lg sm:text-xl font-medium text-[#E7D5A3] leading-snug mb-5"
            >
              {isAr
                ? 'استشارات مهنية في الضرائب والمحاسبة والأعمال'
                : 'Professional Tax, Accounting & Business Advisory'}
            </p>
            <p
              data-why-hero="desc"
              className="text-base sm:text-[17px] text-slate-200 leading-relaxed max-w-2xl mb-10"
            >
              {pageDescription}
            </p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
              <button
                data-why-hero="cta"
                type="button"
                onClick={() => navigate('/services')}
                className="btn-contact-gold btn-contact-gold-intro inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#C9A34E] hover:bg-[#B8923E] text-[#071B34] text-sm font-semibold whitespace-nowrap min-h-[48px] cursor-pointer"
              >
                <span>{isAr ? 'استكشف خدماتنا' : 'Explore Our Services'}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
              </button>
              <button
                data-why-hero="cta"
                type="button"
                onClick={() => navigate('/contact')}
                className="btn-contact-navy inline-flex items-center justify-center px-7 py-3.5 border border-white/35 text-white text-sm font-medium hover:bg-white/5 whitespace-nowrap min-h-[48px] cursor-pointer"
              >
                {isAr ? 'تواصل مع ETC' : 'Contact ETC'}
              </button>
            </div>
          </div>
        </div>
        <div
          aria-hidden="true"
          className="relative z-20 h-[2px] bg-gradient-to-r from-[#071B34] via-[#C9A34E] to-[#071B34]"
        />
      </section>

      {/* 2. Our Approach — Four Interactive 3D Cards */}
      <section
        data-why-section="approach"
        className="bg-[#F8FAFC] border-b border-slate-200 py-20 lg:py-24 overflow-x-clip"
      >
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="max-w-2xl mb-12">
            <p
              data-why-gsap="approach-head"
              className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C9A34E] mb-2.5"
            >
              {isAr ? 'منهجيتنا المهنية' : 'OUR APPROACH'}
            </p>
            <h2
              data-why-gsap="approach-head"
              className="heading-balance text-[clamp(1.85rem,3.2vw,2.7rem)] font-semibold text-[#071B34] leading-tight mb-4"
            >
              {isAr
                ? 'مبادئ توجّه عملنا الاستشاري'
                : 'Principles Guiding Every Advisory Engagement'}
            </h2>
            <span
              data-why-gsap="approach-rule"
              aria-hidden="true"
              className="block h-[2px] w-16 bg-[#C9A34E] mb-4"
            />
            <p
              data-why-gsap="approach-head"
              className="text-[15.5px] text-slate-600 leading-relaxed"
            >
              {isAr
                ? 'يركز فريقنا على تقديم عمل استشاري واضح ومنظم يراعي القوانين المعمول بها وطبيعة أعمال كل عميل.'
                : 'Our practice emphasizes clear, structured advisory work grounded in applicable regulations and each client’s operating realities.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
            {APPROACH_PILLARS.map((pillar) => (
              <ApproachCard key={pillar.index} pillar={pillar} locale={locale} />
            ))}
          </div>
        </div>
      </section>

      {/* 3. Subtle Editorial Context Strip with Masked Image Reveal */}
      <section
        data-why-section="context"
        className="bg-white border-b border-slate-200 py-20 lg:py-24 overflow-x-clip"
      >
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6">
              <div
                data-why-gsap="context-image"
                className="img-cinematic-frame aspect-[16/10] bg-[#071B34] border border-slate-200 overflow-hidden shadow-md"
              >
                <SafeImage
                  src={HERO_VISUALS.advisoryVista}
                  alt={
                    isAr
                      ? 'مشهد عمراني يعكس الرؤية المؤسسية طويلة المدى'
                      : 'Architectural skyline vista symbolizing disciplined long-term advisory'
                  }
                  className="w-full h-full object-cover object-center"
                />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-5">
              <p
                data-why-gsap="context-copy"
                className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C9A34E]"
              >
                {isAr ? `منذ عام ${establishedYear}` : `Established ${establishedYear}`}
              </p>
              <h2
                data-why-gsap="context-copy"
                className="heading-balance text-[clamp(1.65rem,2.8vw,2.35rem)] font-semibold text-[#071B34] leading-tight"
              >
                {isAr
                  ? 'المصرية للاستشارات الضريبية (ETC)'
                  : 'Egyptian Tax for Consultation (ETC)'}
              </h2>
              <span
                aria-hidden="true"
                className="block h-[2px] w-14 bg-[#C9A34E]"
              />
              <p
                data-why-gsap="context-copy"
                className="text-[15.5px] text-slate-600 leading-[1.78]"
              >
                {COMPANY_PROFILE.aboutUs[locale]}
              </p>
              <div
                data-why-gsap="context-copy"
                className="pt-2 flex flex-wrap items-center gap-6 border-t border-slate-200"
              >
                <div>
                  <p className="text-2xl font-semibold text-[#071B34] tabular-nums">
                    <bdi dir="ltr">{DIVISION_GROUPS.length}</bdi>
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isAr ? 'مجالات استشارية رئيسية' : 'Core Practice Areas'}
                  </p>
                </div>
                <div className="h-9 w-px bg-slate-200" aria-hidden="true" />
                <div>
                  <p className="text-2xl font-semibold text-[#071B34] tabular-nums">
                    <bdi dir="ltr">{SERVICE_DIVISIONS.length}</bdi>
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isAr ? 'أقسام خدمات متخصصة' : 'Specialized Divisions'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Our Expertise — Real Approved ETC Service Divisions */}
      <section
        data-why-section="expertise"
        className="bg-[#F8FAFC] border-b border-slate-200 py-20 lg:py-24 overflow-x-clip"
      >
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p
                data-why-gsap="exp-head"
                className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C9A34E] mb-2.5"
              >
                {isAr ? 'مجالات تخصصنا' : 'OUR EXPERTISE'}
              </p>
              <h2
                data-why-gsap="exp-head"
                className="heading-balance text-[clamp(1.85rem,3vw,2.6rem)] font-semibold text-[#071B34] leading-tight mb-4"
              >
                {isAr ? 'أقسام الخدمات المهنية في ETC' : 'Approved Practice Divisions'}
              </h2>
              <span
                data-why-gsap="exp-rule"
                aria-hidden="true"
                className="block h-[2px] w-16 bg-[#C9A34E] mb-4"
              />
              <p
                data-why-gsap="exp-head"
                className="text-[15.5px] text-slate-600 leading-relaxed"
              >
                {isAr
                  ? 'تصفّح أقسام الخدمات المعتمدة لدى ETC للانتقال مباشرة إلى تفاصيل كل خدمة.'
                  : 'Explore ETC’s approved service divisions and navigate directly to the corresponding practice page.'}
              </p>
            </div>
            <button
              data-why-gsap="exp-head"
              type="button"
              onClick={() => navigate('/services')}
              className="btn-contact-navy inline-flex items-center gap-2 px-5 py-2.5 bg-[#071B34] hover:bg-[#102B50] border border-[#071B34] text-white text-sm font-semibold whitespace-nowrap self-start md:self-auto cursor-pointer"
            >
              <span>{isAr ? 'عرض جميع الخدمات' : 'View All Services'}</span>
              <ArrowRight className="w-4 h-4 text-[#C9A34E] rtl:rotate-180" aria-hidden="true" />
            </button>
          </div>

          {/* Interactive Practice Group Filter Tabs */}
          <div
            role="tablist"
            aria-label={isAr ? 'تصفية أقسام الخدمات' : 'Filter practice divisions'}
            className="flex items-center gap-2 overflow-x-auto pb-3 mb-8 border-b border-slate-200 carousel-nav-scroll"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedGroup === 'all'}
              onClick={() => setSelectedGroup('all')}
              className={`shrink-0 px-4 py-2 text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                selectedGroup === 'all'
                  ? 'bg-[#071B34] border-[#071B34] text-[#E7D5A3]'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-[#C9A34E]'
              }`}
            >
              {isAr ? `الكل (${SERVICE_DIVISIONS.length})` : `All (${SERVICE_DIVISIONS.length})`}
            </button>
            {DIVISION_GROUPS.map((group) => {
              const GroupIcon = getGroupIcon(group.id);
              const isSelected = selectedGroup === group.id;
              return (
                <button
                  key={group.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedGroup(group.id)}
                  className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                    isSelected
                      ? 'bg-[#071B34] border-[#071B34] text-[#E7D5A3]'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-[#C9A34E]'
                  }`}
                >
                  <GroupIcon className="w-3.5 h-3.5 text-[#C9A34E]" strokeWidth={1.8} aria-hidden="true" />
                  <span>{group.name[locale]}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleDivisions.map((div) => {
              const DivIcon = getDivisionIcon(div.id);
              const count = services.filter((s) => s.divisionId === div.id).length;
              return (
                <a
                  key={div.id}
                  href={localizeHref(`/services/${div.slug}`)}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(`/services/${div.slug}`);
                  }}
                  className="group bg-white border border-slate-200 hover:border-[#C9A34E] hover:shadow-md p-6 flex flex-col justify-between gap-4 transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 active:scale-[0.99]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <span className="w-10 h-10 bg-[#EEF4FB] border border-[#C9A34E]/35 text-[#071B34] group-hover:bg-[#071B34] group-hover:text-[#E7D5A3] inline-flex items-center justify-center transition-colors duration-300">
                        <DivIcon className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
                      </span>
                      <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                        <bdi dir="ltr">{count}</bdi> {isAr ? 'خدمة' : count === 1 ? 'service' : 'services'}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-[#071B34] group-hover:text-[#102B50] leading-snug mb-2">
                      {div.name[locale]}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">
                      {div.description[locale]}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#071B34] group-hover:text-[#B8923E] transition-colors">
                    <span>{isAr ? 'عرض تفاصيل القسم' : 'View Division'}</span>
                    <ArrowRight
                      className="w-3.5 h-3.5 text-[#C9A34E] transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Our Approach — Animated 4-Stage Timeline */}
      <section
        id="our-approach"
        data-why-section="process"
        className="scroll-mt-24 relative bg-[#071B34] text-white py-20 lg:py-24 overflow-hidden"
      >
        <AmbientBackdrop variant="dark-section" />

        <div className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="max-w-2xl mb-14">
            <p
              data-why-gsap="proc-head"
              className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C9A34E] mb-2.5"
            >
              {isAr ? 'منهجية عملنا' : 'OUR APPROACH'}
            </p>
            <h2
              data-why-gsap="proc-head"
              className="heading-balance text-[clamp(1.85rem,3vw,2.6rem)] font-semibold leading-tight mb-4"
            >
              {isAr ? 'منهجية عملنا' : 'Our Approach'}
            </h2>
            <p
              data-why-gsap="proc-head"
              className="text-[15.5px] text-slate-300 leading-relaxed"
            >
              {isAr
                ? 'أربع مراحل متكاملة تصف تسلسل أسلوبنا الاستشاري، وتُكيّف بما يناسب نطاق ومتطلبات كل تكليف.'
                : 'Four disciplined stages outlining our advisory methodology, adapted to the scope and priorities of each engagement.'}
            </p>
          </div>

          <div className="relative">
            {/* Animated Desktop Horizontal Connecting Line */}
            <div
              data-why-gsap="proc-line-h"
              aria-hidden="true"
              className="hidden lg:block absolute top-7 inset-x-6 h-[2px] bg-gradient-to-r from-[#C9A34E]/80 via-[#E7D5A3]/70 to-[#C9A34E]/80"
            />
            {/* Animated Mobile/Tablet Vertical Connecting Line */}
            <div
              data-why-gsap="proc-line-v"
              aria-hidden="true"
              className="lg:hidden absolute start-[27px] top-7 bottom-7 w-[2px] bg-gradient-to-b from-[#C9A34E]/80 via-[#E7D5A3]/60 to-[#C9A34E]/40"
            />

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-6">
              {WORK_STAGES.map((stage) => {
                const StageIcon = stage.icon;
                return (
                  <div
                    key={stage.index}
                    data-why-gsap="proc-stage"
                    className="group relative flex lg:flex-col items-start gap-5 lg:gap-6"
                  >
                    <div className="relative z-10 flex items-center gap-3">
                      <span className="w-14 h-14 rounded-full bg-[#071B34] border-2 border-[#C9A34E] text-[#E7D5A3] inline-flex items-center justify-center shrink-0 shadow-[0_0_28px_rgba(201,163,78,0.28)] transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none">
                        <StageIcon className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                      </span>
                    </div>
                    <div className="relative w-full bg-[#0B2344]/85 border border-white/10 group-hover:border-[#C9A34E]/60 p-6 transition-all duration-300 shadow-[0_14px_34px_rgba(2,9,18,0.38)] lg:group-hover:-translate-y-1 motion-reduce:transition-none">
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <span className="font-mono text-xs font-semibold text-[#C9A34E] tabular-nums">
                          <bdi dir="ltr">{stage.index}.</bdi>
                        </span>
                        <span className="h-px flex-1 bg-white/10" aria-hidden="true" />
                      </div>
                      <h3 className="text-xl font-semibold text-white group-hover:text-[#E7D5A3] transition-colors mb-2.5">
                        {stage.title[locale]}
                      </h3>
                      <p className="text-sm text-slate-300 leading-[1.72]">
                        {stage.description[locale]}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Final Contact Section (No Contact Form — Direct Verified Links) */}
      <section
        data-why-section="cta"
        className="bg-white py-20 lg:py-24 overflow-x-clip"
      >
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="relative bg-[#071B34] text-white border border-[#C9A34E]/45 p-8 sm:p-12 lg:p-16 overflow-hidden shadow-xl">
            <AmbientBackdrop variant="showcase" />

            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#C9A34E] via-[#E7D5A3] to-[#C9A34E]"
            />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-5">
                <p
                  data-why-gsap="cta-item"
                  className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C9A34E]"
                >
                  {isAr ? 'الخطوة التالية' : 'NEXT STEP'}
                </p>
                <h2
                  data-why-gsap="cta-item"
                  className="heading-balance text-[clamp(1.75rem,3.3vw,2.75rem)] font-semibold leading-[1.14] tracking-[-0.015em]"
                >
                  {isAr
                    ? 'لننطلق بأعمالك نحو الأمام'
                    : "LET'S MOVE YOUR BUSINESS FORWARD"}
                </h2>
                <span
                  data-why-gsap="cta-item"
                  aria-hidden="true"
                  className="block h-[2px] w-16 bg-[#C9A34E]"
                />
                <p
                  data-why-gsap="cta-item"
                  className="text-base text-slate-200 leading-relaxed max-w-xl"
                >
                  {isAr
                    ? 'تعرّف على كيفية مساهمة خدمات الضرائب والمحاسبة والاستشارات في ETC في دعم احتياجات أعمالك.'
                    : "Explore how ETC's tax, accounting, and advisory services can support your business needs."}
                </p>
                <div
                  data-why-gsap="cta-item"
                  className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2"
                >
                  <button
                    type="button"
                    onClick={() => navigate('/services')}
                    className="btn-contact-gold inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#C9A34E] hover:bg-[#B8923E] text-[#071B34] text-sm font-semibold whitespace-nowrap min-h-[48px] cursor-pointer"
                  >
                    <span>{isAr ? 'استكشف الخدمات' : 'Explore Services'}</span>
                    <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/contact')}
                    className="btn-contact-navy inline-flex items-center justify-center px-7 py-3.5 border border-white/35 text-white text-sm font-medium hover:bg-white/5 whitespace-nowrap min-h-[48px] cursor-pointer"
                  >
                    {isAr ? 'تواصل معنا' : 'Contact Us'}
                  </button>
                </div>
              </div>

              {/* Direct Verified Contact Channels */}
              <div
                data-why-gsap="cta-item"
                className="lg:col-span-5 lg:border-s lg:border-white/15 lg:ps-10 space-y-4 text-sm"
              >
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pb-4 border-b border-white/12">
                  <a
                    href={toTelHref(primaryPhone)}
                    className="inline-flex items-center gap-2 text-white hover:text-[#E7D5A3] tabular-nums transition-colors"
                  >
                    <Phone className="w-4 h-4 text-[#C9A34E]" aria-hidden="true" />
                    <bdi dir="ltr">{primaryPhone}</bdi>
                  </a>
                  <a
                    href={toWhatsAppHref(primaryPhone, WHATSAPP_PREFILL[locale])}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#E7D5A3] hover:text-white text-xs font-medium underline underline-offset-4 transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isAr ? 'واتساب' : 'WhatsApp'}</span>
                  </a>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pb-4 border-b border-white/12">
                  <a
                    href={toTelHref(secondaryPhone)}
                    className="inline-flex items-center gap-2 text-white hover:text-[#E7D5A3] tabular-nums transition-colors"
                  >
                    <Phone className="w-4 h-4 text-[#C9A34E]" aria-hidden="true" />
                    <bdi dir="ltr">{secondaryPhone}</bdi>
                  </a>
                  <a
                    href={toWhatsAppHref(secondaryPhone, WHATSAPP_PREFILL[locale])}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#E7D5A3] hover:text-white text-xs font-medium underline underline-offset-4 transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isAr ? 'واتساب' : 'WhatsApp'}</span>
                  </a>
                </div>
                <div className="space-y-2">
                  <a
                    href={`mailto:${officialEmail}`}
                    className="flex items-center gap-2 text-slate-200 hover:text-[#E7D5A3] break-all transition-colors"
                  >
                    <Mail className="w-4 h-4 text-[#C9A34E] shrink-0" aria-hidden="true" />
                    <bdi dir="ltr">{officialEmail}</bdi>
                  </a>
                  <a
                    href={`mailto:${secondaryEmail}`}
                    className="flex items-center gap-2 text-slate-200 hover:text-[#E7D5A3] break-all transition-colors"
                  >
                    <Mail className="w-4 h-4 text-[#C9A34E] shrink-0" aria-hidden="true" />
                    <bdi dir="ltr">{secondaryEmail}</bdi>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
