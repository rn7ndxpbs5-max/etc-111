import type { Locale } from '../types/domain';

/**
 * Industry categories derived strictly from explicit sector text
 * appearing inside the authentic partner logos from ETC's company profile.
 * Partners without explicit sector wording in their logo keep `industry: undefined`
 * so no unverified industry classifications are invented.
 */
export type PartnerIndustryId =
  | 'construction-engineering'
  | 'hospitality'
  | 'real-estate'
  | 'technology-it'
  | 'trade-logistics'
  | 'manufacturing-food'
  | 'aviation-training';

export interface PartnerIndustryDefinition {
  id: PartnerIndustryId;
  label: Record<Locale, string>;
}

export interface PartnerRecord {
  id: string;
  name: string;
  /** Arabic brand form shown alongside RTL labels only when printed on the official logo. */
  nameAr: string;
  /** Exact authentic logo cropped from the ETC company profile. */
  logo?: string;
  /** Only assigned when the sector is explicitly stated on the authentic logo. */
  industry?: PartnerIndustryId;
  /** Never fabricated. Only populate when an official verified URL is supplied. */
  website?: string;
  /** Brief factual source note documenting logo provenance. */
  sourceNote: string;
  verified: boolean;
  approvedForPublication: boolean;
  featuredOnHome: boolean;
  displayOrder: number;
}

export const PARTNER_INDUSTRIES: PartnerIndustryDefinition[] = [
  {
    id: 'construction-engineering',
    label: {
      en: 'Construction & Engineering',
      ar: 'الإنشاءات والهندسة',
    },
  },
  {
    id: 'trade-logistics',
    label: {
      en: 'Trade & Logistics',
      ar: 'التجارة والشحن',
    },
  },
  {
    id: 'hospitality',
    label: {
      en: 'Hospitality',
      ar: 'الضيافة والفنادق',
    },
  },
  {
    id: 'real-estate',
    label: {
      en: 'Real Estate',
      ar: 'التطوير العقاري',
    },
  },
  {
    id: 'technology-it',
    label: {
      en: 'Technology & Software',
      ar: 'التكنولوجيا والبرمجيات',
    },
  },
  {
    id: 'manufacturing-food',
    label: {
      en: 'Manufacturing & Food',
      ar: 'الصناعات الغذائية',
    },
  },
  {
    id: 'aviation-training',
    label: {
      en: 'Aviation & Training',
      ar: 'الطيران والتدريب',
    },
  },
];

/**
 * Centralized ETC Success Partners dataset.
 * Primary source: ETC Company Profile partners sheet uploaded by ETC.
 *
 * Publication policy:
 * Public views MUST only display records where:
 *   verified === true && approvedForPublication === true
 */
