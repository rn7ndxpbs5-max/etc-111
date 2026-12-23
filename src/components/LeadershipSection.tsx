import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useScrollReveal } from '../hooks/useScrollReveal';

interface LeadershipSectionProps {
  compact?: boolean;
}

const OWNER_PORTRAIT_SRC = '/assets/aistudio/image_18718fe6.png';

/**
 * Executive leadership display featuring the official portrait of
 * General Manager Mohamed Abdel Ghany.
 */
export function LeadershipSection({ compact = false }: LeadershipSectionProps) {
  const { locale, t, siteSettings, navigate } = useApp();
  const isAr = locale === 'ar';
  const { ref: sectionRef, revealed } = useScrollReveal<HTMLElement>({ threshold: 0.06 });

  const ownerName = isAr
    ? siteSettings.ownerNameAr || 'محمد عبد الغني'
    : siteSettings.ownerNameEn || 'Mohamed Abdel Ghany';
  const rawTitleEn = (siteSettings.ownerTitleEn || '').trim();
  const rawTitleAr = (siteSettings.ownerTitleAr || '').trim();
  const ownerTitle = isAr
    ? !rawTitleAr || /المالك/.test(rawTitleAr)
      ? 'المدير العام'
      : rawTitleAr
    : !rawTitleEn || /owner/i.test(rawTitleEn)
      ? 'General Manager'
      : rawTitleEn;
  const rawEnglishName = (siteSettings.legalName || '').trim();
  const normalizedEnglishName =
    !rawEnglishName || /Egyptian Tax Consultants|Egyptian For Consultations/i.test(rawEnglishName)
      ? 'Egyptian Tax for Consultation (ETC)'
      : rawEnglishName;
  const companyName = isAr
    ? siteSettings.legalNameAr || 'المصرية للاستشارات الضريبية (ETC)'
    : normalizedEnglishName;
  const establishedYear = siteSettings.establishedYear || '2009';

  return (
    <section
      ref={sectionRef}
      aria-labelledby="leadership-heading"
      className={`${
        compact ? 'bg-[#F8FAFC] border-b border-slate-200 py-16 lg:py-24' : 'bg-[#F8FAFC] border-y border-slate-200 py-20'
      }`}
    >
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className={`lg:col-span-5 reveal-up ${revealed ? 'is-revealed' : ''}`}>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C9A34E] mb-2.5">
              {t.leadership.kicker}
            </p>
            <h2
              id="leadership-heading"
              className="heading-balance text-[clamp(1.75rem,3vw,2.5rem)] font-semibold text-[#071B34] leading-tight mb-4"
            >
              {t.leadership.heading}
            </h2>
            <span
              aria-hidden="true"
              className="block h-[2px] w-16 bg-[#C9A34E] mb-4 gold-rule-reveal"
            />
            <p className="text-[15.5px] text-slate-600 leading-relaxed max-w-md mb-6">
              {t.leadership.subtitle}
            </p>
            {compact && (
              <button
                type="button"
                onClick={() => navigate('/about')}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#071B34] hover:text-[#102B50] transition-colors cursor-pointer"
              >
                <span>{t.home.introCta}</span>
                <ArrowRight className="w-4 h-4 text-[#C9A34E] rtl:rotate-180" />
              </button>
            )}
          </div>

          <div
            style={{ '--reveal-delay': '120ms' } as React.CSSProperties}
            className={`lg:col-span-7 reveal-up ${revealed ? 'is-revealed' : ''}`}
          >
            <article className="bg-[#071B34] text-white border border-[#C9A34E]/45 shadow-xl overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch">
              <div className="img-cinematic-frame sm:col-span-5 relative bg-[#102B50] overflow-hidden aspect-square sm:aspect-[1009/992] lg:aspect-auto lg:min-h-[340px]">
                <img
                  src={OWNER_PORTRAIT_SRC}
                  alt={
                    isAr
                      ? `صورة ${ownerName}، ${ownerTitle} في مكتب المصرية للاستشارات الضريبية (ETC)`
                      : `Portrait of ${ownerName}, ${ownerTitle} at Egyptian Tax for Consultation (ETC)`
                  }
                  width={1009}
                  height={992}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-[50%_20%]"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[3px] bg-[#C9A34E]"
                />
              </div>

              <div className="sm:col-span-7 p-7 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E7D5A3] mb-2">
                    {companyName}
                  </p>
                  <h3 className="text-[clamp(1.5rem,2.3vw,2rem)] font-semibold tracking-[-0.015em] text-white leading-tight">
                    {ownerName}
                  </h3>
                  <p className="text-sm sm:text-base font-medium text-slate-200 mt-1.5">
                    {ownerTitle}
                  </p>
                </div>

                <dl className="grid grid-cols-2 gap-5 border-t border-white/15 pt-5 text-sm">
                  <div>
                    <dt className="text-xs text-slate-400 mb-1">{t.leadership.roleLabel}</dt>
                    <dd className="text-white font-medium">{ownerTitle}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-400 mb-1">{t.home.establishedLabel}</dt>
                    <dd className="text-white font-semibold tabular-nums">
                      <bdi dir="ltr">{establishedYear}</bdi>
                    </dd>
                  </div>
                </dl>

                <p className="text-xs sm:text-[13px] text-slate-300 leading-relaxed border-t border-white/10 pt-4">
                  {isAr
                    ? 'يقود الأستاذ محمد عبد الغني أعمال المصرية للاستشارات الضريبية (ETC) برؤية تركز على الوضوح المهني والالتزام الضريبي والمالي وبناء علاقات طويلة الأمد مع العملاء.'
                    : 'Leading Egyptian Tax for Consultation (ETC) with a focus on professional clarity, regulatory discipline, and long-term client advisory relationships in Egypt.'}
                </p>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
