import { expandCompact } from './serviceFactory';

const row = (id: string, en: string, ar: string, sumEn: string, sumAr: string, sEn: string, sAr: string) => ({
  id,
  en,
  ar,
  sumEn,
  sumAr,
  scopeEn: [sEn, 'Scenario sensitivity testing and assumption documentation', 'Executive summary prepared for leadership review'],
  scopeAr: [sAr, 'اختبار الحساسية وتوثيق الافتراضات المالية', 'ملخص تنفيذي مخصص لمراجعة الإدارة العليا'],
  chalEn: ['Reliance on fragmented forecasts lacking sensitivity analysis', 'Limited clarity connecting operational plans to cash impacts'],
  chalAr: ['الاعتماد على توقعات متفرقة دون تحليل للحساسية', 'ضعف ربط الخطط التشغيلية بالأثر النقدي الفعلي'],
  benEn: ['Structured evidence supporting strategic capital choices', 'Improved visibility into risks, liquidity, and margins'],
  benAr: ['أساس موثق يدعم قرارات رأس المال الاستراتيجية', 'رؤية أوضح للمخاطر والسيولة وهوامش الربح'],
});

// 25 Financial Advisory Services (approved expansion, published, sourceType: proposed)
export const ADVISORY_SERVICES = expandCompact(
  'financial-advisory',
  'proposed',
  'published',
  false,
  [
    row('financial-consulting', 'Financial Consulting', 'الاستشارات المالية', 'Advisory addressing structural, operational, and reporting challenges across the finance function.', 'استشارات تعالج التحديات الهيكلية والتشغيلية والتقارير داخل الإدارة المالية.', 'Current-state diagnostic and prioritized advisory roadmap', 'تشخيص الوضع الحالي وخارطة الأولويات'),
    row('corporate-finance-advisory', 'Corporate Finance Advisory', 'استشارات تمويل الشركات', 'Guidance on financing alternatives, balance sheet strength, and lender readiness.', 'توجيه حول بدائل التمويل ومتانة المركز المالي والجاهزية أمام جهات التمويل.', 'Capital options overview and financing pack structure', 'استعراض بدائل التمويل وهيكلة ملف التمويل'),
    row('financial-planning', 'Financial Planning', 'التخطيط المالي', 'Multi-year financial roadmaps connecting commercial targets with capital and liquidity.', 'خطط مالية متعددة السنوات تربط الأهداف التجارية برأس المال والسيولة.', 'Medium-term driver-based financial plan design', 'تصميم خطة مالية متوسطة الأجل مبنية على المحركات'),
    row('financial-forecasting', 'Financial Forecasting', 'التنبؤ المالي', 'Rolling financial forecasts incorporating revenue, margin, cost, and macroeconomic shifts.', 'توقعات مالية متجددة تستوعب تغيرات الإيرادات والهوامش والتكاليف.', 'Rolling 12-to-18-month forecast models and updates', 'نماذج توقعات متجددة لمدة 12 إلى 18 شهراً'),
    row('budget-preparation', 'Budget Preparation', 'إعداد الموازنات التقديرية', 'Collaborative bottom-up and top-down annual budgeting linked to strategic objectives.', 'إعداد موازنات سنوية تشاركية مرتبطة بالأهداف الاستراتيجية للمؤسسة.', 'Departmental templates, consolidation, and budget book', 'نماذج الإدارات والتجميع وكتاب الموازنة'),
    row('budget-monitoring', 'Budget Monitoring', 'متابعة الموازنات', 'Periodic budget-versus-actual tracking highlighting material variances and corrective steps.', 'متابعة دورية للموازنة مقابل الفعلي لتحديد الانحرافات والإجراءات التصحيحية.', 'Monthly variance pack and owner accountability tracking', 'تقرير الانحرافات الشهري ومتابعة خطط التصحيح'),
    row('cash-flow-forecasting', 'Cash Flow Forecasting', 'التنبؤ بالتدفقات النقدية', 'Short- and medium-term liquidity forecasts mapping inflows, obligations, and funding gaps.', 'توقعات سيولة قصيرة ومتوسطة الأجل لرصد التدفقات والفجوات التمويلية.', '13-week direct cash view and monthly liquidity roll-forward', 'توقعات نقدية أسبوعية وشهرية متجددة'),
    row('working-capital-management', 'Working Capital Management', 'إدارة رأس المال العامل', 'Optimizing cash conversion cycles across receivables, inventory, and payables.', 'تحسين دورة التحويل النقدي عبر الذمم المدينة والمخزون والموردين.', 'DSO, DIO, DPO diagnostics and liquidity release actions', 'تحليل أيام التحصيل والمخزون والسداد'),
    row('financial-performance-analysis', 'Financial Performance Analysis', 'تحليل الأداء المالي', 'Comprehensive assessment of growth, margins, return metrics, and peer benchmarks.', 'تقييم شامل للنمو والهوامش وعوائد رأس المال ومؤشرات الكفاءة.', 'KPI scorecard and operational driver commentary', 'تقرير مؤشرات الأداء وتفسير المحركات'),
    row('profitability-analysis', 'Profitability Analysis', 'تحليل الربحية', 'Margin breakdown across products, channels, customers, and geographic lines.', 'تفكيك هوامش الربحية عبر المنتجات والقنوات والعملاء والمناطق.', 'Contribution and net margin waterfall analysis', 'تحليل تدرج هوامش المساهمة وصافي الربح'),
    row('financial-feasibility-studies', 'Financial Feasibility Studies', 'دراسات الجدوى المالية', 'Structured evaluation of projected cash flows, investment costs, and payback horizons.', 'تقييم منظم للتدفقات النقدية المتوقعة وتكاليف الاستثمار وفترات الاسترداد.', 'Capital cost schedule, operating model, and risk notes', 'جداول التكاليف والنموذج التشغيلي والمخاطر'),
    row('investment-appraisal', 'Investment Appraisal', 'تقييم الاستثمارات', 'Comparative evaluation using NPV, IRR, payback, and downside scenario stress tests.', 'مقارنة الفرص باستخدام صافي القيمة الحالية ومعدل العائد الداخلي وتحليل الحساسية.', 'Multi-metric investment evaluation memo', 'مذكرة تقييم الاستثمار متعددة المؤشرات'),
    row('capital-budgeting', 'Capital Budgeting', 'إعداد الموازنات الرأسمالية', 'Prioritizing capital expenditure projects against return thresholds and cash capacity.', 'ترتيب أولويات النفقات الرأسمالية وفق العائد المتوقع والقدرة النقدية.', 'CapEx scoring criteria and phased release schedules', 'معايير تقييم المشروعات وجدول الصرف المرحلي'),
    row('business-valuation-advisory', 'Business Valuation Advisory', 'استشارات تقييم الأعمال', 'Analytical valuation frameworks supporting ownership decisions, restructuring, or planning.', 'أطر تقييم تحليلية لدعم قرارات الملكية أو الهيكلة أو التخطيط.', 'DCF, market-multiple reference analysis, and assumption logs', 'تحليل التدفقات المخصومة والمضاعفات المرجعية'),
    row('financial-due-diligence', 'Financial Due Diligence', 'الفحص المالي النافي للجهالة', 'Independent quality-of-earnings, working capital, and net-debt diagnostics for transactions.', 'تشخيص جودة الأرباح ورأس المال العامل وصافي الديون لدعم الصفقات.', 'Historical trend review, normalized EBITDA, and risk findings', 'تحليل الاتجاهات والأرباح المعدلة وملاحظات المخاطر'),
    row('transaction-advisory', 'Transaction Advisory', 'استشارات الصفقات', 'Financial coordination across deal preparation, data rooms, and closing mechanics.', 'تنسيق مالي عبر مراحل تجهيز الصفقة وغرف البيانات وآليات الإغلاق.', 'Vendor readiness support and closing adjustment review', 'دعم جاهزية البائع ومراجعة تسويات الإغلاق'),
    row('financial-restructuring', 'Financial Restructuring', 'إعادة الهيكلة المالية', 'Stabilization planning addressing liquidity strain, debt profiles, and cost structures.', 'تخطيط الاستقرار المالي لمعالجة ضغوط السيولة وهياكل الديون والتكاليف.', 'Turnaround cash model and stakeholder negotiation pack', 'نموذج السيولة وحزمة التفاوض مع الممولين'),
    row('debt-advisory', 'Debt Advisory', 'استشارات الديون والتمويل', 'Structuring debt capacity reviews, covenant monitoring, and refinancing evaluations.', 'تقييم الطاقة الاقتراضية ومراقبة التعهدات ودراسة بدائل إعادة التمويل.', 'Debt schedule modeling and covenant headroom tracking', 'نمذجة جداول الديون ومتابعة التعهدات'),
    row('capital-structure-analysis', 'Capital Structure Analysis', 'تحليل هيكل رأس المال', 'Balancing equity and debt financing to align cost of capital with risk tolerance.', 'الموازنة بين الملكية والديون لمواءمة تكلفة رأس المال مع شهية المخاطر.', 'Leverage stress testing and weighted cost modeling', 'اختبار الرافعة المالية وتكلفة رأس المال'),
    row('financial-risk-management', 'Financial Risk Management', 'إدارة المخاطر المالية', 'Identifying FX, interest-rate, liquidity, and counterparty credit risk exposures.', 'رصد مخاطر أسعار الصرف والفائدة والسيولة والائتمان التجاري.', 'Risk register, exposure quantification, and policy guidance', 'سجل المخاطر وقياس التعرضات وتوجيهات السياسات'),
    row('strategic-financial-planning', 'Strategic Financial Planning', 'التخطيط المالي الاستراتيجي', 'Aligning long-term corporate strategy with capital allocation and governance targets.', 'مواءمة الاستراتيجية طويلة الأجل مع تخصيص رأس المال وأهداف الحوكمة.', 'Three-to-five-year financial architecture scenarios', 'سيناريوهات الهيكلة المالية لثلاث إلى خمس سنوات'),
    row('financial-modeling', 'Financial Modeling', 'النمذجة المالية', 'Flexible, audited three-statement financial models built for decision transparency.', 'بناء نماذج مالية مرنة ومترابطة للقوائم الثلاث لدعم شفافية القرار.', 'Integrated P&L, balance sheet, and cash flow modeling', 'ربط القوائم الثلاث في نموذج ديناميكي واحد'),
    row('business-performance-improvement', 'Business Performance Improvement', 'تحسين أداء الأعمال', 'Identifying operational cost leakages, process inefficiencies, and margin opportunities.', 'رصد تسربات التكلفة وعدم كفاءة العمليات وفرص تحسين الهوامش.', 'Operational diagnostic and phased improvement tracker', 'تشخيص تشغيلي ومتابعة خطة التحسين المرحلية'),
    row('management-reporting-systems', 'Management Reporting Systems', 'أنظمة التقارير الإدارية', 'Designing recurring data structures and dashboards supporting timely executive oversight.', 'تصميم هياكل بيانات ولوحات تقارير دورية لدعم الرقابة التنفيذية.', 'Metric definition catalog and reporting governance rules', 'قاموس المؤشرات وضوابط حوكمة التقارير'),
    row('financial-decision-support', 'Financial Decision Support', 'دعم القرارات المالية', 'Scenario comparisons and concise memos evaluating pricing, expansion, and contract choices.', 'مقارنة السيناريوهات وإعداد مذكرات موجزة لتقييم قرارات التسعير والتوسع والعقود.', 'Ad-hoc decision models and trade-off summaries', 'نماذج تقييم البدائل وملخصات المفاضلة'),
  ],
  1
);
