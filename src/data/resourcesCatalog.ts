import type { BilingualText, Locale } from '../types/domain';
import { OFFICIAL_TAX_SOURCES } from '../utils/articleHelpers';

export type ResourceContentStatus = 'draft' | 'review' | 'published' | 'archived';

export type ResourceContentType =
  | 'knowledge_topic'
  | 'tax_guide'
  | 'compliance_module'
  | 'faq'
  | 'business_resource';

export type KnowledgeSectionId =
  | 'egyptian_tax_updates'
  | 'corporate_income_tax'
  | 'value_added_tax'
  | 'electronic_invoicing'
  | 'transfer_pricing'
  | 'tax_compliance'
  | 'tax_audits_disputes';

export type FaqCategoryId =
  | 'general'
  | 'tax_advisory'
  | 'accounting'
  | 'transfer_pricing'
  | 'tax_compliance'
  | 'contact_consultation';

export interface OfficialSourceRef {
  name_en: string;
  name_ar: string;
  url: string;
}

/**
 * Structured content record aligned with the ETC Resources content model.
 * Only items with status === 'published' may be displayed on public pages or in search.
 */
export interface BaseResourceRecord {
  id: string;
  slug: string;
  contentType: ResourceContentType;
  category: string;
  title_en: string;
  title_ar: string;
  summary_en: string;
  summary_ar: string;
  body_en: string;
  body_ar: string;
  sourceUrl: string | null;
  publishedAt: string | null;
  lastReviewedAt: string;
  relatedServiceIds: string[];
  status: ResourceContentStatus;
}

export interface KnowledgeTopicRecord extends BaseResourceRecord {
  contentType: 'knowledge_topic';
  category: KnowledgeSectionId;
  sectionCode: string;
  sourceName_en: string;
  sourceName_ar: string;
  whyItMatters_en: string;
  whyItMatters_ar: string;
  documentationPoints_en: string[];
  documentationPoints_ar: string[];
  compliancePoints_en: string[];
  compliancePoints_ar: string[];
  officialRefs: OfficialSourceRef[];
  editorialNote_en?: string;
  editorialNote_ar?: string;
}

export interface TaxGuideRecord extends BaseResourceRecord {
  contentType: 'tax_guide';
  guideCode: string;
  audience_en: string;
  audience_ar: string;
  keyConcepts_en: string[];
  keyConcepts_ar: string[];
  practicalChecklist_en: string[];
  practicalChecklist_ar: string[];
  commonMistakes_en: string[];
  commonMistakes_ar: string[];
  officialRefs: OfficialSourceRef[];
}

export interface ComplianceChecklistItem {
  id: string;
  text_en: string;
  text_ar: string;
}

export interface ComplianceModuleRecord extends BaseResourceRecord {
  contentType: 'compliance_module';
  moduleCode: string;
  considerations_en: string[];
  considerations_ar: string[];
  checklist: ComplianceChecklistItem[];
}

export interface FaqRecord extends BaseResourceRecord {
  contentType: 'faq';
  category: FaqCategoryId;
}

export interface BusinessResourceRecord extends BaseResourceRecord {
  contentType: 'business_resource';
  resourceCode: string;
  purpose_en: string;
  purpose_ar: string;
  sections: Array<{
    heading_en: string;
    heading_ar: string;
    items_en: string[];
    items_ar: string[];
  }>;
  disclaimer_en: string;
  disclaimer_ar: string;
}

export const RESOURCES_LAST_REVIEWED = '2026-12-23';

export const RESOURCES_DISCLAIMER: BilingualText = {
  en: 'All content in the ETC Resources center is provided strictly for general educational and organizational guidance. It does not constitute binding tax, legal, accounting, or audit advice. Always confirm applicable rules against official legislation and Egyptian Tax Authority publications before taking action.',
  ar: 'يُقدّم جميع المحتوى في قسم موارد ETC لأغراض معرفية وتنظيمية عامة فقط، ولا يُعد استشارة ضريبية أو قانونية أو محاسبية ملزمة. يرجى دائمًا التحقق من الأحكام السارية عبر التشريعات الرسمية ومنشورات مصلحة الضرائب المصرية قبل اتخاذ أي قرار.',
};

export const CHECKLIST_DISCLAIMER: BilingualText = {
  en: 'Educational checklist only: completing these items helps organize internal documentation and preparation, but does not guarantee legal, tax, or regulatory compliance.',
  ar: 'قائمة مراجعة تثقيفية فقط: يساعد استكمال هذه البنود على تنظيم المستندات والتحضير الداخلي، ولا يُعد ضمانًا لتحقيق الامتثال القانوني أو الضريبي أو التنظيمي.',
};

const SOURCE_ETA: OfficialSourceRef = {
  name_en: OFFICIAL_TAX_SOURCES[0].nameEn,
  name_ar: OFFICIAL_TAX_SOURCES[0].nameAr,
  url: OFFICIAL_TAX_SOURCES[0].url,
};

const SOURCE_MOF: OfficialSourceRef = {
  name_en: OFFICIAL_TAX_SOURCES[1].nameEn,
  name_ar: OFFICIAL_TAX_SOURCES[1].nameAr,
  url: OFFICIAL_TAX_SOURCES[1].url,
};

const SOURCE_OECD: OfficialSourceRef = {
  name_en: OFFICIAL_TAX_SOURCES[2].nameEn,
  name_ar: OFFICIAL_TAX_SOURCES[2].nameAr,
  url: OFFICIAL_TAX_SOURCES[2].url,
};

export const RESOURCES_NAV_ITEMS = [
  {
    id: 'tax-knowledge',
    to: '/resources/tax-knowledge',
    title: { en: 'Tax Knowledge Center', ar: 'المركز المعرفي الضريبي' },
    description: {
      en: 'Evergreen briefings across Egyptian tax updates, corporate tax, VAT, e-invoicing, transfer pricing, and audits.',
      ar: 'مراجع معرفية مستدامة تغطي التحديثات الضريبية وضريبة الشركات والقيمة المضافة والفاتورة الإلكترونية وتسعير المعاملات والفحص.',
    },
  },
  {
    id: 'tax-guides',
    to: '/resources/tax-guides',
    title: { en: 'Tax Guides', ar: 'الأدلة الضريبية' },
    description: {
      en: 'Structured educational guides with key concepts, preparation steps, common mistakes, and official references.',
      ar: 'أدلة تعليمية منظمة تتضمن المفاهيم الأساسية وخطوات التحضير والأخطاء الشائعة والمراجع الرسمية.',
    },
  },
  {
    id: 'business-compliance',
    to: '/resources/business-compliance',
    title: { en: 'Business Compliance', ar: 'الامتثال الضريبي والمحاسبي' },
    description: {
      en: 'Documentation organization, recordkeeping discipline, internal controls, and interactive educational checklists.',
      ar: 'تنظيم المستندات وإدارة السجلات والرقابة الداخلية وقوائم مراجعة تفاعلية تثقيفية.',
    },
  },
  {
    id: 'faqs',
    to: '/resources/faqs',
    title: { en: 'Frequently Asked Questions', ar: 'الأسئلة الشائعة' },
    description: {
      en: 'Concise, clear answers covering tax advisory, accounting, transfer pricing, compliance, and consultation.',
      ar: 'إجابات واضحة وموجزة حول الاستشارات الضريبية والمحاسبة وتسعير المعاملات والامتثال والتواصل.',
    },
  },
  {
    id: 'business-resources',
    to: '/resources/business-resources',
    title: { en: 'Business Resources', ar: 'موارد الأعمال' },
    description: {
      en: 'On-page preparation checklists, record organization frameworks, and practical planning references.',
      ar: 'قوائم تحضير عملية وأطر تنظيم السجلات ومراجع تخطيط قابلة للاستخدام المباشر على الصفحة.',
    },
  },
] as const;

export const KNOWLEDGE_SECTION_LABELS: Record<
  KnowledgeSectionId,
  { code: string; en: string; ar: string }
> = {
  egyptian_tax_updates: {
    code: 'A',
    en: 'Egyptian Tax Updates',
    ar: 'التحديثات الضريبية المصرية',
  },
  corporate_income_tax: {
    code: 'B',
    en: 'Corporate Income Tax',
    ar: 'ضريبة دخل الشركات',
  },
  value_added_tax: {
    code: 'C',
    en: 'Value Added Tax',
    ar: 'ضريبة القيمة المضافة',
  },
  electronic_invoicing: {
    code: 'D',
    en: 'Electronic Invoicing',
    ar: 'الفاتورة الإلكترونية',
  },
  transfer_pricing: {
    code: 'E',
    en: 'Transfer Pricing',
    ar: 'تسعير المعاملات',
  },
  tax_compliance: {
    code: 'F',
    en: 'Tax Compliance',
    ar: 'الامتثال الضريبي',
  },
  tax_audits_disputes: {
    code: 'G',
    en: 'Tax Audits and Disputes',
    ar: 'الفحص والمنازعات الضريبية',
  },
};

