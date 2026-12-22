import type {
  ArticleCategory,
  ArticleContentType,
  ArticleRecord,
  ArticleStatus,
  Locale,
  TaxKnowledgeCategory,
} from '../types/domain';
import { isSafeHttpUrl } from './validation';

export interface CategoryMeta {
  id: TaxKnowledgeCategory;
  labelEn: string;
  labelAr: string;
  shortEn: string;
  shortAr: string;
  descriptionEn: string;
  descriptionAr: string;
  code: string;
}

export const TAX_KNOWLEDGE_CATEGORIES: CategoryMeta[] = [
  {
    id: 'egyptian_tax_updates',
    labelEn: 'Egyptian Tax Updates',
    labelAr: 'التحديثات الضريبية المصرية',
    shortEn: 'Tax Updates',
    shortAr: 'تحديثات ضريبية',
    descriptionEn: 'Official Egyptian Tax Authority and Ministry of Finance announcements and legislative packages.',
    descriptionAr: 'الإعلانات والحزم التشريعية الرسمية الصادرة عن مصلحة الضرائب المصرية ووزارة المالية.',
    code: '01',
  },
  {
    id: 'corporate_income_tax',
    labelEn: 'Corporate Income Tax',
    labelAr: 'ضريبة دخل الشركات',
    shortEn: 'Corporate Tax',
    shortAr: 'ضريبة الشركات',
    descriptionEn: 'Tax rates, deductibility, dividends, capital gains, and participation exemptions under Law No. 91 of 2005.',
    descriptionAr: 'الأسعار الضريبية والتكاليف واجبة الخصم والتوزيعات والأرباح الرأسمالية وإعفاء المساهمات وفق القانون 91 لسنة 2005.',
    code: '02',
  },
  {
    id: 'value_added_tax',
    labelEn: 'Value Added Tax',
    labelAr: 'ضريبة القيمة المضافة',
    shortEn: 'VAT',
    shortAr: 'القيمة المضافة',
    descriptionEn: 'Registration thresholds, returns, schedule taxes, reverse charge, and refund procedures under Law No. 67 of 2016.',
    descriptionAr: 'حدود التسجيل والإقرارات وضريبة الجدول والتكليف العكسي وإجراءات رد الضريبة وفق القانون 67 لسنة 2016.',
    code: '03',
  },
  {
    id: 'electronic_invoicing',
    labelEn: 'Electronic Invoicing',
    labelAr: 'الفاتورة الإلكترونية',
    shortEn: 'e-Invoicing',
    shortAr: 'الفاتورة الإلكترونية',
    descriptionEn: 'B2B e-invoice compliance, ERP integration, digital signing, and expense deductibility rules.',
    descriptionAr: 'الامتثال للفاتورة الإلكترونية (B2B) والربط مع أنظمة الشركات والتوقيع الإلكتروني واعتماد التكاليف.',
    code: '04',
  },
  {
    id: 'electronic_receipts',
    labelEn: 'Electronic Receipts',
    labelAr: 'الإيصال الإلكتروني',
    shortEn: 'e-Receipts',
    shortAr: 'الإيصال الإلكتروني',
    descriptionEn: 'B2C retail POS integration, e-commerce receipt issuance, and statutory rollout requirements.',
    descriptionAr: 'ربط نقاط البيع بالتجزئة (B2C) وإيصالات التجارة الإلكترونية ومتطلبات التطبيق الإلزامي.',
    code: '05',
  },
  {
    id: 'international_taxation',
    labelEn: 'International Taxation',
    labelAr: 'الضرائب الدولية',
    shortEn: 'International Tax',
    shortAr: 'الضرائب الدولية',
    descriptionEn: 'Cross-border taxation, BEPS standards, OECD Pillar Two Global Minimum Tax, and permanent establishments.',
    descriptionAr: 'الضرائب العابرة للحدود ومعايير BEPS والحد الأدنى العالمي للضريبة (الركيزة الثانية) والمنشآت الدائمة.',
    code: '06',
  },
  {
    id: 'transfer_pricing',
    labelEn: 'Transfer Pricing',
    labelAr: 'تسعير المعاملات',
    shortEn: 'Transfer Pricing',
    shortAr: 'تسعير المعاملات',
    descriptionEn: 'Arm’s length principle, Local File, Master File, CbCR thresholds, and related-party documentation.',
    descriptionAr: 'مبدأ السعر المحايد والملف المحلي والملف الرئيسي وتقرير كل دولة وحدود الإعفاء وتوثيق الأطراف المرتبطة.',
    code: '07',
  },
  {
    id: 'double_taxation_treaties',
    labelEn: 'Double Taxation Treaties',
    labelAr: 'اتفاقيات تجنب الازدواج الضريبي',
    shortEn: 'Tax Treaties',
    shortAr: 'اتفاقيات ضريبية',
    descriptionEn: 'Bilateral treaty relief, residency certificates, withholding tax refund procedures, and MLI frameworks.',
    descriptionAr: 'مزايا الاتفاقيات الثنائية وشهادات الإقامة وإجراءات استرداد ضريبة الخصم من المنبع والاتفاقية متعددة الأطراف.',
    code: '08',
  },
  {
    id: 'tax_compliance',
    labelEn: 'Tax Compliance',
    labelAr: 'الامتثال الضريبي',
    shortEn: 'Compliance',
    shortAr: 'الامتثال الضريبي',
    descriptionEn: 'Registration, filing obligations, record-keeping, SME simplified regimes, and new company requirements.',
    descriptionAr: 'التسجيل والالتزامات الإقرارية وإمساك الدفاتر والنظام المبسط للمشروعات الصغيرة والتزامات الشركات الجديدة.',
    code: '09',
  },
  {
    id: 'tax_audits_disputes',
    labelEn: 'Tax Audits and Disputes',
    labelAr: 'الفحص والمنازعات الضريبية',
    shortEn: 'Audits & Disputes',
    shortAr: 'الفحص والمنازعات',
    descriptionEn: 'Audit readiness, internal committees, appeal committees, and statutory dispute settlement windows.',
    descriptionAr: 'جاهزية الفحص واللجان الداخلية ولجان الطعن وآليات تسوية المنازعات الضريبية المقررة قانوناً.',
    code: '10',
  },
  {
    id: 'payroll_withholding',
    labelEn: 'Payroll and Withholding Taxes',
    labelAr: 'ضرائب المرتبات والخصم من المنبع',
    shortEn: 'Payroll & WHT',
    shortAr: 'المرتبات والخصم',
    descriptionEn: 'Progressive salary brackets, personal exemptions, domestic WHT, and cross-border Article 56 payments.',
    descriptionAr: 'شرائح ضريبة المرتبات والإعفاء الشخصي والخصم والتحصيل المحلي والخصم على المدفوعات الخارجية (مادة 56).',
    code: '11',
  },
  {
    id: 'tax_planning',
    labelEn: 'Tax Planning',
    labelAr: 'التخطيط الضريبي',
    shortEn: 'Tax Planning',
    shortAr: 'التخطيط الضريبي',
    descriptionEn: 'Compliant structuring, M&A tax considerations, tax due diligence, and enterprise tax risk governance.',
    descriptionAr: 'الهيكلة المتوافقة والآثار الضريبية للاندماج والاستحواذ والفحص النافي للجهالة وحوكمة المخاطر الضريبية.',
    code: '12',
  },
  {
    id: 'tax_legislation',
    labelEn: 'Tax Legislation',
    labelAr: 'التشريعات والقوانين الضريبية',
    shortEn: 'Legislation',
    shortAr: 'التشريعات الضريبية',
    descriptionEn: 'Original statutes, amending laws, executive regulations, and Official Gazette publication references.',
    descriptionAr: 'القوانين الأصلية والتعديلات التشريعية واللوائح التنفيذية ومراجع النشر بالجريدة الرسمية.',
    code: '13',
  },
  {
    id: 'financial_accounting_insights',
    labelEn: 'Financial and Accounting Insights',
    labelAr: 'الرؤى المالية والمحاسبية',
    shortEn: 'Financial & Accounting',
    shortAr: 'مالية ومحاسبية',
    descriptionEn: 'Tax accounting, deferred taxes, financial reporting alignment, and SME bookkeeping clarity.',
    descriptionAr: 'المحاسبة الضريبية والضرائب المؤجلة ومواءمة التقارير المالية وضوابط الدفاتر للمشروعات الصغيرة والمتوسطة.',
    code: '14',
  },
];

