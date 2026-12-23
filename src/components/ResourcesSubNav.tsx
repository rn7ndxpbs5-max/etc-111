import {
  BookOpen,
  ClipboardCheck,
  FileText,
  FolderKanban,
  HelpCircle,
  LayoutGrid,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { RESOURCES_NAV_ITEMS } from '../data/resourcesCatalog';

const ITEM_ICONS: Record<string, typeof LayoutGrid> = {
  hub: LayoutGrid,
  'tax-knowledge': BookOpen,
  'tax-guides': FileText,
  'business-compliance': ClipboardCheck,
  faqs: HelpCircle,
  'business-resources': FolderKanban,
};

interface ResourcesSubNavProps {
  activePath: string;
}

export function ResourcesSubNav({ activePath }: ResourcesSubNavProps) {
  const { locale, navigate, localizeHref } = useApp();
  const isAr = locale === 'ar';

  const items = [
    {
      id: 'hub',
      to: '/resources',
      label: isAr ? 'نظرة عامة' : 'Overview',
    },
    ...RESOURCES_NAV_ITEMS.map((item) => ({
      id: item.id,
      to: item.to,
      label: item.title[locale],
    })),
  ];

  const cleanActive = activePath.replace(/\/+$/, '') || '/resources';

  return (
    <div className="bg-white border-b border-slate-200 sticky top-[72px] lg:top-[80px] z-30 print:hidden">
      <nav
        aria-label={isAr ? 'أقسام مركز الموارد' : 'Resources section navigation'}
        className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10"
      >
        <div className="carousel-nav-scroll flex items-center gap-1 overflow-x-auto no-scrollbar">
          {items.map((item) => {
            const Icon = ITEM_ICONS[item.id] || LayoutGrid;
            const isActive =
              item.to === '/resources'
                ? cleanActive === '/resources'
                : cleanActive === item.to || cleanActive.startsWith(`${item.to}/`);

            return (
              <a
                key={item.id}
                href={localizeHref(item.to)}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(item.to);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`group relative shrink-0 inline-flex items-center gap-2 px-4 py-4 text-xs sm:text-[13px] font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'text-[#071B34] font-semibold'
                    : 'text-slate-600 hover:text-[#071B34]'
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 shrink-0 transition-colors ${
                    isActive ? 'text-[#C9A34E]' : 'text-slate-400 group-hover:text-[#C9A34E]'
                  }`}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 bottom-0 h-[2px] transition-all duration-300 ${
                    isActive
                      ? 'bg-[#C9A34E] opacity-100'
                      : 'bg-[#C9A34E]/60 opacity-0 group-hover:opacity-100'
                  }`}
                />
              </a>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