export const PARTNERS_CATALOG: PartnerRecord[] = [
  {
    id: 'al-amar',
    name: 'Al Amar',
    nameAr: 'الآمار',
    logo: '/images/partners/al-amar.png',
    sourceNote: 'Cropped from ETC company profile partners sheet (Row 1). Logo reads "alamar / الآمار".',
    verified: true,
    approvedForPublication: true,
    featuredOnHome: true,
    displayOrder: 1,
  },
  {
    id: 'uefcon',
    name: 'UEFCON',
    nameAr: 'UEFCON — الصعيد لصناعة المركزات والعصائر',
    logo: '/images/partners/uefcon.png',
    industry: 'manufacturing-food',
    sourceNote: 'Cropped from ETC company profile partners sheet (Row 1). Logo reads "Upper Egypt for Concentrates".',
    verified: true,
    approvedForPublication: true,
    featuredOnHome: true,
    displayOrder: 2,
  },
  {
    id: 'el-ghoniemy-group',
    name: 'El Ghoniemy Group',
    nameAr: 'El Ghoniemy Group',
    logo: '/images/partners/el-ghoniemy-group.png',
    sourceNote: 'Cropped from ETC company profile partners sheet (Row 1). Spelling follows logo text "EL GHONIEMY GROUP".',
    verified: true,
    approvedForPublication: true,
    featuredOnHome: true,
    displayOrder: 3,
  },
  {
    id: 'transocean',
    name: 'Transocean',
    nameAr: 'Transocean — عبر المحيط',
    logo: '/images/partners/transocean.png',
    industry: 'trade-logistics',
    sourceNote: 'Cropped from ETC company profile partners sheet (Row 1). Logo reads "TRANSOCEAN TFO Forwarding & Commerce / عبر المحيط".',
    verified: true,
    approvedForPublication: true,
    featuredOnHome: true,
    displayOrder: 4,
  },
  {
    id: 'mosa-trade',
    name: 'Mosa Trade',
    nameAr: 'Mosa Trade',
    logo: '/images/partners/mosa-trade.png',
    sourceNote: 'Cropped from ETC company profile partners sheet (Row 1). Logo text reads "Mosa Trade" (preliminary list noted "Mosa Seeds").',
    verified: true,
    approvedForPublication: true,
    featuredOnHome: false,
    displayOrder: 5,
  },
  {
    id: 'intalio',
    name: 'Intalio',
    nameAr: 'Intalio',
    logo: '/images/partners/intalio.png',
    sourceNote: 'Cropped from ETC company profile partners sheet (Row 2). Logo reads "intalio".',
    verified: true,
    approvedForPublication: true,
    featuredOnHome: true,
    displayOrder: 6,
  },
  {
    id: 'icon-creations',
    name: 'icon creations',
    nameAr: 'icon creations',
    logo: '/images/partners/icon-creations.png',
    sourceNote: 'Cropped from ETC company profile partners sheet (Row 2). Logo reads "icon creations".',
    verified: true,
    approvedForPublication: true,
    featuredOnHome: true,
    displayOrder: 7,
  },
  {
    id: 'modern-construction',
    name: 'Modern Construction',
    nameAr: 'البناء الحديث — Modern Construction',
    logo: '/images/partners/modern-construction.png',
    industry: 'construction-engineering',
    sourceNote: 'Cropped from ETC company profile partners sheet (Row 2). Logo reads "البناء الحديث / Modern Construction".',
    verified: true,
    approvedForPublication: true,
    featuredOnHome: true,
    displayOrder: 8,
  },
  {
    id: 'metra',
    name: 'Metra',
    nameAr: 'Metra',
    logo: '/images/partners/metra.png',
    industry: 'technology-it',
    sourceNote: 'Cropped from ETC company profile partners sheet (Row 2). Logo reads "metra — when IT matters".',
    verified: true,
    approvedForPublication: true,
    featuredOnHome: true,
    displayOrder: 9,
  },
  {
    id: 'suplyd',
    name: 'Suplyd',
    nameAr: 'Suplyd',
    logo: '/images/partners/suplyd.png',
    sourceNote: 'Cropped from ETC company profile partners sheet (Row 2). Logo reads "Suplyd.".',
    verified: true,
    approvedForPublication: true,
    featuredOnHome: true,
    displayOrder: 10,
  },
  {
    id: 'speed',
    name: 'SPEED Import & Export',
    nameAr: 'SPEED Import & Export',
    logo: '/images/partners/speed.png',
    industry: 'trade-logistics',
    sourceNote: 'Cropped from ETC company profile partners sheet (Row 2). Logo reads "SPEED Import & Export".',
    verified: true,
    approvedForPublication: true,
    featuredOnHome: true,
    displayOrder: 11,
  },
  {
    id: 'al-safwa',
    name: 'Al Safwa',
    nameAr: 'Al Safwa',
    logo: '/images/partners/al-safwa.png',
    sourceNote: 'Cropped from ETC company profile partners sheet (Row 3). Logo reads "AL SAFWA".',
    verified: true,
    approvedForPublication: true,
    featuredOnHome: false,
    displayOrder: 12,
  },
  {
    id: 'blend-hotels-resorts',
    name: 'Blend Hotels & Resorts',
    nameAr: 'Blend Hotels & Resorts',
    logo: '/images/partners/blend-hotels.png',
    industry: 'hospitality',
    sourceNote: 'Cropped from ETC company profile partners sheet (Row 3). Logo reads "Blend Hotels & Resorts".',
    verified: true,
    approvedForPublication: true,
    featuredOnHome: true,
    displayOrder: 13,
  },
  {
    id: 'continental-hotel-hurghada',
    name: 'Continental Hotel Hurghada',
    nameAr: 'Continental Hotel Hurghada',
    logo: '/images/partners/continental-hotel.png',
    industry: 'hospitality',
    sourceNote: 'Cropped from ETC company profile partners sheet (Row 3). Logo reads "Continental Hotel HURGHADA".',
    verified: true,
    approvedForPublication: true,
    featuredOnHome: true,
    displayOrder: 14,
  },
  {
    id: 'el-bawady',
    name: 'El Bawady',
    nameAr: 'البوادى',
    logo: '/images/partners/el-bawady.png',
    sourceNote: 'Cropped from ETC company profile partners sheet (Row 3). Arabic logo clearly reads "البوادى" (preliminary list noted "Al Hawady").',
    verified: true,
    approvedForPublication: true,
    featuredOnHome: true,
    displayOrder: 15,
  },
  {
    id: 'leaders-aviation-academy',
    name: 'Leaders Aviation Academy',
    nameAr: 'Leaders Aviation Academy',
    logo: '/images/partners/leaders-aviation.png',
    industry: 'aviation-training',
    sourceNote: 'Cropped from ETC company profile partners sheet (Row 3). Logo reads "Leaders aviation academy / Screen".',
    verified: true,
    approvedForPublication: true,
    featuredOnHome: true,
    displayOrder: 16,
  },
  {
    id: 'pce',
    name: 'PCE',
    nameAr: 'PCE — الدقة للاستشارات الهندسية',
    logo: '/images/partners/pce.png',
    industry: 'construction-engineering',
    sourceNote: 'Cropped from ETC company profile partners sheet (Row 4). Logo reads "PCE — Precision Consulting Engineering / الدقة للاستشارات الهندسية".',
    verified: true,
    approvedForPublication: true,
    featuredOnHome: true,
    displayOrder: 17,
  },
  {
    id: 'best-home',
    name: 'Best Home',
    nameAr: 'Best Home',
    logo: '/images/partners/best-home.png',
    industry: 'real-estate',
    sourceNote: 'Cropped from ETC company profile partners sheet (Row 4). Logo reads "BEST HOME — Broker Real Estate".',
    verified: true,
    approvedForPublication: true,
    featuredOnHome: false,
    displayOrder: 18,
  },
  {
    id: 'bakkah',
    name: 'Bakkah',
    nameAr: 'Bakkah',
    logo: '/images/partners/bakkah.png',
    industry: 'trade-logistics',
    sourceNote: 'Cropped from ETC company profile partners sheet (Row 4). Logo reads "Bakkah Trading & Industrial".',
    verified: true,
    approvedForPublication: true,
    featuredOnHome: false,
    displayOrder: 19,
  },
  {
    id: 'blue-rock',
    name: 'Blue Rock',
    nameAr: 'Blue Rock',
    logo: '/images/partners/blue-rock.png',
    industry: 'real-estate',
    sourceNote: 'Cropped from ETC company profile partners sheet (Row 4). Logo reads "BLUE ROCK — Real Estate Marketing and Investment".',
    verified: true,
    approvedForPublication: true,
    featuredOnHome: true,
    displayOrder: 20,
  },
  {
    id: 'arabyads',
    name: 'ArabyAds',
    nameAr: 'ArabyAds',
    logo: '/images/partners/arabyads.png',
    sourceNote: 'Cropped from ETC company profile partners sheet (Row 4). Logo reads "ArabyAds".',
    verified: true,
    approvedForPublication: true,
    featuredOnHome: true,
    displayOrder: 21,
  },
  {
    id: 'ajwa-group',
    name: 'AJWA Group',
    nameAr: 'AJWA Group',
    logo: '/images/partners/ajwa-group.png',
    sourceNote: 'Cropped from ETC company profile partners sheet (Row 4). Logo reads "AJWA Group".',
    verified: true,
    approvedForPublication: true,
    featuredOnHome: true,
    displayOrder: 22,
  },
  {
    id: 'khabeer',
    name: 'Khabeer Software Industries',
    nameAr: 'Khabeer Software Industries',
    logo: '/images/partners/khabeer.png',
    industry: 'technology-it',
    sourceNote: 'Cropped from ETC company profile partners sheet (Row 4). Logo reads "KHABEER Software Industries".',
    verified: true,
    approvedForPublication: true,
    featuredOnHome: false,
    displayOrder: 23,
  },
  {
    id: 'black-horse',
    name: 'Black Horse',
    nameAr: 'Black Horse',
    logo: '/images/partners/black-horse.png',
    sourceNote: 'Cropped from ETC company profile partners sheet (Row 5). Logo reads "BLACK HORSE".',
    verified: true,
    approvedForPublication: true,
    featuredOnHome: false,
    displayOrder: 24,
  },
  {
    id: 'trust-engineering',
    name: 'Trust Engineering',
    nameAr: 'Trust Engineering',
    logo: '/images/partners/trust-engineering.png',
    industry: 'construction-engineering',
    sourceNote: 'Cropped from ETC company profile partners sheet (Row 5). Logo reads "TRUST ENGINEERING".',
    verified: true,
    approvedForPublication: true,
    featuredOnHome: true,
    displayOrder: 25,
  },
  {
    id: 'transchem-shipping',
    name: 'Transchem Shipping',
    nameAr: 'Transchem Shipping',
    logo: '/images/partners/transchem-shipping.png',
    industry: 'trade-logistics',
    sourceNote: 'Cropped from ETC company profile partners sheet (Row 5). Note: "ng" is slightly clipped on the right edge of the source collage image.',
    verified: true,
    approvedForPublication: true,
    featuredOnHome: false,
    displayOrder: 26,
  },
  {
    id: 'phere-egypt',
    name: 'PHERE EGYPT',
    nameAr: 'PHERE EGYPT',
    logo: '/images/partners/phere-egypt.png',
    sourceNote: 'Cropped from ETC company profile partners sheet (Row 5). Logo reads "PHERE EGYPT".',
    verified: true,
    approvedForPublication: true,
    featuredOnHome: true,
    displayOrder: 27,
  },
  // Additional logos visible in the uploaded company profile sheet, NOT included in the
  // preliminary 27-item request list. Kept unpublished pending explicit approval.
  {
    id: 'cts',
    name: 'CTS',
    nameAr: 'CTS',
    sourceNote: 'Visible in ETC company profile sheet (Row 1, far left). Not in preliminary 27-item list — awaiting approval.',
    verified: true,
    approvedForPublication: false,
    featuredOnHome: false,
    displayOrder: 28,
  },
  {
    id: 'efpa',
    name: 'Egyptian Family Planning Association',
    nameAr: 'الجمعية المصرية لتنظيم الأسرة',
    sourceNote: 'Visible in ETC company profile sheet (Row 5, far left). Not in preliminary 27-item list — awaiting approval.',
    verified: true,
    approvedForPublication: false,
    featuredOnHome: false,
    displayOrder: 29,
  },
  {
    id: 'egec',
    name: 'EGEC',
    nameAr: 'EGEC',
    sourceNote: 'Visible in ETC company profile sheet (Row 5, right of Transchem). Not in preliminary 27-item list — awaiting approval.',
    verified: true,
    approvedForPublication: false,
    featuredOnHome: false,
    displayOrder: 30,
  },
];

