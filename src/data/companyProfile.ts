import type { BilingualText, SiteSettings } from '../types/domain';
import { OFFICIAL_OFFICE_ADDRESS } from '../utils/address';

export const OFFICIAL_FACEBOOK_URL =
  'https://www.facebook.com/share/19EqKdsb65/?mibextid=wwXIfr';

/**
 * ETC company profile and default public settings.
 */
export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brandName: 'ETC',
  establishedYear: '2009',
  legalName: 'Egyptian Tax for Consultation (ETC)',
  legalNameAr: 'المصرية للاستشارات الضريبية (ETC)',
  ownerNameEn: 'Mohamed Abdel Ghany',
  ownerNameAr: 'محمد عبد الغني',
  ownerTitleEn: 'Owner & General Manager',
  ownerTitleAr: 'المالك والمدير العام',
  primaryPhone: '01004549800',
  secondaryPhone: '01027766844',
  officialEmail: 'etc@etc-et.com',
  secondaryEmail: 'mohamed@etc-et.com',
  officialWebsite: 'https://www.etc-et.com',
  phone: '01004549800',
  officeAddressEn: OFFICIAL_OFFICE_ADDRESS.en,
  officeAddressAr: OFFICIAL_OFFICE_ADDRESS.ar,
  logoUrl: '/etc-logo.jpg',
  facebookUrl: OFFICIAL_FACEBOOK_URL,
  linkedInUrl: '',
  updatedAt: '2026-12-22T00:00:00.000Z',
};