const LEGACY_TO_NEW_CATEGORY: Record<string, TaxKnowledgeCategory> = {
  tax_updates: 'egyptian_tax_updates',
  business_advisory: 'tax_planning',
  regulatory_developments: 'tax_legislation',
  financial_insights: 'financial_accounting_insights',
};

export function normalizeArticleCategory(cat: ArticleCategory): TaxKnowledgeCategory {
  if (cat in LEGACY_TO_NEW_CATEGORY) return LEGACY_TO_NEW_CATEGORY[cat];
  const exists = TAX_KNOWLEDGE_CATEGORIES.some((c) => c.id === cat);
  return exists ? (cat as TaxKnowledgeCategory) : 'egyptian_tax_updates';
}

export function getCategoryMeta(cat: ArticleCategory): CategoryMeta {
  const normalized = normalizeArticleCategory(cat);
  return TAX_KNOWLEDGE_CATEGORIES.find((c) => c.id === normalized) || TAX_KNOWLEDGE_CATEGORIES[0];
}

export const ARTICLE_STATUS_OPTIONS: Array<{
  id: ArticleStatus;
  labelEn: string;
  labelAr: string;
  badgeClass: string;
}> = [
  { id: 'draft', labelEn: 'Draft', labelAr: 'مسودة', badgeClass: 'bg-slate-100 text-slate-700 border-slate-300' },
  {
    id: 'source_verification_required',
    labelEn: 'Source Verification Required',
    labelAr: 'يتطلب التحقق من المصدر',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-300',
  },
  {
    id: 'pending_review',
    labelEn: 'Pending Professional Review',
    labelAr: 'بانتظار المراجعة المهنية',
    badgeClass: 'bg-[#F3E8FF] text-[#5B21B6] border-[#D8B4FE]',
  },
  { id: 'approved', labelEn: 'Approved', labelAr: 'معتمد', badgeClass: 'bg-blue-50 text-[#174A8B] border-blue-300' },
  { id: 'published', labelEn: 'Published', labelAr: 'منشور', badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-300' },
  { id: 'archived', labelEn: 'Archived', labelAr: 'مؤرشف', badgeClass: 'bg-slate-200 text-slate-600 border-slate-300' },
];

export function getArticleStatusMeta(status: ArticleStatus) {
  return ARTICLE_STATUS_OPTIONS.find((s) => s.id === status) || ARTICLE_STATUS_OPTIONS[0];
}

export function getContentTypeLabel(type: ArticleContentType | undefined, locale: Locale): string {
  if (type === 'official_update') {
    return locale === 'ar' ? 'تحديث تنظيمي رسمي' : 'Official Regulatory Update';
  }
  return locale === 'ar' ? 'تحليل مهني من ETC' : 'ETC Professional Analysis';
}

export const OFFICIAL_TAX_SOURCES = [
  {
    id: 'eta',
    nameEn: 'Egyptian Tax Authority',
    nameAr: 'مصلحة الضرائب المصرية',
    url: 'https://www.eta.gov.eg/',
    roleEn: 'Tax portals, e-Invoicing, e-Receipts, treaties & executive guidance',
    roleAr: 'البوابات الضريبية والفاتورة والإيصال الإلكتروني والاتفاقيات والتعليمات التنفيذية',
  },
  {
    id: 'mof',
    nameEn: 'Egyptian Ministry of Finance',
    nameAr: 'وزارة المالية المصرية',
    url: 'https://www.mof.gov.eg/',
    roleEn: 'Tax policy packages, ministerial decrees & financial legislation',
    roleAr: 'حزم السياسات الضريبية والقرارات الوزارية والتشريعات المالية',
  },
  {
    id: 'oecd',
    nameEn: 'OECD Centre for Tax Policy',
    nameAr: 'منظمة التعاون الاقتصادي والتنمية (OECD)',
    url: 'https://www.oecd.org/tax/',
    roleEn: 'Transfer pricing guidelines, BEPS Action 13 & Pillar Two rules',
    roleAr: 'إرشادات تسعير المعاملات ومعايير BEPS والركيزة الثانية',
  },
];

export const ARTICLE_DISCLAIMER = {
  en: 'The information in this article is provided for general informational purposes and does not replace professional advice tailored to individual circumstances.',
  ar: 'المعلومات الواردة في هذا المقال لأغراض التوعية العامة، ولا تُعد بديلاً عن الاستشارة المهنية المتخصصة وفقًا لظروف كل حالة.',
};

export function estimateReadingTimeMinutes(article: Pick<ArticleRecord, 'bodyEn' | 'implicationsEn' | 'complianceNotesEn' | 'bodyAr' | 'implicationsAr' | 'complianceNotesAr'>, locale: Locale): number {
  if (typeof (article as ArticleRecord).readingTimeMin === 'number' && (article as ArticleRecord).readingTimeMin! > 0) {
    return (article as ArticleRecord).readingTimeMin!;
  }
  const text =
    locale === 'ar'
      ? `${article.bodyAr || ''} ${article.implicationsAr || ''} ${article.complianceNotesAr || ''}`
      : `${article.bodyEn || ''} ${article.implicationsEn || ''} ${article.complianceNotesEn || ''}`;
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.ceil(words / 180));
}

