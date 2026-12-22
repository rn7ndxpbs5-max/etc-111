import type { ArticleRecord } from '../types/domain';

/**
 * Curated initial draft library for the ETC Tax Knowledge Center.
 *
 * IMPORTANT EDITORIAL & ACCURACY GOVERNANCE:
 * - Every entry is an original bilingual summary grounded strictly in verified Egyptian
 *   legislation, Official Gazette publication dates, Egyptian Tax Authority / Ministry of
 *   Finance portals, and OECD published guidelines retrieved on 2026-12-20.
 * - All entries intentionally default to `pending_review` (or `source_verification_required`
 *   where specific procedural executive regulations remain pending confirmation). They are
 *   NOT exposed publicly until an authorized ETC administrator reviews, approves, and
 *   publishes them.
 * - No fictional authors, rates, deadlines, or legal opinions are invented.
 */
export const VERIFIED_TAX_KNOWLEDGE_LIBRARY: ArticleRecord[] = [
  {
    id: 'egypt-first-tax-facilitation-package-laws-5-6-7-2025',
    slug: 'egypt-first-tax-facilitation-package-laws-5-6-7-2025',
    category: 'egyptian_tax_updates',
    status: 'pending_review',
    contentType: 'official_update',
    featured: true,
    pinnedToHome: true,
    titleEn: 'Egypt’s First Tax Facilitation Package: Overview of Laws Nos. 5, 6, and 7 of 2025',
    titleAr: 'الحزمة الأولى للتسهيلات الضريبية في مصر: نظرة عامة على القوانين 5 و6 و7 لسنة 2025',
    excerptEn:
      'Published in the Official Gazette on February 12, 2025, Laws Nos. 5, 6, and 7 of 2025 introduced voluntary registration relief, an SME simplified turnover regime, and procedural amendments.',
    excerptAr:
      'أصدرت مصر في الجريدة الرسمية بتاريخ 12 فبراير 2025 القوانين أرقام 5 و6 و7 لسنة 2025 لتنظيم تسوية الأوضاع الضريبية والنظام المبسط للمشروعات الصغيرة وتحديث الإجراءات الضريبية.',
    bodyEn:
      'Egypt enacted its First Tax Facilitation Package through three coordinated statutes published in Supplement Issue No. 6 of the Official Gazette on February 12, 2025 (effective the following day).\n\nLaw No. 5 of 2025 addresses tax-position regularization and voluntary registration. It established a temporary window allowing unregistered taxpayers to register with the Egyptian Tax Authority without retroactive assessment for prior periods, alongside frameworks for submitting omitted returns from FY 2020 onward and settling legacy pre-2020 disputes.\n\nLaw No. 6 of 2025 introduces a dedicated simplified tax regime for eligible commercial, industrial, and professional projects whose annual turnover does not exceed EGP 20 million, applying flat turnover-based rates ranging from 0.4% to 1.5% alongside specified stamp duty, registration, and dividend exemptions.\n\nLaw No. 7 of 2025 amends targeted articles of the Unified Tax Procedures Law No. 206 of 2020 to support digital tax administration, electronic filing workflows, and structured taxpayer interactions.',
    bodyAr:
      'أقرت مصر الحزمة الأولى من التسهيلات الضريبية عبر ثلاثة قوانين متكاملة نُشرت بالعدد 6 (مكرر) من الجريدة الرسمية بتاريخ 12 فبراير 2025 ودخلت حيز التنفيذ في اليوم التالي.\n\nيعالج القانون رقم 5 لسنة 2025 تسوية الأوضاع الضريبية والتسجيل الطوعي، حيث أتاح مهلة مؤقتة للممولين غير المسجلين للتقدم والتسجيل لدى مصلحة الضرائب المصرية دون محاسبة بأثر رجعي عن الفترات السابقة، إلى جانب أطر لتقديم الإقرارات عن الفترات من 2020 فأكثر وتسوية المنازعات السابقة على 2020.\n\nويستحدث القانون رقم 6 لسنة 2025 نظاماً ضريبياً مبسطاً للمشروعات التجارية والصناعية والمهنية التي لا يتجاوز حجم أعمالها السنوي 20 مليون جنيه مصري، بضريبة قطعية متدرجة على حجم الأعمال تتراوح بين 0.4% و1.5% مع إعفاءات محددة من ضريبة الدمغة ورسوم التأسيس والتوزيعات.\n\nأما القانون رقم 7 لسنة 2025 فيعدل مواد محددة من قانون الإجراءات الضريبية الموحد رقم 206 لسنة 2020 لدعم التحول الرقمي والإقرارات الإلكترونية وتيسير التعاملات الضريبية.',
    implicationsEn:
      'Growing enterprises below EGP 20 million in annual turnover should compare eligibility and exit rules under Law No. 6 of 2025 against the standard Income Tax Law regime. Groups with historical open periods or unfiled returns should evaluate whether statutory regularization windows remain open under amending legislation.',
    implicationsAr:
      'ينبغي على المشروعات التي لا يتجاوز حجم أعمالها السنوي 20 مليون جنيه مقارنة شروط الانضمام والخروج في القانون 6 لسنة 2025 بالنظام الضريبي العادي. كما يتعين على المنشآت ذات الفترات المفتوحة مراجعة ما إذا كانت مهل التسوية لا تزال سارية وفق التشريعات المعدِّلة اللاحقة.',
    complianceNotesEn:
      'Verify active filing windows and ministerial implementing decrees before electing any regime or settlement option, as temporary grace periods are subject to legislative extension (see Law No. 152 of 2026 regarding dispute settlement through December 31, 2026). Participation in simplified regimes still requires compliance with e-invoicing or e-receipt rules.',
    complianceNotesAr:
      'تحقق من المهل السارية والقرارات الوزارية التنفيذية قبل اختيار أي نظام أو مسار تسوية، نظراً لكون المهل المؤقتة تخضع لتمديدات تشريعية (انظر القانون 152 لسنة 2026 بشأن مد فترة تسوية المنازعات حتى 31 ديسمبر 2026). كما يظل الالتزام بالفاتورة أو الإيصال الإلكتروني شرطاً أساسياً.',
    legislationRefEn: 'Laws Nos. 5, 6, and 7 of 2025 (Official Gazette Issue No. 6 Supplement, Feb 12, 2025)',
    legislationRefAr: 'القوانين أرقام 5 و6 و7 لسنة 2025 (الجريدة الرسمية، العدد 6 مكرر، 12 فبراير 2025)',
    sourceName: 'Egyptian Tax Authority / Ministry of Finance',
    sourceUrl: 'https://www.eta.gov.eg/',
    sourcePublicationDate: '2025-02-12',
    effectiveDate: '2025-02-13',
    additionalSources: [
      { name: 'Egyptian Ministry of Finance', url: 'https://www.mof.gov.eg/', publicationDate: '2025-02-12' },
    ],
    relatedServices: ['tax-services', 'business-compliance'],
    relatedArticles: [
      'egypt-second-tax-package-laws-148-155-2026',
      'sme-simplified-tax-regime-law-6-2025',
      'tax-dispute-settlement-procedures-egypt',
    ],
    lastVerifiedAt: '2026-12-20',
    updatedAt: '2026-12-20T00:00:00.000Z',
  },
  {
    id: 'egypt-second-tax-package-laws-148-155-2026',
    slug: 'egypt-second-tax-package-laws-148-155-2026',
    category: 'egyptian_tax_updates',
    status: 'source_verification_required',
    contentType: 'official_update',
    featured: true,
    pinnedToHome: true,
    titleEn: 'Egypt’s Second Tax Package (Laws Nos. 148–155 of 2026): Core Legislative Highlights',
    titleAr: 'الحزمة الضريبية الثانية في مصر (القوانين 148 إلى 155 لسنة 2026): أبرز المستجدات التشريعية',
    excerptEn:
      'Enacted in late July and early August 2026, Laws Nos. 148–155 amend Income Tax, VAT, Unified Tax Procedures, Stamp Duty, and dispute settlement windows.',
    excerptAr:
      'صدرت القوانين من 148 إلى 155 لسنة 2026 في أواخر يوليو وبداية أغسطس 2026 بتعديلات جوهرية على قوانين ضريبة الدخل والقيمة المضافة والإجراءات الموحدة والدمغة وتسوية المنازعات.',
    bodyEn:
      'Egypt’s Second Tax Facilitation Package consists of eight legislative enactments (Laws Nos. 148 to 155 of 2026). Laws 148–154 were published in the Official Gazette on July 28, 2026 (effective July 29, 2026), and Law 155 took effect on August 3, 2026.\n\nAmong the most consequential corporate measures: Law No. 149 of 2026 amends VAT Law No. 67 of 2016 to shorten excess credit balance refunds to four consecutive tax periods (from six) and sets a 5% rate for qualifying medical devices and industrial equipment. Law No. 150 of 2026 introduces an eight-month temporary tax card under Unified Tax Procedures. Law No. 151 of 2026 amends Income Tax Law No. 91 of 2005 with a participation exemption regime (≥25% stake held or committed for two years), EGX capital gains tax exemption for residents, inflation-adjusted cost basis for qualifying unlisted shares held 3+ years, and streamlined bad-debt write-off criteria up to EGP 10,000. Law No. 152 of 2026 extends the tax dispute resolution application window through December 31, 2026. Law No. 155 of 2026 addresses the deductibility and collection treatment of the Comprehensive Health Insurance contribution.',
    bodyAr:
      'تتكون الحزمة الضريبية الثانية في مصر من ثمانية قوانين (من 148 إلى 155 لسنة 2026). نُشرت القوانين من 148 إلى 154 في الجريدة الرسمية بتاريخ 28 يوليو 2026 ودخلت حيز التنفيذ في 29 يوليو 2026، بينما دخل القانون 155 حيز التنفيذ في 3 أغسطس 2026.\n\nتتضمن أبرز التعديلات للشركات: يعدل القانون 149 لسنة 2026 قانون القيمة المضافة لتقليص مدة رد الرصيد الدائن إلى أربع فترات ضريبية متتالية بدلاً من ست، وخفض الضريبة إلى 5% على الأجهزة الطبية والآلات الصناعية المستوفية للشروط. ويستحدث القانون 150 لسنة 2026 بطاقة ضريبية مؤقتة لمدة 8 أشهر. ويعدل القانون 151 لسنة 2026 قانون ضريبة الدخل بإعفاء مساهمات الشركات القابضة (25% فأكثر لمدة عامين)، وإعفاء الأرباح الرأسمالية للأوراق المقيدة بالبورصة المصرية للمقيمين، وتعديل أساس التكلفة للأسهم غير المقيدة المحتفظ بها 3 سنوات فأكثر، وتيسير إعدام الديون المعدومة حتى 10,000 جنيه. كما يمد القانون 152 لسنة 2026 مهلة تسوية المنازعات حتى 31 ديسمبر 2026، ويعالج القانون 155 لسنة 2026 معاملة مساهمة التأمين الصحي الشامل.',
    implicationsEn:
      'Holding companies, investors planning exits or EGX listings, capital-intensive industrial and healthcare operators, and taxpayers with pending disputes should review these 2026 statutory updates directly against forthcoming Executive Regulations.',
    implicationsAr:
      'يتعين على الشركات القابضة والمستثمرين والقطاعات الصناعية والطبية والممولين ذوي المنازعات القائمة مراجعة آثار تعديلات 2026 مقارنة باللوائح التنفيذية المنتظر صدورها.',
    complianceNotesEn:
      'Source Verification Flag: Confirm exact Official Gazette corrigendum text and updated Executive Regulations on mof.gov.eg and eta.gov.eg before applying transitional elections.',
    complianceNotesAr:
      'ملاحظة تحقق: يلزم التحقق من نص الاستدراك المنشور بالجريدة الرسمية واللوائح التنفيذية المحدثة عبر موقعي وزارة المالية ومصلحة الضرائب قبل تطبيق أي خيارات انتقالية.',
    legislationRefEn: 'Laws Nos. 148–155 of 2026 (Official Gazette, July 28 / Aug 2026)',
    legislationRefAr: 'القوانين أرقام 148 إلى 155 لسنة 2026 (الجريدة الرسمية، 28 يوليو / أغسطس 2026)',
    sourceName: 'Egyptian Ministry of Finance / Official Gazette',
    sourceUrl: 'https://www.mof.gov.eg/',
    sourcePublicationDate: '2026-07-28',
    effectiveDate: '2026-07-29',
    needsAmendmentReview: true,
    reviewFlagReason: 'Awaiting official Executive Regulation implementing decrees verification against Official Gazette corrigendum.',
    relatedServices: ['tax-services', 'corporate-legal', 'financial-advisory'],
    relatedArticles: [
      'egypt-corporate-income-tax-law-91-2005',
      'egypt-vat-refund-procedures-law-149-2026',
      'tax-dispute-settlement-procedures-egypt',
    ],
    lastVerifiedAt: '2026-12-20',
    updatedAt: '2026-12-20T00:00:00.000Z',
  },
  {
    id: 'egypt-corporate-income-tax-law-91-2005',
    slug: 'egypt-corporate-income-tax-law-91-2005',
    category: 'corporate_income_tax',
    status: 'pending_review',
    contentType: 'etc_analysis',
    featured: true,
    titleEn: 'Corporate Income Tax in Egypt Under Law No. 91 of 2005 (and 2026 Amendments)',
    titleAr: 'ضريبة دخل الشركات في مصر وفق القانون رقم 91 لسنة 2005 وتعديلات عام 2026',
    excerptEn:
      'Understanding Egypt’s standard 22.5% corporate tax rate, special sector rates, dividend taxation, and the participation exemption rules introduced by Law No. 151 of 2026.',
    excerptAr:
      'دليل عملي لسعر ضريبة الشركات العام البالغ 22.5% والأسعار القطاعية الخاصة وضريبة التوزيعات وقواعد إعفاء المساهمات المستحدثة بالقانون 151 لسنة 2026.',
    bodyEn:
      'Under Article 49 of Income Tax Law No. 91 of 2005, resident juridical persons and non-resident entities operating through a permanent establishment in Egypt are generally subject to a flat corporate income tax (CIT) rate of 22.5% on annual net taxable profits.\n\nHigher statutory rates apply to specific sovereign and extractive entities: 40% for the Suez Canal Authority, Egyptian General Petroleum Corporation (EGPC), and the Central Bank of Egypt, and 40.55% for oil and gas exploration and production companies.\n\nDividend distributions are generally subject to withholding tax at 10% for unlisted companies and 5% for shares listed on the Egyptian Exchange (EGX). Law No. 151 of 2026 further refined holding-company taxation by introducing a participation exemption framework for qualifying dividends where at least a 25% shareholding is held (or committed to) for a minimum of two years, alongside updated capital gains and bad-debt rules.',
    bodyAr:
      'بموجب المادة 49 من قانون الضريبة على الدخل رقم 91 لسنة 2005، تخضع الأشخاص الاعتبارية المقيمة وغير المقيمة التي تمارس نشاطاً عبر منشأة دائمة في مصر لسعر ضريبة عام قدره 22.5% من صافي الأرباح السنوية الخاضعة للضريبة.\n\nوتسري أسعار خاصة أعلى على بعض الكيانات الاستراتيجية والاستخراجية، بواقع 40% لهيئة قناة السويس والهيئة المصرية العامة للبترول والبنك المركزي، و40.55% لشركات البحث عن البترول والغاز وإنتاجهما.\n\nأما توزيعات الأرباح فتخضع بصفة عامة لضريبة بنسبة 10% للشركات غير المقيدة بالبورصة و5% للشركات المقيدة بالبورصة المصرية. وقد أضاف القانون رقم 151 لسنة 2026 إطاراً لإعفاء المساهمات بالنسبة للتوزيعات التي تحصل عليها الشركات القابضة عند امتلاك حصة لا تقل عن 25% (أو الالتزام بالاحتفاظ بها) لمدة عامين على الأقل، إلى جانب تعديلات الأرباح الرأسمالية والديون المعدومة.',
    implicationsEn:
      'Egyptian groups operating through holding structures should document shareholding percentages, holding periods, and acquisition dates to assess eligibility for participation exemption and updated loss/bad-debt rules.',
    implicationsAr:
      'ينبغي على المجموعات المصرية العاملة بهياكل قابضة توثيق نسب المساهمة ومدد الاحتفاظ وتواريخ الاستحواذ لتقييم الاستفادة من إعفاء المساهمات وقواعد الديون المعدومة المحدثة.',
    complianceNotesEn:
      'Corporate tax calculations must reconcile Egyptian Accounting Standards (EAS) financial profits with statutory tax adjustments and verify that all expenses are supported by compliant electronic invoices or electronic receipts.',
    complianceNotesAr:
      'يجب إعداد تسوية ضريبية واضحة بين صافي الربح المحاسبي وفق معايير المحاسبة المصرية والربح الضريبي، مع التحقق من استيفاء جميع المصروفات لمستندات الفاتورة أو الإيصال الإلكتروني.',
    legislationRefEn: 'Income Tax Law No. 91 of 2005 (Art. 49) & Law No. 151 of 2026',
    legislationRefAr: 'قانون الضريبة على الدخل رقم 91 لسنة 2005 (مادة 49) والقانون رقم 151 لسنة 2026',
    sourceName: 'Egyptian Tax Authority',
    sourceUrl: 'https://www.eta.gov.eg/',
    sourcePublicationDate: '2005-06-09',
    effectiveDate: '2026-07-29',
    relatedServices: ['tax-services', 'financial-reporting', 'tax-planning'],
    relatedArticles: [
      'egypt-second-tax-package-laws-148-155-2026',
      'tax-accounting-deferred-tax-alignment',
      'tax-due-diligence-mergers-acquisitions-egypt',
    ],
    lastVerifiedAt: '2026-12-20',
    updatedAt: '2026-12-20T00:00:00.000Z',
  },
  {
    id: 'egypt-vat-law-67-2016-registration-threshold',
    slug: 'egypt-vat-law-67-2016-registration-threshold',
    category: 'value_added_tax',
    status: 'pending_review',
    contentType: 'etc_analysis',
    featured: false,
    titleEn: 'Egyptian VAT Law No. 67 of 2016: Registration Thresholds and Mandatory Rules',
    titleAr: 'قانون ضريبة القيمة المضافة رقم 67 لسنة 2016: حدود وقواعد التسجيل الإلزامي',
    excerptEn:
      'When businesses must register for Egyptian VAT under Articles 16 and 18, the EGP 500,000 turnover threshold, zero-threshold activities, and voluntary registration.',
    excerptAr:
      'متى يصبح التسجيل في ضريبة القيمة المضافة إلزامياً وفق المادتين 16 و18، وحد التسجيل البالغ 500,000 جنيه، والأنشطة الخاضعة بدون حد تسجيل، والتسجيل الطوعي.',
    bodyEn:
      'Law No. 67 of 2016 established Egypt’s modern Value Added Tax (VAT) system, introducing a standard 14% rate alongside specific schedule taxes and exemptions.\n\nUnder Articles 16 and 18 of Law No. 67 of 2016, commercial and service businesses must register for VAT once total turnover of taxable and exempt goods or services reaches or exceeds EGP 500,000 within a fiscal year or rolling 12-month period. Registration must be filed with the Egyptian Tax Authority within 30 days of reaching the threshold.\n\nCertain businesses must register regardless of turnover (no threshold applies), including importers and exporters of taxable goods/services for trading purposes and entities producing or providing items listed in the Schedule of Goods and Services attached to the law. Smaller businesses below EGP 500,000 may request voluntary registration subject to ETA conditions.',
    bodyAr:
      'أرسى القانون رقم 67 لسنة 2016 نظام ضريبة القيمة المضافة الحديث في مصر بسعر عام 14% إلى جانب ضريبة الجدول والإعفاءات الواردة بالقانون.\n\nوبموجب المادتين 16 و18 من القانون، تلتزم المنشآت التي تمارس أنشطة تجارية أو خدمية بالتسجيل متى بلغ إجمالي مبيعاتها من السلع والخدمات الخاضعة والمعفاة 500,000 جنيه مصري أو تجاوزه خلال سنة مالية أو فترة 12 شهراً متصلة، على أن يتم التقدم للتسجيل خلال 30 يوماً من تاريخ بلوغ الحد.\n\nكما تُلزم بعض الأنشطة بالتسجيل من أول جنيه دون التقيد بحد التسجيل، ومن بينها المستوردون والمصدرون بغرض الاتجار ومنتجو ومؤدو السلع والخدمات الواردة بجدول القانون. ويجوز للمنشآت الأقل من الحد التقدم بطلب تسجيل طوعي وفق شروط المصلحة.',
    implicationsEn:
      'Startups and growing SMEs should monitor rolling 12-month revenue closely—not only fiscal-year-end totals—to avoid late-registration assessments. Note that construction and contracting services shifted from the 5% schedule tax to the 14% standard rate under Law No. 157 of 2025.',
    implicationsAr:
      'ينبغي على الشركات الناشئة والصغيرة مراقبة الإيرادات على أساس 12 شهراً متصلة لتفادي غرامات التأخر في التسجيل. كما يُلاحظ انتقال خدمات المقاولات من ضريبة الجدول 5% إلى السعر العام 14% بموجب القانون 157 لسنة 2025.',
    complianceNotesEn:
      'Track taxable, exempt, and schedule-tax revenue streams separately in your accounting chart of accounts. Always verify non-resident digital service rules introduced by Law No. 3 of 2022 if selling cross-border.',
    complianceNotesAr:
      'احرص على فصل الإيرادات الخاضعة والمعفاة وإيرادات الجدول في دليل الحسابات، ومراجعة قواعد الموردين غير المقيمين المستحدثة بالقانون 3 لسنة 2022 عند تقديم خدمات عابرة للحدود.',
    legislationRefEn: 'VAT Law No. 67 of 2016 (Art. 16 & 18); Law No. 3 of 2022; Law No. 157 of 2025',
    legislationRefAr: 'قانون القيمة المضافة رقم 67 لسنة 2016 (مادة 16 و18)؛ القانون 3 لسنة 2022؛ القانون 157 لسنة 2025',
    sourceName: 'Egyptian Tax Authority',
    sourceUrl: 'https://www.eta.gov.eg/',
    sourcePublicationDate: '2016-09-07',
    effectiveDate: '2016-09-08',
    relatedServices: ['tax-services', 'company-formation', 'business-compliance'],
    relatedArticles: [
      'egypt-vat-refund-procedures-law-149-2026',
      'vat-construction-contracting-law-157-2025',
      'vat-non-resident-digital-services-law-3-2022',
    ],
    lastVerifiedAt: '2026-12-20',
    updatedAt: '2026-12-20T00:00:00.000Z',
  },
  {
    id: 'egypt-vat-refund-procedures-law-149-2026',
    slug: 'egypt-vat-refund-procedures-law-149-2026',
    category: 'value_added_tax',
    status: 'pending_review',
    contentType: 'official_update',
    featured: false,
    titleEn: 'VAT Refund Rules Under Article 30 of Law No. 67 of 2016 (Amended by Law No. 149 of 2026)',
    titleAr: 'إجراءات رد ضريبة القيمة المضافة وفق المادة 30 المعدلة بالقانون 149 لسنة 2026',
    excerptEn:
      'Law No. 149 of 2026 shortens the excess VAT credit balance refund threshold from six consecutive tax periods to four consecutive periods.',
    excerptAr:
      'قلّص القانون رقم 149 لسنة 2026 مدة استحقاق رد الرصيد الدائن لضريبة القيمة المضافة من ست فترات ضريبية متتالية إلى أربع فترات متتالية.',
    bodyEn:
      'Article 30 of Egypt’s VAT Law No. 67 of 2016 sets the legal basis for refunding excess input VAT credit balances, VAT on exports, and tax paid in error.\n\nHistorically, accumulated credit balances from input-output mismatches could only be claimed for cash refund after remaining outstanding for six consecutive tax periods. Under Law No. 149 of 2026 (published in the Official Gazette on July 28, 2026), Article 30 was amended to reduce that waiting threshold to four consecutive tax periods.\n\nIn parallel, Law No. 149 of 2026 expanded the 5% reduced VAT framework covering qualifying industrial machinery/equipment and medical devices used in production or service delivery.',
    bodyAr:
      'تنظم المادة 30 من قانون ضريبة القيمة المضافة رقم 67 لسنة 2016 حالات رد الرصيد الدائن للضريبة وضريبة الصادرات والضريبة المسددة بالخطأ.\n\nوكان رد الرصيد الدائن المتراكم سابقاً يشترط مرور ست فترات ضريبية متتالية. وبموجب القانون رقم 149 لسنة 2026 (المنشور بالجريدة الرسمية في 28 يوليو 2026)، جرى تعديل المادة 30 لتخفيض تلك المدة إلى أربع فترات ضريبية متتالية بما يدعم السيولة النقدية للمنشآت.\n\nكما وسّع القانون ذاته نطاق السعر المخفض 5% ليشمل الآلات والمعدات الصناعية والأجهزة الطبية المستخدمة في الإنتاج أو تقديم الخدمات وفق الضوابط المحددة.',
    implicationsEn:
      'Exporters, manufacturers, and contracting entities carrying persistent VAT credits can model improved working-capital recovery cycles once four-period eligibility applies.',
    implicationsAr:
      'يمكن للمصدرين والمصنّعين وشركات المقاولات التي تحمل أرصدة دائنة متراكمة إعادة تخطيط دورة السيولة النقدية والاستفادة من تسريع مدد استرداد الضريبة.',
    complianceNotesEn:
      'Maintain complete electronic invoice trails, import customs declarations, bank remittance evidence, and chartered-accountant certificates required during ETA refund verification.',
    complianceNotesAr:
      'يجب الاحتفاظ بكامل الفواتير الإلكترونية والإفراجات الجمركية والمستندات البنكية وشهادة المحاسب القانوني اللازمة لإجراءات الفحص والرد لدى المصلحة.',
    legislationRefEn: 'VAT Law No. 67 of 2016 (Art. 30) as amended by Law No. 149 of 2026',
    legislationRefAr: 'قانون القيمة المضافة رقم 67 لسنة 2016 (مادة 30) المعدّل بالقانون رقم 149 لسنة 2026',
    sourceName: 'Egyptian Tax Authority / Official Gazette',
    sourceUrl: 'https://www.eta.gov.eg/',
    sourcePublicationDate: '2026-07-28',
    effectiveDate: '2026-07-29',
    relatedServices: ['tax-services', 'financial-advisory'],
    relatedArticles: [
      'egypt-vat-law-67-2016-registration-threshold',
      'vat-construction-contracting-law-157-2025',
    ],
    lastVerifiedAt: '2026-12-20',
    updatedAt: '2026-12-20T00:00:00.000Z',
  },
  {
    id: 'vat-construction-contracting-law-157-2025',
    slug: 'vat-construction-contracting-law-157-2025',
    category: 'value_added_tax',
    status: 'pending_review',
    contentType: 'official_update',
    featured: false,
    titleEn: 'VAT Changes for Construction & Contracting Under Law No. 157 of 2025',
    titleAr: 'تعديلات ضريبة القيمة المضافة لأنشطة المقاولات والتشييد بموجب القانون 157 لسنة 2025',
    excerptEn:
      'Law No. 157 of 2025 moved supply-and-install construction and contracting from the legacy 5% schedule tax to the 14% standard VAT rate with input tax recovery.',
    excerptAr:
      'نقل القانون رقم 157 لسنة 2025 خدمات المقاولات (توريد وتركيب) من ضريبة الجدول 5% إلى السعر العام 14% مع حق خصم ضريبة المدخلات.',
    bodyEn:
      'Published in the Official Gazette on July 17, 2025 (effective July 18, 2025), Law No. 157 of 2025 abolished the legacy 5% schedule tax applied to construction and contracting services (supply and installation) and placed them under the standard 14% VAT rate.\n\nCrucially, shifting from schedule tax to standard VAT allows registered contractors to recover eligible input VAT incurred on project materials, equipment, and subcontractor invoices.\n\nThe Ministry of Finance issued implementing Decrees Nos. 417 and 418 of 2025 to guide transitional contract treatment and indirect input VAT recovery for projects spanning the effective date.',
    bodyAr:
      'نُشر القانون رقم 157 لسنة 2025 في الجريدة الرسمية بتاريخ 17 يوليو 2025 (وسارياً اعتباراً من 18 يوليو 2025)، حيث ألغى ضريبة الجدول السابقة البالغة 5% على خدمات المقاولات والتشييد (توريد وتركيب) وأخضعها للسعر العام لضريبة القيمة المضافة 14%.\n\nوقد أتاح هذا التحول للمقاولين المسجلين الحق في خصم ضريبة المدخلات المؤهلة المسددة على مواد البناء والمعدات وفواتير مقاولي الباطن.\n\nوأصدرت وزارة المالية القرارين الوزاريين رقمي 417 و418 لسنة 2025 لتنظيم المعالجة الانتقالية للعقود الممتدة عبر تاريخ السريان وضوابط خصم الضريبة على المدخلات غير المباشرة.',
    implicationsEn:
      'Contractors and real estate developers must carefully segregate milestone progress certificates (مستخلصات) issued before versus after July 18, 2025 and review contract tax clauses for price adjustments.',
    implicationsAr:
      'يتعين على شركات المقاولات والتطوير العقاري الفصل بدقة بين المستخلصات الصادرة قبل 18 يوليو 2025 وبعده، ومراجعة البنود الضريبية في العقود القائمة.',
    complianceNotesEn:
      'Document supplier e-invoices for every input VAT credit claimed, and confirm transitional eligibility under Ministry of Finance Decrees Nos. 417 and 418 of 2025.',
    complianceNotesAr:
      'وثّق الفواتير الإلكترونية للموردين لكل ضريبة مدخلات مخصومة، وتحقق من المعالجة الانتقالية وفق القرارين الوزاريين 417 و418 لسنة 2025.',
    legislationRefEn: 'Law No. 157 of 2025 & MoF Decrees Nos. 417 & 418 of 2025',
    legislationRefAr: 'القانون رقم 157 لسنة 2025 والقراران الوزاريان 417 و418 لسنة 2025',
    sourceName: 'Egyptian Ministry of Finance / Official Gazette',
    sourceUrl: 'https://www.mof.gov.eg/',
    sourcePublicationDate: '2025-07-17',
    effectiveDate: '2025-07-18',
    relatedServices: ['tax-services', 'contractors-social-insurance', 'management-cost-accounting'],
    relatedArticles: [
      'egypt-vat-law-67-2016-registration-threshold',
      'egypt-vat-refund-procedures-law-149-2026',
    ],
    lastVerifiedAt: '2026-12-20',
    updatedAt: '2026-12-20T00:00:00.000Z',
  },
  {
    id: 'vat-non-resident-digital-services-law-3-2022',
    slug: 'vat-non-resident-digital-services-law-3-2022',
    category: 'value_added_tax',
    status: 'pending_review',
    contentType: 'etc_analysis',
    featured: false,
    titleEn: 'Cross-Border Services & Non-Resident VAT Rules Under Law No. 3 of 2022',
    titleAr: 'ضريبة القيمة المضافة للخدمات العابرة للحدود وغير المقيمين وفق القانون 3 لسنة 2022',
    excerptEn:
      'How Law No. 3 of 2022 introduced the Simplified Vendor Registration System, Reverse Charge Mechanism, and 0% SEZ rules in Egypt.',
    excerptAr:
      'كيف استحدث القانون رقم 3 لسنة 2022 نظام التسجيل المبسط للموردين غير المقيمين وآلية التكليف العكسي ومعاملة المناطق الاقتصادية الخاصة بسعر صفر%.',
    bodyEn:
      'Enacted in January 2022, Law No. 3 of 2022 amended VAT Law No. 67 of 2016 to address digital commerce and cross-border service flows.\n\nIt introduced a Simplified Vendor Registration System enabling non-resident suppliers of electronic and remote services to Egyptian consumers to register directly without appointing a local fiscal representative. For B2B transactions where the Egyptian recipient is VAT-registered, the Reverse Charge Mechanism shifts reporting responsibility to the local buyer.\n\nThe law also standardized the 0% VAT rate on qualifying goods and services exported by—or imported for—projects operating within Special Economic Zones (excluding passenger vehicles).',
    bodyAr:
      'عدل القانون رقم 3 لسنة 2022 (الصادر في يناير 2022) قانون ضريبة القيمة المضافة رقم 67 لسنة 2016 لمواكبة التجارة الإلكترونية وتدفقات الخدمات العابرة للحدود.\n\nواستحدث نظام التسجيل المبسط للموردين غير المقيمين لتمكين مزودي الخدمات الرقمية عن بُعد من التسجيل مباشرة دون الحاجة لممثل مالي محلي، كما نظّم آلية التكليف العكسي لمعاملات الشركات (B2B) المسجلة في مصر.\n\nكما أقر القانون سعر صفر% على السلع والخدمات المؤهلة المصدرة من مشروعات المناطق الاقتصادية الخاصة أو المستوردة لها (باستثناء سيارات الركوب).',
    implicationsEn:
      'Egyptian companies purchasing SaaS, cloud hosting, or cross-border advisory services should evaluate Reverse Charge accounting alongside Article 56 withholding tax obligations.',
    implicationsAr:
      'ينبغي على الشركات المصرية التي تشتري خدمات سحابية أو برمجيات أو استشارات من الخارج تقييم التزام التكليف العكسي بالتوازي مع ضريبة الخصم من المنبع (مادة 56).',
    complianceNotesEn:
      'Distinguish B2B reverse-charge invoices from non-resident simplified registration B2C supplies to avoid duplicate tax assessment.',
    complianceNotesAr:
      'ميّز بين معاملات التكليف العكسي بين الشركات (B2B) وتوريدات التسجيل المبسط للمستهلكين (B2C) لتفادي الازدواج في احتساب الضريبة.',
    legislationRefEn: 'Law No. 3 of 2022 amending VAT Law No. 67 of 2016',
    legislationRefAr: 'القانون رقم 3 لسنة 2022 بتعديل قانون القيمة المضافة رقم 67 لسنة 2016',
    sourceName: 'Egyptian Tax Authority',
    sourceUrl: 'https://www.eta.gov.eg/',
    sourcePublicationDate: '2022-01-26',
    effectiveDate: '2022-01-27',
    relatedServices: ['international-tax', 'tax-services'],
    relatedArticles: [
      'egypt-vat-law-67-2016-registration-threshold',
      'cross-border-withholding-tax-article-56',
    ],
    lastVerifiedAt: '2026-12-20',
    updatedAt: '2026-12-20T00:00:00.000Z',
  },
  {
    id: 'egypt-e-invoice-system-law-206-2020',
    slug: 'egypt-e-invoice-system-law-206-2020',
    category: 'electronic_invoicing',
    status: 'pending_review',
    contentType: 'etc_analysis',
    featured: true,
    titleEn: 'Egyptian Electronic Invoicing (e-Invoice): Statutory Basis, Integration & Deductibility',
    titleAr: 'منظومة الفاتورة الإلكترونية المصرية: الأساس القانوني والربط واعتماد المصروفات',
    excerptEn:
      'Articles 35–37 and 71 of Law No. 206 of 2020 govern mandatory B2B e-invoicing, digital signatures, fines from EGP 20,000 to EGP 100,000, and expense deductibility.',
    excerptAr:
      'تنظم المواد 35 إلى 37 و71 من القانون 206 لسنة 2020 إلزامية الفاتورة الإلكترونية (B2B) والتوقيع الإلكتروني والغرامات بين 20,000 و100,000 جنيه واعتماد التكاليف.',
    bodyEn:
      'Egypt’s B2B Electronic Invoicing (e-Invoice) system is anchored in the Unified Tax Procedures Law No. 206 of 2020.\n\nArticle 35 requires taxpayers to record commercial sales and purchases on the designated electronic platform and issue electronically signed documents for each transaction. Article 36 establishes that valid electronic documents carry full legal standing replacing paper invoices. Article 37 confirms electronic tax-invoice issuance, while Article 71 prescribes administrative fines ranging from EGP 20,000 to EGP 100,000 for non-compliance.\n\nCrucially, tax deductibility for corporate expenses and input VAT recovery both require compliant electronic invoices or receipts registered through the ETA platform.',
    bodyAr:
      'تستند منظومة الفاتورة الإلكترونية المصرية (B2B) إلى قانون الإجراءات الضريبية الموحد رقم 206 لسنة 2020.\n\nوتلزم المادة 35 الممولين بتسجيل المبيعات والمشتريات على نظام إلكتروني رسمي وإصدار مستند موقع إلكترونيًا لكل معاملة. وتقرر المادة 36 حجية المستندات الإلكترونية كبديل قانوني عن الفواتير الورقية، وتؤكد المادة 37 إصدار الفاتورة الضريبية إلكترونيًا، فيما تفرض المادة 71 غرامات تتراوح بين 20,000 و100,000 جنيه مصري عند عدم الالتزام.\n\nويرتبط قبول المصروفات واجبة الخصم ضريبيًا وخصم ضريبة المدخلات بوجود فواتير أو إيصالات إلكترونية مستوفاة ومسجلة عبر منصة مصلحة الضرائب.',
    implicationsEn:
      'Companies whose suppliers remain outside the e-invoice platform risk losing both CIT expense deductibility and input VAT recovery unless alternative legal exceptions apply.',
    implicationsAr:
      'تواجه الشركات التي تتعامل مع موردين غير ملتزمين بالمنظومة مخاطر رفض خصم التكاليف في ضريبة الدخل ورفض خصم ضريبة المدخلات ما لم تنطبق استثناءات قانونية.',
    complianceNotesEn:
      'Ensure ERP/billing software uses official ETA SDK schemas, valid GS1 or EGS item coding, active digital signature tokens, and real-time UUID archiving.',
    complianceNotesAr:
      'تحقق من توافق نظام الفوترة مع مواصفات SDK الرسمية الصادرة عن المصلحة، وتكويد الأصناف بنظام GS1 أو EGS، وصلاحية التوقيع الإلكتروني، وحفظ المعرفات الفريدة لكل فاتورة.',
    legislationRefEn: 'Unified Tax Procedures Law No. 206 of 2020 (Art. 35, 36, 37 & 71)',
    legislationRefAr: 'قانون الإجراءات الضريبية الموحد رقم 206 لسنة 2020 (المواد 35 و36 و37 و71)',
    sourceName: 'Egyptian Tax Authority',
    sourceUrl: 'https://www.eta.gov.eg/',
    sourcePublicationDate: '2020-10-19',
    effectiveDate: '2020-10-20',
    relatedServices: ['tax-services', 'accounting-bookkeeping', 'business-compliance'],
    relatedArticles: [
      'egypt-e-receipt-system-b2c-compliance',
      'tax-documentation-requirements-egypt',
    ],
    lastVerifiedAt: '2026-12-20',
    updatedAt: '2026-12-20T00:00:00.000Z',
  },
  {
    id: 'egypt-e-receipt-system-b2c-compliance',
    slug: 'egypt-e-receipt-system-b2c-compliance',
    category: 'electronic_receipts',
    status: 'pending_review',
    contentType: 'etc_analysis',
    featured: false,
    titleEn: 'Electronic Receipt System (e-Receipt): B2C Retail & POS Integration Guide',
    titleAr: 'منظومة الإيصال الإلكتروني (e-Receipt): دليل التجزئة وربط نقاط البيع (B2C)',
    excerptEn:
      'How Egypt’s e-Receipt system extends digital tax compliance to consumer-facing retail, hospitality, healthcare, and e-commerce point-of-sale devices.',
    excerptAr:
      'كيف تمتد منظومة الإيصال الإلكتروني إلى معاملات البيع للمستهلك النهائي في التجزئة والضيافة والرعاية الصحية والتجارة الإلكترونية عبر أجهزة نقاط البيع.',
    bodyEn:
      'Operating alongside the B2B e-Invoice system under Law No. 206 of 2020 (Articles 35–37), Egypt’s Electronic Receipt (e-Receipt) system captures Business-to-Consumer (B2C) transactions in near real time directly from point-of-sale (POS) devices and e-commerce checkouts.\n\nThe rollout has proceeded through sequential ETA phases published via ministerial decisions and binding taxpayer lists on eta.gov.eg. Unlike B2B e-invoices (which require token signing per issuer ERP), B2C e-receipts authenticate through registered POS device serials and UUID-tracked receipt payloads integrated with the ETA gateway.\n\nNon-compliance with mandated rollout phases triggers statutory penalties under Article 71 of Law No. 206 of 2020.',
    bodyAr:
      'تعمل منظومة الإيصال الإلكتروني (B2C) بالتوازي مع منظومة الفاتورة الإلكترونية بموجب القانون 206 لسنة 2020 (المواد 35–37)، حيث توثق معاملات البيع للمستهلك النهائي لحظياً من أجهزة نقاط البيع (POS) ومنصات التجارة الإلكترونية.\n\nوقد نُفّذت المنظومة عبر مراحل إلزام متتابعة صادرة بقرارات وزارية وقوائم منشورة على موقع مصلحة الضرائب المصرية. وتعتمد الإيصالات الإلكترونية على تسجيل الأرقام التسلسلية لأجهزة نقاط البيع وربطها مباشرة ببوابة المصلحة مع معرف فريد لكل إيصال.\n\nويُعرّض عدم الالتزام بالمراحل الإلزامية المنشأة للغرامات المقررة بالمادة 71 من القانون 206 لسنة 2020.',
    implicationsEn:
      'Multi-branch retailers, clinics, restaurants, and online merchants must verify every active POS terminal and register return-receipt workflows as well as offline queuing rules.',
    implicationsAr:
      'ينبغي على سلاسل التجزئة والعيادات والمطاعم والمتاجر الإلكترونية التأكد من تسجيل كل جهاز نقطة بيع وإعداد دورة إيصالات المرتجعات والتعامل مع انقطاع الاتصال.',
    complianceNotesEn:
      'Confirm whether your taxpayer registration number appears on active ETA e-Receipt rollout decisions, reconcile daily Z-reports against ETA portal totals, and preserve QR-code verification on consumer receipts.',
    complianceNotesAr:
      'تحقق من إدراج رقم التسجيل الضريبي ضمن قرارات الإلزام، وطابق تقارير الإغلاق اليومية مع بيانات بوابة المصلحة، مع إظهار رمز الاستجابة السريعة (QR) على الإيصالات.',
    legislationRefEn: 'Unified Tax Procedures Law No. 206 of 2020 (Art. 35–37 & 71)',
    legislationRefAr: 'قانون الإجراءات الضريبية الموحد رقم 206 لسنة 2020 (المواد 35–37 و71)',
    sourceName: 'Egyptian Tax Authority',
    sourceUrl: 'https://www.eta.gov.eg/',
    sourcePublicationDate: '2020-10-19',
    effectiveDate: '2020-10-20',
    relatedServices: ['tax-services', 'accounting-bookkeeping', 'business-compliance'],
    relatedArticles: ['egypt-e-invoice-system-law-206-2020', 'sme-simplified-tax-regime-law-6-2025'],
    lastVerifiedAt: '2026-12-20',
    updatedAt: '2026-12-20T00:00:00.000Z',
  },
  {
    id: 'oecd-pillar-two-global-minimum-tax',
    slug: 'oecd-pillar-two-global-minimum-tax',
    category: 'international_taxation',
    status: 'pending_review',
    contentType: 'etc_analysis',
    featured: false,
    titleEn: 'OECD Pillar Two Global Minimum Tax (GloBE Rules): Key Considerations for Multinationals',
    titleAr: 'الحد الأدنى العالمي للضريبة (الركيزة الثانية لمنظمة OECD): اعتبارات رئيسية للمجموعات الدولية',
    excerptEn:
      'An overview of the OECD/G20 GloBE Model Rules establishing a 15% minimum effective tax rate for multinational groups exceeding €750 million in consolidated revenue.',
    excerptAr:
      'نظرة عامة على قواعد GloBE النموذجية لمنظمة OECD/G20 التي تقرر حدًا أدنى عالميًا للضريبة بنسبة 15% للمجموعات التي تتجاوز إيراداتها المجمعة 750 مليون يورو.',
    bodyEn:
      'The OECD/G20 Global Anti-Base Erosion (GloBE) Model Rules—known as Pillar Two—form part of the international Two-Pillar Solution addressing the tax challenges of the digitalized economy.\n\nThe framework applies to multinational enterprise (MNE) groups with annual consolidated revenues of €750 million or more in at least two of the four preceding fiscal years. It aims to ensure a minimum effective tax rate (ETR) of 15% in each jurisdiction where the group operates, implemented through mechanisms including the Income Inclusion Rule (IIR), Undertaxed Profits Rule (UTPR), and Qualified Domestic Minimum Top-up Tax (QDMTT) where adopted by jurisdictions.\n\nMultinational groups with Egyptian subsidiaries—especially those operating in free zones or enjoying tax incentives—should monitor both home-country enactment timelines and Egyptian policy developments.',
    bodyAr:
      'تشكل قواعد مكافحة تآكل الوعاء الضريبي العالمية (GloBE) — المعروفة بالركيزة الثانية — جزءاً من الحل الدولي الصادر عن منظمة التعاون الاقتصادي والتنمية ومجموعة العشرين لمعالجة تحديات الاقتصاد الرقمي.\n\nوتسري هذه القواعد على المجموعات متعددة الجنسيات التي تصل إيراداتها السنوية المجمعة إلى 750 مليون يورو فأكثر في سنتين على الأقل من السنوات الأربع السابقة، وتهدف لضمان حد أدنى فعلي للضريبة قدره 15% في كل دولة تعمل بها المجموعة عبر آليات مثل قاعدة إدراج الدخل (IIR) وقاعدة الأرباح المنخفضة الضريبة (UTPR) والضريبة التكميلية المحلية المؤهلة (QDMTT).\n\nوينبغي على المجموعات ذات الشركات التابعة في مصر — خاصة في المناطق الحرة أو المستفيدة من حوافز ضريبية — متابعة تطورات التنفيذ في دول المقرات الرئيسية وأي مستجدات تشريعية مصرية.',
    implicationsEn:
      'Even when Egypt has not enacted a domestic QDMTT, low-taxed income earned inside Egyptian free-zone entities may trigger top-up tax exposure in foreign parent jurisdictions under IIR or UTPR.',
    implicationsAr:
      'حتى في حال عدم تطبيق ضريبة تكميلية محلية، قد تخضع الأرباح ذات العبء الضريبي المنخفض للشركات التابعة في المناطق الحرة لضريبة تكميلية في دولة الشركة الأم الأجنبية.',
    complianceNotesEn:
      'Verify whether transitional CbCR Safe Harbours apply using reconciled consolidated financial statements before preparing full GloBE Information Return data sets.',
    complianceNotesAr:
      'تحقق من مدى انطباق قواعد الملاذ الآمن الانتقالية المرتبطة بتقرير كل دولة (CbCR) باستخدام قوائم مالية مجمعة ومطابقة.',
    legislationRefEn: 'OECD/G20 Inclusive Framework GloBE Model Rules (Pillar Two)',
    legislationRefAr: 'القواعد النموذجية للركيزة الثانية (GloBE) الصادرة عن OECD/G20',
    sourceName: 'OECD',
    sourceUrl: 'https://www.oecd.org/tax/beps/global-anti-base-erosion-model-rules-pillar-two.htm',
    sourcePublicationDate: '2021-12-20',
    relatedServices: ['international-tax', 'transfer-pricing', 'financial-reporting'],
    relatedArticles: [
      'transfer-pricing-documentation-local-master-cbcr-egypt',
      'oecd-transfer-pricing-guidelines-2022',
    ],
    lastVerifiedAt: '2026-12-20',
    updatedAt: '2026-12-20T00:00:00.000Z',
  },
  {
    id: 'transfer-pricing-documentation-local-master-cbcr-egypt',
    slug: 'transfer-pricing-documentation-local-master-cbcr-egypt',
    category: 'transfer_pricing',
    status: 'pending_review',
    contentType: 'etc_analysis',
    featured: true,
    titleEn: 'Transfer Pricing Documentation in Egypt: Master File, Local File & CbCR Thresholds',
    titleAr: 'توثيق تسعير المعاملات في مصر: الملف الرئيسي والمحلي وتقرير كل دولة وحدود الإعفاء',
    excerptEn:
      'Articles 12–13 of Law No. 206 of 2020 and Ministerial Decree No. 547 of 2018 enforce Egypt’s three-tier transfer pricing framework, thresholds, and percentage-based penalties.',
    excerptAr:
      'تلزم المادتان 12 و13 من القانون 206 لسنة 2020 والقرار الوزاري 547 لسنة 2018 بنظام التوثيق ثلاثي المستويات وحدود الإعفاء والغرامات النسبية.',
    bodyEn:
      'Egypt’s transfer pricing framework aligns with OECD BEPS Action 13 and is anchored in Article 30 of Income Tax Law No. 91 of 2005, Ministerial Decree No. 547 of 2018 (Egyptian Transfer Pricing Guidelines), and Articles 12 and 13 of Unified Tax Procedures Law No. 206 of 2020.\n\nEligible taxpayers engaged in related-party transactions must maintain three tiers of documentation: the Master File (group-level overview and policies), the Local File (entity-specific transactions and benchmarking), and the Country-by-Country Report (CbCR) for large multinational groups.\n\nFollowing progressive ministerial threshold updates (EGP 8 million → EGP 15 million → EGP 30 million), taxpayers whose aggregate annual related-party transactions do not exceed EGP 30 million are exempt from filing the Master File and Local File—though they remain bound by the Arm’s Length Principle and tax-return disclosure duties. CbCR thresholds stand at EGP 3 billion in consolidated annual revenue for Egyptian-parented groups (and €750 million globally for foreign-parented MNEs).\n\nUnder Article 13 of Law No. 206 of 2020, statutory penalties apply: 1% of undisclosed related-party transactions in the tax return, 3% for failure to submit required Local/Master Files, and 2% for CbCR non-compliance.',
    bodyAr:
      'يتوافق إطار تسعير المعاملات في مصر مع المعيار الثالث عشر من مشروع BEPS لمنظمة OECD، ويستند إلى المادة 30 من قانون ضريبة الدخل 91 لسنة 2005، والقرار الوزاري 547 لسنة 2018 (الدليل المصري لتسعير المعاملات)، والمادتين 12 و13 من قانون الإجراءات الضريبية الموحد 206 لسنة 2020.\n\nويتكون التوثيق الإلزامي من ثلاثة مستويات: الملف الرئيسي (نظرة شاملة على المجموعة وسياساتها)، والملف المحلي (تحليل معاملات الكيان المصري ودراسات المقارنة المرجعية)، وتقرير كل دولة على حدة (CbCR) للمجموعات الكبرى.\n\nوبعد رفع حد الإعفاء تدريجياً (من 8 ملايين إلى 15 مليوناً ثم 30 مليون جنيه)، تُعفى المنشآت التي لا تتجاوز معاملاتها السنوية المجمعة مع الأطراف المرتبطة 30 مليون جنيه من تقديم الملف المحلي والرئيسي، مع بقاء الالتزام بمبدأ السعر المحايد والإفصاح في الإقرار الضريبي. ويبلغ حد CbCR نحو 3 مليارات جنيه للمجموعات المصرية (و750 مليون يورو عالمياً للمجموعات الأجنبية).\n\nوتُطبق بموجب المادة 13 غرامات نسبية: 1% عن عدم الإفصاح بالإقرار، و3% عن عدم تقديم الملف المحلي أو الرئيسي، و2% عن عدم تقديم CbCR أو إخطاره.',
    implicationsEn:
      'Because penalties are calculated as percentages of gross transaction volume (not merely unpaid tax), even loss-making subsidiaries face material exposure if disclosure or filing deadlines are missed.',
    implicationsAr:
      'نظراً لاحتساب الغرامات كنسبة من إجمالي قيمة المعاملات وليس الضريبة المستحقة فقط، قد تتعرض الشركات ذات الخسائر لمخاطر مالية جسيمة عند الإغفال عن الإفصاح أو التقديم.',
    complianceNotesEn:
      'Verify related-party definitions, track combined revenues and expenses on a gross basis against the EGP 30 million threshold, and retain contemporaneous intercompany agreements.',
    complianceNotesAr:
      'تحقق من تعريف الأطراف المرتبطة، واحتسب إجمالي الإيرادات والمصروفات معاً لمقارنتها بحد 30 مليون جنيه، واحتفظ بالعقود الموقعة بين الشركات.',
    legislationRefEn: 'Law No. 91 of 2005 (Art. 30); Law No. 206 of 2020 (Art. 12–13); Ministerial Decree No. 547 of 2018',
    legislationRefAr: 'قانون 91 لسنة 2005 (مادة 30)؛ قانون 206 لسنة 2020 (مادة 12–13)؛ القرار الوزاري 547 لسنة 2018',
    sourceName: 'Egyptian Tax Authority / OECD BEPS Action 13',
    sourceUrl: 'https://www.oecd.org/tax/beps/beps-actions/action13/',
    sourcePublicationDate: '2020-10-19',
    additionalSources: [
      { name: 'Egyptian Tax Authority', url: 'https://www.eta.gov.eg/', publicationDate: '2018-10-24' },
    ],
    relatedServices: ['transfer-pricing', 'international-tax'],
    relatedArticles: [
      'oecd-transfer-pricing-guidelines-2022',
      'oecd-pillar-two-global-minimum-tax',
    ],
    lastVerifiedAt: '2026-12-20',
    updatedAt: '2026-12-20T00:00:00.000Z',
  },
  {
    id: 'oecd-transfer-pricing-guidelines-2022',
    slug: 'oecd-transfer-pricing-guidelines-2022',
    category: 'transfer_pricing',
    status: 'pending_review',
    contentType: 'etc_analysis',
    featured: false,
    titleEn: 'OECD Transfer Pricing Guidelines (2022 Edition): Practical Takeaways for Benchmarking',
    titleAr: 'إرشادات تسعير المعاملات لمنظمة OECD (إصدار 2022): تطبيقات عملية لدراسات المقارنة',
    excerptEn:
      'How the 2022 consolidated OECD Guidelines frame financial transactions, hard-to-value intangibles, profit splits, and arm’s length comparability.',
    excerptAr:
      'كيف تعالج النسخة الموحدة لعام 2022 من إرشادات OECD المعاملات المالية والأصول غير الملموسة صعبة التقييم وطريقة تقسيم الأرباح والمقارنة المرجعية.',
    bodyEn:
      'The 2022 Edition of the OECD Transfer Pricing Guidelines for Multinational Enterprises and Tax Administrations consolidates major post-BEPS technical guidance governing the arm’s length principle.\n\nKey updates incorporated into the 2022 text include revised guidance on the Transactional Profit Split Method, the approach to Hard-to-Value Intangibles (HTVI), and Chapter X covering transfer pricing aspects of financial transactions—such as intra-group loans, cash pooling, hedging, and financial guarantees.\n\nEgyptian tax practice under the Egyptian Transfer Pricing Guidelines (ETPG) regularly references OECD methodology when evaluating CUP, Resale Price, Cost Plus, TNMM, and Profit Split studies.',
    bodyAr:
      'توحد نسخة عام 2022 من إرشادات تسعير المعاملات الصادرة عن منظمة OECD الأطر الفنية المحدثة لتطبيق مبدأ السعر المحايد بين المنشآت المرتبطة.\n\nوتشمل أبرز التحديثات المدمجة إرشادات طريقة تقسيم الأرباح، ومنهجية الأصول غير الملموسة صعبة التقييم (HTVI)، والفصل العاشر الخاص بالمعاملات المالية بين شركات المجموعة مثل القروض البينية وتجميع السيولة والضمانات المالية.\n\nوتستند الممارسة المصرية في الدليل المصري لتسعير المعاملات إلى المنهجيات الرسمية من OECD عند تقييم دراسات السعر المقارن وسعر إعادة البيع والتكلفة المضافة وصافي هامش المعاملة وتقسيم الأرباح.',
    implicationsEn:
      'Intercompany financing and management-fee charges should be supported by formal economic rationale, benefit tests, and creditworthiness benchmarking rather than ad-hoc markups.',
    implicationsAr:
      'يجب تدعيم التمويل البيني وأتعاب الإدارة بدراسات اقتصادية واختبارات منفعة وتقييم الجدارة الائتمانية بدلاً من النسب التقديرية غير المؤيدة بمستندات.',
    complianceNotesEn:
      'Document functional, asset, and risk (FAR) profiles accurately and refresh comparable-company benchmark searches periodically.',
    complianceNotesAr:
      'وثّق بدقة تحليل الوظائف والأصول والمخاطر (FAR) وحدّث دراسات الشركات المقارنة بصفة دورية.',
    legislationRefEn: 'OECD Transfer Pricing Guidelines (2022 Edition)',
    legislationRefAr: 'إرشادات تسعير المعاملات لمنظمة OECD (إصدار 2022)',
    sourceName: 'OECD',
    sourceUrl:
      'https://www.oecd.org/tax/transfer-pricing/oecd-transfer-pricing-guidelines-for-multinational-enterprises-and-tax-administrations-20769717.htm',
    sourcePublicationDate: '2022-01-20',
    relatedServices: ['transfer-pricing', 'business-valuation'],
    relatedArticles: [
      'transfer-pricing-documentation-local-master-cbcr-egypt',
      'oecd-pillar-two-global-minimum-tax',
    ],
    lastVerifiedAt: '2026-12-20',
    updatedAt: '2026-12-20T00:00:00.000Z',
  },
  {
    id: 'egypt-double-taxation-treaties-application',
    slug: 'egypt-double-taxation-treaties-application',
    category: 'double_taxation_treaties',
    status: 'pending_review',
    contentType: 'etc_analysis',
    featured: false,
    titleEn: 'Applying Double Taxation Treaties in Egypt: Residency Certificates & Refund Procedures',
    titleAr: 'تطبيق اتفاقيات تجنب الازدواج الضريبي في مصر: شهادات الإقامة وإجراءات الاسترداد',
    excerptEn:
      'How bilateral tax treaties interact with domestic 20% withholding tax on cross-border payments and why formal ETA refund documentation is critical.',
    excerptAr:
      'كيف تتفاعل الاتفاقيات الثنائية مع ضريبة الخصم من المنبع البالغة 20% وأهمية استيفاء مستندات الاسترداد لدى مصلحة الضرائب المصرية.',
    bodyEn:
      'Egypt maintains an extensive network of bilateral Double Taxation Treaties (DTTs) as well as multilateral international tax instruments accessible through the Egyptian Tax Authority’s International Taxation portal.\n\nIn practice, claiming reduced treaty withholding tax rates or exemptions on cross-border interest, royalties, or service fees is not automatic at the point of payment. Under established administrative practice, Egyptian payers typically withhold tax at the statutory domestic rate (often 20% under Article 56 of Law No. 91 of 2005), after which the non-resident recipient may submit a formal refund claim.\n\nSupporting dossiers normally require a duly authenticated tax residency certificate, proof of beneficial ownership, the underlying agreement, payment evidence, and required statutory declarations.',
    bodyAr:
      'تتمتع مصر بشبكة واسعة من اتفاقيات تجنب الازدواج الضريبي الثنائية بالإضافة إلى الأطر متعددة الأطراف المنشورة عبر بوابة الضرائب الدولية بمصلحة الضرائب المصرية.\n\nوعمليًا، لا يُطبَّق الإعفاء أو السعر المخفض بموجب الاتفاقية تلقائيًا عند السداد في جميع الحالات، إذ جرى العمل إداريًا على استقطاع الضريبة بالسعر المحلي (غالبًا 20% وفق المادة 56 من القانون 91 لسنة 2005) ثم تقدم المستفيد غير المقيم بطلب استرداد رسمي.\n\nويتطلب ملف الاسترداد عادةً شهادة إقامة ضريبية مصدّقة رسميًا، وإقرار المالك المستفيد، والعقد المبرم، ومستندات التحويل البنكي والإقرارات التنظيمية اللازمة.',
    implicationsEn:
      'Cross-border contracts should specify explicitly who bears Egyptian withholding tax (gross-up clauses) and obligate the foreign supplier to supply timely tax residency certificates.',
    implicationsAr:
      'يجب أن تحدد العقود الدولية بوضوح الطرف المتحمل لضريبة الخصم من المنبع مع إلزام المورد الأجنبي بتقديم شهادة الإقامة الضريبية في المواعيد المناسبة.',
    complianceNotesEn:
      'Review specific bilateral treaty texts on eta.gov.eg—including any modifications under the Multilateral Instrument (MLI) and principal purpose tests (PPT).',
    complianceNotesAr:
      'راجع نص الاتفاقية الثنائية المختصة على موقع مصلحة الضرائب المصرية مع التحقق من تعديلات الاتفاقية متعددة الأطراف (MLI) واختبار الغرض الرئيسي.',
    legislationRefEn: 'Bilateral DTTs; Income Tax Law No. 91 of 2005 (Art. 56); ETA International Tax Portal',
    legislationRefAr: 'اتفاقيات تجنب الازدواج الضريبي الثنائية؛ القانون 91 لسنة 2005 (مادة 56)',
    sourceName: 'Egyptian Tax Authority',
    sourceUrl: 'https://www.eta.gov.eg/',
    relatedServices: ['international-tax', 'corporate-legal'],
    relatedArticles: [
      'cross-border-withholding-tax-article-56',
      'oecd-pillar-two-global-minimum-tax',
    ],
    lastVerifiedAt: '2026-12-20',
    updatedAt: '2026-12-20T00:00:00.000Z',
  },
  {
    id: 'sme-simplified-tax-regime-law-6-2025',
    slug: 'sme-simplified-tax-regime-law-6-2025',
    category: 'tax_compliance',
    status: 'pending_review',
    contentType: 'official_update',
    featured: false,
    titleEn: 'Simplified Tax Regime for SMEs (Law No. 6 of 2025): Turnover ≤ EGP 20 Million',
    titleAr: 'النظام الضريبي المبسط للمشروعات الصغيرة والمتوسطة (قانون 6 لسنة 2025)',
    excerptEn:
      'Eligibility, 0.4%–1.5% flat turnover tax rates, exemptions from stamp duty and dividend tax, simplified bookkeeping, and five-year audit protection under Law No. 6 of 2025.',
    excerptAr:
      'شروط الانضمام ونسب الضريبة القطعية من 0.4% إلى 1.5% والإعفاءات من الدمغة وتوزيعات الأرباح والدفاتر المبسطة والحماية من الفحص لمدة 5 سنوات.',
    bodyEn:
      'Law No. 6 of 2025 (published in the Official Gazette on February 12, 2025) introduces an optional simplified tax regime for eligible commercial, industrial, and professional businesses with annual turnover not exceeding EGP 20 million.\n\nEligible entities pay a flat tax calculated on annual turnover—ranging from 0.4% at the lowest tiers up to 1.5% approaching the EGP 20 million threshold—rather than undergoing traditional net-profit expense audits.\n\nCore statutory incentives include exemption from stamp duties and registration fees on incorporation and credit documents, exemption from capital gains tax on fixed-asset disposals, dividend distribution tax, and advance payment/withholding regimes, simplified bookkeeping obligations, annual income tax returns, quarterly VAT returns, and protection from routine tax audits for five years from joining (subject to compliance conditions, including e-invoicing/e-receipt integration).',
    bodyAr:
      'يستحدث القانون رقم 6 لسنة 2025 (المنشور بالجريدة الرسمية في 12 فبراير 2025) نظاماً ضريبياً مبسطاً اختيارياً للمشروعات التجارية والصناعية والمهنية التي لا يتجاوز حجم أعمالها السنوي 20 مليون جنيه مصري.\n\nتُحسب الضريبة بنسبة قطعية على حجم الأعمال السنوي تتراوح بين 0.4% للشرائح الدنيا وحتى 1.5% قرب سقف 20 مليون جنيه، بدلاً من الفحص المعقد لصافي الأرباح والمصروفات.\n\nوتشمل أبرز المزايا: الإعفاء من ضريبة الدمغة ورسوم التوثيق والتسجيل عند التأسيس وعقود التمويل، والإعفاء من ضريبة الأرباح الرأسمالية على الأصول الثابتة وتوزيعات الأرباح ونظام الدفعات المقدمة والخصم والتحصيل، إلى جانب التزامات دفاتر مبسطة وإقرار سنوي لضريبة الدخل وربع سنوي للقيمة المضافة، وعدم خضوع المشروع للفحص لمدة 5 سنوات من تاريخ الانضمام شريطة الالتزام بمنظومتي الفاتورة أو الإيصال الإلكتروني.',
    implicationsEn:
      'Low-margin traders should model whether a flat turnover tax exceeds 22.5% of net profit before opting into Law No. 6 of 2025, whereas high-margin service firms often benefit significantly from simplified compliance.',
    implicationsAr:
      'ينبغي للمنشآت ذات هوامش الربح المنخفضة مقارنة قيمة الضريبة على رقم الأعمال بضريبة 22.5% على صافي الربح قبل الانضمام، بينما تستفيد غالباً الأنشطة ذات الهوامش المرتفعة من التبسيط.',
    complianceNotesEn:
      'Verify exact revenue-tier cutoffs in the published statute and confirm e-invoice/e-receipt readiness to preserve the five-year audit safeguard.',
    complianceNotesAr:
      'تحقق من حدود الشرائح بدقة في نص القانون المنشور، وتأكد من جاهزية الفاتورة أو الإيصال الإلكتروني للحفاظ على ميزة عدم الفحص لمدة 5 سنوات.',
    legislationRefEn: 'Law No. 6 of 2025 (Official Gazette Issue No. 6 Supplement, Feb 12, 2025)',
    legislationRefAr: 'القانون رقم 6 لسنة 2025 (الجريدة الرسمية، العدد 6 مكرر، 12 فبراير 2025)',
    sourceName: 'Egyptian Tax Authority',
    sourceUrl: 'https://www.eta.gov.eg/',
    sourcePublicationDate: '2025-02-12',
    effectiveDate: '2025-02-13',
    relatedServices: ['tax-services', 'accounting-bookkeeping', 'company-formation'],
    relatedArticles: [
      'egypt-first-tax-facilitation-package-laws-5-6-7-2025',
      'tax-obligations-new-companies-egypt',
    ],
    lastVerifiedAt: '2026-12-20',
    updatedAt: '2026-12-20T00:00:00.000Z',
  },
  {
    id: 'tax-obligations-new-companies-egypt',
    slug: 'tax-obligations-new-companies-egypt',
    category: 'tax_compliance',
    status: 'pending_review',
    contentType: 'etc_analysis',
    featured: false,
    titleEn: 'Tax Obligations for Newly Established Companies in Egypt (Including Temporary Tax Cards)',
    titleAr: 'الالتزامات الضريبية للشركات حديثة التأسيس في مصر (شاملاً البطاقة الضريبية المؤقتة)',
    excerptEn:
      'Essential first-year tax compliance steps for newly formed Egyptian entities: tax registration, temporary tax cards under Law No. 150 of 2026, payroll, VAT, and e-invoicing.',
    excerptAr:
      'الخطوات الأساسية للامتثال الضريبي خلال السنة الأولى لتأسيس الشركات في مصر، شاملاً البطاقة الضريبية المؤقتة بالقانون 150 لسنة 2026.',
    bodyEn:
      'Every newly incorporated commercial, industrial, or professional entity in Egypt must register with the Egyptian Tax Authority upon establishment and obtain a Tax Registration Number / Tax Card regardless of turnover level.\n\nLaw No. 150 of 2026 introduced an eight-month temporary tax card mechanism under the Unified Tax Procedures framework to help businesses complete licensing and pre-operational setup before receiving a standard multi-year tax card.\n\nKey launch obligations include activating the ETA electronic portal account, enrolling in the e-Invoice (B2B) or e-Receipt (B2C) platform, assessing mandatory VAT registration (from pound one for importers/exporters/schedule activities, or EGP 500,000 turnover otherwise), onboarding payroll tax withholding for employees, and maintaining statutory accounting records.',
    bodyAr:
      'تلتزم كل شركة جديدة تمارس نشاطاً تجارياً أو صناعياً أو مهنياً في مصر بالتسجيل لدى مصلحة الضرائب والحصول على رقم تسجيل ضريبي وبطاقة ضريبية فور التأسيس بغض النظر عن حجم الإيرادات.\n\nوقد استحدث القانون رقم 150 لسنة 2026 آلية البطاقة الضريبية المؤقتة لمدة 8 أشهر لتيسير استكمال إجراءات التراخيص والتأسيس قبل إصدار البطاقة الدائمة.\n\nوتشمل التزامات البداية تفعيل حساب البوابة الإلكترونية، والانضمام لمنظومة الفاتورة الإلكترونية (B2B) أو الإيصال الإلكتروني (B2C)، وتقييم مدى إلزامية التسجيل في القيمة المضافة، وإعداد ملف ضريبة المرتبات للموظفين، وإمساك الدفاتر المحاسبية النظامية.',
    implicationsEn:
      'Early compliance prevents compounding late-filing penalties and protects the company’s ability to deduct startup operating expenses and recover eligible input VAT.',
    implicationsAr:
      'يقي الامتثال المبكر الشركة من تراكم غرامات التأخير ويحمي حقها في خصم مصروفات التشغيل الأولى واسترداد ضريبة المدخلات المؤهلة.',
    complianceNotesEn:
      'Complete tax registration concurrently with commercial register issuance, open dedicated corporate bank accounts, and align social insurance establishment files with payroll declarations.',
    complianceNotesAr:
      'نسّق بين استخراج السجل التجاري والبطاقة الضريبية، وافتح الحساب البنكي باسم الشركة، وطابق بيانات ملف التأمينات الاجتماعية مع إقرارات المرتبات.',
    legislationRefEn: 'Law No. 91 of 2005; Law No. 206 of 2020; Law No. 150 of 2026',
    legislationRefAr: 'القانون 91 لسنة 2005؛ القانون 206 لسنة 2020؛ القانون 150 لسنة 2026',
    sourceName: 'Egyptian Tax Authority',
    sourceUrl: 'https://www.eta.gov.eg/',
    relatedServices: ['company-formation', 'tax-services', 'social-insurance'],
    relatedArticles: [
      'sme-simplified-tax-regime-law-6-2025',
      'egypt-vat-law-67-2016-registration-threshold',
    ],
    lastVerifiedAt: '2026-12-20',
    updatedAt: '2026-12-20T00:00:00.000Z',
  },
  {
    id: 'tax-documentation-requirements-egypt',
    slug: 'tax-documentation-requirements-egypt',
    category: 'tax_compliance',
    status: 'pending_review',
    contentType: 'etc_analysis',
    featured: false,
    titleEn: 'Tax Documentation & Record-Keeping Requirements in Egypt',
    titleAr: 'متطلبات التوثيق وإمساك الدفاتر والسجلات الضريبية في مصر',
    excerptEn:
      'Maintaining defensible accounting journals, electronic tax invoices, contracts, payroll registers, and transfer pricing support under Egypt’s unified procedural framework.',
    excerptAr:
      'قواعد حفظ الدفاتر المحاسبية النظامية والفواتير الإلكترونية والعقود وسجلات الأجور ومستندات تسعير المعاملات وفق إطار الإجراءات الموحدة.',
    bodyEn:
      'Sound tax compliance rests on structured, contemporaneous documentation capable of withstanding inspection by the Egyptian Tax Authority.\n\nUnder the Unified Tax Procedures Law No. 206 of 2020 and Income Tax Law No. 91 of 2005, taxpayers must maintain consistent general ledgers, journals, trial balances, inventory records, sales/purchase registers, electronic invoices/receipts, bank reconciliations, executed contracts, payroll reconciliations, and supporting withholding certificates.\n\nWhere companies engage in cross-border or related-party transactions, documentation must also cover transfer pricing disclosures and—if exceeding applicable thresholds—Master File, Local File, and CbCR packages.',
    bodyAr:
      'يقوم الامتثال الضريبي السليم على توثيق منتظم ومكتمل يدعم موقف المنشأة عند الفحص لدى مصلحة الضرائب المصرية.\n\nوبموجب قانون الإجراءات الضريبية الموحد رقم 206 لسنة 2020 وقانون ضريبة الدخل رقم 91 لسنة 2005، يتعين الاحتفاظ بالدفاتر اليومية ودفاتر الأستاذ وموازين المراجعة وسجلات المخزون والمشتريات والمبيعات والفواتير والإيصالات الإلكترونية والتسويات البنكية والعقود وسجلات المرتبات وإشعارات الخصم والتحصيل.\n\nوفي حال وجود معاملات دولية أو مع أطراف مرتبطة، يمتد التوثيق ليشمل الإفصاحات والملف الرئيسي والمحلي وتقرير كل دولة عند تجاوز الحدود المقررة.',
    implicationsEn:
      'Disorganized or incomplete source documentation frequently turns defensible commercial deductions into disallowed tax adjustments during audits.',
    implicationsAr:
      'يؤدي نقص أو عدم انتظام المستندات المؤيدة غالباً إلى استبعاد مصروفات قائمة ومؤيدة وإجراء فروق فحص ضريبي كان يمكن تفاديها.',
    complianceNotesEn:
      'Back up electronic invoice UUID logs, retain signed supplier contracts, and reconcile VAT returns, WHT forms, and annual financial statements monthly.',
    complianceNotesAr:
      'احتفظ بنسخ احتياطية من سجلات الفواتير الإلكترونية والعقود الموقعة، وأجرِ مطابقة شهرية بين إقرارات القيمة المضافة والخصم والقوائم المالية.',
    legislationRefEn: 'Unified Tax Procedures Law No. 206 of 2020; Law No. 150 of 2026',
    legislationRefAr: 'قانون الإجراءات الضريبية الموحد 206 لسنة 2020؛ القانون 150 لسنة 2026',
    sourceName: 'Egyptian Tax Authority',
    sourceUrl: 'https://www.eta.gov.eg/',
    relatedServices: ['accounting-bookkeeping', 'business-compliance', 'tax-services'],
    relatedArticles: [
      'egypt-e-invoice-system-law-206-2020',
      'tax-audit-preparation-checklist-egypt',
    ],
    lastVerifiedAt: '2026-12-20',
    updatedAt: '2026-12-20T00:00:00.000Z',
  },
  {
    id: 'tax-audit-preparation-checklist-egypt',
    slug: 'tax-audit-preparation-checklist-egypt',
    category: 'tax_audits_disputes',
    status: 'pending_review',
    contentType: 'etc_analysis',
    featured: false,
    titleEn: 'Preparing for an Egyptian Tax Audit: Readiness, Reconciliation & Defense Strategy',
    titleAr: 'الاستعداد للفحص الضريبي في مصر: الجاهزية والمطابقات واستراتيجية الدفاع',
    excerptEn:
      'Practical steps corporate finance teams should execute before and during an ETA audit to minimize disallowed adjustments and procedural disputes.',
    excerptAr:
      'خطوات عملية لفرق المالية قبل وأثناء الفحص الضريبي لتقليل الفروق غير المبررة وتفادي النزاعات الإجرائية.',
    bodyEn:
      'When the Egyptian Tax Authority initiates a tax inspection (for Corporate Income Tax, VAT, Payroll, Stamp Duty, or Withholding Tax), readiness begins well before formal notification.\n\nA disciplined pre-audit review reconciles audited financial statements against submitted tax returns, VAT monthly declarations, quarterly WHT statements, social insurance Form 2 records, and ETA e-Invoice/e-Receipt portal summaries. Any variance—such as timing differences, credit notes, export documentation, or FX translations—should be mapped and evidenced in advance.\n\nDuring the audit, maintain a single controlled document log tracking every file requested by and delivered to the inspector, and document all legal objections clearly within statutory deadlines.',
    bodyAr:
      'تبدأ الجاهزية للفحص الضريبي لدى مصلحة الضرائب المصرية (سواء لضريبة الدخل أو القيمة المضافة أو المرتبات أو الدمغة أو الخصم) قبل وصول إخطار الفحص بوقت كافٍ.\n\nوتتضمن المراجعة المسبقة مطابقة القوائم المالية الرسمية مع الإقرارات الضريبية المقدمة، وإقرارات القيمة المضافة الشهرية، ونماذج الخصم ربع السنوية، واستمارة 2 تأمينات، وإجماليات بوابة الفاتورة والإيصال الإلكتروني، وتوثيق أي فروق توقيت أو إشعارات خصم أو مستندات تصدير.\n\nوأثناء الفحص، يُنصح بإمساك سجل موحد لضبط المستندات المطلوبة والمسلَّمة للمأمور، وتدوين كافة الاعتراضات القانونية بدقة خلال المواعيد النظامية.',
    implicationsEn:
      'Responding with reconciled schedules reduces estimated assessments and positions the taxpayer strongly if unresolved issues proceed to Internal Committees or Appeal Committees.',
    implicationsAr:
      'يسهم تقديم مطابقات منظمة ومؤيدة في تقليص التقديرات الجزافية وتقوية المركز القانوني للممول أمام اللجان الداخلية ولجان الطعن.',
    complianceNotesEn:
      'Observe statutory objection timelines strictly—missing an objection deadline can render an assessment final regardless of underlying technical merits.',
    complianceNotesAr:
      'التزم بدقة بالمواعيد القانونية للطعن، حيث قد يؤدي تجاوزها إلى صيرورة الربط نهائياً بغض النظر عن صحة الأساس الفني.',
    legislationRefEn: 'Unified Tax Procedures Law No. 206 of 2020',
    legislationRefAr: 'قانون الإجراءات الضريبية الموحد رقم 206 لسنة 2020',
    sourceName: 'Egyptian Tax Authority',
    sourceUrl: 'https://www.eta.gov.eg/',
    relatedServices: ['tax-services', 'audit-assurance'],
    relatedArticles: [
      'tax-dispute-settlement-procedures-egypt',
      'tax-documentation-requirements-egypt',
    ],
    lastVerifiedAt: '2026-12-20',
    updatedAt: '2026-12-20T00:00:00.000Z',
  },
  {
    id: 'tax-dispute-settlement-procedures-egypt',
    slug: 'tax-dispute-settlement-procedures-egypt',
    category: 'tax_audits_disputes',
    status: 'source_verification_required',
    contentType: 'official_update',
    featured: false,
    titleEn: 'Tax Dispute Settlement Frameworks in Egypt (Law No. 5 of 2025 & Law No. 152 of 2026)',
    titleAr: 'أطر تسوية المنازعات الضريبية في مصر (القانون 5 لسنة 2025 والقانون 152 لسنة 2026)',
    excerptEn:
      'Law No. 152 of 2026 extended the tax dispute resolution application window through December 31, 2026, building on the facilitation framework of Law No. 5 of 2025.',
    excerptAr:
      'مد القانون رقم 152 لسنة 2026 مهلة تقديم طلبات إنهاء المنازعات الضريبية حتى 31 ديسمبر 2026 استكمالاً لإطار التيسير الذي أرساه القانون 5 لسنة 2025.',
    bodyEn:
      'Egypt provides statutory pathways to resolve open tax disputes before prolonged litigation, including Internal Committees, Appeal Committees, and special Tax Dispute Resolution Committees.\n\nLaw No. 5 of 2025 (effective February 13, 2025) introduced structured regularization pathways for legacy pre-2020 disputed files and penalty relief where principal tax balances were settled under statutory terms. Subsequently, Law No. 152 of 2026 (part of the Second Tax Package published July 28, 2026) extended the application window for the tax dispute resolution regime through December 31, 2026.\n\nEach open dispute should be evaluated individually to compare estimated settlement cost, interest/penalty waivers, and litigation exposure.',
    bodyAr:
      'يتيح التشريع المصري مسارات منظمة لإنهاء المنازعات الضريبية دون اللجوء لإجراءات تقاضٍ مطولة، تشمل اللجان الداخلية ولجان الطعن ولجان إنهاء المنازعات الضريبية.\n\nوقد استحدث القانون رقم 5 لسنة 2025 (الساري اعتباراً من 13 فبراير 2025) آليات تسوية للملفات القديمة السابقة على عام 2020 مع تيسيرات في مقابل التأخير عند سداد أصل الضريبة وفق الضوابط المقررة. وبعد ذلك، مدّ القانون رقم 152 لسنة 2026 (ضمن الحزمة الضريبية الثانية المنشورة في 28 يوليو 2026) مهلة تلقي طلبات إنهاء المنازعات حتى 31 ديسمبر 2026.\n\nوينبغي دراسة كل نزاع على حدة للمقارنة بين تكلفة التسوية وإعفاءات الفوائد ومخاطر الاستمرار في التقاضي.',
    implicationsEn:
      'With December 31, 2026 as the statutory window end under Law No. 152 of 2026, companies holding pending committee or court disputes should assess eligibility promptly.',
    implicationsAr:
      'مع انتهاء المهلة النظامية المقررة بالقانون 152 لسنة 2026 في 31 ديسمبر 2026، ينبغي للشركات ذات النزاعات القائمة تقييم موقفها سريعاً قبل انقضاء المدة.',
    complianceNotesEn:
      'Source Verification Flag: Confirm whether any subsequent ministerial or parliamentary extension applies beyond December 31, 2026 on eta.gov.eg.',
    complianceNotesAr:
      'ملاحظة تحقق: يلزم التحقق عبر بوابة مصلحة الضرائب مما إذا صدر أي تمديد تشريعي لاحق لما بعد 31 ديسمبر 2026.',
    legislationRefEn: 'Law No. 5 of 2025 & Law No. 152 of 2026',
    legislationRefAr: 'القانون رقم 5 لسنة 2025 والقانون رقم 152 لسنة 2026',
    sourceName: 'Egyptian Tax Authority / Ministry of Finance',
    sourceUrl: 'https://www.eta.gov.eg/',
    sourcePublicationDate: '2026-07-28',
    effectiveDate: '2026-07-29',
    needsAmendmentReview: true,
    reviewFlagReason: 'Time-sensitive statutory application window ending 2026-12-31 requires active post-deadline verification.',
    relatedServices: ['tax-services', 'corporate-legal'],
    relatedArticles: [
      'egypt-second-tax-package-laws-148-155-2026',
      'tax-audit-preparation-checklist-egypt',
    ],
    lastVerifiedAt: '2026-12-20',
    updatedAt: '2026-12-20T00:00:00.000Z',
  },
  {
    id: 'egypt-payroll-tax-brackets-law-7-2024',
    slug: 'egypt-payroll-tax-brackets-law-7-2024',
    category: 'payroll_withholding',
    status: 'pending_review',
    contentType: 'official_update',
    featured: false,
    titleEn: 'Egyptian Payroll Tax Brackets & Personal Exemption Under Law No. 7 of 2024',
    titleAr: 'شرائح ضريبة المرتبات والإعفاء الشخصي في مصر وفق القانون رقم 7 لسنة 2024',
    excerptEn:
      'Breakdown of the EGP 20,000 annual personal exemption, progressive 0%–27.5% salary brackets, and the falling-bracket phase-out rule under Articles 8 and 13 of Law No. 91 of 2005.',
    excerptAr:
      'تفصيل الإعفاء الشخصي السنوي البالغ 20,000 جنيه وشرائح الضريبة التصاعدية من 0% إلى 27.5% وقواعد تناقص الشرائح الدنيا وفق المادتين 8 و13 من القانون 91 لسنة 2005.',
    bodyEn:
      'Law No. 7 of 2024 amended Articles 8 and 13 of Egypt’s Income Tax Law No. 91 of 2005 (effective March 2024 for payroll taxes).\n\nUnder Article 13, Item 1, the annual personal exemption for employment income stands at EGP 20,000 per year (deducted alongside allowable employee social insurance contributions prior to applying brackets).\n\nUnder Article 8, net annual taxable income is taxed progressively:\n• EGP 1 – 40,000: 0%\n• Over EGP 40,000 – 55,000: 10%\n• Over EGP 55,000 – 70,000: 15%\n• Over EGP 70,000 – 200,000: 20%\n• Over EGP 200,000 – 400,000: 22.5%\n• Over EGP 400,000 – 1,200,000: 25%\n• Over EGP 1,200,000: 27.5%\n\nA progressive falling-bracket phase-out applies to higher earners exceeding EGP 600,000 annually, progressively removing lower bands until income above EGP 1,200,000 is taxed starting straight from 25% on the first EGP 1,200,000 and 27.5% on any excess.',
    bodyAr:
      'عدّل القانون رقم 7 لسنة 2024 المادتين 8 و13 من قانون الضريبة على الدخل رقم 91 لسنة 2005 اعتباراً من مارس 2024 لضريبة المرتبات.\n\nوبموجب المادة 13 (بند 1)، يبلغ الإعفاء الشخصي السنوي 20,000 جنيه مصري (يُخصم مع اشتراكات التأمينات الاجتماعية للموظف قبل تطبيق الشرائح).\n\nوتطبق المادة 8 الشرائح التصاعدية التالية على صافي الدخل السنوي:\n• من 1 إلى 40,000 جنيه: 0%\n• أكثر من 40,000 حتى 55,000 جنيه: 10%\n• أكثر من 55,000 حتى 70,000 جنيه: 15%\n• أكثر من 70,000 حتى 200,000 جنيه: 20%\n• أكثر من 200,000 حتى 400,000 جنيه: 22.5%\n• أكثر من 400,000 حتى 1,200,000 جنيه: 25%\n• أكثر من 1,200,000 جنيه: 27.5%\n\nكما تُطبق قاعدة تناقص الشرائح الدنيا عند تجاوز صافي الدخل السنوي 600,000 جنيه وصولاً إلى إخضاع أول 1,200,000 جنيه بنسبة 25% وما زاد على ذلك بنسبة 27.5% لمن يتجاوز دخلهم 1,200,000 جنيه.',
    implicationsEn:
      'HR and payroll teams must configure annualization, bonus spikes, and phase-out cutoffs carefully inside payroll engines to match annual tax reconciliation filings.',
    implicationsAr:
      'يجب على فرق الموارد البشرية والمرتبات ضبط المعالجة السنوية والمكافآت الاستثنائية وحدود تناقص الشرائح داخل أنظمة الرواتب لتتطابق مع التسوية السنوية.',
    complianceNotesEn:
      'Round annual net taxable income down to the nearest lower EGP 10 as instructed, and reconcile monthly payroll remittances with Egyptian social insurance declarations.',
    complianceNotesAr:
      'يُقرّب صافي الإيراد السنوي الخاضع لأقرب عشرة جنيهات أقل وفق القواعد الرسمية، مع مطابقة التوريدات الشهرية بملف التأمينات الاجتماعية.',
    legislationRefEn: 'Law No. 91 of 2005 (Art. 8 & 13) as amended by Law No. 7 of 2024',
    legislationRefAr: 'قانون 91 لسنة 2005 (مادة 8 و13) المعدّل بالقانون رقم 7 لسنة 2024',
    sourceName: 'Egyptian Tax Authority',
    sourceUrl: 'https://www.eta.gov.eg/',
    sourcePublicationDate: '2024-02-21',
    effectiveDate: '2024-03-01',
    relatedServices: ['workforce-personnel', 'social-insurance', 'tax-services'],
    relatedArticles: [
      'cross-border-withholding-tax-article-56',
      'tax-documentation-requirements-egypt',
    ],
    lastVerifiedAt: '2026-12-20',
    updatedAt: '2026-12-20T00:00:00.000Z',
  },
  {
    id: 'cross-border-withholding-tax-article-56',
    slug: 'cross-border-withholding-tax-article-56',
    category: 'payroll_withholding',
    status: 'pending_review',
    contentType: 'etc_analysis',
    featured: false,
    titleEn: 'Domestic & Cross-Border Withholding Tax Under Law No. 91 of 2005 (Articles 56 & 59)',
    titleAr: 'ضريبة الخصم من المنبع المحلية والخارجية وفق المادتين 56 و59 من القانون 91 لسنة 2005',
    excerptEn:
      'Distinguishing the 20% non-resident withholding tax on interest, royalties, and services (Article 56) from domestic corporate withholding obligations (Article 59).',
    excerptAr:
      'التمييز بين ضريبة الخصم على غير المقيمين بنسبة 20% (مادة 56) والخصم والتحصيل تحت حساب الضريبة للمعاملات المحلية (مادة 59).',
    bodyEn:
      'Income Tax Law No. 91 of 2005 imposes two distinct withholding tax (WHT) obligations on Egyptian businesses.\n\nUnder Article 56, amounts paid by resident entities (or permanent establishments) to non-residents—covering interest, royalties, technical/managerial/supervisory service fees, and qualifying artist/athlete payments—are generally subject to a 20% withholding tax on the gross amount without cost deductions, subject to applicable Double Taxation Treaty relief.\n\nUnder Article 59, domestic commercial transactions between resident taxpayers exceeding statutory invoice thresholds require advance withholding at designated rates (commonly 0.5% for contracting/supplies, 2% for services, and 5% for commissions/brokerage), remitted quarterly to the ETA as an advance credit toward the supplier’s annual income tax.',
    bodyAr:
      'يفرض قانون الضريبة على الدخل رقم 91 لسنة 2005 نوعين مختلفين من التزامات الخصم من المنبع.\n\nبموجب المادة 56، تخضع المبالغ المدفوعة لغير المقيمين (كالفوائد والإتاوات وأتعاب الخدمات الفنية والإدارية والرقابية ومكافآت الرياضيين والفنانين) لضريبة خصم بنسبة 20% من إجمالي المبلغ دون خصم أي تكاليف، مع مراعاة اتفاقيات تجنب الازدواج الضريبي.\n\nأما المادة 59 فتختص بنظام الخصم والتحصيل تحت حساب الضريبة للمعاملات المحلية، حيث تستقطع الشركات نسباً محددة (عادةً 0.5% للمقاولات والتوريدات، و2% للخدمات، و5% للعمولات والسمسرة) وتورَّد ربع سنوياً لحساب المورد.',
    implicationsEn:
      'Failure to deduct and remit Article 56 WHT on time shifts liability and Central Bank–linked delay penalties onto the Egyptian payer.',
    implicationsAr:
      'يُحمِّل التراخي في خصم وتوريد ضريبة المادة 56 الشركة المصرية الدافعة مسؤولية أصل الضريبة ومقابل التأخير المرتبط بسعر البنك المركزي.',
    complianceNotesEn:
      'Separate domestic WHT quarterly Form 41 filings from Article 56 non-resident monthly remittances, and archive bank SWIFT receipts and residency certificates.',
    complianceNotesAr:
      'افصل بين إقرارات الخصم والتحصيل المحلية الربع سنوية (نموذج 41) وتوريدات المادة 56 الشهرية لغير المقيمين، مع حفظ إيصالات التحويل البنكي وشهادات الإقامة.',
    legislationRefEn: 'Income Tax Law No. 91 of 2005 (Art. 56, 59 & 70)',
    legislationRefAr: 'قانون الضريبة على الدخل رقم 91 لسنة 2005 (المواد 56 و59 و70)',
    sourceName: 'Egyptian Tax Authority',
    sourceUrl: 'https://www.eta.gov.eg/',
    sourcePublicationDate: '2005-06-09',
    relatedServices: ['tax-services', 'international-tax'],
    relatedArticles: [
      'egypt-double-taxation-treaties-application',
      'egypt-payroll-tax-brackets-law-7-2024',
    ],
    lastVerifiedAt: '2026-12-20',
    updatedAt: '2026-12-20T00:00:00.000Z',
  },
  {
    id: 'tax-due-diligence-mergers-acquisitions-egypt',
    slug: 'tax-due-diligence-mergers-acquisitions-egypt',
    category: 'tax_planning',
    status: 'pending_review',
    contentType: 'etc_analysis',
    featured: false,
    titleEn: 'Tax Due Diligence & M&A Tax Considerations in Egypt',
    titleAr: 'الفحص النافي للجهالة ضريبياً واعتبارات الاندماج والاستحواذ في مصر',
    excerptEn:
      'Structuring pre-acquisition tax reviews across historical CIT, VAT, WHT, transfer pricing, payroll, and social insurance exposures in Egyptian transactions.',
    excerptAr:
      'تنظيم الفحص الضريبي قبل الاستحواذ لتقييم المخاطر التاريخية في ضريبة الدخل والقيمة المضافة والخصم وتسعير المعاملات والمرتبات والتأمينات.',
    bodyEn:
      'In Egyptian mergers, acquisitions, and private-equity investments, hidden historical tax exposures can materially alter enterprise valuation and post-closing cash flow.\n\nA structured tax due diligence review inspects open statutory assessment years across Corporate Income Tax, Value Added Tax, Payroll Tax, Withholding Tax (domestic and Article 56 cross-border), Stamp Duty, Transfer Pricing disclosures, e-Invoicing compliance, and Social Insurance files. It distinguishes confirmed assessments from contingent risks, unfiled returns, and contractual indemnity items.\n\nPost-2026 amendments under Law No. 151 of 2026 (covering holding-company participation exemptions and unlisted share capital-gains adjustments after 3+ years) also directly affect acquisition-vehicle design and exit modeling.',
    bodyAr:
      'في صفقات الاندماج والاستحواذ والاستثمار في مصر، قد تؤثر الالتزامات الضريبية التاريخية غير الظاهرة جوهرياً على تقييم الصفقة والتدفقات النقدية بعد الإغلاق.\n\nيفحص التقرير الضريبي النافي للجهالة السنوات المفتوحة للفحص في ضريبة الدخل والقيمة المضافة والمرتبات والخصم (المحلي والمادة 56) والدمغة وتوثيق تسعير المعاملات والفاتورة الإلكترونية وملفات التأمينات الاجتماعية، مع الفصل بين الربوط المؤكدة والمخاطر المحتملة وبنود التعويض التعاقدي.\n\nكما تؤثر تعديلات القانون رقم 151 لسنة 2026 (إعفاء المساهمات وتعديل تكلفة الأسهم غير المقيدة بعد 3 سنوات) مباشرة على تصميم هيكل الاستحواذ ونمذجة التخارج.',
    implicationsEn:
      'Buyers should align share purchase agreement (SPA) tax warranties, escrow holdbacks, and pre-closing settlement obligations directly with quantified due diligence findings.',
    implicationsAr:
      'ينبغي للمشترين مواءمة الضمانات الضريبية في عقد البيع والمبالغ المحتجزة مع نتائج الفحص النافي للجهالة المحددة كمياً.',
    complianceNotesEn:
      'Always evaluate whether share-deal versus asset-deal structures trigger distinct VAT, stamp duty, and capital-gains treatments under current Egyptian law.',
    complianceNotesAr:
      'قيّم الفارق الضريبي بين صفقة شراء الأسهم وصفقة شراء الأصول من حيث القيمة المضافة والدمغة والأرباح الرأسمالية وفق القانون الساري.',
    legislationRefEn: 'Law No. 91 of 2005; Law No. 67 of 2016; Law No. 151 of 2026',
    legislationRefAr: 'القانون 91 لسنة 2005؛ القانون 67 لسنة 2016؛ القانون 151 لسنة 2026',
    sourceName: 'Egyptian Ministry of Finance / ETA',
    sourceUrl: 'https://www.mof.gov.eg/',
    relatedServices: ['financial-advisory', 'business-valuation', 'international-tax'],
    relatedArticles: [
      'egypt-corporate-income-tax-law-91-2005',
      'egypt-second-tax-package-laws-148-155-2026',
    ],
    lastVerifiedAt: '2026-12-20',
    updatedAt: '2026-12-20T00:00:00.000Z',
  },
  {
    id: 'tax-risk-management-governance-framework',
    slug: 'tax-risk-management-governance-framework',
    category: 'tax_planning',
    status: 'pending_review',
    contentType: 'etc_analysis',
    featured: false,
    titleEn: 'Enterprise Tax Risk Management: Building a Compliant Governance Framework',
    titleAr: 'إدارة المخاطر الضريبية المؤسسية: بناء إطار حوكمة متوافق',
    excerptEn:
      'How CFOs and audit committees distinguish lawful tax planning from compliance risk through internal controls, documentation trails, and periodic health checks.',
    excerptAr:
      'كيف تميّز الإدارات المالية ولجان المراجعة بين التخطيط الضريبي المشروع ومخاطر عدم الامتثال عبر الرقابة الداخلية والتوثيق والفحص الوقائي الدوري.',
    bodyEn:
      'Tax risk management integrates tax governance directly into corporate internal controls rather than treating taxes solely as a year-end compliance exercise.\n\nA resilient framework covers four core pillars: (1) clear role segregation for filing, reconciliation, and payment sign-offs; (2) preventive tax health checks across CIT, VAT, WHT, payroll, and e-Invoicing before statutory audits; (3) clear legal support for material positions, incentives, and related-party pricing; and (4) board-level visibility into open disputes, contingent liabilities, and legislative changes.\n\nIn Egypt’s rapidly evolving legislative environment—spanning the 2025 First Package and 2026 Second Package—continuous monitoring prevents unexpected cash-flow shocks.',
    bodyAr:
      'تدمج إدارة المخاطر الضريبية الحوكمة الضريبية داخل منظومة الرقابة الداخلية بدلاً من التعامل مع الضرائب كإجراء سنوي منفصل.\n\nيقوم الإطار الفعّال على أربع ركائز: (1) فصل الصلاحيات في إعداد الإقرارات والمطابقات واعتماد السداد، (2) الفحص الوقائي الدوري لضريبة الدخل والقيمة المضافة والخصم والمرتبات والفاتورة الإلكترونية، (3) التوثيق القانوني للمواقف الجوهرية وتسعير المعاملات، و(4) تقارير دورية لمجلس الإدارة حول النزاعات القائمة والتغيرات التشريعية.\n\nوفي ظل التطور التشريعي السريع في مصر بين حزمتي 2025 و2026، يحمي الرصد المستمر المؤسسة من مفاجآت السيولة والغرامات.',
    implicationsEn:
      'Boards and audit committees gain more predictable effective tax rates and faster external audit sign-offs when tax contingencies are quantified quarterly.',
    implicationsAr:
      'يمنح التقييم الربع سنوي للمواقف الضريبية مجالس الإدارة وضوحاً أكبر حول معدل الضريبة الساري ويسرّع أعمال المراجعة الخارجية.',
    complianceNotesEn:
      'Ensure tax planning relies solely on lawful statutory provisions backed by commercial substance and contemporaneous documentation.',
    complianceNotesAr:
      'اعتمد فقط على التخطيط الضريبي المشروع المستند إلى نصوص قانونية صريحة وجوهر تجاري حقيقي وتوثيق مكتمل.',
    legislationRefEn: 'Egyptian Income Tax & Unified Tax Procedures Frameworks',
    legislationRefAr: 'أطر ضريبة الدخل والإجراءات الضريبية الموحدة في مصر',
    sourceName: 'Egyptian Tax Authority',
    sourceUrl: 'https://www.eta.gov.eg/',
    relatedServices: ['outsourced-cfo', 'tax-services', 'business-compliance'],
    relatedArticles: [
      'tax-audit-preparation-checklist-egypt',
      'tax-due-diligence-mergers-acquisitions-egypt',
    ],
    lastVerifiedAt: '2026-12-20',
    updatedAt: '2026-12-20T00:00:00.000Z',
  },
  {
    id: 'egypt-unified-tax-procedures-law-206-2020-guide',
    slug: 'egypt-unified-tax-procedures-law-206-2020-guide',
    category: 'tax_legislation',
    status: 'pending_review',
    contentType: 'etc_analysis',
    featured: false,
    titleEn: 'Structure of Egypt’s Unified Tax Procedures Law No. 206 of 2020',
    titleAr: 'هيكل قانون الإجراءات الضريبية الموحد رقم 206 لسنة 2020 وتعديلاته',
    excerptEn:
      'How Law No. 206 of 2020 unified registration, filing, transfer pricing documentation, e-invoicing, audits, and penalties across Egyptian tax statutes.',
    excerptAr:
      'كيف وحّد القانون رقم 206 لسنة 2020 قواعد التسجيل والإقرارات وتوثيق تسعير المعاملات والفوترة الإلكترونية والفحص والغرامات في مصر.',
    bodyEn:
      'Enacted in October 2020, Law No. 206 of 2020 (Unified Tax Procedures Law) consolidated procedural rules previously scattered across Egypt’s Income Tax, Value Added Tax, Stamp Duty, and State Development Duty laws.\n\nIt governs taxpayer registration numbers, electronic tax filings, digital record-keeping, e-Invoice and e-Receipt obligations (Articles 35–37), transfer pricing three-tier documentation and penalties (Articles 12–13), tax assessment notices, objection timelines, and administrative fines.\n\nSubsequent amendments—including Law No. 211 of 2020, Law No. 7 of 2025, and Law No. 150 of 2026—have refined penalty frameworks, digital procedures, and temporary tax card rules without altering the unified statutory framework.',
    bodyAr:
      'وحّد قانون الإجراءات الضريبية الموحد رقم 206 لسنة 2020 (الصادر في أكتوبر 2020) القواعد الإجرائية التي كانت موزعة بين قوانين ضريبة الدخل والقيمة المضافة والدمغة ورسم تنمية الموارد.\n\nوينظم القانون رقم التسجيل الضريبي الموحد، وتقديم الإقرارات الإلكترونية، وإمساك الدفاتر الرقمية، والفاتورة والإيصال الإلكتروني (المواد 35–37)، وتوثيق تسعير المعاملات وعقوباته (المادتان 12–13)، وإخطارات الربط والطعن والغرامات.\n\nوقد استكملت تعديلات لاحقة — منها القانون 211 لسنة 2020 والقانون 7 لسنة 2025 والقانون 150 لسنة 2026 — تطوير الجوانب الرقمية والبطاقة الضريبية المؤقتة دون الإخلال بالهيكل الإجرائي الموحد.',
    implicationsEn:
      'Always read substantive tax laws (Laws 91/2005 and 67/2016) alongside Law No. 206 of 2020 and its latest amendments to verify procedural duties and penalties.',
    implicationsAr:
      'تجب قراءة قوانين الضرائب الموضوعية (91/2005 و67/2016) دائماً إلى جانب القانون 206 لسنة 2020 وتعديلاته للتحقق من الالتزامات الإجرائية والعقوبات.',
    complianceNotesEn:
      'Check Official Gazette amending texts before citing procedural deadlines or penalty amounts, as several articles were revised between 2020 and 2026.',
    complianceNotesAr:
      'راجع نصوص التعديلات المنشورة بالجريدة الرسمية قبل الاستناد إلى أي مهلة إجرائية أو قيمة غرامة نظراً لتعديل عدة مواد بين عامي 2020 و2026.',
    legislationRefEn: 'Law No. 206 of 2020; Law No. 211 of 2020; Law No. 7 of 2025; Law No. 150 of 2026',
    legislationRefAr: 'القانون 206 لسنة 2020؛ القانون 211 لسنة 2020؛ القانون 7 لسنة 2025؛ القانون 150 لسنة 2026',
    sourceName: 'Egyptian Ministry of Finance / Official Gazette',
    sourceUrl: 'https://www.mof.gov.eg/',
    sourcePublicationDate: '2020-10-19',
    effectiveDate: '2020-10-20',
    relatedServices: ['tax-services', 'business-compliance', 'corporate-legal'],
    relatedArticles: [
      'egypt-e-invoice-system-law-206-2020',
      'transfer-pricing-documentation-local-master-cbcr-egypt',
    ],
    lastVerifiedAt: '2026-12-20',
    updatedAt: '2026-12-20T00:00:00.000Z',
  },
  {
    id: 'tax-accounting-deferred-tax-alignment',
    slug: 'tax-accounting-deferred-tax-alignment',
    category: 'financial_accounting_insights',
    status: 'pending_review',
    contentType: 'etc_analysis',
    featured: false,
    titleEn: 'Tax Accounting & Reporting Alignment: Current Tax, Deferred Tax & EAS Reconciliation',
    titleAr: 'المحاسبة الضريبية ومواءمة التقارير المالية: الضريبة الجارية والمؤجلة ومعايير المحاسبة',
    excerptEn:
      'Bridging accounting profit before tax and taxable income accurately in financial statements, provisions, and tax footnote disclosures.',
    excerptAr:
      'كيفية إعداد التسوية الدقيقة بين الربح المحاسبي قبل الضريبة والربح الضريبي وإثبات الضريبة الجارية والمؤجلة والإفصاحات المالية.',
    bodyEn:
      'Financial reporting teams must distinguish carefully between permanent differences (such as non-deductible fines or exempt income) and temporary differences (such as accounting versus tax depreciation, warranty provisions, or unrealized FX differences) when calculating current and deferred tax balances.\n\nAccurate tax accounting directly protects the credibility of audited financial statements, ensures realistic effective tax rate (ETR) reporting for management and lenders, and aligns year-end corporate tax return schedules with general ledger balances.\n\nWhen statutory changes occur—such as participation exemptions or capital gains tax revisions under Law No. 151 of 2026—entities must reassess deferred tax asset and liability balances accordingly.',
    bodyAr:
      'يتعين على فرق التقارير المالية التمييز بدقة بين الفروق الدائمة (كالغرامات غير واجبة الخصم أو الإيرادات المعفاة) والفروق المؤقتة (كاختلاف الإهلاك المحاسبي عن الضريبي أو المخصصات أو فروق العملة غير المحققة) عند احتساب الضريبة الجارية والمؤجلة.\n\nويدعم هذا الانضباط مصداقية القوائم المالية المراجعة، ويعكس معدل الضريبة الساري الحقيقي للإدارة وجهات التمويل، ويضمن مطابقة الإقرار الضريبي السنوي مع أرصدة دفتر الأستاذ العام.\n\nوعند صدور تعديلات تشريعية جوهرية مثل القانون 151 لسنة 2026، يلزم إعادة تقييم أصول والتزامات الضريبة المؤجلة وفقاً للأحكام السارية.',
    implicationsEn:
      'Documenting deferred tax schedules at every interim close avoids year-end audit delays and prevents unexpected restatements of net profit.',
    implicationsAr:
      'يمنع توثيق جداول الضريبة المؤجلة في كل إقفال دوري تأخر أعمال المراجعة السنوية أو حدوث تعديلات مفاجئة في صافي الربح.',
    complianceNotesEn:
      'Reconcile general-ledger tax liability accounts against ETA portal payment receipts and retain written technical memos for uncertain tax positions.',
    complianceNotesAr:
      'طابق حسابات الالتزامات الضريبية بدفتر الأستاذ مع إيصالات السداد على بوابة المصلحة، مع الاحتفاظ بمذكرات فنية للمواقف الضريبية محل التقدير.',
    legislationRefEn: 'Egyptian Accounting Standards (Income Taxes) & Law No. 91 of 2005',
    legislationRefAr: 'معايير المحاسبة المصرية (ضرائب الدخل) والقانون رقم 91 لسنة 2005',
    sourceName: 'Egyptian Tax Authority / Ministry of Finance',
    sourceUrl: 'https://www.mof.gov.eg/',
    relatedServices: ['financial-reporting', 'audit-assurance', 'tax-services'],
    relatedArticles: [
      'egypt-corporate-income-tax-law-91-2005',
      'tax-risk-management-governance-framework',
    ],
    lastVerifiedAt: '2026-12-20',
    updatedAt: '2026-12-20T00:00:00.000Z',
  },
];
