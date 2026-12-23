import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { ServiceItem } from '../types/domain';
import { getDivisionIcon } from '../utils/divisionIcons';
import { useCardTilt } from '../hooks/useCardTilt';

interface ServiceCardProps {
  service: ServiceItem;
  index?: number;
}

/**
 * Refined Big-4 inspired corporate service card with subtle gold hairline accent,
 * matched division icon, concise copy, Explore Service link, and Contact Us CTA.
 */
export function ServiceCard({ service }: ServiceCardProps) {
  const { locale, t, localizeHref, navigate } = useApp();
  const title = locale === 'ar' ? service.titleAr : service.titleEn;
  const summary = locale === 'ar' ? service.summaryAr : service.summaryEn;
  const detailPath = `/services/${service.divisionId}/${service.slug}`;
  const contactPath = `/contact?service=${encodeURIComponent(service.id)}&division=${encodeURIComponent(service.divisionId)}`;
  const Icon = getDivisionIcon(service.divisionId);
  const { onMouseMove, onMouseLeave } = useCardTilt<HTMLElement>();

  return (
    <article
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      className="service-card-premium group relative flex flex-col justify-between bg-white border border-slate-200 p-6 sm:p-7 overflow-hidden"
    >
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 z-20 h-[2px] bg-gradient-to-r from-[#C9A34E] to-[#E7D5A3] scale-x-0 group-hover:scale-x-100 origin-left rtl:origin-right transition-transform duration-300 ease-out pointer-events-none"
      />
      <div>
        <div className="service-icon-box w-10 h-10 bg-[#F8FAFC] border border-slate-200 group-hover:border-[#C9A34E]/70 group-hover:bg-[#071B34] text-[#071B34] group-hover:text-[#C9A34E] flex items-center justify-center mb-5 transition-colors duration-300">
          <Icon className="w-[18px] h-[18px]" strokeWidth={1.7} aria-hidden="true" />
        </div>
        <h3 className="text-[17px] font-semibold text-[#071B34] group-hover:text-[#102B50] transition-colors mb-2.5 leading-snug">
          <a
            href={localizeHref(detailPath)}
            onClick={(e) => {
              e.preventDefault();
              navigate(detailPath);
            }}
            className="focus:outline-none"
          >
            {title}
          </a>
        </h3>
        <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">{summary}</p>
      </div>

      <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate(detailPath)}
          className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-[#071B34] hover:text-[#102B50] transition-colors cursor-pointer"
        >
          <span>{t.servicesPage.viewDetails}</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#C9A34E] transition-transform duration-300 ease-out group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
        </button>
        <button
          type="button"
          onClick={() => navigate(contactPath)}
          className="inline-flex items-center px-3 py-1.5 bg-[#F8FAFC] group-hover:bg-[#C9A34E] hover:bg-[#B8923E] border border-slate-200 group-hover:border-[#C9A34E] text-[#071B34] text-xs font-semibold transition-all duration-300 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {t.nav.contact}
        </button>
      </div>
    </article>
  );
}