export const KNOWLEDGE_TOPICS: KnowledgeTopicRecord[] = [
  {
    id: 'kt-egyptian-tax-updates',
    slug: 'egyptian-tax-updates-monitoring',
    contentType: 'knowledge_topic',
    category: 'egyptian_tax_updates',
    sectionCode: 'A',
    title_en: 'Monitoring Official Egyptian Tax Updates',
    title_ar: 'متابعة التحديثات الضريبية المصرية من المصادر الرسمية',
    summary_en:
      'How businesses should track Egyptian tax announcements, executive guidance, and regulatory releases using authoritative primary sources rather than informal summaries.',
    summary_ar:
      'كيف تتابع الشركات الإعلانات الضريبية والتعليمات التنفيذية والتطورات التنظيمية في مصر عبر المصادر الرسمية الموثوقة بدلًا من الملخصات غير المعتمدة.',
    body_en:
      'In Egypt, binding tax developments are issued through enacted legislation, ministerial decrees, executive regulations, and official guidance published by the Egyptian Tax Authority (ETA) and the Ministry of Finance (MoF). Because administrative instructions and transitional guidance can change over time, ETC publishes specific regulatory update articles only after verification against authoritative primary documents. Until a specific amendment is verified and approved for publication, finance teams should consult official government portals directly and evaluate potential impacts on their own contracts, systems, and filings.',
    body_ar:
      'في جمهورية مصر العربية، تصدر التطورات الضريبية الملزمة عبر التشريعات والقرارات الوزارية واللوائح التنفيذية والتعليمات الرسمية التي تنشرها مصلحة الضرائب المصرية ووزارة المالية. ونظرًا لأن التعليمات الإجرائية والفترات الانتقالية قد تتطور بمرور الوقت، لا تنشر ETC أي خبر عن تعديل تشريعي محدد إلا بعد التحقق منه في مصدره الرسمي الأصلي. وإلى حين التحقق من كل تحديث واعتماده للنشر، يُنصح بمتابعة البوابات الحكومية الرسمية مباشرة وتقييم أثر كل توجيه على عقود الشركة وأنظمتها وإقراراتها.',
    whyItMatters_en:
      'Acting on unverified news posts or outdated summaries can lead to incorrect invoice configurations, missed documentation steps, or flawed budgeting assumptions.',
    whyItMatters_ar:
      'الاعتماد على أخبار غير موثقة أو ملخصات قديمة قد يؤدي إلى أخطاء في إعداد الفواتير أو نقص في المستندات أو افتراضات مالية غير دقيقة.',
    documentationPoints_en: [
      'Archive the exact official reference title, issuing authority, and publication link when reviewing any update.',
      'Record the date your finance team reviewed the circular and note which business units or transactions may be affected.',
      'Separate confirmed enacted requirements from policy proposals or public consultation announcements.',
    ],
    documentationPoints_ar: [
      'حفظ المسمى الرسمي للمرجع والجهة المُصدرة ورابط النشر الرسمي عند مراجعة أي تحديث.',
      'تسجيل تاريخ مراجعة الفريق المالي للتعليمات وتحديد الإدارات أو المعاملات التي قد تتأثر بها.',
      'الفصل الواضح بين المتطلبات التشريعية النافذة والمقترحات أو الإعلانات قيد الدراسة.',
    ],
    compliancePoints_en: [
      'Verify any change in rates, exemptions, or filing procedures directly on official ETA or Ministry of Finance portals.',
      'Coordinate tax, accounting, legal, and IT teams before modifying ERP or e-invoicing workflows.',
      'Maintain written internal sign-off memos before changing an established tax treatment.',
    ],
    compliancePoints_ar: [
      'التحقق من أي تعديل في الأسعار أو الإعفاءات أو إجراءات الإقرارات مباشرة عبر بوابتي مصلحة الضرائب أو وزارة المالية.',
      'التنسيق بين فرق الضرائب والمحاسبة والشؤون القانونية وتقنية المعلومات قبل تعديل أنظمة ERP أو الفاتورة الإلكترونية.',
      'الاحتفاظ بمذكرات داخلية مكتوبة قبل تغيير أي معالجة ضريبية معتمدة.',
    ],
    sourceUrl: 'https://www.eta.gov.eg/',
    sourceName_en: 'Egyptian Tax Authority & Ministry of Finance',
    sourceName_ar: 'مصلحة الضرائب المصرية ووزارة المالية',
    officialRefs: [SOURCE_ETA, SOURCE_MOF],
    publishedAt: null,
    lastReviewedAt: RESOURCES_LAST_REVIEWED,
    relatedServiceIds: ['tax-services', 'business-compliance'],
    status: 'published',
    editorialNote_en:
      'No unverified regulatory amendments are listed in this section. Specific updates appear here only once verified against official sources and approved for publication.',
    editorialNote_ar:
      'لا يعرض هذا القسم أي تعديلات تنظيمية غير موثقة. لا تُنشر التحديثات المحددة إلا بعد التحقق منها في مصادرها الرسمية واعتمادها تحريريًا.',
  },
  {
    id: 'kt-corporate-income-tax',
    slug: 'corporate-income-tax-overview',
    contentType: 'knowledge_topic',
    category: 'corporate_income_tax',
    sectionCode: 'B',
    title_en: 'Corporate Income Tax Fundamentals',
    title_ar: 'أساسيات ضريبة دخل الشركات',
    summary_en:
      'An evergreen overview of how corporate income tax relates to audited financial statements, tax reconciliations, expense deductibility, and supporting documentation.',
    summary_ar:
      'نظرة معرفية عامة حول ارتباط ضريبة دخل الشركات بالقوائم المالية والتسويات الضريبية وقواعد قبول التكاليف والمستندات الداعمة.',
    body_en:
      'Corporate income tax is generally determined by starting from an entity’s accounting profit reported in its financial statements and applying statutory tax adjustments required by applicable income tax legislation. Accounting standards and tax rules do not always treat revenue recognition, provisions, depreciation, financing costs, or non-deductible expenses in the same way. Clear bridge reconciliations between the general ledger and the tax return are therefore essential to explain every difference accurately.',
    body_ar:
      'تُحدد ضريبة دخل الشركات بوجه عام انطلاقًا من الربح المحاسبي الظاهر في القوائم المالية للمنشأة، ثم تطبيق التعديلات الضريبية المقررة بموجب التشريع الضريبي الساري. ولا تتطابق المعايير المحاسبية دائمًا مع القواعد الضريبية في معالجة الاعتراف بالإيرادات أو المخصصات أو الإهلاك أو تكاليف التمويل أو المصروفات غير واجبة الخصم. لذا تمثل مذكرات المطابقة بين دفتر الأستاذ العام والإقرار الضريبي عنصرًا أساسيًا لتوضيح كل فرق بدقة.',
    whyItMatters_en:
      'Accurate tax-to-book reconciliations help prevent unexpected tax adjustments, support financial reporting accuracy, and prepare management for tax authority inquiries.',
    whyItMatters_ar:
      'تساعد المطابقات الدقيقة بين الربح المحاسبي والربح الضريبي على الحد من الفروق المفاجئة ودعم جودة التقارير المالية وتهيئة الإدارة لاستفسارات مصلحة الضرائب.',
    documentationPoints_en: [
      'Final trial balance, general ledger extracts, and approved financial statements.',
      'Fixed asset register reconciling accounting depreciation schedules with tax depreciation categories.',
      'Invoices, contracts, and payment proofs supporting major cost and expense lines.',
      'Documentation of provisions, bad-debt write-offs, and related-party transactions.',
    ],
    documentationPoints_ar: [
      'ميزان المراجعة النهائي ومستخرجات دفتر الأستاذ والقوائم المالية المعتمدة.',
      'سجل الأصول الثابتة بما يربط جداول الإهلاك المحاسبي بفئات الإهلاك الضريبي.',
      'الفواتير والعقود ومستندات السداد المؤيدة لبنود التكاليف والمصروفات الرئيسية.',
      'المستندات المؤيدة للمخصصات والديون المعدومة ومعاملات الأطراف المرتبطة.',
    ],
    compliancePoints_en: [
      'Confirm the currently applicable statutory corporate tax framework and any special regime via official ETA guidance.',
      'Maintain a clear workpaper trail linking every adjustment line on the tax return back to source records.',
      'Review withholding tax credits and advance payments against supporting receipts prior to submission.',
    ],
    compliancePoints_ar: [
      'التحقق من النظام الضريبي الساري وأي معاملة خاصة مباشرة عبر التعليمات الرسمية لمصلحة الضرائب المصرية.',
      'الاحتفاظ بأوراق عمل واضحة تربط كل بند تعديل في الإقرار الضريبي بالسجلات الأصلية.',
      'مطابقة أرصدة ضرائب الخصم والتحصيل والدفعات المقدمة مع الإشعارات والمستندات المؤيدة قبل التقديم.',
    ],
    sourceUrl: 'https://www.eta.gov.eg/',
    sourceName_en: 'Egyptian Tax Authority',
    sourceName_ar: 'مصلحة الضرائب المصرية',
    officialRefs: [SOURCE_ETA, SOURCE_MOF],
    publishedAt: null,
    lastReviewedAt: RESOURCES_LAST_REVIEWED,
    relatedServiceIds: ['tax-services', 'financial-reporting', 'accounting-bookkeeping'],
    status: 'published',
  },
  {
    id: 'kt-vat',
    slug: 'value-added-tax-overview',
    contentType: 'knowledge_topic',
    category: 'value_added_tax',
    sectionCode: 'C',
    title_en: 'Value Added Tax (VAT) Principles & Documentation',
    title_ar: 'مبادئ وتوثيق ضريبة القيمة المضافة',
    summary_en:
      'Core concepts of indirect tax accounting, output and input VAT reconciliation, exempt versus taxable supplies, and maintaining defensible invoice records.',
    summary_ar:
      'المفاهيم الأساسية للمحاسبة عن الضريبة غير المباشرة ومطابقة ضريبة المخرجات والمدخلات والتمييز بين المعاملات الخاضعة والمعفاة وحفظ المستندات.',
    body_en:
      'Value Added Tax (VAT) is a transaction-level indirect tax that flows through sales, purchases, imports, and credit or debit adjustments. Because VAT is assessed on individual supply classifications rather than year-end profit alone, classification errors can compound quickly across monthly reporting cycles. Businesses benefit from clear master-data setup, consistent invoice validation, and periodic reconciliation between VAT returns and general ledger control accounts.',
    body_ar:
      'ضريبة القيمة المضافة هي ضريبة غير مباشرة تُطبق على مستوى المعاملات وتشمل المبيعات والمشتريات والواردات وإشعارات الإضافة والخصم. ونظرًا لاعتمادها على تصنيف كل معاملة على حدة وليس فقط صافي الربح السنوي، فإن أخطاء التصنيف قد تتراكم عبر الفترات الإقرارية. وتستفيد الشركات من ضبط البيانات الأساسية، ومراجعة الفواتير بصورة منتظمة، والمطابقة الدورية بين إقرارات القيمة المضافة وحسابات المراقبة في الدفاتر.',
    whyItMatters_en:
      'Disciplined VAT recordkeeping protects cash flow, reduces reconciliation backlogs, and supports proper substantiation of deductible input tax.',
    whyItMatters_ar:
      'يسهم الانضباط في توثيق ضريبة القيمة المضافة في حماية التدفقات النقدية وتقليل فروق التسوية ودعم أحقية خصم ضريبة المدخلات.',
    documentationPoints_en: [
      'Complete sequential tax invoices (including compliant electronic invoices where applicable).',
      'Customs declarations and import payment receipts for imported goods and services.',
      'Credit notes and debit notes clearly linked to the original invoice reference.',
      'Monthly VAT reconciliation schedules matching declared turnover to accounting revenue.',
    ],
    documentationPoints_ar: [
      'الفواتير الضريبية المتسلسلة والمكتملة البيانات (بما في ذلك الفواتير الإلكترونية عند انطباقها).',
      'البيانات الجمركية وإيصالات سداد الضريبة للسلع والخدمات المستوردة.',
      'إشعارات الخصم والإضافة المرتبطة بوضوح برقم الفاتورة الأصلية.',
      'جداول مطابقة شهرية تربط المبيعات المقر عنها بإيرادات الدفاتر المحاسبية.',
    ],
    compliancePoints_en: [
      'Confirm registration status, taxable vs. exempt classifications, and applicable rates using official ETA guidance.',
      'Separate recoverable and non-recoverable input tax cleanly inside your chart of accounts.',
      'Reconcile e-invoicing portal totals against internal sales and purchase ledgers before finalizing returns.',
    ],
    compliancePoints_ar: [
      'التحقق من حالة التسجيل وتصنيف المعاملات الخاضعة والمعفاة والأسعار المطبقة من خلال مصلحة الضرائب المصرية.',
      'الفصل بين ضريبة المدخلات القابلة للخصم وغير القابلة للخصم داخل دليل الحسابات.',
      'مطابقة إجماليات بوابة الفاتورة الإلكترونية مع دفاتر المبيعات والمشتريات قبل اعتماد الإقرارات.',
    ],
    sourceUrl: 'https://www.eta.gov.eg/',
    sourceName_en: 'Egyptian Tax Authority',
    sourceName_ar: 'مصلحة الضرائب المصرية',
    officialRefs: [SOURCE_ETA],
    publishedAt: null,
    lastReviewedAt: RESOURCES_LAST_REVIEWED,
    relatedServiceIds: ['tax-services', 'accounting-bookkeeping', 'business-compliance'],
    status: 'published',
  },
  {
    id: 'kt-electronic-invoicing',
    slug: 'electronic-invoicing-overview',
    contentType: 'knowledge_topic',
    category: 'electronic_invoicing',
    sectionCode: 'D',
    title_en: 'Electronic Invoicing & Digital Tax Readiness',
    title_ar: 'الفاتورة الإلكترونية والجاهزية الرقمية للضرائب',
    summary_en:
      'Key operational considerations for electronic invoicing systems, item coding, ERP integration, digital signatures, and reconciliation with accounting records.',
    summary_ar:
      'الاعتبارات التشغيلية الرئيسية لأنظمة الفاتورة الإلكترونية وتكويد الأصناف والتكامل مع أنظمة الشركات والتوقيع الإلكتروني والمطابقة المحاسبية.',
    body_en:
      'Electronic invoicing transforms tax reporting from periodic paper summaries into structured, transaction-by-transaction digital data exchanged with the tax authority’s portal. Reliable compliance depends less on last-minute adjustments and more on upstream discipline: accurate customer and supplier tax registration numbers, consistent product or service codes, controlled credit/debit note workflows, and uninterrupted digital-signature management.',
    body_ar:
      'تنقل الفاتورة الإلكترونية الإبلاغ الضريبي من ملخصات ورقية دورية إلى بيانات رقمية مهيكلة على مستوى كل معاملة تُتبادل مع بوابة مصلحة الضرائب. ويعتمد نجاح الامتثال على جودة البيانات الأساسية: دقة أرقام التسجيل الضريبي للعملاء والموردين، وتوحيد أكواد السلع والخدمات، وضبط دورة إشعارات الخصم والإضافة، وإدارة التوقيع الإلكتروني باستمرارية.',
    whyItMatters_en:
      'Rejected invoices, uncoded items, or mismatched ERP totals disrupt billing cycles and complicate input tax verification and expense substantiation.',
    whyItMatters_ar:
      'قد تؤدي الفواتير المرفوضة أو غير المكودة أو فروق المطابقة بين النظام والمصلحة إلى تعطيل الفوترة وتعقيد التحقق من المصروفات وضريبة المدخلات.',
    documentationPoints_en: [
      'Master register of customer/supplier legal names and tax registration identifiers.',
      'Approved product/service coding map linking ERP SKUs to official portal codes.',
      'Logs of submitted, accepted, rejected, and cancelled electronic documents with exception notes.',
    ],
    documentationPoints_ar: [
      'سجل رئيسي محدث للأسماء القانونية وأرقام التسجيل الضريبي للعملاء والموردين.',
      'خريطة تكويد معتمدة تربط أصناف النظام الداخلي بالأكواد الرسمية على البوابة.',
      'سجلات متابعة للمستندات الإلكترونية المرسلة والمقبولة والمرفوضة والملغاة مع ملاحظات المعالجة.',
    ],
    compliancePoints_en: [
      'Monitor official ETA electronic-invoicing technical specifications and mandate notices.',
      'Reconcile portal-accepted totals with accounting ledgers at every period close.',
      'Assign backup responsibility and renewal reminders for digital-signing tokens and certificates.',
    ],
    compliancePoints_ar: [
      'متابعة المواصفات الفنية والتعليمات الرسمية الخاصة بمنظومة الفاتورة الإلكترونية لدى مصلحة الضرائب.',
      'مطابقة إجماليات المستندات المقبولة على البوابة مع الدفاتر المحاسبية عند كل إقفال.',
      'تحديد مسؤول بديل وتذكيرات مسبقة لتجديد شهادات وأجهزة التوقيع الإلكتروني.',
    ],
    sourceUrl: 'https://www.eta.gov.eg/',
    sourceName_en: 'Egyptian Tax Authority',
    sourceName_ar: 'مصلحة الضرائب المصرية',
    officialRefs: [SOURCE_ETA],
    publishedAt: null,
    lastReviewedAt: RESOURCES_LAST_REVIEWED,
    relatedServiceIds: ['tax-services', 'business-compliance', 'accounting-bookkeeping'],
    status: 'published',
  },
  {
    id: 'kt-transfer-pricing',
    slug: 'transfer-pricing-overview',
    contentType: 'knowledge_topic',
    category: 'transfer_pricing',
    sectionCode: 'E',
    title_en: 'Transfer Pricing & Related-Party Transactions',
    title_ar: 'تسعير المعاملات والأطراف المرتبطة',
    summary_en:
      'Understanding the arm’s length principle, related-party mapping, intercompany agreements, and structured documentation concepts aligned with international standards.',
    summary_ar:
      'فهم مبدأ السعر المحايد وحصر الأطراف المرتبطة والعقود بين شركات المجموعة ومفاهيم التوثيق المنظم وفق المعايير الدولية.',
    body_en:
      'Transfer pricing concerns the pricing of goods, services, financing, and intangible assets transacted between related parties. Under the internationally recognized arm’s length principle—reflected in OECD Transfer Pricing Guidelines and Egyptian tax frameworks—conditions between associated enterprises should reflect those that would arise between independent parties in comparable circumstances. Consistent intercompany contracts, functional analyses, and timely documentation help groups demonstrate commercial rationale clearly.',
    body_ar:
      'يتعلق تسعير المعاملات بتحديد أسعار السلع والخدمات والتمويل والأصول غير الملموسة المتبادلة بين الأطراف المرتبطة. ووفقًا لمبدأ السعر المحايد المعترف به دوليًا — والمنعكس في إرشادات منظمة التعاون الاقتصادي والتنمية (OECD) والأطر الضريبية المصرية — ينبغي أن تعكس شروط المعاملات بين الشركات المرتبطة ما كان سيُتفق عليه بين أطراف مستقلة في ظروف مماثلة. وتساعد العقود الموثقة والتحليل الوظيفي والتوثيق المنظم على إثبات الأساس التجاري للمعاملات بوضوح.',
    whyItMatters_en:
      'Incomplete intercompany documentation increases the risk of double taxation, pricing disputes, and inconsistent group financial reporting.',
    whyItMatters_ar:
      'يزيد نقص توثيق المعاملات البينية من مخاطر الازدواج الضريبي والمنازعات حول التسعير وعدم اتساق التقارير المالية للمجموعة.',
    documentationPoints_en: [
      'Group ownership chart and complete inventory of domestic and cross-border related parties.',
      'Signed intercompany agreements specifying scope, pricing basis, risk allocation, and payment terms.',
      'Segmented financial data isolating related-party revenues and costs from third-party transactions.',
      'Functional analysis outlining functions performed, assets used, and risks assumed by each entity.',
    ],
    documentationPoints_ar: [
      'هيكل ملكية المجموعة وحصر كامل للأطراف المرتبطة محليًا وعابرًا للحدود.',
      'العقود الموقعة بين شركات المجموعة متضمنة النطاق وأسس التسعير وتوزيع المخاطر وشروط السداد.',
      'بيانات مالية مصنفة تفصل إيرادات وتكاليف الأطراف المرتبطة عن معاملات الأطراف المستقلة.',
      'تحليل وظيفي يوضح الوظائف المؤداة والأصول المستخدمة والمخاطر التي يتحملها كل كيان.',
    ],
    compliancePoints_en: [
      'Confirm applicable Egyptian documentation tiers and thresholds directly via official ETA guidance.',
      'Align intercompany invoicing, accounting entries, and legal agreements before year-end close.',
      'Revisit pricing policies whenever business functions, supply chains, or financing structures change.',
    ],
    compliancePoints_ar: [
      'التحقق من متطلبات ومستويات التوثيق المطبقة في مصر عبر التعليمات الرسمية لمصلحة الضرائب المصرية.',
      'مواءمة الفواتير البينية والقيود المحاسبية والعقود القانونية قبل الإقفال السنوي.',
      'مراجعة سياسات التسعير كلما تغيرت الوظائف التشغيلية أو سلاسل الإمداد أو هياكل التمويل.',
    ],
    sourceUrl: 'https://www.oecd.org/tax/',
    sourceName_en: 'OECD Centre for Tax Policy & ETA',
    sourceName_ar: 'منظمة التعاون الاقتصادي والتنمية (OECD) ومصلحة الضرائب المصرية',
    officialRefs: [SOURCE_OECD, SOURCE_ETA],
    publishedAt: null,
    lastReviewedAt: RESOURCES_LAST_REVIEWED,
    relatedServiceIds: ['transfer-pricing', 'international-tax', 'tax-services'],
    status: 'published',
  },
  {
    id: 'kt-tax-compliance',
    slug: 'tax-compliance-foundations',
    contentType: 'knowledge_topic',
    category: 'tax_compliance',
    sectionCode: 'F',
    title_en: 'Building a Disciplined Tax Compliance Function',
    title_ar: 'بناء منظومة امتثال ضريبي منضبطة',
    summary_en:
      'Foundational habits for registration maintenance, filing calendars, reconciliations, archival retention, and cross-departmental coordination.',
    summary_ar:
      'الركائز الأساسية لإدارة التسجيل الضريبي وجداول المتابعة والمطابقات وحفظ السجلات والتنسيق بين الإدارات.',
    body_en:
      'Effective tax compliance is a year-round operational process rather than a single year-end event. Organizations that maintain clean calendars, standardized checklists, documented review approvals, and structured archives tend to experience fewer last-minute bottlenecks and stronger visibility over their regulatory obligations.',
    body_ar:
      'الامتثال الضريبي الفعال هو عملية تشغيلية مستمرة طوال العام وليس مهمة موسمية عند الإقفال السنوي فقط. فالشركات التي تعتمد جداول متابعة واضحة، وقوائم مراجعة موحدة، وموافقات مراجعة موثقة، وأرشيفًا منظمًا تقل لديها الضغوط المفاجئة وتزداد وضوحًا في متابعة التزاماتها التنظيمية.',
    whyItMatters_en:
      'Routine controls reduce reliance on informal memory and ensure continuity when finance personnel or business structures change.',
    whyItMatters_ar:
      'تقلل الضوابط الدورية من الاعتماد على الذاكرة الفردية وتضمن استمرارية العمل عند تغير الموظفين أو توسع هيكل الشركة.',
    documentationPoints_en: [
      'Central register of tax registrations, licenses, and authorized portal representatives.',
      'Internal filing calendar verified periodically against official tax authority schedules.',
      'Archived submission receipts, payment confirmations, and reconciliation workpapers.',
    ],
    documentationPoints_ar: [
      'سجل مركزي لجميع التسجيلات والتراخيص والمفوضين الرسميين على البوابات الإلكترونية.',
      'تقويم متابعة داخلي يُراجع دوريًا في ضوء المواعيد الرسمية المعتمدة من الجهات المختصة.',
      'أرشيف كامل لإيصالات التقديم وتأكيدات السداد وأوراق عمل المطابقة.',
    ],
    compliancePoints_en: [
      'Assign clear ownership for preparation, technical review, and payment authorization.',
      'Keep supporting documentation indexed by tax type and fiscal period.',
      'Schedule periodic health checks to catch recurring posting or classification errors early.',
    ],
    compliancePoints_ar: [
      'تحديد مسؤوليات واضحة للإعداد والمراجعة الفنية واعتماد السداد.',
      'فهرسة المستندات المؤيدة حسب نوع الضريبة والفترة المالية.',
      'إجراء مراجعات دورية لاكتشاف أخطاء التسجيل أو التصنيف المتكررة مبكرًا.',
    ],
    sourceUrl: 'https://www.eta.gov.eg/',
    sourceName_en: 'Egyptian Tax Authority',
    sourceName_ar: 'مصلحة الضرائب المصرية',
    officialRefs: [SOURCE_ETA, SOURCE_MOF],
    publishedAt: null,
    lastReviewedAt: RESOURCES_LAST_REVIEWED,
    relatedServiceIds: ['business-compliance', 'tax-services', 'outsourced-cfo'],
    status: 'published',
  },
  {
    id: 'kt-tax-audits-disputes',
    slug: 'tax-audits-disputes-preparation',
    contentType: 'knowledge_topic',
    category: 'tax_audits_disputes',
    sectionCode: 'G',
    title_en: 'Tax Audits & Dispute Readiness Fundamentals',
    title_ar: 'أساسيات الاستعداد للفحص والمنازعات الضريبية',
    summary_en:
      'How organizations prepare structured audit binders, manage formal communications, document reconciliations, and navigate procedural review stages methodically.',
    summary_ar:
      'كيف تُعد الشركات ملفات الفحص المنظمة وتدير المراسلات الرسمية وتوثق المطابقات وتتعامل بمنهجية مع مراحل المراجعة والاعتراض.',
    body_en:
      'Tax audits are a routine feature of modern tax administration. Well-prepared entities respond calmly and constructively because their financial statements, returns, ledgers, contracts, and source documents tie together cleanly. When disagreements arise over technical interpretations or adjustments, careful recordkeeping and factual written responses form the foundation for constructive discussions through formal administrative and appeal procedures.',
    body_ar:
      'يمثل الفحص الضريبي جزءًا اعتياديًا من أنظمة الإدارة الضريبية الحديثة. وتستجيب الشركات المستعدة بفعالية وهدوء لأن قوائمها المالية وإقراراتها ودفاترها وعقودها ومستنداتها الأصلية مترابطة ومنظمة. وعند ظهور خلافات حول التفسير الفني أو التعديلات، يشكل التوثيق الدقيق والردود المكتوبة المستندة إلى الوقائع الأساس لأي مناقشة بناءة خلال الإجراءات الإدارية أو مراحل الطعن الرسمية.',
    whyItMatters_en:
      'Disorganized files prolong review timelines, obscure valid deductions, and make it harder to substantiate positions factually.',
    whyItMatters_ar:
      'يؤدي تشتت الملفات إلى إطالة أمد الفحص وإضعاف القدرة على إثبات المصروفات المستحقة وتوضيح المواقف الضريبية بالوقائع.',
    documentationPoints_en: [
      'Complete indexed audit binder per tax year combining trial balance, returns, and key reconciliations.',
      'Copies of all formal notices, inquiry requests, and dated correspondence submitted or received.',
      'Supporting legal contracts, board resolutions, and third-party confirmations for material balances.',
    ],
    documentationPoints_ar: [
      'ملف فحص مفهرس لكل سنة ضريبية يجمع ميزان المراجعة والإقرارات وجداول المطابقة الأساسية.',
      'نسخ من جميع الإخطارات الرسمية وطلبات الاستيضاح والمراسلات المؤرخة الصادرة والواردة.',
      'العقود القانونية وقرارات مجلس الإدارة وتأكيدات الأطراف الخارجية للأرصدة الجوهرية.',
    ],
    compliancePoints_en: [
      'Designate one coordinated point of contact to track official notices and response records.',
      'Provide requested schedules accurately and consistently without submitting unverified drafts.',
      'Seek qualified professional review promptly when formal assessment notices or disputes arise.',
    ],
    compliancePoints_ar: [
      'تحديد جهة اتصال داخلية منسقة لمتابعة الإخطارات الرسمية وسجلات الردود.',
      'تقديم الجداول المطلوبة بدقة واتساق دون تسليم مسودات غير مراجعة.',
      'الاستعانة بمراجعة مهنية متخصصة فور ورود أي إخطار ربط أو خلاف ضريبي.',
    ],
    sourceUrl: 'https://www.eta.gov.eg/',
    sourceName_en: 'Egyptian Tax Authority',
    sourceName_ar: 'مصلحة الضرائب المصرية',
    officialRefs: [SOURCE_ETA, SOURCE_MOF],
    publishedAt: null,
    lastReviewedAt: RESOURCES_LAST_REVIEWED,
    relatedServiceIds: ['tax-services', 'audit-assurance', 'corporate-legal'],
    status: 'published',
  },
];

