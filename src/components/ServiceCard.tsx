import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { ServiceItem } from '../types/domain';

interface ServiceCardProps {
  service: ServiceItem;
  index?: number;
}

/**
 * Editorial service item card respecting zero-pill metadata discipline:
 * unboxed quiet metadata with typographic separators, single hairline border.
 */
export function ServiceCard({ service, index }: ServiceCardProps) {
  const { locale, t, navigate } = useApp();
  const title = locale === 'ar' ? service.titleAr : service.titleEn;
  const summary = locale === 'ar' ? service.summaryAr : service.summaryEn;
  const statusLabel =
    service.status === 'published'
      ? service.sourceType === 'documented'
        ? t.servicesPage.documentedLabel
        : t.servicesPage.approvedLabel
      : service.status === 'pending_review'
        ? t.servicesPage.pendingReviewLabel
        : service.status === 'archived'
          ? t.servicesPage.archivedLabel
          : t.servicesPage.draftLabel;

  return (
    <article className="group flex flex-col justify-between border border-slate-200 bg-white p-6 hover:border-[#174A8B] transition-colors">
      <div>
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-3">
          <span className="tabular-nums">
            {index !== undefined ? `${String(index + 1).padStart(2, '0')} · ` : ''}
            {statusLabel}
          </span>
          {service.regulated && (
            <span className="text-[#673AB7] font-medium">
              {locale === 'ar' ? 'منظمة' : 'Regulated'}
            </span>
          )}
        </div>
        <h3 className="text-lg font-semibold text-[#0B1F3A] group-hover:text-[#174A8B] transition-colors mb-2 leading-snug">
          <a
            href={`/services/${service.divisionId}/${service.slug}`}
            onClick={(e) => {
              e.preventDefault();
              navigate(`/services/${service.divisionId}/${service.slug}`);
            }}
            className="focus:outline-none"
          >
            {title}
          </a>
        </h3>
        <p className="text-sm text-slate-600 leading-relaxed">{summary}</p>
      </div>

      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate(`/services/${service.divisionId}/${service.slug}`)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#174A8B] hover:text-[#0B1F3A] transition-colors cursor-pointer"
        >
          <span>{t.servicesPage.viewDetails}</span>
          <ArrowRight className="w-4 h-4 rtl:rotate-180" />
        </button>
      </div>
    </article>
  );
}
