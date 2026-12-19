import type { IndustryItem } from '../types/domain';

/**
 * Division 19: Industry-Specific Services (11 approved sectors).
 * Sector briefings outline tailored accounting, tax, corporate, advisory, and insurance considerations
 * without claiming unverified client engagements or excluded Customs & Logistics Advisory.
 */
export const INDUSTRIES: IndustryItem[] = [
  {
    id: 'startups',
    slug: 'startups',
    index: '01',
    name: { en: 'Startups', ar: 'الشركات الناشئة' },
    summary: {
      en: 'Incorporation, scalable bookkeeping, cash runway modeling, outsourced CFO guidance, and investor readiness.',
      ar: 'تأسيس الشركات وإمساك الدفاتر القابل للتوسع ونمذجة السيولة وخدمات المدير المالي الخارجي وجاهزية المستثمرين.',
    },
    overview: {
      en: 'Early-stage and scaling startups require lean yet investor-ready financial foundations. ETC supports founders from GAFI incorporation and initial tax card setup through monthly bookkeeping, payroll/social insurance administration, financial modeling, and fundraising diligence.',
      ar: 'تحتاج الشركات الناشئة إلى بنية مالية مرنة وجاهزة للمستثمرين منذ اليوم الأول. تدعم ETC المؤسسين من مرحلة التأسيس والبطاقة الضريبية وحتى المحاسبة الشهرية وشؤون العاملين والنمذجة المالية وجولات التمويل.',
    },
    challenges: {
      en: [
        'Choosing the right Egyptian legal entity structure prior to seed or institutional funding',
        'Maintaining accurate burn-rate tracking and clean unit economics for investors',
        'Keeping pace with e-invoicing, payroll tax, and employee social insurance compliance as headcount grows',
      ],
      ar: [
        'اختيار الشكل القانوني الأنسب في مصر قبل جولات التمويل',
        'متابعة معدل استنزاف السيولة واقتصاديات الوحدة بدقة للمستثمرين',
        'مواكبة التزامات الفاتورة الإلكترونية وضرائب الرواتب والتأمينات الاجتماعية مع نمو الفريق',
      ],
    },
    servicesFocus: {
      en: [
        'LLC or JSC incorporation & commercial/tax setup',
        'Outsourced bookkeeping & monthly founder dashboards',
        'Startup business plans, runway & valuation modeling',
        'Fractional CFO & investor data room readiness',
      ],
      ar: [
        'تأسيس الشركات ذات المسؤولية المحدودة أو المساهمة والتسجيل الضريبي',
        'إسناد المحاسبة وإعداد تقارير الأداء الشهرية للمؤسسين',
        'خطط الأعمال ونماذج السيولة وتقييم الشركات الناشئة',
        'خدمات المدير المالي الخارجي وتجهيز غرف بيانات المستثمرين',
      ],
    },
    relevantDivisionIds: ['company-formation', 'outsourced-cfo', 'accounting-bookkeeping', 'feasibility-studies', 'business-valuation'],
  },
  {
    id: 'manufacturing',
    slug: 'manufacturing',
    index: '02',
    name: { en: 'Manufacturing', ar: 'التصنيع والإنتاج الصناعي' },
    summary: {
      en: 'Cost accounting, standard variance tracking, VAT input recovery, inventory accounting, and expansion feasibility.',
      ar: 'محاسبة التكاليف وتحليل الانحرافات واسترداد ضريبة المدخلات ومحاسبة المخزون ودراسات توسع خطوط الإنتاج.',
    },
    overview: {
      en: 'Industrial operations manage complex bills of materials, overhead allocation, capital machinery depreciation, and high-value VAT input credits. ETC helps factories gain margin clarity per SKU while staying aligned with Egyptian tax and labor compliance.',
      ar: 'تدير المصانع قوائم مواد معقدة وتوزيعاً للتكاليف غير المباشرة وإهلاك آلات وأرصدة ضريبة قيمة مضافة مرتفعة. تساعد ETC المنشآت الصناعية على ضبط تكلفة الوحدة والامتثال الضريبي والتأميني.',
    },
    challenges: {
      en: [
        'Input VAT recovery across raw materials, capital equipment, and export sales',
        'Accurate allocation of manufacturing overheads, scrap, and standard cost variances',
        'Evaluating payback and capacity impact when adding new production lines',
      ],
      ar: [
        'استرداد ضريبة القيمة المضافة على المواد الخام والمعدات الرأسمالية والصادرات',
        'التوزيع الدقيق للتكاليف الصناعية غير المباشرة والهدر وتحليل الانحرافات',
        'تقييم فترة الاسترداد والطاقة الإنتاجية عند إضافة خطوط إنتاج جديدة',
      ],
    },
    servicesFocus: {
      en: [
        'Product, process & standard cost accounting',
        'Inventory valuation & fixed asset register control',
        'VAT refund preparation & tax inspection support',
        'New production line feasibility studies',
      ],
      ar: [
        'تكاليف المنتجات والمراحل والتكاليف المعيارية',
        'تقييم المخزون وضبط سجل الأصول الثابتة',
        'إعداد ملفات استرداد القيمة المضافة ودعم الفحص الضريبي',
        'دراسات جدوى خطوط الإنتاج والتوسعات الجديدة',
      ],
    },
    relevantDivisionIds: ['management-cost-accounting', 'tax-services', 'accounting-bookkeeping', 'feasibility-studies', 'audit-assurance'],
  },
  {
    id: 'construction',
    slug: 'construction',
    index: '03',
    name: { en: 'Construction', ar: 'المقاولات والإنشاءات' },
    summary: {
      en: 'Contractors’ social insurance, job-order costing, progress-billing tax treatment, and project reporting.',
      ar: 'تأمينات المقاولات ومحاسبة تكاليف العقود والمعاملة الضريبية للمستخلصات والتقارير المالية لكل مشروع.',
    },
    overview: {
      en: 'Construction and engineering firms face distinct contracting insurance procedures, subcontractor clearances, multi-site labor records, and long-cycle contract accounting. ETC coordinates financial, tax, and contractors’ social insurance workstreams together.',
      ar: 'تواجه شركات المقاولات والإنشاءات إجراءات خاصة لتأمينات المقاولات ومخالصات مقاولي الباطن وسجلات المواقع ومحاسبة العقود طويلة الأجل، وتنسق ETC هذه المسارات بصورة متكاملة.',
    },
    challenges: {
      en: [
        'Opening, reconciling, reducing/exempting, and closing contracting social insurance files',
        'Tracking subcontractor retentions, variations, and work-in-progress balances',
        'Navigating contract-specific VAT, withholding tax, and progress-billing cut-offs',
      ],
      ar: [
        'فتح ومطابقة وطلبات تخفيض أو إعفاء وإغلاق ملفات تأمينات المقاولات',
        'متابعة استقطاعات مقاولي الباطن والأعمال الإضافية والأعمال قيد التنفيذ',
        'إدارة المعاملة الضريبية لعقود المقاولات وتوقيت المستخلصات',
      ],
    },
    servicesFocus: {
      en: [
        'Contractors’ social insurance lifecycle & final settlements',
        'Job-order costing & project-level profitability',
        'Contract VAT, WHT & tax inspection documentation',
        'Workforce files & subcontractor compliance checks',
      ],
      ar: [
        'دورة حياة تأمينات المقاولات والتسويات النهائية وإغلاق الملفات',
        'محاسبة تكاليف أوامر العمل وربحية كل مشروع',
        'ضرائب القيمة المضافة والخصم ودعم الفحص لعقود المقاولات',
        'ملفات العاملين ومراجعة امتثال مقاولي الباطن',
      ],
    },
    relevantDivisionIds: ['contractors-social-insurance', 'management-cost-accounting', 'tax-services', 'financial-reporting', 'social-insurance'],
  },
  {
    id: 'real-estate',
    slug: 'real-estate',
    index: '04',
    name: { en: 'Real Estate', ar: 'التطوير العقاري' },
    summary: {
      en: 'Project cost tracking, installment cash flow planning, real estate tax, valuation, and SPV formation.',
      ar: 'تتبع تكاليف المشروعات وتخطيط تدفقات الأقساط والضريبة العقارية والتقييم وتأسيس شركات التطوير.',
    },
    overview: {
      en: 'Real estate developers and investment portfolios balance multi-year construction spending against customer installment schedules, joint-venture structures, real estate tax assessments, and project feasibility benchmarks.',
      ar: 'توازن شركات التطوير العقاري بين الإنفاق الإنشائي طويل الأجل وجداول تحصيل الأقساط وهياكل الشراكة وتقديرات الضريبة العقارية ودراسات جدوى المشروعات.',
    },
    challenges: {
      en: [
        'Managing long-cycle installment cash flows alongside tax and contractor payment schedules',
        'Allocating land, infrastructure, and finishing costs accurately across development phases',
        'Structuring property acquisitions, joint ventures, and SPV legal governance',
      ],
      ar: [
        'إدارة التدفقات النقدية طويلة الأجل من الأقساط بالتزامن مع الاستحقاقات الضريبية',
        'توزيع تكاليف الأراضي والبنية التحتية والتشطيبات بدقة على مراحل المشروع',
        'هيكلة الاستحواذات والمشروعات المشتركة وحوكمة الشركات ذات الغرض الخاص',
      ],
    },
    servicesFocus: {
      en: [
        'Development feasibility, IRR/NPV & sensitivity models',
        'Real estate tax & indirect/corporate tax advisory',
        'SPV formation & corporate legal agreements',
        'Fair value & portfolio valuation support',
      ],
      ar: [
        'دراسات جدوى التطوير العقاري ونماذج IRR وNPV والحساسية',
        'الضريبة العقارية واستشارات الضرائب المباشرة وغير المباشرة',
        'تأسيس شركات التطوير والعقود القانونية للشراكات',
        'دعم قياس القيمة العادلة وتقييم المحافظ العقارية',
      ],
    },
    relevantDivisionIds: ['feasibility-studies', 'tax-services', 'business-valuation', 'financial-advisory', 'company-formation'],
  },
  {
    id: 'import-export',
    slug: 'import-export',
    index: '05',
    name: { en: 'Import & Export Businesses', ar: 'شركات الاستيراد والتصدير' },
    summary: {
      en: 'Multi-currency accounting, export VAT refund documentation, FX reconciliation, and cross-border tax planning.',
      ar: 'المحاسبة متعددة العملات وتوثيق استرداد ضريبة التصدير ومطابقات فروق العملة والتخطيط الضريبي الدولي.',
    },
    overview: {
      en: 'Trading enterprises operating across borders rely on rigorous multi-currency bookkeeping, bank-settlement reconciliation, VAT credit refund packages, and international tax compliance—focused strictly on financial, accounting, tax, and corporate governance.',
      ar: 'تعتمد شركات الاستيراد والتصدير على محاسبة دقيقة متعددة العملات ومطابقة التسويات البنكية وملفات استرداد القيمة المضافة والامتثال الضريبي الدولي—مع التركيز الحصري على الجوانب المالية والمحاسبية والضريبية والقانونية.',
    },
    challenges: {
      en: [
        'Reconciling multi-currency supplier invoices, bank transfers, and FX gains or losses',
        'Compiling complete financial and banking documentation for eligible VAT refund claims',
        'Managing related-party trading documentation and cross-border withholding tax rules',
      ],
      ar: [
        'مطابقة فواتير الموردين متعددة العملات والتحويلات البنكية وفروق أسعار الصرف',
        'تجميع المستندات المالية والبنكية المكتملة لمطالبات استرداد ضريبة القيمة المضافة',
        'توثيق معاملات الأطراف المرتبطة وقواعد ضريبة الخصم العابرة للحدود',
      ],
    },
    servicesFocus: {
      en: [
        'Multi-currency accounting & working capital management',
        'VAT refund dossier preparation & tax accounting',
        'Transfer pricing & international tax treaty review',
        'AML, sanctions screening & supplier compliance policies',
      ],
      ar: [
        'المحاسبة متعددة العملات وإدارة رأس المال العامل',
        'إعداد ملفات استرداد القيمة المضافة والمحاسبة الضريبية',
        'تسعير المعاملات ومراجعة اتفاقيات منع الازدواج الضريبي',
        'سياسات مكافحة غسل الأموال وفحص العقوبات وامتثال الموردين',
      ],
    },
    relevantDivisionIds: ['accounting-bookkeeping', 'tax-services', 'international-tax', 'transfer-pricing', 'business-compliance'],
  },
  {
    id: 'healthcare',
    slug: 'healthcare',
    index: '06',
    name: { en: 'Healthcare', ar: 'الرعاية الصحية' },
    summary: {
      en: 'Departmental profitability, insurance receivables aging, exempt vs. taxable VAT review, and workforce compliance.',
      ar: 'ربحية الأقسام وأعمار ديون شركات التأمين وفصل الخدمات المعفاة من الضريبة والامتثال لشؤون العاملين.',
    },
    overview: {
      en: 'Hospitals, clinics, diagnostic labs, and medical suppliers juggle medical equipment investments, insurance-payer receivables, shift-based payroll, and nuanced exemptions between core healthcare and taxable ancillary goods.',
      ar: 'تدير المستشفيات والعيادات والمعامل استثمارات كبيرة في الأجهزة الطبية ومطالبات شركات التأمين ونظم رواتب متعددة الورديات وتمييزاً دقيقاً بين الخدمات المعفاة والمستلزمات الخاضعة للضريبة.',
    },
    challenges: {
      en: [
        'Managing insurance company receivable aging and periodic reconciliation cycles',
        'Separating exempt medical services from taxable ancillary supplies and retail items',
        'Tracking departmental operating margins, consumables, and payroll/social insurance obligations',
      ],
      ar: [
        'إدارة أعمار ديون شركات التأمين الطبي ودورات المطابقة الدورية',
        'الفصل بين الخدمات الطبية المعفاة والمستلزمات أو المبيعات الخاضعة للضريبة',
        'متابعة هوامش الأقسام والمستهلكات والتزامات الرواتب والتأمينات الاجتماعية',
      ],
    },
    servicesFocus: {
      en: [
        'Receivables control & departmental cost analysis',
        'VAT exemption diagnostics & e-receipt readiness',
        'Medical staff payroll & social insurance administration',
        'Equipment investment appraisal & internal controls',
      ],
      ar: [
        'ضبط الذمم المدينة وتحليل تكاليف وربحية الأقسام',
        'تشخيص إعفاءات القيمة المضافة وجاهزية الإيصال الإلكتروني',
        'إدارة رواتب الطواقم الطبية والتأمينات الاجتماعية',
        'تقييم استثمارات الأجهزة الطبية والرقابة الداخلية',
      ],
    },
    relevantDivisionIds: ['accounting-bookkeeping', 'tax-services', 'management-cost-accounting', 'workforce-personnel', 'social-insurance'],
  },
  {
    id: 'hospitality',
    slug: 'hospitality',
    index: '07',
    name: { en: 'Hospitality', ar: 'السياحة والفنادق والضيافة' },
    summary: {
      en: 'Multi-outlet revenue controls, seasonal cash planning, e-receipt readiness, real estate tax, and workforce files.',
      ar: 'ضوابط إيرادات المنافذ وتخطيط السيولة الموسمية وجاهزية الإيصال الإلكتروني والضريبة العقارية وشؤون العاملين.',
    },
    overview: {
      en: 'Hotels, resorts, and food-and-beverage groups operate high-turnover, multi-outlet environments with seasonal cash swings, service-charge payroll rules, substantial property assets, and strict consumer-tax compliance.',
      ar: 'تعمل الفنادق والمنتجعات وسلاسل الأغذية والمشروبات في بيئة كثيفة العمليات متعددة المنافذ مع موسمية في السيولة وقواعد خاصة لرواتب الخدمة وأصول عقارية كبيرة ومتطلبات ضريبية دقيقة.',
    },
    challenges: {
      en: [
        'Reconciling multi-outlet POS, booking platforms, card gateways, and F&B inventory daily',
        'Managing seasonal cash flow reserves and variable hospitality staffing compliance',
        'Navigating service charges, VAT, e-receipt rules, and property tax valuations',
      ],
      ar: [
        'مطابقة نقاط البيع ومنصات الحجز وبوابات الدفع ومخزون الأغذية يومياً',
        'إدارة السيولة الموسمية والامتثال لملفات العمالة المتغيرة والموسمية',
        'إدارة ضريبة القيمة المضافة والإيصال الإلكتروني وتقديرات الضريبة العقارية',
      ],
    },
    servicesFocus: {
      en: [
        'Internal control reviews & inventory/F&B cost tracking',
        'Seasonal cash forecasting & Outsourced CFO oversight',
        'VAT, e-receipt & real estate tax compliance',
        'Workforce registers, leave tracking & social insurance',
      ],
      ar: [
        'مراجعة الرقابة الداخلية وتتبع تكاليف الأغذية والمشروبات',
        'توقعات السيولة الموسمية وخدمات المدير المالي الخارجي',
        'القيمة المضافة والإيصال الإلكتروني والضريبة العقارية',
        'سجلات العاملين والإجازات والتأمينات الاجتماعية',
      ],
    },
    relevantDivisionIds: ['audit-assurance', 'tax-services', 'outsourced-cfo', 'workforce-personnel', 'social-insurance'],
  },
  {
    id: 'retail',
    slug: 'retail',
    index: '08',
    name: { en: 'Retail', ar: 'التجزئة والتجارة' },
    summary: {
      en: 'High-volume VAT & e-receipt compliance, multi-branch reporting, inventory valuation, and working capital control.',
      ar: 'امتثال القيمة المضافة والإيصال الإلكتروني وتقارير الفروع وتقييم المخزون وضبط رأس المال العامل.',
    },
    overview: {
      en: 'Multi-branch retailers and consumer brands depend on rapid daily cash reconciliation, accurate shrinkage tracking, disciplined supplier terms, and friction-free e-receipt and VAT reporting.',
      ar: 'تعتمد متاجر التجزئة متعددة الفروع على المطابقة النقدية اليومية الدقيقة ومتابعة الفاقد وإدارة شروط الموردين والامتثال المنظم لمنظومة الإيصال الإلكتروني وضريبة القيمة المضافة.',
    },
    challenges: {
      en: [
        'Reconciling multi-channel POS, online payment gateways, and bank settlements',
        'Managing seasonal working capital, shrinkage, and slow-moving stock provisions',
        'Coordinating VAT, e-receipts, and payroll administration across distributed branches',
      ],
      ar: [
        'مطابقة بيانات نقاط البيع وبوابات الدفع الإلكتروني والتسويات البنكية',
        'إدارة رأس المال العامل الموسمي والفاقد ومخصصات المخزون بطيء الحركة',
        'تنسيق ضريبة القيمة المضافة والإيصال الإلكتروني والرواتب عبر الفروع',
      ],
    },
    servicesFocus: {
      en: [
        'Branch profit-center reporting & inventory accounting',
        'E-receipt readiness & periodic VAT compliance',
        'Outsourced AR/AP & payroll back-office support',
        'Expansion feasibility for new retail locations',
      ],
      ar: [
        'تقارير ربحية الفروع ومحاسبة المخزون',
        'جاهزية الإيصال الإلكتروني والامتثال الدوري للقيمة المضافة',
        'إسناد الذمم المالية وتشغيل كشوف الرواتب',
        'دراسات جدوى افتتاح الفروع الجديدة',
      ],
    },
    relevantDivisionIds: ['tax-services', 'accounting-bookkeeping', 'management-cost-accounting', 'business-outsourcing', 'feasibility-studies'],
  },
  {
    id: 'technology',
    slug: 'technology',
    index: '09',
    name: { en: 'Technology', ar: 'التكنولوجيا والبرمجيات' },
    summary: {
      en: 'Cross-border SaaS taxation, transfer pricing, M&A readiness, valuation, and multi-entity group reporting.',
      ar: 'ضرائب الخدمات الرقمية العابرة للحدود وتسعير المعاملات وجاهزية الصفقات والتقييم وتقارير المجموعات.',
    },
    overview: {
      en: 'Software, SaaS, and digital-service businesses operate regionally from day one—requiring clear guidance on cross-border withholding taxes, related-party R&D or service charges, equity valuation, and consolidated reporting.',
      ar: 'تعمل شركات البرمجيات والخدمات الرقمية إقليمياً منذ انطلاقها، مما يتطلب وضوحاً في ضريبة الخصم العابرة للحدود وتسعير معاملات الخدمات البينية وتقييم الحصص والتقارير المجمعة.',
    },
    challenges: {
      en: [
        'Withholding tax and treaty eligibility on cross-border SaaS, cloud, and licensing fees',
        'Documenting intercompany development or management charges under transfer pricing rules',
        'Preparing consolidated investor reporting packages and equity valuations',
      ],
      ar: [
        'ضريبة الخصم وأهلية الاتفاقيات الدولية على رسوم البرمجيات والتراخيص العابرة للحدود',
        'توثيق تكاليف التطوير أو الإدارة بين الشركات الشقيقة وفق قواعد تسعير المعاملات',
        'إعداد حزم التقارير المجمعة وتقييم حقوق الملكية للمستثمرين',
      ],
    },
    servicesFocus: {
      en: [
        'International tax, treaty relief & permanent establishment checks',
        'Transfer pricing Local/Master File & intercompany contracts',
        'Business valuation & M&A financial due diligence',
        'Consolidated IFRS reporting & Outsourced CFO packs',
      ],
      ar: [
        'الضرائب الدولية وتطبيق الاتفاقيات ومخاطر المنشأة الدائمة',
        'الملفين المحلي والرئيسي لتسعير المعاملات والعقود البينية',
        'تقييم الشركات والفحص المالي النافي للجهالة للصفقات',
        'القوائم المجمعة وخدمات المدير المالي الخارجي',
      ],
    },
    relevantDivisionIds: ['international-tax', 'transfer-pricing', 'business-valuation', 'financial-reporting', 'outsourced-cfo'],
  },
  {
    id: 'financial-services',
    slug: 'financial-services',
    index: '10',
    name: { en: 'Financial Services', ar: 'الخدمات المالية والمصرفية' },
    summary: {
      en: 'Tax reporting discipline, treaty review, internal controls, AML/sanctions policies, and financial reporting.',
      ar: 'انضباط التقارير الضريبية والاتفاقيات الدولية والرقابة الداخلية وسياسات مكافحة غسل الأموال والتقارير المالية.',
    },
    overview: {
      en: 'Non-banking financial entities, investment vehicles, and advisory groups require disciplined internal controls, regulatory compliance calendars, AML/CTF policy frameworks, and accurate tax/reporting governance.',
      ar: 'تتطلب المؤسسات المالية غير المصرفية وصناديق الاستثمار ضوابط داخلية صارمة وتقويم امتثال تنظيمي وأطر سياسات مكافحة غسل الأموال وحوكمة دقيقة للتقارير والضرائب.',
    },
    challenges: {
      en: [
        'Distinguishing VAT-exempt financial supplies from taxable fee-based services',
        'Maintaining documented AML/ABC, CTF, and sanctions compliance frameworks',
        'Designing resilient internal controls and governance reporting for committees',
      ],
      ar: [
        'التمييز بين الخدمات المالية المعفاة من القيمة المضافة والخدمات الخاضعة للضريبة',
        'استدامة أطر سياسات مكافحة غسل الأموال وتمويل الإرهاب والعقوبات',
        'تصميم ضوابط داخلية وتقارير حوكمة موثوقة للجان المراجعة',
      ],
    },
    servicesFocus: {
      en: [
        'Financial regulatory & AML/ABC compliance frameworks',
        'Internal audit, control reviews & audit committee support',
        'International tax & withholding treaty analysis',
        'EAS / IFRS financial reporting & disclosures',
      ],
      ar: [
        'أطر الامتثال التنظيمي ومكافحة غسل الأموال والرشوة',
        'المراجعة الداخلية ومراجعة الضوابط ودعم لجان المراجعة',
        'الضرائب الدولية وتحليل اتفاقيات ضريبة الخصم',
        'إعداد القوائم المالية والإفصاحات وفق EAS / IFRS',
      ],
    },
    relevantDivisionIds: ['business-compliance', 'audit-assurance', 'international-tax', 'financial-reporting', 'tax-services'],
  },
  {
    id: 'professional-services',
    slug: 'professional-services',
    index: '11',
    name: { en: 'Professional Services', ar: 'الخدمات المهنية والاستشارية' },
    summary: {
      en: 'Partner equity structuring, contract review, engagement profitability, outsourced finance, and tax compliance.',
      ar: 'هيكلة حصص الشركاء ومراجعة العقود وربحية التكليفات وإسناد الإدارة المالية والامتثال الضريبي.',
    },
    overview: {
      en: 'Engineering consultancies, marketing agencies, architecture studios, and advisory partnerships focus on client delivery—relying on ETC for outsourced back-office accounting, partner agreements, contract reviews, utilization KPIs, and full tax/insurance compliance.',
      ar: 'تركز المكاتب الهندسية والاستشارية ووكالات التسويق والتصميم على خدمة عملائها، وتعتمد على ETC لإسناد المحاسبة وصياغة عقود الشراكة ومراجعة العقود التجارية ومؤشرات الربحية والامتثال الضريبي والتأميني.',
    },
    challenges: {
      en: [
        'Tracking profitability and unbilled work-in-progress per client retainer or project',
        'Managing partnership agreements, profit-share rules, and buyout valuations cleanly',
        'Staying current on withholding tax certificates, VAT, and employee payroll obligations',
      ],
      ar: [
        'متابعة ربحية كل مشروع أو عقد استشاري والأعمال غير المفوترة',
        'تنظيم اتفاقيات الشركاء وتوزيع الأرباح وتقييم التخارج بوضوح',
        'متابعة شهادات ضريبة الخصم والقيمة المضافة والتزامات الرواتب والتأمينات',
      ],
    },
    servicesFocus: {
      en: [
        'Outsourced accounting, billing control & payroll operations',
        'Commercial contracts & shareholder/partner agreements',
        'Departmental & client-engagement profitability tracking',
        'Corporate, VAT & withholding tax compliance',
      ],
      ar: [
        'إسناد المحاسبة وضبط الفوترة وتشغيل الرواتب',
        'مراجعة العقود التجارية واتفاقيات الشركاء والمساهمين',
        'متابعة ربحية الإدارات والعقود الاستشارية',
        'الامتثال لضرائب الدخل والقيمة المضافة والخصم',
      ],
    },
    relevantDivisionIds: ['business-outsourcing', 'corporate-legal', 'accounting-bookkeeping', 'tax-services', 'management-cost-accounting'],
  },
];

export function getIndustryBySlug(slug: string): IndustryItem | undefined {
  return INDUSTRIES.find((i) => i.slug === slug || i.id === slug);
}