export const TAX_GUIDES: TaxGuideRecord[] = [
  {
    id: 'tg-corporate-tax-compliance',
    slug: 'understanding-corporate-tax-compliance',
    contentType: 'tax_guide',
    category: 'corporate_income_tax',
    guideCode: 'G-01',
    title_en: 'Understanding Corporate Tax Compliance',
    title_ar: 'دليل فهم الامتثال لضريبة الشركات',
    summary_en:
      'A practical roadmap linking financial close discipline, tax-to-book reconciliations, expense substantiation, and annual corporate return readiness.',
    summary_ar:
      'خارطة طريق عملية تربط بين انضباط الإقفال المالي ومطابقات الربح المحاسبي والضريبي وتأييد المصروفات والجاهزية للإقرار السنوي.',
    body_en:
      'Corporate tax compliance begins long before an annual tax return is drafted. When accounting entries are recorded cleanly throughout the fiscal year—with proper invoices, contracts, and account classifications—preparing the annual corporate tax calculation becomes an orderly reconciliation process rather than a rushed reconstruction.',
    body_ar:
      'يبدأ الامتثال لضريبة الشركات قبل وقت طويل من إعداد الإقرار السنوي. فعندما تُسجل القيود المحاسبية بانتظام طوال السنة المالية مع اكتمال الفواتير والعقود ودقة التصنيف، يصبح إعداد الإقرار الضريبي عملية مطابقة منظمة بدلًا من إعادة بناء متسرعة للبيانات.',
    audience_en:
      'Business owners, CFOs, finance managers, and accounting teams overseeing corporate entities operating in Egypt.',
    audience_ar:
      'أصحاب الأعمال والمديرون الماليون وفرق المحاسبة المسؤولة عن الكيانات الاعتبارية العاملة في مصر.',
    keyConcepts_en: [
      'Accounting profit vs. taxable profit: understanding temporary and permanent differences.',
      'Deductibility principles: linking expenses to business activity and verifiable documentation.',
      'Depreciation and fixed-asset tracking: reconciling book schedules with tax categories.',
      'Withholding tax credits and advance payments: matching declared credits to official receipts.',
    ],
    keyConcepts_ar: [
      'الربح المحاسبي مقابل الربح الضريبي: فهم الفروق المؤقتة والدائمة.',
      'مبادئ قبول التكاليف: ربط المصروفات بنشاط الشركة وتوافر المستندات المؤيدة.',
      'متابعة الإهلاك والأصول الثابتة: المطابقة بين الجداول المحاسبية والفئات الضريبية.',
      'أرصدة الخصم والتحصيل والدفعات المقدمة: مطابقة الأرصدة المخصومة مع الإيصالات الرسمية.',
    ],
    practicalChecklist_en: [
      'Close the general ledger and verify all bank, receivable, and payable reconciliations.',
      'Prepare an itemized schedule of non-deductible items, provisions, and capital expenditures.',
      'Reconcile annual revenue reported in corporate accounts against periodic VAT and e-invoicing totals.',
      'Compile signed contracts and payment records for material consulting, service, and financing costs.',
      'Document independent management review before submitting any return.',
    ],
    practicalChecklist_ar: [
      'إقفال دفتر الأستاذ والتحقق من مطابقات البنوك والعملاء والموردين.',
      'إعداد جدول تفصيلي للبنود غير واجبة الخصم والمخصصات والنفقات الرأسمالية.',
      'مطابقة الإيرادات السنوية بالدفاتر مع إجماليات إقرارات القيمة المضافة والفاتورة الإلكترونية.',
      'تجميع العقود الموقعة وإثباتات السداد لتكاليف الاستشارات والخدمات والتمويل الجوهرية.',
      'توثيق مراجعة الإدارة المالية قبل تقديم الإقرار النهائي.',
    ],
    commonMistakes_en: [
      'Treating book profit directly as taxable income without documenting required statutory adjustments.',
      'Missing documentation for year-end accruals, provisions, or foreign service payments.',
      'Failing to reconcile revenue figures across income tax, VAT, and e-invoicing records.',
    ],
    commonMistakes_ar: [
      'اعتبار الربح المحاسبي مساويًا للربح الضريبي دون توثيق التعديلات النظامية المطلوبة.',
      'نقص المستندات المؤيدة للمصروفات المستحقة أو المخصصات أو مدفوعات الخدمات الخارجية.',
      'عدم مطابقة أرقام الإيرادات بين ضريبة الدخل والقيمة المضافة والفاتورة الإلكترونية.',
    ],
    sourceUrl: 'https://www.eta.gov.eg/',
    officialRefs: [SOURCE_ETA, SOURCE_MOF],
    publishedAt: null,
    lastReviewedAt: RESOURCES_LAST_REVIEWED,
    relatedServiceIds: ['tax-services', 'financial-reporting', 'accounting-bookkeeping'],
    status: 'published',
  },
  {
    id: 'tg-tax-audit-preparation',
    slug: 'preparing-for-a-tax-audit',
    contentType: 'tax_guide',
    category: 'tax_audits_disputes',
    guideCode: 'G-02',
    title_en: 'Preparing for a Tax Audit',
    title_ar: 'دليل الاستعداد للفحص الضريبي',
    summary_en:
      'How to assemble clear, reconciled audit files, coordinate internal responsibilities, and maintain factual written records throughout a tax examination.',
    summary_ar:
      'كيفية إعداد ملفات فحص واضحة ومطابقة، وتنسيق المسؤوليات الداخلية، وحفظ السجلات المكتوبة طوال مراحل الفحص الضريبي.',
    body_en:
      'Successful tax audit preparation focuses on transparency, organization, and consistency. Rather than scrambling to locate individual invoices after an examination notice arrives, well-governed finance teams maintain indexed annual files that link every line of a submitted return directly to supporting ledgers and contracts.',
    body_ar:
      'يرتكز الاستعداد الجيد للفحص الضريبي على الشفافية والتنظيم والاتساق. وبدلًا من البحث العاجل عن الفواتير بعد وصول إخطار الفحص، تحتفظ الفرق المالية المنظمة بملفات سنوية مفهرسة تربط كل بند في الإقرار المقدم مباشرة بالدفاتر والعقود المؤيدة.',
    audience_en:
      'Finance leaders, tax coordinators, and accountants preparing annual records for potential regulatory review.',
    audience_ar:
      'المديرون الماليون ومنسقو الضرائب والمحاسبون المسؤولون عن تجهيز السجلات السنوية للمراجعة التنظيمية.',
    keyConcepts_en: [
      'Audit trail continuity: every reported balance should trace smoothly to source vouchers.',
      'Single-channel coordination: keeping formal notices, responses, and meeting minutes centralized.',
      'Factual reconciliation: explaining differences between accounting, VAT, payroll, and income tax schedules.',
    ],
    keyConcepts_ar: [
      'استمرارية مسار المراجعة: إمكانية تتبع كل رصيد مقر عنه إلى مستنداته الأصلية بسهولة.',
      'التنسيق عبر قناة موحدة: تجميع الإخطارات والردود ومحاضر الاجتماعات في سجل مركزي واحد.',
      'المطابقة المبنية على الوقائع: توضيح أي فروق بين جداول المحاسبة والقيمة المضافة والمرتبات وضريبة الدخل.',
    ],
    practicalChecklist_en: [
      'Index fiscal-year folders by tax type: Corporate Tax, VAT, Payroll, Withholding, and Stamp duties.',
      'Verify completeness of trial balances, general ledgers, fixed asset lists, and signed financial statements.',
      'Cross-check all bank statements and payment receipts supporting material deductions.',
      'Prepare a concise summary memo explaining any unusual one-off transactions or restructurings.',
      'Maintain a dated log of every document delivered and every written inquiry received.',
    ],
    practicalChecklist_ar: [
      'فهرسة مجلدات السنة المالية حسب نوع الضريبة: دخل شركات، قيمة مضافة، مرتبات، خصم وتحصيل، ودمغة.',
      'التحقق من اكتمال ميزان المراجعة ودفتر الأستاذ وكشوف الأصول الثابتة والقوائم المالية الموقعة.',
      'مطابقة كشوف الحسابات البنكية وإيصالات السداد المؤيدة للخصومات والمصروفات الجوهرية.',
      'إعداد مذكرة موجزة توضح أي معاملات غير متكررة أو عمليات إعادة هيكلة خلال العام.',
      'إمساك سجل مؤرخ لكل مستند يُسلم ولكل استفسار خطي يرد من الجهة الفاحصة.',
    ],
    commonMistakes_en: [
      'Handing over unreviewed spreadsheet drafts instead of reconciled final schedules.',
      'Storing invoices only in personal email inboxes without centralized backup.',
      'Ignoring differences between payroll summaries, social insurance records, and accounting salary lines.',
    ],
    commonMistakes_ar: [
      'تسليم مسودات جداول غير مراجعة بدلًا من الجداول النهائية المطابقة.',
      'حفظ الفواتير في صناديق البريد الفردية فقط دون أرشفة مركزية.',
      'إغفال الفروق بين كشوف المرتبات وسجلات التأمينات الاجتماعية وبند الرواتب في الدفاتر.',
    ],
    sourceUrl: 'https://www.eta.gov.eg/',
    officialRefs: [SOURCE_ETA, SOURCE_MOF],
    publishedAt: null,
    lastReviewedAt: RESOURCES_LAST_REVIEWED,
    relatedServiceIds: ['tax-services', 'audit-assurance', 'business-compliance'],
    status: 'published',
  },
  {
    id: 'tg-vat-documentation',
    slug: 'introduction-to-vat-documentation',
    contentType: 'tax_guide',
    category: 'value_added_tax',
    guideCode: 'G-03',
    title_en: 'Introduction to VAT Documentation',
    title_ar: 'مدخل إلى توثيق ضريبة القيمة المضافة',
    summary_en:
      'Essential documentation controls for sales invoices, supplier bills, credit/debit notes, import records, and monthly VAT ledger reconciliations.',
    summary_ar:
      'الضوابط الأساسية لتوثيق فواتير المبيعات والمشتريات وإشعارات الخصم والإضافة وسجلات الاستيراد ومطابقات القيمة المضافة.',
    body_en:
      'Because VAT operates on a transaction-level invoice-credit mechanism, the strength of a company’s documentation directly governs the accuracy of its reported output tax and claimed input tax. Well-maintained VAT files reduce errors and simplify every monthly reconciliation cycle.',
    body_ar:
      'نظرًا لاعتماد ضريبة القيمة المضافة على آلية الفواتير لكل معاملة، فإن جودة التوثيق تحدد بصورة مباشرة دقة ضريبة المخرجات وأحقية خصم ضريبة المدخلات. وتقلل الملفات المنظمة الأخطاء وتبسط عملية المطابقة الدورية.',
    audience_en:
      'Sales/billing administrators, accounts payable teams, and finance managers handling VAT-registered operations.',
    audience_ar:
      'مسؤولو الفوترة والمبيعات وحسابات الموردين والمديرون الماليون في المنشآت المسجلة بضريبة القيمة المضافة.',
    keyConcepts_en: [
      'Output VAT vs. Input VAT control accounts in the general ledger.',
      'Taxable, exempt, and zero-rated classifications requiring consistent invoice treatment.',
      'Credit and debit note integrity linking adjustments directly back to original invoices.',
    ],
    keyConcepts_ar: [
      'حسابات مراقبة ضريبة المخرجات وضريبة المدخلات في دفتر الأستاذ العام.',
      'التمييز بين المعاملات الخاضعة والمعفاة والخاضعة لسعر صفر بما يضمن اتساق الفوترة.',
      'توثيق إشعارات الخصم والإضافة بربطها مباشرة بالفواتير الأصلية.',
    ],
    practicalChecklist_en: [
      'Verify required legal fields, tax registration numbers, and item descriptions on incoming and outgoing invoices.',
      'Match electronic invoice portal extracts with ERP sales and purchase registers.',
      'File customs release documents alongside related import invoices and payment proofs.',
      'Review credit/debit notes individually to ensure adjustments match actual returns or price changes.',
    ],
    practicalChecklist_ar: [
      'التحقق من استيفاء البيانات القانونية وأرقام التسجيل الضريبي ووصف البنود في الفواتير الصادرة والواردة.',
      'مطابقة تقارير بوابة الفاتورة الإلكترونية مع سجلات المبيعات والمشتريات بالنظام الداخلي.',
      'حفظ مستندات الإفراج الجمركي مع فواتير الاستيراد وإثباتات السداد المرتبطة بها.',
      'مراجعة إشعارات الخصم والإضافة بصورة فردية لضمان مطابقتها للمرتجعات أو تعديلات الأسعار الفعلية.',
    ],
    commonMistakes_en: [
      'Claiming input VAT based on informal receipts, quotations, or incomplete invoices.',
      'Recording exempted and taxable sales under a single undifferentiated revenue account.',
      'Failing to match cancellation notices between the billing system and the tax portal.',
    ],
    commonMistakes_ar: [
      'خصم ضريبة مدخلات استنادًا إلى إيصالات غير ضريبية أو عروض أسعار أو فواتير ناقصة البيانات.',
      'دمج المبيعات المعفاة والخاضعة في حساب إيرادات واحد دون تمييز.',
      'عدم مطابقة إشعارات الإلغاء بين نظام الفوترة الداخلي وبوابة مصلحة الضرائب.',
    ],
    sourceUrl: 'https://www.eta.gov.eg/',
    officialRefs: [SOURCE_ETA],
    publishedAt: null,
    lastReviewedAt: RESOURCES_LAST_REVIEWED,
    relatedServiceIds: ['tax-services', 'accounting-bookkeeping'],
    status: 'published',
  },
  {
    id: 'tg-transfer-pricing',
    slug: 'understanding-transfer-pricing',
    contentType: 'tax_guide',
    category: 'transfer_pricing',
    guideCode: 'G-04',
    title_en: 'Understanding Transfer Pricing',
    title_ar: 'دليل فهم تسعير المعاملات',
    summary_en:
      'A clear introduction to related-party pricing principles, group structure mapping, intercompany agreements, and structured documentation expectations.',
    summary_ar:
      'مدخل واضح إلى مبادئ تسعير المعاملات بين الأطراف المرتبطة وحصر هيكل المجموعة والعقود البينية ومتطلبات التوثيق المنظم.',
    body_en:
      'Whenever affiliated companies exchange goods, services, intellectual property, or financing, tax authorities examine whether pricing reflects arm’s length commercial terms. Building sound transfer pricing documentation starts with clarity over who the related parties are, what each entity actually does, and how transactions are contracted and settled.',
    body_ar:
      'كلما تبادلت الشركات المرتبطة سلعًا أو خدمات أو أصولًا غير ملموسة أو تمويلًا، تراجع السلطات الضريبية مدى توافق التسعير مع مبدأ السعر المحايد. ويبدأ التوثيق السليم بتحديد الأطراف المرتبطة بدقة، والوظائف التي يؤديها كل كيان، وكيفية التعاقد والتسوية المالية.',
    audience_en:
      'Multinational subsidiaries, local corporate groups, shareholders, and finance teams managing intercompany transactions.',
    audience_ar:
      'الشركات التابعة للمجموعات الدولية والمجموعات المحلية والمساهمون والفرق المالية التي تدير معاملات بينية.',
    keyConcepts_en: [
      'Arm’s length principle: comparing controlled transactions with independent benchmarks.',
      'Functions, Assets, and Risks (FAR) profile describing each entity’s economic role.',
      'Three-tier documentation concepts referenced in OECD guidance (Master File, Local File, and CbCR).',
    ],
    keyConcepts_ar: [
      'مبدأ السعر المحايد: مقارنة المعاملات بين الأطراف المرتبطة بمعاملات مستقلة مماثلة.',
      'تحليل الوظائف والأصول والمخاطر (FAR) لتوصيف الدور الاقتصادي لكل كيان.',
      'مفاهيم التوثيق ثلاثي المستويات في إرشادات OECD (الملف الرئيسي والملف المحلي وتقرير كل دولة).',
    ],
    practicalChecklist_en: [
      'Maintain an updated shareholding chart capturing all direct and indirect affiliates.',
      'Ensure written intercompany agreements exist for every recurring management fee, service, loan, or supply.',
      'Tag intercompany balances distinctly in the chart of accounts for clean year-end extraction.',
      'Confirm applicable local documentation thresholds through official ETA publications.',
    ],
    practicalChecklist_ar: [
      'تحديث هيكل الملكية ليشمل جميع الشركات التابعة والشقيقة المباشرة وغير المباشرة.',
      'التأكد من وجود عقود مكتوبة لجميع رسوم الإدارة والخدمات والقروض والتوريدات المتكررة.',
      'تمييز أرصدة الأطراف المرتبطة داخل دليل الحسابات لسهولة استخراجها عند الإقفال.',
      'التحقق من حدود ومعايير التوثيق المحلية المطبقة عبر منشورات مصلحة الضرائب المصرية الرسمية.',
    ],
    commonMistakes_en: [
      'Charging intercompany management or service fees without signed contracts or proof of benefit.',
      'Preparing retrospective documentation that conflicts with actual accounting entries.',
      'Overlooking related-party loans, guarantees, or non-monetary asset transfers.',
    ],
    commonMistakes_ar: [
      'تحميل رسوم إدارة أو خدمات بين شركات المجموعة دون عقود موقعة أو إثبات منفعة فعلية.',
      'إعداد توثيق لاحق يتعارض مع القيود المحاسبية المسجلة فعليًا.',
      'إغفال القروض أو الضمانات أو نقل الأصول غير النقدية بين الأطراف المرتبطة.',
    ],
    sourceUrl: 'https://www.oecd.org/tax/',
    officialRefs: [SOURCE_OECD, SOURCE_ETA],
    publishedAt: null,
    lastReviewedAt: RESOURCES_LAST_REVIEWED,
    relatedServiceIds: ['transfer-pricing', 'international-tax'],
    status: 'published',
  },
  {
    id: 'tg-organizing-accounting-records',
    slug: 'organizing-accounting-records',
    contentType: 'tax_guide',
    category: 'tax_compliance',
    guideCode: 'G-05',
    title_en: 'Organizing Accounting Records',
    title_ar: 'دليل تنظيم السجلات المحاسبية',
    summary_en:
      'Practical standards for naming conventions, chart-of-accounts structure, digital backups, monthly close binders, and supporting voucher archives.',
    summary_ar:
      'معايير عملية لتسمية الملفات وتنظيم دليل الحسابات والنسخ الاحتياطي الرقمي وملفات الإقفال الشهري وأرشفة المستندات.',
    body_en:
      'Organized accounting records are the backbone of reliable financial reporting, effective management decisions, and smooth tax compliance. A disciplined structure ensures that any team member—or authorized auditor—can retrieve a contract, bank reconciliation, or invoice within minutes.',
    body_ar:
      'تمثل السجلات المحاسبية المنظمة الركيزة الأساسية للتقارير المالية الموثوقة والقرارات الإدارية السليمة والامتثال الضريبي السلس. ويضمن النظام المنضبط وصول أي عضو بالفريق أو مراجع معتمد إلى أي عقد أو مطابقة بنكية أو فاتورة بسرعة ووضوح.',
    audience_en:
      'Small and medium enterprises, growing startups, accountants, and operations managers building structured finance folders.',
    audience_ar:
      'الشركات الصغيرة والمتوسطة والشركات الناشئة والمحاسبون ومديرو العمليات الساعون لتنظيم الملفات المالية.',
    keyConcepts_en: [
      'Chart of accounts clarity: avoiding catch-all "miscellaneous" expense accounts.',
      'Standardized naming conventions using fiscal year, month, vendor/client, and document reference.',
      'Segregation between raw source evidence, working reconciliations, and final approved reports.',
    ],
    keyConcepts_ar: [
      'وضوح دليل الحسابات وتجنب تكديس المصروفات في حسابات «متنوعات» غير محددة.',
      'معايير تسمية موحدة تتضمن السنة والشهر واسم الطرف الآخر ورقم المستند.',
      'الفصل بين المستندات الأصلية وأوراق عمل المطابقة والتقارير النهائية المعتمدة.',
    ],
    practicalChecklist_en: [
      'Build a consistent yearly folder tree (01_Financials, 02_Tax, 03_Banking, 04_Contracts, 05_Payroll).',
      'Reconcile all bank accounts and petty-cash balances monthly with signed review sheets.',
      'Attach digital copies of source invoices directly to accounting journal entries where software allows.',
      'Maintain encrypted off-site backups with restricted access permissions for confidential records.',
    ],
    practicalChecklist_ar: [
      'إنشاء شجرة مجلدات سنوية موحدة (01_القوائم، 02_الضرائب، 03_البنوك، 04_العقود، 05_المرتبات).',
      'مطابقة جميع الحسابات البنكية والعهد النقدية شهريًا مع اعتماد أوراق المراجعة.',
      'إرفاق نسخ رقمية من الفواتير الأصلية مباشرة بالقيود المحاسبية متى أتاح النظام ذلك.',
      'الاحتفاظ بنسخ احتياطية مشفرة وخارج الموقع بصلاحيات وصول محددة للبيانات السرية.',
    ],
    commonMistakes_en: [
      'Mixing personal shareholder transactions with company operating accounts.',
      'Keeping only paper receipts that fade over time without scanned digital archives.',
      'Allowing multiple conflicting versions of the same trial balance to circulate without version dates.',
    ],
    commonMistakes_ar: [
      'خلط المعاملات الشخصية للمساهمين بحسابات التشغيل الخاصة بالشركة.',
      'الاعتماد على الإيصالات الورقية القابلة للتلف فقط دون أرشفة رقمية.',
      'تداول عدة نسخ مختلفة من ميزان المراجعة دون تواريخ أو ترقيم للإصدارات.',
    ],
    sourceUrl: 'https://www.eta.gov.eg/',
    officialRefs: [SOURCE_ETA],
    publishedAt: null,
    lastReviewedAt: RESOURCES_LAST_REVIEWED,
    relatedServiceIds: ['accounting-bookkeeping', 'financial-reporting', 'business-compliance'],
    status: 'published',
  },
];

