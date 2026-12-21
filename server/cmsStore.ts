import fs from 'node:fs';
import path from 'node:path';
import type {
  ArticleRecord,
  AuditLogRecord,
  JobOpeningRecord,
  ServiceItem,
  SiteContentBlock,
  SiteSettings,
} from '../src/types/domain.ts';

let dataDir = path.resolve(process.cwd(), '.private_data');

export function configureCmsDataDir(dir: string) {
  dataDir = path.resolve(dir);
}

function ensureDir() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true, mode: 0o700 });
  }
}

function readJsonFile<T>(fileName: string, fallback: T): T {
  try {
    const fp = path.join(dataDir, fileName);
    if (!fs.existsSync(fp)) return fallback;
    return JSON.parse(fs.readFileSync(fp, 'utf8')) as T;
  } catch {
    return fallback;
  }
}

function writeJsonAtomic(fileName: string, data: unknown): void {
  ensureDir();
  const fp = path.join(dataDir, fileName);
  const tmp = `${fp}.tmp.${process.pid}`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tmp, fp);
}

// --- Articles Store ---
export function listAllArticles(): ArticleRecord[] {
  return readJsonFile<ArticleRecord[]>('articles.json', []);
}

export function listPublishedArticles(): ArticleRecord[] {
  return listAllArticles().filter((a) => a.status === 'published');
}

export function upsertArticle(article: ArticleRecord): ArticleRecord {
  const list = listAllArticles();
  const id = article.id || article.slug;
  const record: ArticleRecord = {
    ...article,
    id,
    updatedAt: new Date().toISOString(),
  };
  const idx = list.findIndex((a) => a.id === id || a.slug === record.slug);
  if (idx >= 0) {
    list[idx] = record;
  } else {
    list.unshift(record);
  }
  writeJsonAtomic('articles.json', list);
  return record;
}

export function importArticlesBatch(incoming: ArticleRecord[]): { added: number; skipped: number; total: number } {
  const list = listAllArticles();
  const existingSlugs = new Set(list.map((a) => a.slug.toLowerCase()));
  let added = 0;
  let skipped = 0;
  for (const raw of incoming) {
    const slug = (raw.slug || '').trim().toLowerCase();
    if (!slug || existingSlugs.has(slug)) {
      skipped += 1;
      continue;
    }
    list.push({
      ...raw,
      id: raw.id || slug,
      slug,
      // Enforce editorial safety: never auto-publish batch imports
      status: raw.status === 'source_verification_required' ? 'source_verification_required' : 'pending_review',
      updatedAt: new Date().toISOString(),
    });
    existingSlugs.add(slug);
    added += 1;
  }
  if (added > 0) writeJsonAtomic('articles.json', list);
  return { added, skipped, total: list.length };
}

export function removeArticle(idOrSlug: string): boolean {
  const list = listAllArticles();
  const next = list.filter((a) => a.id !== idOrSlug && a.slug !== idOrSlug);
  if (next.length === list.length) return false;
  writeJsonAtomic('articles.json', next);
  return true;
}

// --- Site Content Blocks Store (with Version History) ---
export function getAllSiteContent(): Record<string, SiteContentBlock> {
  return readJsonFile<Record<string, SiteContentBlock>>('site_content.json', {});
}

export function getPublishedSiteContent(): Record<string, SiteContentBlock> {
  const all = getAllSiteContent();
  const out: Record<string, SiteContentBlock> = {};
  for (const [k, block] of Object.entries(all)) {
    if (block.status === 'published') {
      out[k] = {
        key: block.key,
        status: 'published',
        valueEn: block.valueEn,
        valueAr: block.valueAr,
        ...(block.imageUrl ? { imageUrl: block.imageUrl } : {}),
        ...(typeof block.enabled === 'boolean' ? { enabled: block.enabled } : {}),
        updatedAt: block.updatedAt,
      };
    }
  }
  return out;
}

export function saveSiteContentBlock(block: SiteContentBlock): SiteContentBlock {
  const all = getAllSiteContent();
  all[block.key] = block;
  writeJsonAtomic('site_content.json', all);
  return block;
}

// --- Site Settings Store (Public contact/company overrides) ---
export function getStoredSiteSettings(): SiteSettings | null {
  return readJsonFile<SiteSettings | null>('site_settings.json', null);
}

export function saveStoredSiteSettings(settings: SiteSettings): SiteSettings {
  const next: SiteSettings = { ...settings, updatedAt: new Date().toISOString() };
  writeJsonAtomic('site_settings.json', next);
  return next;
}

// --- Service Overrides Store ---
export function listStoredServiceOverrides(): ServiceItem[] {
  return readJsonFile<ServiceItem[]>('service_overrides.json', []);
}

export function upsertStoredServiceOverride(service: ServiceItem): ServiceItem {
  const list = listStoredServiceOverrides();
  const next: ServiceItem = { ...service, updatedAt: new Date().toISOString() };
  const idx = list.findIndex((s) => s.id === next.id);
  if (idx >= 0) list[idx] = next;
  else list.push(next);
  writeJsonAtomic('service_overrides.json', list);
  return next;
}

// --- Job Openings Store (Server-backed for owner-only sessions) ---
export function listAllJobOpenings(): JobOpeningRecord[] {
  return readJsonFile<JobOpeningRecord[]>('job_openings.json', []);
}

export function listPublishedJobOpenings(): JobOpeningRecord[] {
  return listAllJobOpenings().filter((j) => j.status === 'published');
}

export function upsertJobOpening(opening: JobOpeningRecord): JobOpeningRecord {
  const list = listAllJobOpenings();
  const id = (opening.id || `job_${Date.now()}`).trim();
  const record: JobOpeningRecord = {
    ...opening,
    id,
    updatedAt: new Date().toISOString(),
  };
  const idx = list.findIndex((j) => j.id === id);
  if (idx >= 0) {
    list[idx] = record;
  } else {
    list.unshift(record);
  }
  writeJsonAtomic('job_openings.json', list);
  return record;
}

export function removeJobOpening(id: string): boolean {
  const list = listAllJobOpenings();
  const next = list.filter((j) => j.id !== id);
  if (next.length === list.length) return false;
  writeJsonAtomic('job_openings.json', next);
  return true;
}

// --- Server Audit Log Store ---
export function listCmsAuditLogs(): AuditLogRecord[] {
  return readJsonFile<AuditLogRecord[]>('cms_audit_logs.json', []).slice(0, 200);
}

export function appendCmsAuditLog(entry: Omit<AuditLogRecord, 'id' | 'createdAt'>): AuditLogRecord {
  const logs = readJsonFile<AuditLogRecord[]>('cms_audit_logs.json', []);
  const record: AuditLogRecord = {
    id: `cmslog_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    ...entry,
    createdAt: new Date().toISOString(),
  };
  logs.unshift(record);
  writeJsonAtomic('cms_audit_logs.json', logs.slice(0, 300));
  return record;
}
