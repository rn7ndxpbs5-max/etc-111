import test from 'node:test';
import assert from 'node:assert/strict';
import { DIVISION_GROUPS, INITIAL_SERVICES, SERVICE_DIVISIONS } from '../data/serviceCatalog';
import { INDUSTRIES, getIndustryBySlug } from '../data/industries';
import { UI_COPY } from '../data/i18n';
import {
  canAdministerSite,
  canEditContent,
  canManageRequests,
  filterServices,
  getRelatedServices,
  mergeServiceOverrides,
  normalizeSearchText,
} from './catalogHelpers';

function collectKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      keys.push(...collectKeys(v as Record<string, unknown>, path));
    } else {
      keys.push(path);
    }
  }
  return keys.sort();
}

test('catalog contains all 18 service divisions, 5 groups, 11 industry sectors, and 273 services', () => {
  assert.equal(DIVISION_GROUPS.length, 5);
  assert.equal(SERVICE_DIVISIONS.length, 18);
  assert.equal(INDUSTRIES.length, 11);

  const count = (divId: string) => INITIAL_SERVICES.filter((s) => s.divisionId === divId).length;
  assert.equal(count('tax-services'), 20);
  assert.equal(count('international-tax'), 10);
  assert.equal(count('transfer-pricing'), 10);
  assert.equal(count('accounting-bookkeeping'), 25);
  assert.equal(count('financial-reporting'), 18);
  assert.equal(count('audit-assurance'), 20);
  assert.equal(count('management-cost-accounting'), 20);
  assert.equal(count('financial-advisory'), 25);
  assert.equal(count('outsourced-cfo'), 10);
  assert.equal(count('business-valuation'), 9);
  assert.equal(count('feasibility-studies'), 11);
  assert.equal(count('company-formation'), 12);
  assert.equal(count('corporate-legal'), 10);
  assert.equal(count('business-outsourcing'), 8);
  assert.equal(count('business-compliance'), 8);
  assert.equal(count('social-insurance'), 18);
  assert.equal(count('contractors-social-insurance'), 12);
  assert.equal(count('workforce-personnel'), 27);

  assert.equal(INITIAL_SERVICES.length, 273);
  assert.equal(
    INITIAL_SERVICES.filter((s) => s.sourceType === 'documented' && s.status === 'published').length,
    13
  );
  assert.equal(
    INITIAL_SERVICES.every((s) => s.status === 'published'),
    true
  );
});

test('excluded divisions and customs/logistics advisory do not appear in public catalog', () => {
  const divIds = new Set<string>(SERVICE_DIVISIONS.map((d) => d.id));
  assert.equal(divIds.has('accounting-technology-erp'), false);
  assert.equal(divIds.has('payroll-employee-services'), false);
  assert.equal(divIds.has('social-insurance-workforce'), false);

  for (const srv of INITIAL_SERVICES) {
    assert.notEqual(srv.divisionId as string, 'accounting-technology-erp');
    assert.doesNotMatch(`${srv.titleEn} ${srv.summaryEn}`, /customs\s*&\s*logistics/i);
    assert.doesNotMatch(`${srv.titleAr} ${srv.summaryAr}`, /الاستشارات الجمركية|الجمارك واللوجستيات/);
  }

  for (const ind of INDUSTRIES) {
    assert.notEqual(ind.slug, 'logistics');
    assert.ok(ind.relevantDivisionIds.every((id) => divIds.has(id)));
    assert.ok(ind.overview.en.trim().length > 0 && ind.overview.ar.trim().length > 0);
    assert.ok(ind.servicesFocus.en.length >= 3 && ind.servicesFocus.ar.length >= 3);
  }
  assert.ok(getIndustryBySlug('import-export'));
});