export interface ArticleFreshnessReport {
  needsReview: boolean;
  reasons: Array<'missing_source' | 'verification_required' | 'stale_verification' | 'amendment_flag'>;
  ageDays: number | null;
}

export function evaluateArticleFreshness(
  article: Pick<ArticleRecord, 'status' | 'sourceUrl' | 'lastVerifiedAt' | 'needsAmendmentReview'>,
  nowMs: number = Date.now(),
  maxAgeDays: number = 180
): ArticleFreshnessReport {
  const reasons: ArticleFreshnessReport['reasons'] = [];
  if (!article.sourceUrl || !isSafeHttpUrl(article.sourceUrl)) {
    reasons.push('missing_source');
  }
  if (article.status === 'source_verification_required') {
    reasons.push('verification_required');
  }
  if (article.needsAmendmentReview) {
    reasons.push('amendment_flag');
  }

  let ageDays: number | null = null;
  if (article.lastVerifiedAt) {
    const parsed = Date.parse(article.lastVerifiedAt);
    if (!Number.isNaN(parsed)) {
      ageDays = Math.floor((nowMs - parsed) / (1000 * 60 * 60 * 24));
      if (ageDays > maxAgeDays) {
        reasons.push('stale_verification');
      }
    } else {
      reasons.push('verification_required');
    }
  } else {
    reasons.push('verification_required');
  }

  return {
    needsReview: reasons.length > 0,
    reasons,
    ageDays,
  };
}

