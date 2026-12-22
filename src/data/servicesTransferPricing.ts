import { expandCompact } from './serviceFactory';

const row = (
  id: string,
  en: string,
  ar: string,
  sumEn: string,
  sumAr: string,
  scopeEn: string[],
  scopeAr: string[],
  chalEn: string[],
  chalAr: string[],
  benEn: string[],
  benAr: string[]
) => ({ id, en, ar, sumEn, sumAr, scopeEn, scopeAr, chalEn, chalAr, benEn, benAr });

// 10 Transfer Pricing Services (approved expansion, published, sourceType: proposed)
export const TRANSFER_PRICING_SERVICES = expandCompact(
  'transfer-pricing',
  'proposed',
  'published',
  false,
  [
    row(
      'tp-policy-design',
      'Transfer Pricing Policy Design',
      'تصميم سياسات تسعير المعاملات',
      'Designing arm’s-length pricing policies for intercompany goods, services, royalties, and financing transactions.',
      'تصميم سياسات تسعير محايدة للمعاملات بين الأطراف المرتبطة في السلع والخدمات والإتاوات والتمويل.',
      ['Functional, asset, and risk (FAR) analysis', 'Selection of appropriate OECD-aligned pricing methods', 'Group pricing policy manual drafting'],
      ['تحليل الوظائف والأصول والمخاطر (FAR)', 'اختيار منهجية التسعير المناسبة وفق المبادئ الدولية', 'إعداد دليل سياسة تسعير المعاملات للمجموعة'],
      ['Inconsistent pricing across group entities creating double taxation exposure', 'Absence of written intercompany pricing rules'],
      ['عدم اتساق التسعير بين شركات المجموعة مما يرفع مخاطر الازدواج الضريبي', 'غياب قواعد مكتوبة لتسعير المعاملات البينية'],
      ['Consistent, defensible intercompany pricing framework', 'Clearer alignment between commercial substance and tax reporting'],
      ['إطار تسعير متسق وقابل للدفاع عنه ضريبياً', 'مواءمة أوضح بين الجوهر التجاري والتقارير الضريبية']
    ),
    row(
      'tp-benchmarking-studies',
      'Benchmarking Studies',
      'دراسات المقارنة المرجعية',
      'Comparable market search and interquartile range analyses supporting arm’s-length pricing positions.',
      'دراسات المقارنة السوقية وتحديد النطاقات السعرية المرجعية لدعم مبدأ السعر المحايد.',
      ['Comparable company and transaction screening', 'Financial indicator calculation and adjustments', 'Arm’s-length range documentation'],
      ['فرز الشركات والمعاملات المقارنة', 'احتساب المؤشرات المالية وإجراء التسويات الملائمة', 'توثيق النطاق السعري المحايد'],
      ['Relying on outdated or unadjusted comparables during reviews', 'Lack of local or regional market benchmark support'],
      ['الاعتماد على مقارنات قديمة أو غير معدلة عند الفحص', 'نقص البيانات المرجعية المنظمة للسوق المحلي أو الإقليمي'],
      ['Objective economic support for related-party margins', 'Stronger readiness for authority inquiries'],
      ['دعم اقتصادي موضوعي لهوامش الأطراف المرتبطة', 'جاهزية أقوى للاستفسارات الضريبية']
    ),
    row(
      'tp-master-file',
      'Master File Preparation',
      'إعداد الملف الرئيسي (Master File)',
      'Group-level transfer pricing documentation outlining organizational structure, value drivers, intangibles, and financing.',
      'إعداد وثائق الملف الرئيسي على مستوى المجموعة موضحاً الهيكل التنظيمي ومصادر القيمة والأصول غير الملموسة والتمويل.',
      ['Group organizational and supply chain mapping', 'Intangible property and intercompany financing overview', 'Consolidated alignment check with local disclosures'],
      ['رسم الهيكل التنظيمي وسلسلة الإمداد للمجموعة', 'عرض الأصول غير الملموسة والتمويل البيني', 'مراجعة الاتساق مع الإفصاحات المحلية'],
      ['Fragmented group information across foreign parent and local subsidiaries', 'Misalignment between narrative descriptions and financial accounts'],
      ['تشتت بيانات المجموعة بين الشركة الأم والشركات التابعة', 'تعارض الوصف السردي مع القوائم المالية'],
      ['Coherent group-wide transfer pricing transparency', 'Streamlined annual compliance coordination'],
      ['شفافية متماسكة لتسعير المعاملات على مستوى المجموعة', 'تسهيل التنسيق السنوي للامتثال']
    ),
    row(
      'tp-local-file',
      'Local File Preparation',
      'إعداد الملف المحلي (Local File)',
      'Entity-specific Egyptian transfer pricing documentation detailing related-party transactions and financial reconciliations.',
      'إعداد الملف المحلي لتسعير المعاملات وفق المتطلبات المصرية متضمناً تفاصيل المعاملات البينية والمطابقات المالية.',
      ['Related-party transaction inventory and materiality check', 'FAR analysis and economic benchmarking integration', 'reconciliation to statutory financial statements and tax return'],
      ['حصر المعاملات مع الأطراف المرتبطة وأهميتها النسبية', 'دمج تحليل الوظائف ودراسات المقارنة المرجعية', 'المطابقة مع القوائم المالية والإقرار الضريبي'],
      ['Tight statutory submission timelines following tax return filing', 'Missing intercompany invoice or agreement schedules'],
      ['ضيق المهل النظامية بعد تقديم الإقرار الضريبي', 'نقص جداول الفواتير أو العقود البينية'],
      ['Complete, timely entity-level documentation pack', 'Reduced risk of administrative penalties from incomplete filings'],
      ['ملف توثيق محلي مكتمل ومقدم في موعده', 'خفض مخاطر الغرامات الناتجة عن نقص التوثيق']
    ),
    row(
      'tp-cbc-coordination',
      'CbC Reporting Coordination',
      'تنسيق تقارير كل دولة على حدة (CbC)',
      'Coordinating transfer pricing data inputs and local notifications aligned with group Country-by-Country Reporting.',
      'تنسيق بيانات تسعير المعاملات والإخطارات المحلية المرتبطة بتقارير كل دولة على حدة للمجموعات متعددة الجنسيات.',
      ['Notification obligation verification', 'Entity-level revenue and tax data reconciliation', 'Cross-check against Master File and Local File'],
      ['التحقق من التزامات الإخطار المحلي', 'مطابقة بيانات الإيرادات والضرائب لكل كيان', 'المراجعة المتقاطعة مع الملفين الرئيسي والمحلي'],
      ['Inconsistent data definitions across reporting jurisdictions', 'Missed local CbC notification deadlines'],
      ['تباين تعريفات البيانات بين الدول المختلفة', 'فوات مواعيد الإخطار المحلي'],
      ['Consistent group-to-local reporting alignment', 'Proactive tracking of multinational obligations'],
      ['اتساق البيانات بين المجموعة والتقارير المحلية', 'متابعة استباقية لالتزامات المجموعات الدولية']
    ),
    row(
      'tp-intercompany-agreements',
      'Intercompany Agreements Review',
      'مراجعة العقود والاتفاقيات بين الأطراف المرتبطة',
      'Reviewing contractual terms against actual operational conduct and pricing methodologies for related-party deals.',
      'مراجعة شروط العقود البينية ومطابقتها مع التنفيذ القائم ومنهجيات التسعير السارية.',
      ['Key clause, pricing formula, and risk allocation review', 'Alignment check against functional analysis', 'Documentation gap recommendations for legal drafting'],
      ['مراجعة البنود الجوهرية ومعادلات التسعير وتوزيع المخاطر', 'التحقق من التوافق مع تحليل الوظائف القائم', 'توصيات استكمال النواقص للصياغة القانونية'],
      ['Verbal or outdated agreements not reflecting current transactions', 'Contractual risk allocations contradicting accounting entries'],
      ['عقود قديمة أو شفهية لا تعكس الواقع التشغيلي الحالي', 'تعارض توزيع المخاطر في العقود مع القيود المحاسبية'],
      ['Defensible contractual backing for intercompany charges', 'Lower dispute risk during tax audits'],
      ['سند تعاقدي منظم للمعاملات البينية', 'تقليل مخاطر النزاعات عند الفحص الضريبي']
    ),
    row(
      'tp-risk-assessment',
      'Transfer Pricing Risk Assessment',
      'تقييم مخاطر تسعير المعاملات',
      'Diagnostic review identifying high-risk intercompany flows, documentation gaps, and potential adjustment exposures.',
      'مراجعة تشخيصية لرصد المعاملات البينية عالية المخاطر وفجوات التوثيق والتعرضات الضريبية المحتملة.',
      ['Related-party flow materiality mapping', 'Exposure scoring and historical consistency review', 'Prioritized remediation roadmap'],
      ['حصر المعاملات البينية وتحديد أهميتها النسبية', 'تقييم درجات المخاطر والاتساق التاريخي', 'خارطة طريق معالجة مرتبة الأولوية'],
      ['Loss-making local entities with significant outbound related-party payments', 'Undocumented management fees or royalty arrangements'],
      ['تحقيق خسائر محلية مع مدفوعات جوهرية لأطراف مرتبطة بالخارج', 'رسوم إدارة أو إتاوات غير مسجلة'],
      ['Clear management visibility into material exposures', 'Targeted focus ahead of documentation cycles or inspections'],
      ['رؤية واضحة للإدارة حول التعرضات الجوهرية', 'تركيز منظم قبل دورات التوثيق أو الفحص']
    ),
    row(
      'tp-documentation-review',
      'Transfer Pricing Documentation Review',
      'مراجعة وتحديث ملفات تسعير المعاملات',
      'Independent technical quality review of existing group or local transfer pricing files for compliance readiness.',
      'مراجعة فنية مستقلة لملفات تسعير المعاملات القائمة للتحقق من جودتها وجاهزيتها النظامية.',
      ['Completeness check against applicable Egyptian disclosure rules', 'Financial reconciliation and benchmarking validity review', 'Technical commentary memo with suggested updates'],
      ['التحقق من الاكتمال وفق قواعد الإفصاح المصرية السارية', 'مراجعة المطابقات المالية وصلاحية المقارنات المرجعية', 'مذكرة فنية بالتحديثات المناسبة'],
      ['Template files imported from foreign HQs lacking local nuances', 'Unreconciled margin figures between report and local ledger'],
      ['ملفات مستوردة من الشركة الأم لا تراعي المتطلبات المحلية', 'اختلاف الأرقام والهوامش عن الدفاتر المحلية'],
      ['Stronger local compliance quality without rebuilding from scratch', 'Early correction of inconsistencies before filing'],
      ['جودة امتثال محلية أعلى دون إعادة بناء الملف من الصفر', 'تصحيح مبكر للتناقضات قبل التقديم']
    ),
    row(
      'tp-audit-support',
      'Transfer Pricing Audit Support',
      'الدعم الفني أثناء فحص تسعير المعاملات',
      'Documentary preparation, technical response drafting, and procedural coordination during transfer pricing examinations.',
      'تجهيز المستندات وصياغة الردود الفنية والتنسيق الإجرائي أثناء فحوصات تسعير المعاملات.',
      ['Information request (IDR) management and file compilation', 'Technical rebuttal memorandum preparation', 'Coordination during authority discussions (no outcome guarantee)'],
      ['إدارة طلبات البيانات وتجميع الملفات المؤيدة', 'إعداد المذكرات الفنية والردود المنظمة', 'التنسيق خلال المناقشات الفنية دون ضمان نتائج محددة'],
      ['Complex technical questions challenging benchmark selections', 'Tight authority deadlines for voluminous transaction evidence'],
      ['استفسارات فنية معقدة حول اختيارات المقارنات المرجعية', 'مهل قصيرة لتقديم مستندات معاملات متعددة'],
      ['Structured, evidence-based technical defense files', 'Reduced operational distraction for internal finance teams'],
      ['ملفات رد فني منظمة ومدعومة بالأدلة', 'تخفيف العبء التشغيلي عن الفريق المالي الداخلي']
    ),
    row(
      'tp-related-party-advisory',
      'Related-Party Transaction Advisory',
      'استشارات معاملات الأطراف المرتبطة',
      'Pre-execution guidance on structuring management fees, cost-sharing, guarantees, and intra-group loans.',
      'إرشادات قبل التنفيذ لتنظيم رسوم الإدارة وتقاسم التكاليف والضمانات والقروض داخل المجموعة.',
      ['Transaction structuring and pricing mechanism assessment', 'Withholding tax and deductibility coordination', 'Disclosure readiness notes for accounting teams'],
      ['تقييم هيكل المعاملة وآلية التسعير', 'التنسيق مع ضريبة الخصم وقواعد قابلية الخصم', 'ملاحظات جاهزية الإفصاح لفرق المحاسبة'],
      ['Overlooking tax and TP impact when launching new intercompany flows', 'Conflicting treatment between tax return and financial notes'],
      ['إغفال أثر تسعير المعاملات عند بدء علاقات بينية جديدة', 'تضارب المعالجة بين الإقرار الضريبي والإيضاحات المالية'],
      ['Proactive governance before related-party commitments', 'Smoother annual disclosure and reconciliation cycles'],
      ['حوكمة استباقية قبل إبرام الالتزامات البينية', 'سهولة أكبر في الإفصاحات والمطابقات السنوية']
    ),
  ],
  1
);
