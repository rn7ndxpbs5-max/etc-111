import type { DivisionId, ServiceItem, ServiceSourceType, ServiceStatus } from '../types/domain';

export interface SeedSpec {
  id: string;
  titleEn: string;
  titleAr: string;
  summaryEn: string;
  summaryAr: string;
  introEn: string;
  introAr: string;
  challengesEn: string[];
  challengesAr: string[];
  approachEn: string;
  approachAr: string;
  scopeEn: string[];
  scopeAr: string[];
  benefitsEn: string[];
  benefitsAr: string[];
  regulated?: boolean;
  featured?: boolean;
  status?: ServiceStatus;
  sourceType?: ServiceSourceType;
  relatedServiceIds?: string[];
}

export function buildDivisionServices(
  divisionId: DivisionId,
  defaults: { status: ServiceStatus; sourceType: ServiceSourceType; regulated: boolean },
  specs: SeedSpec[],
  startOrder = 1
): ServiceItem[] {
  return specs.map((spec, idx) => ({
    id: spec.id,
    slug: spec.id,
    divisionId,
    sourceType: spec.sourceType ?? defaults.sourceType,
    status: spec.status ?? defaults.status,
    regulated: spec.regulated ?? defaults.regulated,
    featured: spec.featured ?? false,
    displayOrder: startOrder + idx,
    titleEn: spec.titleEn,
    titleAr: spec.titleAr,
    summaryEn: spec.summaryEn,
    summaryAr: spec.summaryAr,
    introEn: spec.introEn,
    introAr: spec.introAr,
    challengesEn: spec.challengesEn,
    challengesAr: spec.challengesAr,
    approachEn: spec.approachEn,
    approachAr: spec.approachAr,
    scopeEn: spec.scopeEn,
    scopeAr: spec.scopeAr,
    benefitsEn: spec.benefitsEn,
    benefitsAr: spec.benefitsAr,
    relatedServiceIds: spec.relatedServiceIds ?? [],
    seoTitleEn: `${spec.titleEn} | ETC`,
    seoTitleAr: `${spec.titleAr} | ETC`,
    seoDescriptionEn: spec.summaryEn,
    seoDescriptionAr: spec.summaryAr,
    updatedAt: '2026-12-19T00:00:00.000Z',
  }));
}

export function expandCompact(
  divisionId: DivisionId,
  sourceType: ServiceSourceType,
  status: ServiceStatus,
  regulated: boolean,
  rows: Array<{
    id: string;
    en: string;
    ar: string;
    sumEn: string;
    sumAr: string;
    scopeEn: string[];
    scopeAr: string[];
    chalEn: string[];
    chalAr: string[];
    benEn: string[];
    benAr: string[];
  }>,
  startOrder = 1
): ServiceItem[] {
  return rows.map((r, idx) => ({
    id: r.id,
    slug: r.id,
    divisionId,
    sourceType,
    status,
    regulated,
    featured: idx < 2 && status === 'published',
    displayOrder: startOrder + idx,
    titleEn: r.en,
    titleAr: r.ar,
    summaryEn: r.sumEn,
    summaryAr: r.sumAr,
    introEn: `${r.en} is structured within ETC’s ${divisionId.replace(/-/g, ' ')} practice to deliver disciplined, transparent, and compliant execution tailored to your organization’s operational realities.`,
    introAr: `تُقدم خدمة ${r.ar} ضمن نطاق خدمات المصرية للاستشارات الضريبية (ETC) لتحقيق تنفيذ منضبط وواضح ومتوافق مع المتطلبات التنظيمية والتشغيلية لمؤسستك.`,
    challengesEn: r.chalEn,
    challengesAr: r.chalAr,
    approachEn: `Our specialists evaluate your current ${r.en.toLowerCase()} workflows, identify documentation and control gaps, and deliver a tailored implementation roadmap coordinated with your internal team.`,
    approachAr: `يقوم متخصصونا بتقييم الإجراءات الحالية المرتبطة بـ ${r.ar}، وتحديد فجوات التوثيق والرقابة، وتقديم خارطة طريق عملية بالتنسيق المباشر مع فريقكم الداخلي.`,
    scopeEn: r.scopeEn,
    scopeAr: r.scopeAr,
    benefitsEn: r.benEn,
    benefitsAr: r.benAr,
    relatedServiceIds: rows
      .filter((other) => other.id !== r.id)
      .slice(idx % Math.max(1, rows.length - 3), (idx % Math.max(1, rows.length - 3)) + 3)
      .map((other) => other.id),
    seoTitleEn: `${r.en} | ETC`,
    seoTitleAr: `${r.ar} | ETC`,
    seoDescriptionEn: r.sumEn,
    seoDescriptionAr: r.sumAr,
    updatedAt: '2026-12-19T00:00:00.000Z',
  }));
}
