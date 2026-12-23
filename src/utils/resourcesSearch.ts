import {
  getAllPublishedResources,
  type BaseResourceRecord,
  type ResourceContentType,
} from '../data/resourcesCatalog';
import { normalizeSearchText } from './catalogHelpers';

export interface ResourceSearchOptions {
  query?: string;
  contentType?: ResourceContentType | 'all';
  category?: string | 'all';
}

/**
 * Pure bilingual search across published Resources only.
 * Draft, review, and archived items are never exposed through public search.
 */
export function searchPublishedResources(
  options: ResourceSearchOptions = {},
  pool: BaseResourceRecord[] = getAllPublishedResources()
): BaseResourceRecord[] {
  const publishedOnly = pool.filter((item) => item.status === 'published');
  const q = normalizeSearchText(options.query || '');
  const typeFilter = options.contentType || 'all';
  const catFilter = options.category || 'all';

  return publishedOnly.filter((item) => {
    if (typeFilter !== 'all' && item.contentType !== typeFilter) return false;
    if (catFilter !== 'all' && item.category !== catFilter) return false;
    if (!q) return true;

    const haystack = normalizeSearchText(
      [
        item.title_en,
        item.title_ar,
        item.summary_en,
        item.summary_ar,
        item.body_en,
        item.body_ar,
        item.category.replace(/_/g, ' '),
      ].join(' ')
    );
    return haystack.includes(q);
  });
}
