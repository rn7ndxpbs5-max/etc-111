import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getDivisionById } from '../data/serviceCatalog';
import { getDivisionIcon } from '../utils/divisionIcons';
import type { ServiceDivision } from '../types/domain';

interface RelatedServicesStripProps {
  divisionIds: string[];
  heading?: string;
  compact?: boolean;
  dark?: boolean;
}

export function RelatedServicesStrip({
  divisionIds,
  heading,
  compact = false,
  dark = false,
}: RelatedServicesStripProps) {
  const { locale, navigate, localizeHref } = useApp();
  const isAr = locale === 'ar';

  const seen = new Set<string>();
  const divisions: ServiceDivision[] = [];
  for (const id of divisionIds) {
    if (seen.has(id)) continue;
    const found = getDivisionById(id);
    if (found) {
      seen.add(found.id);
      divisions.push(found);
    }
  }

  if (divisions.length === 0) return null;

  const title =
    heading || (isAr ? 'الخدمات المهنية ذات الصلة' : 'Related Advisory Services');

  if (compact) {
    return (
      <div className={`pt-4 mt-4 border-t ${dark ? 'border-white/10' : 'border-slate-200'}`}>
        <div
          className={`text-[11px] font-semibold uppercase tracking-[0.12em] mb-2.5 ${
            dark ? 'text-[#E7D5A3]' : 'text-slate-500'
          }`}
        >
          {title}
        </div>
        <div className="flex flex-wrap gap-2">
          {divisions.map((div) => {
            const Icon = getDivisionIcon(div.id);
            return (
              <a
                key={div.id}
                href={localizeHref(`/services/${div.slug}`)}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(`/services/${div.slug}`);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border transition-colors ${
                  dark
                    ? 'bg-white/5 border-white/15 text-slate-100 hover:border-[#C9A34E] hover:text-[#E7D5A3]'
                    : 'bg-[#F8FAFC] border-slate-200 text-[#071B34] hover:border-[#C9A34E] hover:bg-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5 text-[#C9A34E] shrink-0" aria-hidden="true" />
                <span>{div.name[locale]}</span>
              </a>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <section
      className={`py-14 lg:py-16 border-t ${
        dark
          ? 'bg-[#071B34] text-white border-white/10'
          : 'bg-[#F8FAFC] text-[#172033] border-slate-200'
      }`}
    >
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C9A34E] mb-2">
              {isAr ? 'دعم مهني متخصص' : 'ETC PRACTICE DIVISIONS'}
            </div>
            <h2
              className={`text-2xl sm:text-[28px] font-semibold tracking-tight ${
                dark ? 'text-white' : 'text-[#071B34]'
              }`}
            >
              {title}
            </h2>
          </div>
          <a
            href={localizeHref('/services')}
            onClick={(e) => {
              e.preventDefault();
              navigate('/services');
            }}
            className={`inline-flex items-center gap-2 text-xs sm:text-sm font-semibold transition-colors ${
              dark
                ? 'text-[#E7D5A3] hover:text-white'
                : 'text-[#071B34] hover:text-[#C9A34E]'
            }`}
          >
            <span>{isAr ? 'استعراض كافة الأقسام (18)' : 'Explore all 18 divisions'}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {divisions.map((div) => {
            const Icon = getDivisionIcon(div.id);
            return (
              <a
                key={div.id}
                href={localizeHref(`/services/${div.slug}`)}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(`/services/${div.slug}`);
                }}
                className={`group flex flex-col justify-between p-6 border transition-all duration-300 ${
                  dark
                    ? 'bg-[#0B2344] border-white/10 hover:border-[#C9A34E]/70'
                    : 'bg-white border-slate-200 hover:border-[#C9A34E] hover:shadow-[0_12px_32px_rgba(7,27,52,0.08)]'
                }`}
              >
                <div>
                  <div
                    className={`w-10 h-10 flex items-center justify-center mb-4 border ${
                      dark
                        ? 'bg-[#071B34] border-[#C9A34E]/40 text-[#E7D5A3]'
                        : 'bg-[#071B34] border-[#071B34] text-[#E7D5A3]'
                    }`}
                  >
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3
                    className={`text-base font-semibold mb-2 transition-colors ${
                      dark
                        ? 'text-white group-hover:text-[#E7D5A3]'
                        : 'text-[#071B34] group-hover:text-[#102B50]'
                    }`}
                  >
                    {div.name[locale]}
                  </h3>
                  <p
                    className={`text-sm leading-relaxed line-clamp-2 ${
                      dark ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    {div.description[locale]}
                  </p>
                </div>
                <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#C9A34E]">
                  <span>{isAr ? 'استعراض القسم' : 'View division'}</span>
                  <ArrowRight
                    className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
                    aria-hidden="true"
                  />
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