export const COMPLIANCE_MODULES: ComplianceModuleRecord[] = [
  {
    id: 'cm-doc-org',
    slug: 'documentation-organization',
    contentType: 'compliance_module',
    category: 'business_compliance',
    moduleCode: '01',
    title_en: 'Documentation Organization',
    title_ar: 'تنظيم المستندات والملفات',
    summary_en:
      'Structuring corporate legal records, commercial contracts, invoices, and official correspondence so evidence is retrievable and verifiable.',
    summary_ar:
      'تنظيم السجلات القانونية والعقود التجارية والفواتير والمراسلات الرسمية بما يضمن سهولة الاسترجاع والتحقق.',
    body_en:
      'Well-indexed documentation reduces friction across accounting, banking, legal review, and tax inspections.',
    body_ar:
      'يقلل التوثيق المفهرس والمنظم من التعقيدات عند المراجعة المحاسبية والتعاملات البنكية والفحص الضريبي.',
    considerations_en: [
      'Maintain a central corporate file holding formation deeds, commercial register extracts, tax cards, and amendments.',
      'Link purchase orders, delivery notes, invoices, and bank payments as complete transaction packets.',
      'Store official authority letters chronologically with clear status tracking.',
    ],
    considerations_ar: [
      'الاحتفاظ بملف مؤسسي مركزي يضم عقود التأسيس والسجل التجاري والبطاقة الضريبية وكافة التعديلات.',
      'ربط أوامر الشراء وإذون الاستلام والفواتير وإثباتات السداد في ملف متكامل لكل معاملة.',
      'أرشفة خطابات الجهات الرسمية بترتيب زمني مع متابعة حالة كل طلب أو إخطار.',
    ],
    checklist: [
      {
        id: 'doc-1',
        text_en: 'Corporate legal documents (formation, register, tax card, lease) stored in one indexed folder.',
        text_ar: 'حفظ المستندات القانونية للشركة (التأسيس، السجل، البطاقة الضريبية، الإيجار) في مجلد مفهرس واحد.',
      },
      {
        id: 'doc-2',
        text_en: 'Sales and purchase invoices linked to supporting contracts and delivery/acceptance evidence.',
        text_ar: 'ربط فواتير المبيعات والمشتريات بالعقود المؤيدة وإثباتات التسليم أو القبول.',
      },
      {
        id: 'doc-3',
        text_en: 'Dedicated archive created for official tax, labor, and social insurance correspondence.',
        text_ar: 'إنشاء أرشيف مستقل للمراسلات الرسمية الخاصة بالضرائب والعمل والتأمينات الاجتماعية.',
      },
      {
        id: 'doc-4',
        text_en: 'Restricted access permissions configured for confidential contracts and employee files.',
        text_ar: 'تفعيل صلاحيات وصول محددة لحماية العقود السرية وملفات الموظفين.',
      },
    ],
    sourceUrl: 'https://www.eta.gov.eg/',
    publishedAt: null,
    lastReviewedAt: RESOURCES_LAST_REVIEWED,
    relatedServiceIds: ['business-compliance', 'company-formation', 'corporate-legal'],
    status: 'published',
  },
  {
    id: 'cm-recordkeeping',
    slug: 'accounting-record-management',
    contentType: 'compliance_module',
    category: 'business_compliance',
    moduleCode: '02',
    title_en: 'Accounting Record Management',
    title_ar: 'إدارة السجلات المحاسبية',
    summary_en:
      'Maintaining accurate ledgers, structured charts of accounts, periodic reconciliations, and reliable digital archiving practices.',
    summary_ar:
      'إمساك دفاتر دقيقة ودليل حسابات منظم ومطابقات دورية وضوابط أرشفة رقمية موثوقة.',
    body_en:
      'Accurate books are the starting point for both sound management decisions and dependable regulatory reporting.',
    body_ar:
      'تُعد الدفاتر المحاسبية الدقيقة نقطة الانطلاق الأساسية للقرارات الإدارية الرشيدة والتقارير التنظيمية الموثوقة.',
    considerations_en: [
      'Review and standardize account codes to minimize uncategorized or miscoded entries.',
      'Reconcile cash, banks, customer receivables, supplier payables, and inventory at every close.',
      'Back up accounting databases regularly and test restoration procedures periodically.',
    ],
    considerations_ar: [
      'مراجعة وتوحيد دليل الحسابات للحد من القيود غير المصنفة أو المسجلة في حسابات خاطئة.',
      'مطابقة النقدية والبنوك وأرصدة العملاء والموردين والمخزون عند كل إقفال دوري.',
      'إجراء نسخ احتياطية منتظمة لقواعد البيانات المحاسبية واختبار إمكانية استعادتها.',
    ],
    checklist: [
      {
        id: 'rec-1',
        text_en: 'Chart of accounts separates taxable, exempt, and related-party balances cleanly.',
        text_ar: 'يفصل دليل الحسابات بوضوح بين الأرصدة الخاضعة والمعفاة ومعاملات الأطراف المرتبطة.',
      },
      {
        id: 'rec-2',
        text_en: 'Monthly bank and petty-cash reconciliations completed and reviewed by a supervisor.',
        text_ar: 'إتمام ومراجعة مطابقات البنوك والعهد النقدية شهريًا من مسؤول معتمد.',
      },
      {
        id: 'rec-3',
        text_en: 'Fixed asset register updated with acquisition dates, costs, invoices, and disposals.',
        text_ar: 'تحديث سجل الأصول الثابتة بتواريخ الشراء والتكاليف والفواتير والاستبعادات.',
      },
      {
        id: 'rec-4',
        text_en: 'Automated encrypted backups maintained outside primary office hardware.',
        text_ar: 'الاحتفاظ بنسخ احتياطية مشفرة وتلقائية خارج أجهزة المكتب الرئيسية.',
      },
    ],
    sourceUrl: 'https://www.eta.gov.eg/',
    publishedAt: null,
    lastReviewedAt: RESOURCES_LAST_REVIEWED,
    relatedServiceIds: ['accounting-bookkeeping', 'financial-reporting', 'management-cost-accounting'],
    status: 'published',
  },
  {
    id: 'cm-filing-prep',
    slug: 'tax-filing-preparation',
    contentType: 'compliance_module',
    category: 'business_compliance',
    moduleCode: '03',
    title_en: 'Tax Filing Preparation',
    title_ar: 'التحضير للإقرارات الضريبية',
    summary_en:
      'Repeatable pre-submission checks ensuring figures tie back to approved ledgers, supporting schedules, and official portal records.',
    summary_ar:
      'مراجعات متكررة قبل تقديم الإقرارات لضمان مطابقة الأرقام للدفاتر المعتمدة والجداول المؤيدة وسجلات البوابة.',
    body_en:
      'Separating data preparation from technical review significantly lowers the likelihood of clerical or transposition errors.',
    body_ar:
      'يساعد الفصل بين إعداد البيانات والمراجعة الفنية بصورة كبيرة على تقليل الأخطاء الكتابية أو أخطاء الترحيل.',
    considerations_en: [
      'Maintain an internal preparation schedule verified periodically against official tax authority guidance.',
      'Reconcile e-invoicing, sales ledgers, payroll sheets, and bank remittances before submission.',
      'Retain final submitted copies alongside official acknowledgment receipts.',
    ],
    considerations_ar: [
      'الاعتماد على جدول تحضير داخلي يُراجع دوريًا مع التعليمات الرسمية لمصلحة الضرائب.',
      'مطابقة الفاتورة الإلكترونية ودفاتر المبيعات وكشوف المرتبات والتحويلات البنكية قبل التقديم.',
      'الاحتفاظ بالنسخ النهائية المقدمة مع إيصالات الاستلام الرسمية.',
    ],
    checklist: [
      {
        id: 'fil-1',
        text_en: 'Period cut-off confirmed so sales and expenses are posted to the right reporting period.',
        text_ar: 'التأكد من صحة القطع الزمني لإدراج الإيرادات والمصروفات في الفترة الصحيحة.',
      },
      {
        id: 'fil-2',
        text_en: 'Draft return totals reconciled against general ledger control accounts and e-invoice summaries.',
        text_ar: 'مطابقة إجماليات مسودة الإقرار مع حسابات المراقبة بالدفاتر وملخصات الفاتورة الإلكترونية.',
      },
      {
        id: 'fil-3',
        text_en: 'Independent second-person review documented prior to portal submission.',
        text_ar: 'توثيق مراجعة ثانية مستقلة قبل التقديم على البوابة الإلكترونية.',
      },
      {
        id: 'fil-4',
        text_en: 'Submission receipt and payment confirmation archived in the corresponding tax folder.',
        text_ar: 'أرشفة إيصال التقديم وتأكيد السداد داخل مجلد الضريبة المختصة.',
      },
    ],
    sourceUrl: 'https://www.eta.gov.eg/',
    publishedAt: null,
    lastReviewedAt: RESOURCES_LAST_REVIEWED,
    relatedServiceIds: ['tax-services', 'business-compliance'],
    status: 'published',
  },
  {
    id: 'cm-internal-controls',
    slug: 'internal-control-considerations',
    contentType: 'compliance_module',
    category: 'business_compliance',
    moduleCode: '04',
    title_en: 'Internal Control Considerations',
    title_ar: 'اعتبارات الرقابة الداخلية',
    summary_en:
      'Practical governance habits covering authorization matrices, segregation of duties, vendor onboarding, and exception reporting.',
    summary_ar:
      'ممارسات حوكمة عملية تشمل مصفوفة الصلاحيات وفصل المهام وتسجيل الموردين وتقارير الاستثناءات.',
    body_en:
      'Proportionate internal controls protect company assets, improve data reliability, and strengthen confidence for shareholders, banks, and regulators.',
    body_ar:
      'تحمي الضوابط الداخلية المتوازنة أصول الشركة وتعزز موثوقية البيانات وترفع ثقة المساهمين والبنوك والجهات الرقابية.',
    considerations_en: [
      'Separate invoice creation, bank payment initiation, and bank reconciliation duties where staffing permits.',
      'Verify vendor tax registration details and bank accounts before first payment.',
      'Document approval thresholds for contracts, discounts, write-offs, and credit notes.',
    ],
    considerations_ar: [
      'الفصل بين إنشاء الفواتير وتنفيذ المدفوعات البنكية وإعداد المطابقات متى سمح حجم الفريق.',
      'التحقق من بيانات التسجيل الضريبي والحسابات البنكية للموردين قبل أول سداد.',
      'توثيق حدود الاعتماد للعقود والخصومات والديون المعدومة وإشعارات الدائن.',
    ],
    checklist: [
      {
        id: 'ic-1',
        text_en: 'Written approval matrix defines who may sign contracts, POs, and bank transfers.',
        text_ar: 'تحديد مصفوفة صلاحيات مكتوبة لمن يحق لهم توقيع العقود وأوامر الشراء والتحويلات البنكية.',
      },
      {
        id: 'ic-2',
        text_en: 'New supplier onboarding requires commercial and tax registration verification.',
        text_ar: 'يتطلب اعتماد المورد الجديد التحقق من مستندات السجل التجاري والتسجيل الضريبي.',
      },
      {
        id: 'ic-3',
        text_en: 'Credit notes and manual journal entries require documented supervisory approval.',
        text_ar: 'تخضع إشعارات الدائن والقيود اليدوية لموافقة إشرافية موثقة.',
      },
      {
        id: 'ic-4',
        text_en: 'Periodic review compares actual expenses against approved operating budgets.',
        text_ar: 'إجراء مراجعة دورية لمقارنة المصروفات الفعلية بالموازنة التشغيلية المعتمدة.',
      },
    ],
    sourceUrl: null,
    publishedAt: null,
    lastReviewedAt: RESOURCES_LAST_REVIEWED,
    relatedServiceIds: ['audit-assurance', 'outsourced-cfo', 'business-compliance'],
    status: 'published',
  },
  {
    id: 'cm-audit-readiness',
    slug: 'audit-readiness-checklist',
    contentType: 'compliance_module',
    category: 'business_compliance',
    moduleCode: '05',
    title_en: 'Audit Readiness',
    title_ar: 'الجاهزية للفحص والمراجعة',
    summary_en:
      'Year-round preparation so internal teams can respond accurately and calmly to external financial audits or regulatory tax inspections.',
    summary_ar:
      'تحضير مستمر طوال العام يمكّن الفرق الداخلية من الاستجابة بدقة وهدوء لأعمال المراجعة الخارجية أو الفحص الضريبي.',
    body_en:
      'Audit readiness eliminates costly downtime during peak review seasons by keeping reconciliations, contracts, and roll-forward schedules current.',
    body_ar:
      'تقلص الجاهزية المستمرة الوقت الضائع خلال مواسم المراجعة والفحص عبر إبقاء المطابقات والعقود والجداول التحليلية محدثة دائمًا.',
    considerations_en: [
      'Maintain cross-referenced lead schedules tying trial balance lines directly to supporting evidence.',
      'Reconcile payroll registers, social insurance forms, and general ledger salary balances routinely.',
      'Document legal opinions, tax positions, and unusual adjustments contemporaneously.',
    ],
    considerations_ar: [
      'إعداد جداول إرشادية مرجعية تربط بنود ميزان المراجعة مباشرة بالمستندات المؤيدة.',
      'مطابقة كشوف المرتبات واستمارات التأمينات الاجتماعية مع أرصدة الرواتب في الدفاتر بصفة دورية.',
      'توثيق الآراء القانونية والمواقف الضريبية والتعديلات الاستثنائية في حينها.',
    ],
    checklist: [
      {
        id: 'aud-1',
        text_en: 'Cross-referenced audit binder prepared for each closed fiscal year.',
        text_ar: 'تجهيز ملف مراجعة مفهرس لكل سنة مالية مغلقة.',
      },
      {
        id: 'aud-2',
        text_en: 'Revenue reconciled across accounting ledger, VAT returns, and e-invoicing portal.',
        text_ar: 'مطابقة الإيرادات بين الدفاتر المحاسبية وإقرارات القيمة المضافة وبوابة الفاتورة الإلكترونية.',
      },
      {
        id: 'aud-3',
        text_en: 'Payroll reconciled against social insurance and salary-tax schedules.',
        text_ar: 'مطابقة المرتبات مع جداول التأمينات الاجتماعية وضريبة كسب العمل.',
      },
      {
        id: 'aud-4',
        text_en: 'Related-party balances confirmed and supported by active agreements.',
        text_ar: 'تأكيد أرصدة الأطراف المرتبطة وإرفاق العقود السارية المؤيدة لها.',
      },
    ],
    sourceUrl: 'https://www.eta.gov.eg/',
    publishedAt: null,
    lastReviewedAt: RESOURCES_LAST_REVIEWED,
    relatedServiceIds: ['audit-assurance', 'tax-services', 'social-insurance'],
    status: 'published',
  },
];

