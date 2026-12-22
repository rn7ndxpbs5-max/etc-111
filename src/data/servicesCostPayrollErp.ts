import { expandCompact } from './serviceFactory';

const row = (id: string, en: string, ar: string, sumEn: string, sumAr: string, sEn: string, sAr: string) => ({
  id,
  en,
  ar,
  sumEn,
  sumAr,
  scopeEn: [sEn, 'Documentation and alignment with accounting records', 'Actionable summary for management review'],
  scopeAr: [sAr, 'التوثيق والمواءمة مع السجلات المحاسبية', 'ملخص عملي مخصص لمراجعة الإدارة'],
  chalEn: ['Limited granularity into true unit or process costs', 'Delayed insight into margin variances'],
  chalAr: ['محدودية التفاصيل الخاصة بتكلفة الوحدة أو العملية', 'تأخر رصد انحرافات الهوامش والتكاليف'],
  benEn: ['Sharper pricing and operational cost visibility', 'Consistent accountability across departments'],
  benAr: ['وضوح أدق للتسعير والتكاليف التشغيلية', 'مساءلة متسقة عبر الأقسام'],
});

// 20 Management & Cost Accounting Services (approved expansion, published, sourceType: proposed)
export const COST_ACCOUNTING_SERVICES = expandCompact(
  'management-cost-accounting',
  'proposed',
  'published',
  false,
  [
    row('management-accounting', 'Management Accounting', 'المحاسبة الإدارية', 'Decision-oriented internal financial analysis tailored for managers and business owners.', 'تحليل مالي داخلي موجه لدعم قرارات المديرين وأصحاب الأعمال.', 'Monthly internal reporting and margin reviews', 'تقارير داخلية شهرية ومراجعات الهوامش'),
    row('cost-accounting', 'Cost Accounting', 'محاسبة التكاليف', 'Structured capture, classification, and reporting of direct and indirect operating costs.', 'حصر وتبويب وإعداد تقارير التكاليف المباشرة وغير المباشرة بصورة منظمة.', 'Cost pool definition and ledger integration', 'تحديد مجمعات التكلفة وربطها بالدفاتر'),
    row('product-costing', 'Product Costing', 'تكاليف المنتجات', 'Unit-level cost build-ups connecting bills of material, labor, and overhead.', 'احتساب تكلفة الوحدة بربط قوائم المواد والعمالة والتكاليف غير المباشرة.', 'SKU-level cost sheets and periodic updates', 'جداول تكلفة الأصناف وتحديثها الدوري'),
    row('job-order-costing', 'Job Order Costing', 'محاسبة تكاليف أوامر العمل', 'Tracking discrete project, contract, or custom order costs from start to billing.', 'تتبع تكاليف المشروعات والعقود والأوامر الخاصة من البداية حتى الفوترة.', 'Job cost ledger setup and WIP margin checks', 'تهيئة سجل أوامر العمل وفحص هوامش الأعمال قيد التنفيذ'),
    row('process-costing', 'Process Costing', 'محاسبة تكاليف المراحل', 'Equivalent-unit costing designed for continuous and repetitive manufacturing lines.', 'تطبيق نظام الوحدات المكافئة لخطوط الإنتاج المستمرة والمتكررة.', 'Stage-by-stage cost accumulation and spoilage tracking', 'تجميع التكاليف عبر المراحل ومتابعة الفاقد'),
    row('activity-based-costing', 'Activity-Based Costing', 'محاسبة التكاليف المبنية على الأنشطة', 'Allocating overhead based on true operational drivers rather than flat volume ratios.', 'توزيع التكاليف غير المباشرة وفق محركات الأنشطة القائمة.', 'Activity driver mapping and revised cost pools', 'تحديد محركات الأنشطة وإعادة بناء مجمعات التكلفة'),
    row('standard-costing', 'Standard Costing', 'التكاليف المعيارية', 'Establishing benchmark material, labor, and overhead standards for operational tracking.', 'وضع معايير مرجعية للمواد والعمالة والمصروفات لقياس الأداء.', 'Standard cost card design and annual roll updates', 'تصميم بطاقات التكلفة المعيارية وتحديثها'),
    row('variance-analysis', 'Variance Analysis', 'تحليل الانحرافات', 'Decomposing price, usage, efficiency, and volume variances against standards or budgets.', 'تحليل انحرافات السعر والكمية والكفاءة والحجم مقارنة بالمعايير أو الموازنة.', 'Root-cause variance reports and owner follow-up', 'تقارير الأسباب الجذرية ومتابعة خطط التصحيح'),
    row('cost-reduction-advisory', 'Cost Reduction Advisory', 'استشارات خفض التكاليف', 'Structured review identifying non-value-added spend without eroding quality.', 'مراجعة منظمة لرصد المصروفات غير الضرورية دون المساس بالجودة.', 'Spend category review and savings feasibility logs', 'فحص فئات الإنفاق وتقييم جدوى الوفورات'),
    row('cost-control-systems', 'Cost Control Systems', 'أنظمة الرقابة على التكاليف', 'Designing commitment tracking, approval thresholds, and exception alerts for spending.', 'تصميم آليات تتبع الالتزامات وحدود الاعتماد وتنبيهات التجاوز.', 'Control thresholds and spend monitoring workflows', 'تحديد حدود الصرف ومسارات الرقابة'),
    row('break-even-analysis', 'Break-Even Analysis', 'تحليل نقطة التعادل', 'Determining sales volumes required to cover fixed and variable operating costs.', 'تحديد حجم المبيعات اللازم لتغطية التكاليف الثابتة والمتغيرة.', 'Sensitivity tables across price and cost scenarios', 'جداول حساسية لسيناريوهات السعر والتكلفة'),
    row('contribution-margin-analysis', 'Contribution Margin Analysis', 'تحليل هامش المساهمة', 'Isolating variable costs to measure incremental profitability across lines and orders.', 'فصل التكاليف المتغيرة لقياس الربحية الحدية لكل خط أو طلبية.', 'Product-mix contribution rankings', 'ترتيب المنتجات وفق مساهمتها في الربح'),
    row('pricing-strategy-support', 'Pricing Strategy Support', 'دعم استراتيجيات التسعير', 'Cost-floor modeling and margin guardrail analysis supporting commercial pricing.', 'نمذجة الحد الأدنى للتكلفة وضوابط الهوامش لدعم قرارات التسعير.', 'Price-volume sensitivity models', 'نماذج حساسية السعر وحجم المبيعات'),
    row('manufacturing-cost-analysis', 'Manufacturing Cost Analysis', 'تحليل التكاليف الصناعية', 'End-to-end review of factory utilization, scrap, utilities, and conversion costs.', 'مراجعة شاملة لكفاءة المصنع والهدر والطاقة وتكاليف التحويل.', 'Plant cost benchmarks and yield diagnostics', 'مقارنة مؤشرات المصنع وتشخيص كفاءة الإنتاج'),
    row('budgetary-control', 'Budgetary Control', 'الرقابة الموازنية', 'Linking operational approvals directly to agreed departmental budget allocations.', 'ربط الموافقات التشغيلية مباشرة بالمخصصات السارية في الموازنة.', 'Encumbrance monitoring and reallocation rules', 'متابعة الارتباطات وضوابط المناقلات'),
    row('responsibility-accounting', 'Responsibility Accounting', 'محاسبة المسؤولية', 'Aligning financial reports with controllable revenues and costs for each manager.', 'توجيه التقارير نحو البنود الخاضعة لسيطرة كل مدير أو وحدة.', 'Controllable vs. non-controllable reporting splits', 'فصل البنود القابلة وغير القابلة للرقابة'),
    row('departmental-profitability', 'Departmental Profitability Analysis', 'تحليل ربحية الأقسام', 'Measuring standalone contribution and overhead burden across operating departments.', 'قياس مساهمة كل قسم وتوزيع الأعباء غير المباشرة بصورة عادلة.', 'Department P&L matrices and allocation notes', 'مصفوفات أرباح وخسائر الأقسام'),
    row('cost-center-management', 'Cost Center Management', 'إدارة مراكز التكلفة', 'Structuring hierarchies, coding rules, and monthly reviews for support cost centers.', 'تنظيم هياكل وضوابط ترميز ومراجعات مراكز التكلفة المساندة.', 'Cost center hierarchy and reporting ownership', 'تنظيم مراكز التكلفة وتحديد مسؤولي التقارير'),
    row('profit-center-reporting', 'Profit Center Reporting', 'تقارير مراكز الربحية', 'Dedicated income tracking for revenue-generating divisions, branches, or business units.', 'تتبع نتائج الفروع والوحدات المولدة للإيرادات بصورة مستقلة.', 'Branch/unit P&L design and transfer pricing rules', 'تصميم تقارير الفروع وأسس التحويل الداخلي'),
    row('management-kpi-development', 'Management KPI Development', 'تطوير مؤشرات الأداء الإدارية', 'Defining balanced financial and operational metrics tied to clear data sources.', 'تحديد مؤشرات مالية وتشغيلية متوازنة مرتبطة بمصادر بيانات موثوقة.', 'KPI dictionary, formulas, and review cadence', 'قاموس المؤشرات والمعادلات ودورية المراجعة'),
  ],
  1
);