export function buildSitemapXml(
  baseSitemapXml: string,
  publishedArticles: Array<Pick<ArticleRecord, 'slug' | 'status' | 'updatedAt' | 'publishedAt'>>,
  siteOrigin: string = 'https://www.etc-et.com'
): string {
  const origin = siteOrigin.replace(/\/+$/, '');
  const safeArticles = publishedArticles.filter(
    (a) => a.status === 'published' && /^[a-z0-9-]+$/.test(a.slug)
  );
  if (safeArticles.length === 0) return baseSitemapXml;

  const xmlEntries = safeArticles
    .map((a) => {
      const lastMod = (a.updatedAt || a.publishedAt || '').slice(0, 10);
      const lastModTag = /^\d{4}-\d{2}-\d{2}$/.test(lastMod) ? `<lastmod>${lastMod}</lastmod>` : '';
      return `  <url><loc>${origin}/insights/${a.slug}</loc>${lastModTag}<changefreq>monthly</changefreq><priority>0.75</priority></url>`;
    })
    .join('\n');

  const closeTag = '</urlset>';
  const idx = baseSitemapXml.lastIndexOf(closeTag);
  if (idx === -1) return baseSitemapXml;
  return `${baseSitemapXml.slice(0, idx)}${xmlEntries}\n${closeTag}\n`;
}

export function hasDuplicateArticleSlug(
  articles: Array<Pick<ArticleRecord, 'id' | 'slug'>>,
  candidateSlug: string,
  excludeId?: string
): boolean {
  const target = candidateSlug.trim().toLowerCase();
  if (!target) return false;
  return articles.some(
    (a) => a.slug.trim().toLowerCase() === target && (!excludeId || a.id !== excludeId)
  );
}
