import type { BilingualText, SiteSettings } from '../types/domain';
import { OFFICIAL_OFFICE_ADDRESS } from '../utils/address';

/**
 * Authoritative ETC company profile & centralized default settings.
 * Approved owner-provided ownership and contact details take precedence over
 * legacy contact details in earlier uploaded PDFs.
 */
export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brandName: 'ETC',
  establishedYear: '2009',
  legalName: 'Egyptian For Consultations',
  legalNameAr: 'المصرية للاستشارات',
  ownerNameEn: 'Mohamed Abdel Ghany',
  ownerNameAr: 'محمد عبد الغني',
  ownerTitleEn: 'Owner & General Manager',
  ownerTitleAr: 'المالك والمدير العام',
  primaryPhone: '01004549800',
  secondaryPhone: '01027766844',
  officialEmail: 'etc@etc-et.com',
  secondaryEmail: 'mohamed@etc-et.com',
  officialWebsite: '',
  phone: '01004549800',
  officeAddressEn: OFFICIAL_OFFICE_ADDRESS.en,
  officeAddressAr: OFFICIAL_OFFICE_ADDRESS.ar,
  logoUrl: '/etc-logo.jpg',
  linkedInUrl: '',
  updatedAt: '2026-12-19T00:00:00.000Z',
};

export interface WhyEtcItem {
  index: string;
  title: BilingualText;
  description: BilingualText;
}

export interface CredentialItem {
  index: string;
  label: BilingualText;
}

export interface ApproachStep {
  index: string;
  title: BilingualText;
  description: BilingualText;
}

