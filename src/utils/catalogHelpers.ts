import type { DivisionId, Locale, ServiceItem, ServiceSourceType, StaffRole } from '../types/domain';

/**
 * Normalizes English and Arabic text for forgiving bilingual search.
 * Strips Arabic diacritics (tashkeel), normalizes alef/ya/ta-marbuta variants.
 */
export function normalizeSearchText(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي');
}

export function filterServices(
  services: ServiceItem[],
  options: {
    query?: string;
    divisionId?: DivisionId | 'all';
    sourceType?: ServiceSourceType | 'all';
    publishedOnly?: boolean;
  }
): ServiceItem[] {
  const q = options.query ? normalizeSearchText(options.query) : '';
  return services
    .filter((s) => {
      if (options.publishedOnly && s.status !== 'published') return false;
      if (options.divisionId && options.divisionId !== 'all' && s.divisionId !== options.divisionId) {
        return false;
      }
      if (options.sourceType && options.sourceType !== 'all' && s.sourceType !== options.sourceType) {
        return false;
      }
      if (q) {
        const hay = normalizeSearchText(
          `${s.titleEn} ${s.titleAr} ${s.summaryEn} ${s.summaryAr} ${s.slug}`
        );
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

export function getRelatedServices(services: ServiceItem[], service: ServiceItem, max = 3): ServiceItem[] {
  const byId = new Map(services.map((s) => [s.id, s]));
  const direct = service.relatedServiceIds
    .map((id) => byId.get(id))
    .filter((item): item is ServiceItem => Boolean(item) && item!.id !== service.id);

  if (direct.length >= max) return direct.slice(0, max);

  const fallback = services.filter(
    (s) =>
      s.id !== service.id &&
      s.divisionId === service.divisionId &&
      !direct.some((d) => d.id === s.id)
  );
  return [...direct, ...fallback].slice(0, max);
}

export function mergeServiceOverrides(
  baseServices: ServiceItem[],
  overrides: ServiceItem[]
): ServiceItem[] {
  const merged = new Map<string, ServiceItem>();
  for (const s of baseServices) merged.set(s.id, s);
  for (const o of overrides) merged.set(o.id, o);
  return Array.from(merged.values()).sort((a, b) => a.displayOrder - b.displayOrder);
}

export function canEditContent(role: StaffRole | null): boolean {
  return role === 'owner' || role === 'administrator' || role === 'content_editor';
}

export function canManageRequests(role: StaffRole | null): boolean {
  return role === 'owner' || role === 'administrator' || role === 'request_manager';
}

export function canAdministerSite(role: StaffRole | null): boolean {
  return role === 'owner' || role === 'administrator';
}

export function formatLocalizedDate(isoDate: string, locale: Locale): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-GB', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(d);
}
