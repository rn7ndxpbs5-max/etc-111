import type { SiteContentBlock, SiteContentKey, SiteContentVersion } from '../types/domain';
import { isSafeHttpUrl } from './validation';

export interface LogoClickState {
  timestamps: number[];
}

export type TripleClickState = LogoClickState;

export const HIDDEN_LOGIN_WINDOW_MS = 2000;
export const HIDDEN_LOGIN_CLICK_COUNT = 3;

// Kept as aliases for backwards compatibility with any existing imports
export const TRIPLE_CLICK_WINDOW_MS = HIDDEN_LOGIN_WINDOW_MS;
export const TRIPLE_CLICK_COUNT = HIDDEN_LOGIN_CLICK_COUNT;

export function createLogoClickState(): LogoClickState {
  return { timestamps: [] };
}

export const createTripleClickState = createLogoClickState;

/**
 * Tracks consecutive taps/clicks within a rolling 2-second window.
 * Returns true ONLY on the 3rd consecutive tap within 2000ms, then resets.
 * After 2000ms without reaching 3 taps, stale timestamps are discarded.
 */
export function registerLogoClick(
  state: LogoClickState,
  nowMs: number = Date.now(),
  windowMs: number = HIDDEN_LOGIN_WINDOW_MS,
  requiredClicks: number = HIDDEN_LOGIN_CLICK_COUNT
): { triggered: boolean; nextState: LogoClickState; count: number } {
  const recent = state.timestamps.filter((t) => nowMs - t <= windowMs);
  recent.push(nowMs);
  if (recent.length >= requiredClicks) {
    return { triggered: true, nextState: { timestamps: [] }, count: requiredClicks };
  }
  return { triggered: false, nextState: { timestamps: recent }, count: recent.length };
}

export const EDITABLE_SECTION_META: Array<{
  key: SiteContentKey;
  labelEn: string;
  labelAr: string;
  supportsImage?: boolean;
  supportsToggle?: boolean;
  multiline?: boolean;
}> = [
  { key: 'hero_kicker', labelEn: 'Hero Sub-label', labelAr: 'العنوان الفرعي للواجهة' },
  { key: 'hero_headline', labelEn: 'Hero Headline', labelAr: 'العنوان الرئيسي للواجهة' },
  { key: 'hero_subheadline', labelEn: 'Hero Description', labelAr: 'الوصف الرئيسي للواجهة', multiline: true },
  { key: 'hero_image', labelEn: 'Hero Background Image', labelAr: 'صورة الخلفية الرئيسية', supportsImage: true },
  {
    key: 'announcement_banner',
    labelEn: 'Homepage Announcement Banner',
    labelAr: 'شريط الإعلانات المهمة بالصفحة الرئيسية',
    supportsToggle: true,
    multiline: true,
  },
  { key: 'home_intro_title', labelEn: 'Homepage Intro Heading', labelAr: 'عنوان المقدمة المؤسسية' },
  { key: 'home_intro_body', labelEn: 'Homepage Intro Description', labelAr: 'نص المقدمة المؤسسية', multiline: true },
  { key: 'about_overview', labelEn: 'About Us Overview', labelAr: 'نبذة صفحة عن الشركة', multiline: true },
  { key: 'about_vision', labelEn: 'Strategic Vision Statement', labelAr: 'بيان الرؤية الاستراتيجية', multiline: true },
  { key: 'about_mission', labelEn: 'Mission Statement', labelAr: 'بيان الرسالة', multiline: true },
  { key: 'footer_description', labelEn: 'Footer Description', labelAr: 'وصف الشركة في التذييل', multiline: true },
];

export const MAX_CONTENT_VERSIONS = 10;

export function pushContentVersion(
  existing: SiteContentVersion[] | undefined,
  snapshot: Omit<SiteContentVersion, 'versionId' | 'savedAt'>,
  nowIso: string = new Date().toISOString()
): SiteContentVersion[] {
  const entry: SiteContentVersion = {
    versionId: `v_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    savedAt: nowIso,
    savedBy: snapshot.savedBy,
    valueEn: snapshot.valueEn,
    valueAr: snapshot.valueAr,
    ...(snapshot.imageUrl ? { imageUrl: snapshot.imageUrl } : {}),
  };
  return [entry, ...(existing || [])].slice(0, MAX_CONTENT_VERSIONS);
}

export function resolveSiteContentValue(
  blocks: Record<string, SiteContentBlock>,
  key: SiteContentKey,
  locale: 'en' | 'ar',
  fallback: string,
  previewDraft: boolean = false
): string {
  const block = blocks[key];
  if (!block) return fallback;
  if (previewDraft) {
    const draftVal = locale === 'ar' ? block.draftAr : block.draftEn;
    if (typeof draftVal === 'string' && draftVal.trim().length > 0) return draftVal;
  }
  if (block.status !== 'published' && !previewDraft) return fallback;
  const pubVal = locale === 'ar' ? block.valueAr : block.valueEn;
  return typeof pubVal === 'string' && pubVal.trim().length > 0 ? pubVal : fallback;
}

export function resolveSiteContentImage(
  blocks: Record<string, SiteContentBlock>,
  key: SiteContentKey,
  fallback: string,
  previewDraft: boolean = false
): string {
  const block = blocks[key];
  if (!block) return fallback;
  if (previewDraft && block.draftImageUrl && isSafeHttpUrl(block.draftImageUrl)) {
    return block.draftImageUrl;
  }
  if (block.status !== 'published' && !previewDraft) return fallback;
  if (block.imageUrl && isSafeHttpUrl(block.imageUrl)) {
    return block.imageUrl;
  }
  return fallback;
}