// 10 Payroll & Employee Financial Services preserved inside workforce-personnel (zero lost IDs, zero separate division clutter)
export const PAYROLL_SERVICES = expandCompact(
  'workforce-personnel',
  'proposed',
  'published',
  true,
  [
    row('payroll-accounting', 'Payroll Accounting', 'محاسبة الرواتب', 'General ledger posting and cost-center allocation of salaries, allowances, and accruals.', 'إثبات قيود الرواتب وتوزيعها على مراكز التكلفة والمستحقات.', 'Monthly payroll journal templates and GL reconciliations', 'نماذج قيود الرواتب ومطابقة دفتر الأستاذ'),
    row('payroll-processing', 'Payroll Processing', 'معالجة وإعداد كشوف الرواتب', 'Calculation coordination of gross pay, deductions, and net disbursement schedules.', 'تنسيق احتساب الإجمالي والاستقطاعات وجداول الصرف الصافية.', 'Cycle calculation checks and bank file preparation', 'مراجعة حسابات الدورة وتجهيز ملفات الصرف'),
    row('salary-reconciliation', 'Salary Reconciliation', 'مطابقة الرواتب', 'Reconciling payroll registers against bank disbursements, GL accounts, and tax totals.', 'مطابقة كشوف الرواتب مع التحويلات البنكية وحسابات الأستاذ والضرائب.', 'Three-way payroll-to-bank-to-GL reconciliation', 'مطابقة ثلاثية بين الكشوف والبنك والدفاتر'),
    row('employee-benefits-accounting', 'Employee Benefits Accounting', 'محاسبة مزايا العاملين', 'Tracking leave accruals, medical plans, bonuses, and variable compensation provisions.', 'تتبع مخصصات الإجازات والتأمين الطبي والحوافز والمكافآت.', 'Benefits accrual schedules and roll-forwards', 'جداول مخصصات المزايا وحركتها الدورية'),
    row('payroll-reporting', 'Payroll Reporting', 'تقارير الرواتب', 'Management summaries analyzing headcount cost trends, overtime, and budget variance.', 'ملخصات إدارية لتحليل تكاليف القوى العاملة والإضافي والانحرافات.', 'Departmental payroll analytics packs', 'حزم تحليلات الرواتب حسب الإدارات'),
    row('payroll-controls', 'Payroll Controls', 'ضوابط الرقابة على الرواتب', 'Segregation of duties covering joiners, leavers, bank changes, and cycle sign-offs.', 'الفصل بين المهام في التعيينات والاستقالات وتعديل الحسابات والاعتماد.', 'Exception logs and master-data change reviews', 'سجلات الاستثناءات ومراجعة تعديلات البيانات'),
    row('employee-expense-management', 'Employee Expense Management', 'إدارة مصروفات وعهد الموظفين', 'Structured claim verification, policy compliance checks, and reimbursement accounting.', 'مراجعة مطالبات المصروفات والتحقق من السياسات ومحاسبة السداد.', 'Expense policy matrix and receipt review checks', 'مصفوفة سياسات المصروفات ومراجعة الفواتير'),
    row('end-of-service-benefits', 'End-of-Service Benefits Accounting', 'محاسبة مكافأة نهاية الخدمة', 'Calculating and documenting financial provisions for end-of-service obligations.', 'احتساب وتوثيق المخصصات المالية لالتزامات نهاية الخدمة.', 'Provision methodology memos and movement schedules', 'مذكرات المنهجية وجداول حركة المخصص'),
    row('payroll-tax-coordination', 'Payroll Tax Coordination', 'تنسيق ضرائب الرواتب', 'Coordinating financial payroll figures with periodic salary tax declarations (non-legal).', 'تنسيق بيانات الرواتب المالية مع إقرارات ضريبة كسب العمل (خارج التمثيل القانوني).', 'Taxable base reconciliation and declaration checklists', 'مطابقة الوعاء الضريبي وقوائم المراجعة'),
    row('payroll-system-implementation', 'Payroll System Implementation', 'تطبيق أنظمة الرواتب', 'Functional requirements, parallel payroll runs, and migration checks for payroll software.', 'تحديد المتطلبات والتشغيل الموازي ومطابقة النقل لأنظمة الرواتب.', 'Parallel test reconciliation and policy mapping', 'مطابقة التشغيل الموازي ومواءمة السياسات'),
  ],
  18
);

// EXCLUDED per owner instruction: Digital Transformation & ERP Advisory is intentionally NOT exported or included in the public catalog.
export const ERP_SERVICES = [] as ReturnType<typeof expandCompact>;