export const CORPORATE_PLACEHOLDERS = {
  officeHours: '[OFFICE_HOURS]',
  crNumber: '[CR_NUMBER]',
  taxId: '[TAX_ID]',
  auditLicenseNo: '[LICENSE_NO]',
  googleMapsPinUrl: '[GOOGLE_MAPS_PIN_URL]',
  careersEmail: 'careers@etc-et.com',
} as const;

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
    en: 'Egyptian Tax for Consultation (ETC)',
    ar: 'المصرية للاستشارات الضريبية (ETC)',
  },
  officeAddress: OFFICIAL_OFFICE_ADDRESS,
  parentAffiliationNote: {
    en: 'A specialist tax and advisory practice affiliated with hpa (highly professional advisors).',
    ar: 'مكتب متخصص في الضرائب والاستشارات يعمل ضمن شبكة أعمال تابعة لمجموعة',
  },
  parentAffiliationName: 'hpa (highly professional advisors)',
  whoWeAre: {
    en: [
      'In response to ongoing economic and financial developments across Egypt and the Middle East and North Africa (MENA) region—and the resulting growth in investment opportunities—sound tax planning has become a cornerstone of business continuity and sustainable growth.',
      'Because commercial and regulatory conditions evolve quickly, working alongside experienced tax advisors who understand your specific objectives is essential.',
    ],
    ar: [
      'في ظل التطورات الاقتصادية والمالية المتسارعة في مصر ومنطقة الشرق الأوسط وشمال أفريقيا (MENA)، وما تفتحه من فرص استثمارية متنامية، أصبح التخطيط الضريبي السليم ركيزة أساسية لاستمرارية أعمالك واستدامتها.',
      'ونظرًا لتسارع تغير الظروف التجارية والتنظيمية، يصبح العمل مع مستشاري ضرائب ذوي خبرة يفهمون أهدافك التشغيلية أمرًا جوهريًا.',
    ],
  },
  aboutUs: {
    en: 'Egyptian Tax for Consultation (ETC) brings together qualified tax and accounting professionals with practical experience in international taxation, cross-border transactions, and Egyptian tax regulations—supporting both multinational groups and national enterprises.',
    ar: 'تضم المصرية للاستشارات الضريبية (ETC) نخبة من المتخصصين المؤهلين في الضرائب والمحاسبة ذوي الخبرة العملية في الضرائب الدولية والمعاملات العابرة للحدود والتشريعات الضريبية المصرية، لدعم الشركات متعددة الجنسيات والشركات الوطنية.',
  },
  vision: {
    historicalTarget: false,
    note: {
      en: 'Vision 2030',
      ar: 'رؤيتنا 2030',
    },
    text: {
      en: 'To be a leading tax planning and financial advisory firm across the MENA region by 2030.',
      ar: 'أن نكون في طليعة المكاتب الاستشارية في التخطيط الضريبي والاستشارات المالية في منطقة الشرق الأوسط وشمال أفريقيا بحلول عام 2030.',
    },
  },
  mission: {
    en: 'Designing and supervising structured tax planning frameworks tailored to diverse business needs—building a balanced economic foundation that complies with local and international tax regulations while protecting investments from potential tax risks.',
    ar: 'تصميم أطر تخطيط ضريبي متكاملة والإشراف عليها بما يلائم تنوع احتياجات الأعمال، لبناء أساس اقتصادي متوازن يتوافق مع القوانين المحلية والدولية ويحمي استثماراتك من المخاطر الضريبية المحتملة.',
  },
  whyEtc: [
    {
      index: '01',
      title: {
        en: 'Practical Business Experience',
        ar: 'خبرة عملية قابلة للتطبيق',
      },
      description: {
        en: 'Tax professionals with hands-on experience building tax planning frameworks for everyday operating environments.',
        ar: 'متخصصون ضريبيون ذوو خبرة عملية واسعة في التخطيط الضريبي المصمم لبيئة الأعمال اليومية.',
      },
    },
    {
      index: '02',
      title: {
        en: 'Proactive, Tax-Secure Solutions',
        ar: 'حلول استباقية ومستدامة',
      },
      description: {
        en: 'We focus on building a stable, compliant tax foundation for long-term growth rather than relying on short-term reactive fixes.',
        ar: 'نركز على بناء أساس ضريبي مستقر ومتوافق يدعم نمو أعمالك على المدى الطويل بدلًا من الحلول المؤقتة قصيرة الأجل.',
      },
    },
    {
      index: '03',
      title: {
        en: 'Cost-Effective Advisory',
        ar: 'كفاءة في التكلفة وجودة في التنفيذ',
      },
      description: {
        en: 'We design practical, proportionate tax frameworks shaped around commercial reality and resource efficiency.',
        ar: 'نصمم حلولًا ضريبية متوازنة وعالية الكفاءة من حيث التكلفة بما يتناسب مع حجم وطبيعة كل مؤسسة.',
      },
    },
    {
      index: '04',
      title: {
        en: 'Local & International Depth',
        ar: 'تكامل الخبرة المحلية والدولية',
      },
      description: {
        en: 'A multidisciplinary team combining Egyptian tax knowledge with cross-border international tax perspectives.',
        ar: 'يجمع فريقنا بين الخبرة العميقة في الضرائب المحلية في مصر والرؤية الدولية للمعاملات العابرة للحدود.',
      },
    },
  ] as WhyEtcItem[],
  credentials: [
    {
      index: '01',
      label: {
        en: 'Egyptian Society of Accountants and Auditors (ESAA)',
        ar: 'جمعية المحاسبين والمراجعين المصرية (ESAA)',
      },
    },
    {
      index: '02',
      label: {
        en: 'Egyptian Society for Public Finance and Taxation',
        ar: 'الجمعية المصرية للمالية العامة والضرائب',
      },
    },
    {
      index: '03',
      label: {
        en: 'International Fiscal Association (IFA) — Egypt Branch',
        ar: 'الجمعية الدولية للضرائب (IFA) — فرع مصر',
      },
    },
    {
      index: '04',
      label: {
        en: 'Chartered Accountants and Tax Consultants',
        ar: 'محاسبون قانونيون ومستشارو ضرائب',
      },
    },
  ] as CredentialItem[],
  approach: [
    {
      index: '01',
      title: { en: 'Diagnostic Review', ar: 'التشخيص والتقييم الأولي' },
      description: {
        en: 'We examine your entity structure, transaction flows, accounting records, and regulatory exposure to establish a clear factual baseline.',
        ar: 'ندرس هيكل كيانك وتدفقات معاملاتك وسجلاتك المالية والتزاماتك التنظيمية لوضع خط أساس واضح.',
      },
    },
    {
      index: '02',
      title: { en: 'Framework Design', ar: 'تصميم إطار العمل' },
      description: {
        en: 'We design tailored, compliant tax and financial frameworks aligned with Egyptian laws, applicable treaties, and commercial objectives.',
        ar: 'نصمم أطر عمل ضريبية ومالية مخصصة ومتوافقة مع القوانين المصرية والاتفاقيات الدولية وأهدافك التجارية.',
      },
    },
    {
      index: '03',
      title: { en: 'Coordinated Implementation', ar: 'التنفيذ المنسق والمتابعة' },
      description: {
        en: 'Our advisors work alongside your finance and legal teams to organize procedures, prepare filings, and support execution.',
        ar: 'يعمل مستشارونا بالتنسيق المباشر مع فرقك المالية والقانونية لتنظيم الإجراءات وإعداد الإقرارات ودعم التنفيذ.',
      },
    },
    {
      index: '04',
      title: { en: 'Ongoing Governance', ar: 'الحوكمة والمتابعة المستمرة' },
      description: {
        en: 'As legislation and business priorities evolve, we review positions periodically so controls and compliance remain resilient.',
        ar: 'مع تطور التشريعات وأولويات عملك، نراجع مواقفك بصفة دورية لضمان استمرارية الامتثال وقوة الضوابط.',
      },
    },
  ] as ApproachStep[],
  sourceAttribution: {
    en: '',
    ar: '',
  },
};

export const HERO_VISUALS = {
  heroMain: '/images/hero_financial_architecture_1797680906961.jpg',
  taxGlass: '/images/tax_advisory_glass_1797680906957.jpg',
  accountingMarble: '/images/accounting_ledger_modern_1797680907135.jpg',
  auditAtrium: '/images/audit_governance_pillar_1797681921782.jpg',
  advisoryVista: '/images/advisory_horizon_minimal_1797680908056.jpg',
};