export const FAQ_CATEGORIES: Array<{ id: FaqCategoryId; label_en: string; label_ar: string }> = [
  { id: 'general', label_en: 'General Questions', label_ar: 'أسئلة عامة' },
  { id: 'tax_advisory', label_en: 'Tax Advisory', label_ar: 'الاستشارات الضريبية' },
  { id: 'accounting', label_en: 'Accounting Services', label_ar: 'الخدمات المحاسبية' },
  { id: 'transfer_pricing', label_en: 'Transfer Pricing', label_ar: 'تسعير المعاملات' },
  { id: 'tax_compliance', label_en: 'Tax Compliance', label_ar: 'الامتثال الضريبي' },
  { id: 'contact_consultation', label_en: 'Contact and Consultation', label_ar: 'التواصل والاستشارة' },
];

export const FAQ_ITEMS: FaqRecord[] = [
  {
    id: 'faq-gen-1',
    slug: 'what-services-does-etc-provide',
    contentType: 'faq',
    category: 'general',
    title_en: 'What core services does Egyptian Tax for Consultation (ETC) provide?',
    title_ar: 'ما أبرز الخدمات التي تقدمها المصرية للاستشارات الضريبية (ETC)؟',
    summary_en:
      'Overview of ETC’s 18 approved practice divisions across tax, accounting, advisory, corporate services, and social insurance.',
    summary_ar:
      'نظرة عامة على 18 قسمًا مهنيًا معتمدًا في الضرائب والمحاسبة والاستشارات والخدمات المؤسسية والتأمينات الاجتماعية.',
    body_en:
      'ETC operates across 18 practice divisions organized into 5 core areas: Tax & Transfer Pricing, Accounting, Reporting & Internal Audit, Financial Advisory, Corporate & Legal Support, and Business Compliance & Social Insurance (including Contractors’ Social Insurance). Visitors can browse every division and individual service in the Services hub.',
    body_ar:
      'تقدم ETC خدماتها عبر 18 قسمًا مهنيًا موزعة على 5 مجالات رئيسية: الضرائب وتسعير المعاملات، والمحاسبة والتقارير والمراجعة الداخلية، والاستشارات المالية، وتأسيس الشركات والخدمات القانونية، والامتثال والتأمينات الاجتماعية (بما في ذلك تأمينات المقاولات). ويمكن استعراض كافة الأقسام والخدمات من خلال صفحة الخدمات.',
    sourceUrl: null,
    publishedAt: null,
    lastReviewedAt: RESOURCES_LAST_REVIEWED,
    relatedServiceIds: ['tax-services', 'accounting-bookkeeping', 'social-insurance'],
    status: 'published',
  },
  {
    id: 'faq-gen-2',
    slug: 'when-was-etc-established',
    contentType: 'faq',
    category: 'general',
    title_en: 'Where is ETC located and when was the firm established?',
    title_ar: 'أين يقع مكتب ETC ومتى تأسس؟',
    summary_en: 'Official establishment year and El Agouza, Giza office address.',
    summary_ar: 'سنة التأسيس الرسمية وعنوان المكتب في العجوزة، الجيزة.',
    body_en:
      'Egyptian Tax for Consultation (ETC) was established in 2009 and is affiliated with hpa (highly professional advisors). Our office is located at 41 Al Batal Ahmed Abdel Aziz Street, El Agouza, Giza, Egypt.',
    body_ar:
      'تأسست المصرية للاستشارات الضريبية (ETC) عام 2009 وتعمل ضمن شبكة أعمال hpa (highly professional advisors). ويقع مقر المكتب في 41 شارع البطل أحمد عبد العزيز، العجوزة، الجيزة، مصر.',
    sourceUrl: null,
    publishedAt: null,
    lastReviewedAt: RESOURCES_LAST_REVIEWED,
    relatedServiceIds: ['company-formation'],
    status: 'published',
  },
  {
    id: 'faq-gen-3',
    slug: 'is-website-content-legal-advice',
    contentType: 'faq',
    category: 'general',
    title_en: 'Does educational content on this website constitute formal tax or legal advice?',
    title_ar: 'هل يُعد المحتوى المعرفي المنشور على الموقع استشارة ضريبية أو قانونية رسمية؟',
    summary_en: 'Educational guidance vs. tailored signed professional engagements.',
    summary_ar: 'الفرق بين المحتوى المعرفي العام والتكليف المهني الرسمي الموقّع.',
    body_en:
      'No. Guides, checklists, FAQs, and topic summaries published in the Resources section are strictly for general educational and organizational purposes. Because tax and legal outcomes depend on specific facts and current legislation, formal advice is provided only after reviewing your case under a signed engagement letter.',
    body_ar:
      'لا. تُقدّم الأدلة وقوائم المراجعة والأسئلة الشائعة والملخصات المنشورة في قسم الموارد لأغراض معرفية وتنظيمية عامة فقط. ونظرًا لأن المعالجة الضريبية والقانونية تعتمد على وقائع كل حالة والتشريعات السارية، لا تُقدّم الاستشارة الرسمية إلا بعد دراسة حالتك بموجب خطاب تكليف موقّع.',
    sourceUrl: null,
    publishedAt: null,
    lastReviewedAt: RESOURCES_LAST_REVIEWED,
    relatedServiceIds: ['tax-services', 'corporate-legal'],
    status: 'published',
  },
  {
    id: 'faq-tax-1',
    slug: 'what-does-tax-advisory-cover',
    contentType: 'faq',
    category: 'tax_advisory',
    title_en: 'What areas are typically covered by tax advisory services?',
    title_ar: 'ما المجالات التي تغطيها خدمات الاستشارات الضريبية عادةً؟',
    summary_en: 'Domestic tax planning, treaty review, structuring, and transaction support.',
    summary_ar: 'التخطيط الضريبي المحلي ومراجعة الاتفاقيات والهيكلة ودعم المعاملات.',
    body_en:
      'Tax advisory generally covers evaluating the tax implications of business operations, corporate structuring, cross-border transactions, double taxation treaty considerations, VAT classifications, withholding tax positions, and audit preparedness. Exact scope is tailored to each organization’s industry and operating footprint.',
    body_ar:
      'تشمل الاستشارات الضريبية بوجه عام تقييم الآثار الضريبية للعمليات التشغيلية وهيكلة الشركات والمعاملات العابرة للحدود واتفاقيات منع الازدواج الضريبي وتصنيفات القيمة المضافة وضريبة الخصم من المنبع والجاهزية للفحص. ويُحدد النطاق الدقيق وفق طبيعة نشاط كل مؤسسة وحجم معاملاتها.',
    sourceUrl: null,
    publishedAt: null,
    lastReviewedAt: RESOURCES_LAST_REVIEWED,
    relatedServiceIds: ['tax-services', 'international-tax'],
    status: 'published',
  },
  {
    id: 'faq-tax-2',
    slug: 'how-do-double-taxation-treaties-help',
    contentType: 'faq',
    category: 'tax_advisory',
    title_en: 'How should businesses approach cross-border payments and tax treaties?',
    title_ar: 'كيف ينبغي للشركات التعامل مع المدفوعات العابرة للحدود والاتفاقيات الضريبية؟',
    summary_en: 'Reviewing residency certificates, contracts, and withholding obligations prior to payment.',
    summary_ar: 'مراجعة شهادات الإقامة والعقود والتزامات الخصم من المنبع قبل تنفيذ السداد.',
    body_en:
      'Before making cross-border service, royalty, interest, or dividend payments, companies typically review the signed contract, confirm whether a bilateral double taxation treaty applies between Egypt and the recipient’s jurisdiction, verify supporting tax residency certificates, and document beneficial ownership facts. Reviewing these items before payment avoids avoidable complications later.',
    body_ar:
      'قبل تنفيذ مدفوعات خارجية مقابل خدمات أو إتاوات أو فوائد أو توزيعات أرباح، يُنصح بمراجعة العقد الموقع والتحقق من مدى انطباق اتفاقية منع ازدواج ضريبي ثنائية، واستيفاء شهادة الإقامة الضريبية وتوثيق المستفيد الفعلي. وتساعد هذه المراجعة المسبقة على تجنب إشكالات لاحقة.',
    sourceUrl: 'https://www.eta.gov.eg/',
    publishedAt: null,
    lastReviewedAt: RESOURCES_LAST_REVIEWED,
    relatedServiceIds: ['international-tax', 'tax-services'],
    status: 'published',
  },
  {
    id: 'faq-tax-3',
    slug: 'do-you-guarantee-tax-savings-or-outcomes',
    contentType: 'faq',
    category: 'tax_advisory',
    title_en: 'Can a tax advisor guarantee specific tax savings or audit outcomes?',
    title_ar: 'هل يمكن لمستشار الضرائب ضمان نتائج محددة أو وفورات ضريبية بعينها؟',
    summary_en: 'Professional independence and regulatory interpretation.',
    summary_ar: 'الموضوعية المهنية وخضوع النتائج للتشريعات وتقديرات الجهات المختصة.',
    body_en:
      'No. Tax, accounting, and regulatory outcomes depend on applicable legislation, official interpretation by competent authorities, and the factual completeness of each company’s documentation. Responsible advisors focus on compliant planning, accurate filings, and well-substantiated positions rather than guaranteed outcomes.',
    body_ar:
      'لا. تعتمد النتائج الضريبية والمحاسبية والتنظيمية على التشريعات السارية وتفسيرات الجهات المختصة واكتمال الوقائع والمستندات الخاصة بكل شركة. ويركز المستشار المهني المسؤول على التخطيط المتوافق ودقة الإقرارات وقوة التوثيق وليس على ضمان نتائج محددة.',
    sourceUrl: null,
    publishedAt: null,
    lastReviewedAt: RESOURCES_LAST_REVIEWED,
    relatedServiceIds: ['tax-services', 'audit-assurance'],
    status: 'published',
  },
  {
    id: 'faq-acc-1',
    slug: 'what-is-difference-bookkeeping-and-reporting',
    contentType: 'faq',
    category: 'accounting',
    title_en: 'What is the difference between bookkeeping and financial reporting?',
    title_ar: 'ما الفرق بين إمساك الدفاتر وإعداد التقارير والقوائم المالية؟',
    summary_en: 'Daily transaction recording vs. structured period-end financial statements.',
    summary_ar: 'تسجيل المعاملات اليومية مقابل إعداد القوائم والتقارير المالية الدورية.',
    body_en:
      'Bookkeeping involves systematically recording day-to-day financial transactions—invoices, receipts, bank entries, and payroll—into the accounting ledger and performing routine reconciliations. Financial reporting builds on those reconciled records to prepare structured financial statements and management reports aligned with applicable accounting frameworks.',
    body_ar:
      'يركز إمساك الدفاتر على التسجيل المنظم للمعاملات اليومية — مثل الفواتير والإيصالات والقيود البنكية والمرتبات — وإجراء المطابقات الدورية. أما إعداد التقارير المالية فيستند إلى هذه السجلات المطابقة لإنتاج قوائم مالية وتقارير إدارية منظمة وفق الأطر المحاسبية المعتمدة.',
    sourceUrl: null,
    publishedAt: null,
    lastReviewedAt: RESOURCES_LAST_REVIEWED,
    relatedServiceIds: ['accounting-bookkeeping', 'financial-reporting'],
    status: 'published',
  },
  {
    id: 'faq-acc-2',
    slug: 'can-smes-outsource-accounting',
    contentType: 'faq',
    category: 'accounting',
    title_en: 'When do businesses typically consider outsourced accounting or CFO support?',
    title_ar: 'متى تلجأ الشركات عادةً إلى الاستعانة بخدمات المحاسبة الخارجية أو المدير المالي؟',
    summary_en: 'Scaling finance capability without premature fixed overhead.',
    summary_ar: 'تعزيز الكفاءة المالية ومواكبة النمو بصورة متوازنة.',
    body_en:
      'Growing businesses, startups, and branch offices often seek external accounting or outsourced CFO support when transaction volume increases, investor or bank reporting requirements become more structured, or management wants periodic reconciliations and budgeting discipline before building a large in-house finance team.',
    body_ar:
      'غالبًا ما تستعين الشركات النامية والشركات الناشئة والفروع بخدمات المحاسبة الخارجية أو المدير المالي الخارجي عند تزايد حجم المعاملات أو الحاجة إلى تقارير أكثر تنظيمًا للمستثمرين والبنوك أو رغبة الإدارة في ضبط المطابقات والموازنات قبل بناء فريق مالي داخلي كبير.',
    sourceUrl: null,
    publishedAt: null,
    lastReviewedAt: RESOURCES_LAST_REVIEWED,
    relatedServiceIds: ['outsourced-cfo', 'accounting-bookkeeping', 'business-outsourcing'],
    status: 'published',
  },
  {
    id: 'faq-acc-3',
    slug: 'what-records-should-new-companies-set-up',
    contentType: 'faq',
    category: 'accounting',
    title_en: 'What accounting foundations should a newly established company set up early?',
    title_ar: 'ما الأسس المحاسبية التي ينبغي للشركة حديثة التأسيس إعدادها مبكرًا؟',
    summary_en: 'Chart of accounts, banking separation, invoicing workflow, and digital folders.',
    summary_ar: 'دليل الحسابات وفصل الحسابات البنكية ودورة الفوترة والأرشفة الرقمية.',
    body_en:
      'Newly formed entities benefit from establishing a dedicated corporate bank account separate from personal funds, a structured chart of accounts, standardized invoicing templates aligned with electronic-invoicing expectations, and an indexed digital folder for contracts, incorporation papers, and monthly receipts.',
    body_ar:
      'تستفيد الشركات حديثة التأسيس من فتح حساب بنكي مخصص للشركة منفصل عن الأموال الشخصية، واعتماد دليل حسابات منظم، وضبط إجراءات الفوترة بما يتوافق مع متطلبات الفاتورة الإلكترونية، وإنشاء أرشيف رقمي مفهرس للعقود ومستندات التأسيس والإيصالات الشهرية.',
    sourceUrl: null,
    publishedAt: null,
    lastReviewedAt: RESOURCES_LAST_REVIEWED,
    relatedServiceIds: ['company-formation', 'accounting-bookkeeping'],
    status: 'published',
  },
  {
    id: 'faq-tp-1',
    slug: 'who-needs-transfer-pricing-attention',
    contentType: 'faq',
    category: 'transfer_pricing',
    title_en: 'Which companies should pay attention to transfer pricing?',
    title_ar: 'ما الشركات التي ينبغي لها الاهتمام بمتطلبات تسعير المعاملات؟',
    summary_en: 'Domestic groups and multinational subsidiaries engaging in related-party transactions.',
    summary_ar: 'المجموعات المحلية والشركات التابعة للمجموعات الدولية ذات المعاملات البينية.',
    body_en:
      'Any company that buys or sells goods, provides or receives services, shares intellectual property, or arranges financing with affiliated entities—whether inside Egypt or abroad—should evaluate its intercompany pricing and verify whether statutory documentation thresholds apply under current official guidance.',
    body_ar:
      'أي شركة تشتري أو تبيع سلعًا أو تقدم أو تتلقى خدمات أو تتبادل أصولًا غير ملموسة أو تمويلًا مع كيانات مرتبطة — داخل مصر أو خارجها — ينبغي لها تقييم تسعير معاملاتها البينية والتحقق من انطباق حدود التوثيق النظامية وفق التعليمات الرسمية السارية.',
    sourceUrl: 'https://www.oecd.org/tax/',
    publishedAt: null,
    lastReviewedAt: RESOURCES_LAST_REVIEWED,
    relatedServiceIds: ['transfer-pricing', 'international-tax'],
    status: 'published',
  },
  {
    id: 'faq-tp-2',
    slug: 'what-is-arms-length-principle',
    contentType: 'faq',
    category: 'transfer_pricing',
    title_en: 'What does the arm’s length principle mean in plain terms?',
    title_ar: 'ماذا يعني مبدأ السعر المحايد بعبارة مبسطة؟',
    summary_en: 'Pricing related-party dealings as independent parties would.',
    summary_ar: 'تسعير معاملات الأطراف المرتبطة كما لو كانت بين أطراف مستقلة.',
    body_en:
      'The arm’s length principle means that transactions between related companies should be priced and structured on terms comparable to what independent, unrelated businesses would agree upon under similar economic circumstances, functions, assets, and risks.',
    body_ar:
      'يعني مبدأ السعر المحايد أن تُسعر المعاملات بين الشركات المرتبطة وتُنظم بشروط مماثلة لما تتفق عليه شركات مستقلة غير مرتبطة في ظل ظروف اقتصادية ووظائف وأصول ومخاطر متشابهة.',
    sourceUrl: 'https://www.oecd.org/tax/',
    publishedAt: null,
    lastReviewedAt: RESOURCES_LAST_REVIEWED,
    relatedServiceIds: ['transfer-pricing'],
    status: 'published',
  },
  {
    id: 'faq-tp-3',
    slug: 'what-documents-support-intercompany-fees',
    contentType: 'faq',
    category: 'transfer_pricing',
    title_en: 'What documentation generally helps support intercompany service charges?',
    title_ar: 'ما المستندات التي تساعد عادةً على تأييد رسوم الخدمات بين شركات المجموعة؟',
    summary_en: 'Contracts, cost allocation basis, deliverables, and proof of actual benefit.',
    summary_ar: 'العقود وأسس توزيع التكلفة ومخرجات الخدمة وإثبات المنفعة الفعلية.',
    body_en:
      'Helpful supporting evidence typically includes a signed intercompany service agreement describing exact deliverables, a transparent pricing or cost-allocation calculation, evidence showing the service was actually rendered (reports, emails, or project records), and matching accounting invoices.',
    body_ar:
      'تشمل المستندات الداعمة عادةً عقد خدمات موقعًا بين الطرفين يوضح طبيعة المخرجات، وآلية واضحة لاحتساب السعر أو توزيع التكلفة، وأدلة فعلية على تقديم الخدمة (تقارير أو مراسلات أو سجلات تنفيذ)، وفواتير مطابقة للقيود المحاسبية.',
    sourceUrl: null,
    publishedAt: null,
    lastReviewedAt: RESOURCES_LAST_REVIEWED,
    relatedServiceIds: ['transfer-pricing', 'tax-services'],
    status: 'published',
  },
  {
    id: 'faq-comp-1',
    slug: 'why-does-electronic-invoicing-reconciliation-matter',
    contentType: 'faq',
    category: 'tax_compliance',
    title_en: 'Why should e-invoicing portal records be reconciled with accounting books?',
    title_ar: 'لماذا يجب مطابقة سجلات بوابة الفاتورة الإلكترونية مع الدفاتر المحاسبية؟',
    summary_en: 'Catching rejected, duplicated, or missing invoices before reporting.',
    summary_ar: 'اكتشاف الفواتير المرفوضة أو المكررة أو المفقودة قبل الإقرار.',
    body_en:
      'Technical transmission errors, cancelled documents, or manual ERP edits can cause differences between what appears in the general ledger and what is accepted on the tax authority’s portal. Reconciling both datasets regularly helps identify and resolve discrepancies early.',
    body_ar:
      'قد تتسبب الأخطاء التقنية أثناء الإرسال أو المستندات الملغاة أو التعديلات اليدوية بالنظام في ظهور فروق بين دفتر الأستاذ العام وما هو مقبول على بوابة مصلحة الضرائب. وتساعد المطابقة المنتظمة على اكتشاف هذه الفروق ومعالجتها مبكرًا.',
    sourceUrl: 'https://www.eta.gov.eg/',
    publishedAt: null,
    lastReviewedAt: RESOURCES_LAST_REVIEWED,
    relatedServiceIds: ['business-compliance', 'tax-services'],
    status: 'published',
  },
  {
    id: 'faq-comp-2',
    slug: 'does-completing-checklist-guarantee-compliance',
    contentType: 'faq',
    category: 'tax_compliance',
    title_en: 'Does completing an online compliance checklist guarantee regulatory compliance?',
    title_ar: 'هل يضمن استكمال قائمة مراجعة الامتثال على الموقع الامتثال القانوني الكامل؟',
    summary_en: 'Educational preparation tool vs. comprehensive legal/tax assessment.',
    summary_ar: 'أداة تحضير تثقيفية مقابل التقييم الضريبي والقانوني الشامل.',
    body_en:
      'No. Interactive checklists in our Business Compliance section are educational organization tools designed to help internal teams review documentation and readiness. Full compliance depends on verifying specific legal obligations applicable to your entity, sector, and activities.',
    body_ar:
      'لا. صُممت قوائم المراجعة التفاعلية في قسم الامتثال الضريبي والمحاسبي كأداة تثقيفية وتنظيمية لمساعدة الفرق الداخلية على مراجعة المستندات والجاهزية. ويعتمد الامتثال الكامل على التحقق من الالتزامات القانونية الخاصة بكل كيان وقطاع ونشاط.',
    sourceUrl: null,
    publishedAt: null,
    lastReviewedAt: RESOURCES_LAST_REVIEWED,
    relatedServiceIds: ['business-compliance', 'audit-assurance'],
    status: 'published',
  },
  {
    id: 'faq-comp-3',
    slug: 'how-long-to-prepare-for-audit',
    contentType: 'faq',
    category: 'tax_compliance',
    title_en: 'How can a business reduce disruption during a tax or financial audit?',
    title_ar: 'كيف تقلل الشركة من إرباك العمل أثناء الفحص الضريبي أو المراجعة المالية؟',
    summary_en: 'Continuous monthly discipline and centralized digital folders.',
    summary_ar: 'الانضباط الشهري المستمر والملفات الرقمية المركزية.',
    body_en:
      'Maintaining reconciled monthly accounts, linking digital invoices to journal entries, archiving signed contracts, and keeping tax-to-book reconciliations updated every period ensures that audit requests can be answered promptly without interrupting daily operations.',
    body_ar:
      'إن إبقاء الحسابات مطابقة شهريًا، وربط الفواتير الرقمية بالقيود المحاسبية، وأرشفة العقود الموقعة، وتحديث مطابقات الربح المحاسبي والضريبي دوريًا يضمن تلبية طلبات الفحص بكفاءة دون تعطيل العمليات اليومية.',
    sourceUrl: null,
    publishedAt: null,
    lastReviewedAt: RESOURCES_LAST_REVIEWED,
    relatedServiceIds: ['audit-assurance', 'accounting-bookkeeping', 'tax-services'],
    status: 'published',
  },
  {
    id: 'faq-con-1',
    slug: 'how-to-contact-etc',
    contentType: 'faq',
    category: 'contact_consultation',
    title_en: 'How can I contact ETC to discuss my business needs?',
    title_ar: 'كيف يمكنني التواصل مع ETC لمناقشة احتياجات شركتي؟',
    summary_en: 'Verified direct email, phone, WhatsApp, and Facebook channels.',
    summary_ar: 'قنوات التواصل الرسمية المباشرة عبر البريد الإلكتروني والهاتف وواتساب وفيسبوك.',
    body_en:
      'You can reach ETC directly through our official email addresses (etc@etc-et.com and mohamed@etc-et.com), by phone or WhatsApp on 01004549800 or 01027766844, or via our official Facebook page linked on the Contact Us page.',
    body_ar:
      'يمكنك التواصل مباشرة مع ETC عبر البريد الإلكتروني الرسمي (etc@etc-et.com و mohamed@etc-et.com)، أو عبر الهاتف أو واتساب على الرقمين 01004549800 و 01027766844، أو من خلال صفحتنا الرسمية على فيسبوك المدرجة في صفحة تواصل معنا.',
    sourceUrl: null,
    publishedAt: null,
    lastReviewedAt: RESOURCES_LAST_REVIEWED,
    relatedServiceIds: ['tax-services', 'business-compliance'],
    status: 'published',
  },
  {
    id: 'faq-con-2',
    slug: 'what-to-prepare-before-first-consultation',
    contentType: 'faq',
    category: 'contact_consultation',
    title_en: 'What information is helpful to share before an initial consultation?',
    title_ar: 'ما البيانات المفيد توضيحها قبل الجلسة الاستشارية الأولية؟',
    summary_en: 'Entity type, core business activity, general scope, and key questions.',
    summary_ar: 'الكيان القانوني ونشاط الشركة والنطاق المطلوب وأبرز الاستفسارات.',
    body_en:
      'To make an initial discussion productive, it is helpful to briefly outline your legal entity type, primary business activity, whether you have related-party or cross-border transactions, and the specific tax, accounting, corporate, or social insurance topic you wish to address. Please avoid sending sensitive confidential records until communication and engagement terms are confirmed.',
    body_ar:
      'لجعل المناقشة الأولية أكثر فائدة، يُستحسن تقديم نبذة موجزة عن الشكل القانوني للشركة ونشاطها الرئيسي، وما إذا كانت هناك معاملات بين أطراف مرتبطة أو عبر الحدود، والموضوع المحدد في الضرائب أو المحاسبة أو الشركات أو التأمينات. ويُفضل عدم إرسال مستندات سرية حساسة قبل تأكيد قنوات ونطاق التعامل.',
    sourceUrl: null,
    publishedAt: null,
    lastReviewedAt: RESOURCES_LAST_REVIEWED,
    relatedServiceIds: ['tax-services', 'accounting-bookkeeping', 'social-insurance'],
    status: 'published',
  },
  {
    id: 'faq-con-3',
    slug: 'how-are-fees-and-scope-determined',
    contentType: 'faq',
    category: 'contact_consultation',
    title_en: 'How are engagement scope and professional fees determined?',
    title_ar: 'كيف يُحدد نطاق العمل والأتعاب المهنية للتكليفات؟',
    summary_en: 'Individual scoping confirmed in a signed engagement letter.',
    summary_ar: 'يُحدد النطاق والأتعاب بصورة فردية بموجب خطاب تكليف موقّع.',
    body_en:
      'ETC does not publish standardized pricing because every organization has different transaction volumes, entity structures, regulatory requirements, and documentation readiness. Scope, deliverables, timelines, and professional fees are agreed individually and confirmed only in a signed engagement letter.',
    body_ar:
      'لا تنشر ETC تسعيرًا موحدًا لأن كل مؤسسة تختلف في حجم معاملاتها وهيكلها القانوني ومتطلباتها التنظيمية وجاهزية مستنداتها. لذا يُحدد نطاق العمل والمخرجات والجدول الزمني والأتعاب المهنية بصورة فردية وبموجب خطاب تكليف موقّع بين الطرفين.',
    sourceUrl: null,
    publishedAt: null,
    lastReviewedAt: RESOURCES_LAST_REVIEWED,
    relatedServiceIds: ['financial-advisory', 'tax-services'],
    status: 'published',
  },
];