function normalizePartnerKey(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ');
}

/**
 * Returns deduplicated, sorted partners that are BOTH verified AND approved for publication.
 */
export function getPublishedPartners(): PartnerRecord[] {
  const seenIds = new Set<string>();
  const seenNames = new Set<string>();
  return [...PARTNERS_CATALOG]
    .filter((p) => p.verified === true && p.approvedForPublication === true && Boolean(p.logo))
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .filter((p) => {
      const idKey = p.id.trim().toLowerCase();
      const nameKey = normalizePartnerKey(p.name);
      if (seenIds.has(idKey) || seenNames.has(nameKey)) return false;
      seenIds.add(idKey);
      seenNames.add(nameKey);
      return true;
    });
}

/**
 * Returns curated featured partners for the homepage horizontal showcase.
 */
export function getFeaturedPartners(): PartnerRecord[] {
  return getPublishedPartners().filter((p) => p.featuredOnHome);
}

/**
 * Returns only industry filters that contain at least one published partner.
 */
export function getActivePartnerIndustries(): PartnerIndustryDefinition[] {
  const published = getPublishedPartners();
  const used = new Set<PartnerIndustryId>();
  for (const p of published) {
    if (p.industry) used.add(p.industry);
  }
  return PARTNER_INDUSTRIES.filter((ind) => used.has(ind.id));
}

export function getPartnerIndustryLabel(
  id: PartnerIndustryId | undefined,
  locale: Locale
): string | null {
  if (!id) return null;
  const found = PARTNER_INDUSTRIES.find((ind) => ind.id === id);
  return found ? found.label[locale] : null;
}
