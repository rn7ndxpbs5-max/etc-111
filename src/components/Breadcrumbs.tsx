import { useEffect } from 'react';
import { ChevronRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  dark?: boolean;
  className?: string;
}

const CANONICAL_ORIGIN = 'https://etc-et.com';

/**
 * Accessible bilingual breadcrumb navigation with synchronized
 * Schema.org BreadcrumbList structured data.
 */
export function Breadcrumbs({ items, dark = true, className = '' }: BreadcrumbsProps) {
  const { locale, navigate, localizeHref } = useApp();

  useEffect(() => {
    const scriptId = 'etc-breadcrumb-jsonld';
    const existing = document.getElementById(scriptId);
    if (items.length < 2) {
      if (existing) existing.remove();
      return;
    }

    const configuredSiteUrl = (import.meta.env.VITE_PUBLIC_SITE_URL as string | undefined)?.trim();
    const origin =
      configuredSiteUrl && /^https?:\/\//i.test(configuredSiteUrl)
        ? configuredSiteUrl.replace(/\/+$/, '')
        : CANONICAL_ORIGIN;

    const listItems = items.map((item, idx) => {
      const entry: Record<string, unknown> = {
        '@type': 'ListItem',
        position: idx + 1,
        name: item.label,
      };
      if (item.to) {
        const cleanTo = item.to === '/' ? '' : item.to;
        entry.item = `${origin}/${locale}${cleanTo}`;
      }
      return entry;
    });

    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: listItems,
    };

    const script = existing || document.createElement('script');
    script.id = scriptId;
    script.setAttribute('type', 'application/ld+json');
    script.textContent = JSON.stringify(jsonLd);
    if (!existing) document.head.appendChild(script);

    return () => {
      const el = document.getElementById(scriptId);
      if (el) el.remove();
    };
  }, [items, locale]);

  if (items.length === 0) return null;

  const navLabel = locale === 'ar' ? 'مسار التنقل' : 'Breadcrumb';
  const linkColor = dark
    ? 'text-slate-300 hover:text-[#E7D5A3]'
    : 'text-slate-600 hover:text-[#071B34]';
  const currentColor = dark ? 'text-[#E7D5A3] font-medium' : 'text-[#071B34] font-semibold';
  const sepColor = dark ? 'text-slate-500' : 'text-slate-400';

  return (
    <nav aria-label={navLabel} className={`mb-5 ${className}`}>
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs leading-relaxed">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5 min-w-0">
              {idx > 0 && (
                <ChevronRight
                  className={`w-3.5 h-3.5 shrink-0 rtl:rotate-180 ${sepColor}`}
                  aria-hidden="true"
                />
              )}
              {item.to && !isLast ? (
                <a
                  href={localizeHref(item.to)}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(item.to!);
                  }}
                  className={`transition-colors underline-offset-4 hover:underline ${linkColor}`}
                >
                  {item.label}
                </a>
              ) : (
                <span aria-current={isLast ? 'page' : undefined} className={`truncate max-w-[260px] sm:max-w-none ${currentColor}`}>
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