export const BUSINESS_RESOURCES: BusinessResourceRecord[] = [
  {
    id: 'br-tax-audit-checklist',
    slug: 'tax-audit-preparation-checklist',
    contentType: 'business_resource',
    category: 'tax_audits_disputes',
    resourceCode: 'R-01',
    title_en: 'Tax Audit Preparation Checklist',
    title_ar: 'قائمة مراجعة الاستعداد للفحص الضريبي',
    summary_en:
      'An on-page structured checklist helping finance teams assemble financial statements, tax returns, ledgers, contracts, and correspondence into one review binder.',
    summary_ar:
      'قائمة مراجعة عملية على الصفحة لمساعدة الفرق المالية في تجميع القوائم والإقرارات والدفاتر والعقود والمراسلات داخل ملف منظم.',
    body_en:
      'Use this reference pack before any scheduled review or as an annual year-end close discipline. Print this page directly from your browser if an offline reference copy is helpful.',
    body_ar:
      'استخدم هذه القائمة المرجعية قبل أي مراجعة أو كإجراء سنوي عقب الإقفال المالي. يمكنك طباعة الصفحة مباشرة من متصفحك عند الحاجة إلى نسخة ورقية.',
    purpose_en: 'Organize complete, cross-referenced evidence before formal tax inquiries begin.',
    purpose_ar: 'تنظيم مستندات متكاملة ومفهرسة قبل بدء أي استفسارات أو فحوصات ضريبية رسمية.',
    sections: [
      {
        heading_en: 'Financial & Ledger Records',
        heading_ar: 'السجلات المالية والدفاتر',
        items_en: [
          'Approved financial statements and signed auditor report (where applicable).',
          'Final detailed trial balance and complete general ledger export.',
          'Fixed asset register matching balance sheet totals and depreciation schedules.',
        ],
        items_ar: [
          'القوائم المالية المعتمدة وتقرير مراقب الحسابات الموقع (عند انطباقه).',
          'ميزان المراجعة التفصيلي النهائي ومستخرج كامل لدفتر الأستاذ العام.',
          'سجل الأصول الثابتة المطابق لأرصدة الميزانية وجداول الإهلاك.',
        ],
      },
      {
        heading_en: 'Tax Filings & Reconciliations',
        heading_ar: 'الإقرارات الضريبية والمطابقات',
        items_en: [
          'Copies of submitted corporate income tax, VAT, withholding, and payroll returns.',
          'Reconciliation bridging accounting revenue to declared VAT and e-invoicing totals.',
          'Payment receipts and tax-credit certificates supporting advance deductions.',
        ],
        items_ar: [
          'نسخ من إقرارات ضريبة الدخل والقيمة المضافة والخصم والتحصيل والمرتبات المقدمة.',
          'مذكرة مطابقة بين إيرادات الدفاتر وإجماليات القيمة المضافة والفاتورة الإلكترونية.',
          'إيصالات السداد وشهادات الخصم المؤيدة للمبالغ المستقطعة مقدمًا.',
        ],
      },
      {
        heading_en: 'Contracts & Correspondence',
        heading_ar: 'العقود والمراسلات',
        items_en: [
          'Key customer, supplier, lease, financing, and intercompany agreements.',
          'Prior tax-assessment resolutions and settlement documentation.',
          'Chronological log of all notices received and written responses submitted.',
        ],
        items_ar: [
          'العقود الرئيسية للعملاء والموردين والإيجارات والتمويل ومعاملات المجموعة.',
          'قرارات الربط السابقة ومستندات التسوية النهائية.',
          'سجل زمني لجميع الإخطارات الواردة والردود الخطية الصادرة.',
        ],
      },
    ],
    disclaimer_en: CHECKLIST_DISCLAIMER.en,
    disclaimer_ar: CHECKLIST_DISCLAIMER.ar,
    sourceUrl: 'https://www.eta.gov.eg/',
    publishedAt: null,
    lastReviewedAt: RESOURCES_LAST_REVIEWED,
    relatedServiceIds: ['tax-services', 'audit-assurance'],
    status: 'published',
  },
  {
    id: 'br-accounting-docs',
    slug: 'accounting-documentation-checklist',
    contentType: 'business_resource',
    category: 'tax_compliance',
    resourceCode: 'R-02',
    title_en: 'Accounting Documentation Checklist',
    title_ar: 'قائمة مراجعة المستندات المحاسبية',
    summary_en:
      'Monthly closing documentation guide covering sales billing, vendor invoices, bank reconciliations, payroll records, and supporting journal vouchers.',
    summary_ar:
      'دليل مستندات الإقفال الشهري الذي يشمل فواتير المبيعات والموردين والمطابقات البنكية وسجلات المرتبات وسندات القيد.',
    body_en:
      'Consistent monthly documentation reduces end-of-year audit workloads and supports timely management reporting.',
    body_ar:
      'يخفف التوثيق الشهري المنتظم من أعباء المراجعة السنوية ويدعم إعداد التقارير الإدارية في مواعيدها.',
    purpose_en: 'Establish a repeatable monthly accounting close folder for finance teams.',
    purpose_ar: 'تأسيس ملف إقفال شهري متكرر ومنظم لفرق الإدارة المالية.',
    sections: [
      {
        heading_en: 'Cash, Banks & Receivables',
        heading_ar: 'النقدية والبنوك والعملاء',
        items_en: [
          'Bank statements for every active local and foreign-currency account.',
          'Signed bank reconciliation listing outstanding checks or deposits in transit.',
          'Aged customer receivables summary tied to issued sales invoices.',
        ],
        items_ar: [
          'كشوف الحسابات البنكية لجميع الحسابات النشطة بالعملة المحلية والأجنبية.',
          'مذكرات المطابقة البنكية المعتمدة متضمنة الشيكات أو الإيداعات تحت التحصيل.',
          'كشف أعمار ديون العملاء مطابقًا لفواتير المبيعات الصادرة.',
        ],
      },
      {
        heading_en: 'Purchases, Payables & Payroll',
        heading_ar: 'المشتريات والموردون والمرتبات',
        items_en: [
          'Approved supplier invoices matched to purchase orders and receipt confirmations.',
          'Petty-cash replenishment logs accompanied by itemized receipts.',
          'Monthly payroll register reconciled to bank disbursements and social insurance records.',
        ],
        items_ar: [
          'فواتير الموردين المعتمدة مطابقةً لأوامر الشراء وإثباتات الاستلام.',
          'كشوف استعاضة العهد النقدية مرفقًا بها الإيصالات التفصيلية.',
          'كشف المرتبات الشهري مطابقًا للتحويلات البنكية وسجلات التأمينات الاجتماعية.',
        ],
      },
    ],
    disclaimer_en: CHECKLIST_DISCLAIMER.en,
    disclaimer_ar: CHECKLIST_DISCLAIMER.ar,
    sourceUrl: null,
    publishedAt: null,
    lastReviewedAt: RESOURCES_LAST_REVIEWED,
    relatedServiceIds: ['accounting-bookkeeping', 'financial-reporting'],
    status: 'published',
  },
  {
    id: 'br-vat-doc-overview',
    slug: 'vat-documentation-overview-sheet',
    contentType: 'business_resource',
    category: 'value_added_tax',
    resourceCode: 'R-03',
    title_en: 'VAT Documentation Overview',
    title_ar: 'نظرة عامة مرجعية على توثيق ضريبة القيمة المضافة',
    summary_en:
      'A concise on-page reference summarizing invoice data elements, adjustment notes, import paperwork, and monthly VAT reconciliation checkpoints.',
    summary_ar:
      'مرجع موجز على الصفحة يلخص عناصر الفواتير وإشعارات التعديل ومستندات الاستيراد ونقاط المطابقة الشهرية للقيمة المضافة.',
    body_en:
      'Use this overview to verify that billing, purchasing, and accounting teams capture consistent VAT evidence across every transaction cycle.',
    body_ar:
      'استخدم هذا المرجع للتحقق من اتساق توثيق بيانات ضريبة القيمة المضافة بين إدارات الفوترة والمشتريات والمحاسبة.',
    purpose_en: 'Align billing, accounts payable, and tax reporting records for clean VAT reconciliations.',
    purpose_ar: 'مواءمة سجلات الفوترة وحسابات الموردين والتقارير الضريبية لتسهيل مطابقات القيمة المضافة.',
    sections: [
      {
        heading_en: 'Invoice & Note Verification',
        heading_ar: 'التحقق من الفواتير والإشعارات',
        items_en: [
          'Verify legal name, tax registration ID, invoice date, sequential number, and clear line-item descriptions.',
          'Confirm electronic invoice portal acceptance status where e-invoicing applies.',
          'Link every credit or debit note explicitly to the original underlying invoice.',
        ],
        items_ar: [
          'التحقق من الاسم القانوني ورقم التسجيل الضريبي وتاريخ الفاتورة والرقم المسلسل ووصف البنود.',
          'التأكد من قبول المستند على بوابة الفاتورة الإلكترونية عند انطباق المنظومة.',
          'ربط كل إشعار خصم أو إضافة بوضوح برقم الفاتورة الأصلية المرتبطة به.',
        ],
      },
      {
        heading_en: 'Cross-Ledger Reconciliation',
        heading_ar: 'المطابقة بين الدفاتر',
        items_en: [
          'Compare total declared taxable and exempt sales against accounting revenue.',
          'Document non-recoverable input tax separately from deductible VAT balances.',
          'Match import VAT declarations to customs payment confirmations.',
        ],
        items_ar: [
          'مقارنة إجمالي المبيعات الخاضعة والمعفاة المقر عنها بإيرادات الدفاتر المحاسبية.',
          'فصل ضريبة المدخلات غير القابلة للخصم عن أرصدة القيمة المضافة القابلة للخصم.',
          'مطابقة إقرارات ضريبة القيمة المضافة على الواردات بإيصالات السداد الجمركي.',
        ],
      },
    ],
    disclaimer_en: CHECKLIST_DISCLAIMER.en,
    disclaimer_ar: CHECKLIST_DISCLAIMER.ar,
    sourceUrl: 'https://www.eta.gov.eg/',
    publishedAt: null,
    lastReviewedAt: RESOURCES_LAST_REVIEWED,
    relatedServiceIds: ['tax-services', 'business-compliance'],
    status: 'published',
  },
  {
    id: 'br-compliance-planning',
    slug: 'business-compliance-planning-checklist',
    contentType: 'business_resource',
    category: 'tax_compliance',
    resourceCode: 'R-04',
    title_en: 'Business Compliance Planning Checklist',
    title_ar: 'قائمة مراجعة تخطيط الامتثال المؤسسي',
    summary_en:
      'Annual governance reference covering corporate registrations, tax calendars, social insurance files, contract tracking, and internal sign-off controls.',
    summary_ar:
      'مرجع حوكمة سنوي يغطي التسجيلات المؤسسية والتقويمات الضريبية وملفات التأمينات الاجتماعية ومتابعة العقود وضوابط الاعتماد.',
    body_en:
      'Planning compliance obligations proactively at the start of each fiscal year prevents avoidable bottlenecks across finance, HR, and legal functions.',
    body_ar:
      'يسهم التخطيط الاستباقي لالتزامات الامتثال في بداية كل سنة مالية في تجنب الاختناقات بين الإدارات المالية والموارد البشرية والشؤون القانونية.',
    purpose_en: 'Give management a single structured view of recurring corporate, tax, and workforce files.',
    purpose_ar: 'توفير رؤية منظمة وموحدة للإدارة حول الملفات الدورية للشركة والضرائب والقوى العاملة.',
    sections: [
      {
        heading_en: 'Corporate & Regulatory Renewals',
        heading_ar: 'التجديدات المؤسسية والتنظيمية',
        items_en: [
          'Review commercial register validity, tax cards, operating licenses, and lease expirations.',
          'Confirm authorized signatories and digital portal user permissions remain current.',
          'Record board and general-assembly meeting requirements in the annual corporate calendar.',
        ],
        items_ar: [
          'مراجعة صلاحية السجل التجاري والبطاقة الضريبية وتراخيص التشغيل وعقود الإيجار.',
          'التحقق من تحديث بيانات المفوضين بالتوقيع وصلاحيات مستخدمي البوابات الإلكترونية.',
          'تسجيل متطلبات اجتماعات مجلس الإدارة والجمعية العامة ضمن التقويم السنوي للشركة.',
        ],
      },
      {
        heading_en: 'Workforce & Social Insurance Files',
        heading_ar: 'ملفات القوى العاملة والتأمينات الاجتماعية',
        items_en: [
          'Keep active employee files, signed contracts, and join/exit forms organized.',
          'Reconcile monthly payroll registers against social insurance schedules.',
          'For project-based operations, track contractor insurance files alongside contract milestones.',
        ],
        items_ar: [
          'تنظيم ملفات العاملين النشطين والعقود الموقعة واستمارات التعيين وترك الخدمة.',
          'مطابقة كشوف المرتبات الشهرية مع جداول التأمينات الاجتماعية.',
          'للأنشطة المعتمدة على مشروعات، متابعة ملفات تأمينات المقاولات بالتوازي مع مراحل العقود.',
        ],
      },
    ],
    disclaimer_en: CHECKLIST_DISCLAIMER.en,
    disclaimer_ar: CHECKLIST_DISCLAIMER.ar,
    sourceUrl: null,
    publishedAt: null,
    lastReviewedAt: RESOURCES_LAST_REVIEWED,
    relatedServiceIds: ['business-compliance', 'social-insurance', 'contractors-social-insurance'],
    status: 'published',
  },
];