test('all services have unique IDs/slugs, valid references, complete EN/AR copy, and SEO metadata', () => {
  const ids = new Set<string>();
  const slugs = new Set<string>();
  const divIds = new Set<string>(SERVICE_DIVISIONS.map((d) => d.id));

  for (const srv of INITIAL_SERVICES) {
    assert.equal(ids.has(srv.id), false, `Duplicate service id: ${srv.id}`);
    assert.equal(slugs.has(srv.slug), false, `Duplicate service slug: ${srv.slug}`);
    ids.add(srv.id);
    slugs.add(srv.slug);
    assert.equal(divIds.has(srv.divisionId), true, `Invalid divisionId on ${srv.id}: ${srv.divisionId}`);

    assert.ok(srv.titleEn.trim() && srv.titleAr.trim(), `Missing title on ${srv.id}`);
    assert.ok(srv.summaryEn.trim() && srv.summaryAr.trim(), `Missing summary on ${srv.id}`);
    assert.ok(srv.introEn.trim() && srv.introAr.trim(), `Missing intro on ${srv.id}`);
    assert.ok(srv.challengesEn.length > 0 && srv.challengesAr.length > 0, `Missing challenges on ${srv.id}`);
    assert.ok(srv.scopeEn.length > 0 && srv.scopeAr.length > 0, `Missing scope on ${srv.id}`);
    assert.ok(srv.benefitsEn.length > 0 && srv.benefitsAr.length > 0, `Missing benefits on ${srv.id}`);
    assert.ok(srv.seoTitleEn?.trim() && srv.seoTitleAr?.trim(), `Missing SEO title on ${srv.id}`);
    assert.ok(srv.seoDescriptionEn?.trim() && srv.seoDescriptionAr?.trim(), `Missing SEO desc on ${srv.id}`);
  }

  for (const srv of INITIAL_SERVICES) {
    for (const relId of srv.relatedServiceIds) {
      assert.equal(ids.has(relId), true, `Dangling relatedServiceId '${relId}' on ${srv.id}`);
    }
  }
});

test('regulated divisions preserve regulated flags and disclaimers', () => {
  const regulatedIds = [
    'audit-assurance',
    'company-formation',
    'corporate-legal',
    'business-compliance',
    'social-insurance',
    'contractors-social-insurance',
    'workforce-personnel',
  ];
  for (const id of regulatedIds) {
    const div = SERVICE_DIVISIONS.find((d) => d.id === id)!;
    assert.equal(div.regulatedDivision, true, `${id} should be regulatedDivision`);
    assert.ok(div.disclaimer?.en.trim() && div.disclaimer?.ar.trim(), `${id} needs disclaimer`);
    const items = INITIAL_SERVICES.filter((s) => s.divisionId === id);
    assert.equal(
      items.every((s) => s.regulated === true),
      true,
      `Every service in ${id} must have regulated: true`
    );
  }
});

test('UI_COPY maintains exact EN/AR key parity', () => {
  const enKeys = collectKeys(UI_COPY.en as unknown as Record<string, unknown>);
  const arKeys = collectKeys(UI_COPY.ar as unknown as Record<string, unknown>);
  assert.deepEqual(enKeys, arKeys);
});

test('normalizeSearchText handles Arabic variant characters cleanly', () => {
  assert.equal(normalizeSearchText('إدارة الضرائب'), normalizeSearchText('اداره الضرائب'));
  const results = filterServices(INITIAL_SERVICES, { query: 'القيمه المضافه' });
  assert.ok(results.some((s) => s.id === 'indirect-tax-vat'));
});

test('mergeServiceOverrides lets admin update a service status or featured flag', () => {
  const target = INITIAL_SERVICES.find((s) => s.id === 'general-accounting-services')!;
  const updated = mergeServiceOverrides(INITIAL_SERVICES, [
    { ...target, status: 'pending_review', featured: true },
  ]);
  const found = updated.find((s) => s.id === 'general-accounting-services')!;
  assert.equal(found.status, 'pending_review');
  assert.equal(found.featured, true);
});

test('getRelatedServices returns unique related services excluding self', () => {
  const target = INITIAL_SERVICES.find((s) => s.id === 'indirect-tax-vat')!;
  const rel = getRelatedServices(INITIAL_SERVICES, target, 3);
  assert.equal(rel.length, 3);
  assert.equal(rel.some((s) => s.id === target.id), false);
});

test('RBAC helper guards enforce strict owner-only access', () => {
  assert.equal(canAdministerSite('owner'), true);
  assert.equal(canEditContent('owner'), true);
  assert.equal(canManageRequests('owner'), true);

  for (const deniedRole of ['administrator', 'content_editor', 'request_manager', 'viewer', null] as const) {
    assert.equal(canAdministerSite(deniedRole), false);
    assert.equal(canEditContent(deniedRole), false);
    assert.equal(canManageRequests(deniedRole), false);
  }
});
