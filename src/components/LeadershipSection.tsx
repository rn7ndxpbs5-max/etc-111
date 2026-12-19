import { useApp } from '../context/AppContext';

interface LeadershipSectionProps {
  compact?: boolean;
}

/**
 * Typography-based executive leadership display strictly using owner-approved
 * name and title from centralized siteSettings. No generated photos, extra
 * credentials, or biographical claims are added.
 */
export function LeadershipSection({ compact = false }: LeadershipSectionProps) {
  const { locale, t, siteSettings } = useApp();

  const ownerName =
    locale === 'ar'
      ? siteSettings.ownerNameAr || 'محمد عبد الغني'
      : siteSettings.ownerNameEn || 'Mohamed Abdel Ghany';
  const ownerTitle =
    locale === 'ar'
      ? siteSettings.ownerTitleAr || 'المالك والمدير العام'
      : siteSettings.ownerTitleEn || 'Owner & General Manager';
  const companyName =
    locale === 'ar'
      ? siteSettings.legalNameAr || 'المصرية للاستشارات'
      : siteSettings.legalName || 'Egyptian For Consultations';

  return (
    <section
      aria-labelledby="leadership-heading"
      className={`${
        compact ? 'bg-white border-b border-slate-200 py-16 lg:py-20' : 'bg-[#F5F7FA] border-y border-slate-200 py-20'
      }`}
    >
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-[#174A8B] mb-2">{t.leadership.kicker}</p>
            <h2
              id="leadership-heading"
              className="heading-balance text-[clamp(1.75rem,3vw,2.5rem)] font-semibold text-[#0B1F3A] leading-tight mb-4"
            >
              {t.leadership.heading}
            </h2>
            <p className="text-[15px] text-slate-600 leading-relaxed max-w-md">
              {t.leadership.subtitle}
            </p>
          </div>

          <div className="lg:col-span-7">
            <article className="bg-[#0B1F3A] text-white border border-[#174A8B]/40 p-8 sm:p-11 lg:p-12">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-white/15 pb-7 mb-7">
                <div>
                  <p className="text-xs uppercase tracking-[0.14em] text-[#93C5FD] mb-3 font-medium">
                    {siteSettings.brandName} · {companyName}
                  </p>
                  <h3 className="text-[clamp(1.55rem,2.3vw,2.05rem)] font-semibold tracking-[-0.015em] text-white leading-tight sm:whitespace-nowrap">
                    {ownerName}
                  </h3>
                </div>
                <p className="text-sm sm:text-base font-medium text-[#BFDBFE] shrink-0">
                  {ownerTitle}
                </p>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
                <div>
                  <dt className="text-xs text-slate-400 mb-1">{t.leadership.roleLabel}</dt>
                  <dd className="text-white font-medium">{ownerTitle}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400 mb-1">{t.leadership.entityLabel}</dt>
                  <dd className="text-white font-medium">
                    {siteSettings.brandName} ({companyName})
                  </dd>
                </div>
              </dl>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