export const COMPANY_PROFILE = {
  brandName: 'ETC',
  establishedYear: '2009',
  legalName: {
    en: 'Egyptian For Consultations',
    ar: 'المصرية للاستشارات',
  },
  officeAddress: OFFICIAL_OFFICE_ADDRESS,
  parentAffiliationNote: {
    en: 'A group of qualified tax professionals operating under a subsidiary business unit of hpa (highly professional advisors).',
    ar: 'مجموعة من المتخصصين المؤهلين في الضرائب يعملون ضمن وحدة أعمال تابعة لـ hpa (highly professional advisors).',
  },
  whoWeAre: {
    en: [
      'In response to ongoing political, economic, and financial developments across Egypt and the MENA region—and the resulting growth in investment opportunities—sound tax planning has become a foundational pillar for business continuity and sustainability.',
      'Because commercial and regulatory circumstances shift rapidly, working alongside experienced tax professionals who understand your specific objectives is essential.',
    ],
    ar: [
      'في ظل التغيرات السياسية والاقتصادية والمالية التي يشهدها السوق المصري ومنطقة الشرق الأوسط وشمال أفريقيا، وما أتاحه ذلك من فرص استثمارية متنامية، أصبح التخطيط الضريبي السليم ركيزة أساسية لاستمرارية الأعمال واستدامتها.',
      'ونظراً لتسارع تغير الظروف التجارية والتنظيمية، يصبح التعاون مع مستشارين متخصصين يدركون أهدافكم وظروفكم التشغيلية أمراً جوهرياً.',
    ],
  },
  aboutUs: {
    en: 'ETC (Egyptian For Consultations) brings together qualified tax professionals with practical experience in international taxation, cross-border transactions, and local Egyptian tax regulations—supporting both multinational groups and national enterprises.',
    ar: 'تضم ETC (المصرية للاستشارات) نخبة من المتخصصين المؤهلين في الضرائب ذوي الخبرة العملية في الضرائب الدولية والمعاملات العابرة للحدود والتشريعات الضريبية المحلية في مصر، لدعم الشركات متعددة الجنسيات والشركات الوطنية.',
  },
  vision: {
    historicalTarget: false,
    note: {
      en: 'Strategic Vision 2030',
      ar: 'الرؤية الاستراتيجية 2030',
    },
    text: {
      en: 'To be the leading tax planning advisory firm within the MENA region by 2030.',
      ar: 'أن نكون المكتب الاستشاري الرائد في التخطيط الضريبي في منطقة الشرق الأوسط وشمال أفريقيا بحلول عام 2030.',
    },
  },
  mission: {
    en: 'Designing and supervising structured tax planning frameworks aligned with diverse business needs—establishing a sound economic tax platform that complies with local and international tax regulations while safeguarding investments from potential tax risks.',
    ar: 'تصميم والإشراف على أطر تخطيط ضريبي ملائمة لتنوع احتياجات الأعمال، من خلال بناء منصة ضريبية متوازنة اقتصادياً تتوافق مع القوانين المحلية والدولية وتحمي الاستثمارات من المخاطر الضريبية المحتملة.',
  },
  whyEtc: [
    {
      index: '01',
      title: {
        en: 'Practical Business Experience',
        ar: 'خبرة عملية قابلة للتطبيق',
      },
      description: {
        en: 'Tax professionals with extensive hands-on experience in tax planning built for real operating environments.',
        ar: 'متخصصون ضريبيون ذوو خبرة عملية واسعة في التخطيط الضريبي القابل للتطبيق داخل بيئة الأعمال الفعلية.',
      },
    },
    {
      index: '02',
      title: {
        en: 'Proactive, Tax-Secure Solutions',
        ar: 'حلول استباقية ومستدامة',
      },
      description: {
        en: 'We focus on building a stable, tax-secure foundation for long-term growth rather than relying on short-term reactive fixes.',
        ar: 'نركز على بناء بيئة ضريبية مستقرة وآمنة تدعم نمو الأعمال على المدى الطويل بدلاً من الحلول المؤقتة قصيرة الأجل.',
      },
    },
    {
      index: '03',
      title: {
        en: 'Cost-Effective Advisory',
        ar: 'كفاءة في التكلفة وجودة في التنفيذ',
      },
      description: {
        en: 'We design practical, proportionate tax frameworks structured around commercial reality and resource efficiency.',
        ar: 'نصمم حلولاً ضريبية متوازنة وعالية الكفاءة من حيث التكلفة بما يتناسب مع حجم وطبيعة كل مؤسسة.',
      },
    },
    {
      index: '04',
      title: {
        en: 'Local & International Depth',
        ar: 'تكامل الخبرة المحلية والدولية',
      },
      description: {
        en: 'A diverse team combining local Egyptian tax expertise with international taxation perspectives to deliver effective outcomes.',
        ar: 'تنوع خبرات فريقنا في مختلف مجالات الضرائب المحلية والدولية يمكننا من تقديم الحلول الأكثر فاعلية لعملائنا.',
      },
    },
  ] as WhyEtcItem[],
  credentials: [
    {
      index: '01',
      label: {
        en: 'Chartered Accountants and Tax Consultants',
        ar: 'محاسبون قانونيون ومستشارو ضرائب',
      },
    },
    {
      index: '02',
      label: {
        en: 'Members of the Egyptian Association for Public Funds and Taxation',
        ar: 'أعضاء الجمعية المصرية للمالية العامة والضرائب',
      },
    },
    {
      index: '03',
      label: {
        en: 'Members of the Egyptian Tax Association',
        ar: 'أعضاء جمعية الضرائب المصرية',
      },
    },
    {
      index: '04',
      label: {
        en: 'Members of the International Tax Association',
        ar: 'أعضاء جمعية الضرائب الدولية',
      },
    },
    {
      index: '05',
      label: {
        en: 'Members of the Egyptian Chartered Accountants',
        ar: 'أعضاء جمعية المحاسبين القانونيين المصرية',
      },
    },
  ] as CredentialItem[],
  approach: [
    {
      index: '01',
      title: { en: 'Diagnostic Review', ar: 'التقييم والتشخيص الأولي' },
      description: {
        en: 'We examine your entity structure, transaction flows, accounting records, and regulatory exposure to establish a clear factual baseline.',
        ar: 'ندرس هيكل الكيان وتدفقات المعاملات والسجلات المالية والتعرض التنظيمي لوضع خط أساس واقعي وواضح.',
      },
    },
    {
      index: '02',
      title: { en: 'Structured Framework Design', ar: 'تصميم إطار العمل' },
      description: {
        en: 'We design tailored, compliant tax or financial frameworks aligned with Egyptian laws, applicable treaties, and commercial objectives.',
        ar: 'نصمم أطر عمل ضريبية ومالية مخصصة ومتوافقة مع القوانين المصرية والاتفاقيات الدولية والأهداف التجارية.',
      },
    },
    {
      index: '03',
      title: { en: 'Coordinated Implementation', ar: 'التنفيذ المنسق والمتابعة' },
      description: {
        en: 'Our advisors collaborate directly with your finance and legal teams to document procedures, prepare filings, and support execution.',
        ar: 'يتعاون مستشارونا مباشرة مع فرقكم المالية والقانونية لتوثيق الإجراءات وإعداد الإقرارات ودعم التنفيذ.',
      },
    },
    {
      index: '04',
      title: { en: 'Ongoing Governance', ar: 'الحوكمة والمتابعة المستمرة' },
      description: {
        en: 'As legislation and business priorities evolve, we review positions periodically so controls and compliance stay resilient.',
        ar: 'مع تطور التشريعات وأولويات الأعمال، نراجع المواقف بصفة دورية لضمان استمرارية الامتثال وقوة الضوابط.',
      },
    },
  ] as ApproachStep[],
  sourceAttribution: {
    en: 'Ownership and official contact details updated and approved directly by the company owner. Additional service lines remain subject to administrator review and publication.',
    ar: 'تم تحديث واعتماد بيانات الملكية والاتصال الرسمية مباشرة من مالك الشركة. وتظل خطوط الخدمات الإضافية قيد مراجعة الإدارة واعتماد نشرها.',
  },
};

export const HERO_VISUALS = {
  heroMain: '/src/assets/images/hero_financial_architecture_1797680906961.jpg',
  taxGlass: '/src/assets/images/tax_advisory_glass_1797680906957.jpg',
  accountingMarble: '/src/assets/images/accounting_ledger_modern_1797680907135.jpg',
  auditAtrium: '/src/assets/images/audit_governance_pillar_1797681921782.jpg',
  advisoryVista: '/src/assets/images/advisory_horizon_minimal_1797680908056.jpg',
};