export function getPublishedKnowledgeTopics(): KnowledgeTopicRecord[] {
  return KNOWLEDGE_TOPICS.filter((item) => item.status === 'published');
}

export function getPublishedTaxGuides(): TaxGuideRecord[] {
  return TAX_GUIDES.filter((item) => item.status === 'published');
}

export function getPublishedComplianceModules(): ComplianceModuleRecord[] {
  return COMPLIANCE_MODULES.filter((item) => item.status === 'published');
}

export function getPublishedFaqs(): FaqRecord[] {
  return FAQ_ITEMS.filter((item) => item.status === 'published');
}

export function getPublishedBusinessResources(): BusinessResourceRecord[] {
  return BUSINESS_RESOURCES.filter((item) => item.status === 'published');
}

export function getAllPublishedResources(): BaseResourceRecord[] {
  return [
    ...getPublishedKnowledgeTopics(),
    ...getPublishedTaxGuides(),
    ...getPublishedComplianceModules(),
    ...getPublishedFaqs(),
    ...getPublishedBusinessResources(),
  ];
}

export function getResourceHref(item: BaseResourceRecord): string {
  switch (item.contentType) {
    case 'knowledge_topic':
      return `/resources/tax-knowledge#${encodeURIComponent(item.slug)}`;
    case 'tax_guide':
      return `/resources/tax-guides/${encodeURIComponent(item.slug)}`;
    case 'compliance_module':
      return `/resources/business-compliance#${encodeURIComponent(item.slug)}`;
    case 'faq':
      return `/resources/faqs#${encodeURIComponent(item.slug)}`;
    case 'business_resource':
      return `/resources/business-resources#${encodeURIComponent(item.slug)}`;
  }
}

export function getResourceTypeLabel(type: ResourceContentType, locale: Locale): string {
  const labels: Record<ResourceContentType, BilingualText> = {
    knowledge_topic: { en: 'Knowledge Briefing', ar: 'مرجع معرفي' },
    tax_guide: { en: 'Tax Guide', ar: 'دليل ضريبي' },
    compliance_module: { en: 'Compliance Checklist', ar: 'قائمة امتثال' },
    faq: { en: 'FAQ', ar: 'سؤال شائع' },
    business_resource: { en: 'Business Resource', ar: 'مورد أعمال' },
  };
  return labels[type][locale];
}
