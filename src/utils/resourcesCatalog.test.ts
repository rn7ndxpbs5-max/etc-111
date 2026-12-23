import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  BUSINESS_RESOURCES,
  COMPLIANCE_MODULES,
  FAQ_CATEGORIES,
  FAQ_ITEMS,
  getAllPublishedResources,
  getPublishedBusinessResources,
  getPublishedComplianceModules,
  getPublishedFaqs,
  getPublishedKnowledgeTopics,
  getPublishedTaxGuides,
  getResourceHref,
  KNOWLEDGE_SECTION_LABELS,
  KNOWLEDGE_TOPICS,
  TAX_GUIDES,
  type BaseResourceRecord,
} from '../data/resourcesCatalog';
import { SERVICE_DIVISIONS } from '../data/serviceCatalog';
import { searchPublishedResources } from './resourcesSearch';

describe('ETC Resources Catalog integrity', () => {
  const validDivisionIds: Set<string> = new Set(SERVICE_DIVISIONS.map((d) => d.id));
  const allItems = [
    ...KNOWLEDGE_TOPICS,
    ...TAX_GUIDES,
    ...COMPLIANCE_MODULES,
    ...FAQ_ITEMS,
    ...BUSINESS_RESOURCES,
  ];

  it('covers all 7 Knowledge sections, 5 Guides, 5 Compliance modules, 6 FAQ categories, and 4 Business Resources', () => {
    const knowledgeCats = new Set(getPublishedKnowledgeTopics().map((t) => t.category));
    for (const requiredCat of Object.keys(KNOWLEDGE_SECTION_LABELS)) {
      assert.ok(knowledgeCats.has(requiredCat as keyof typeof KNOWLEDGE_SECTION_LABELS), `Missing section ${requiredCat}`);
    }
    assert.equal(getPublishedTaxGuides().length, 5);
    assert.equal(getPublishedComplianceModules().length, 5);
    const faqCats = new Set(getPublishedFaqs().map((f) => f.category));
    for (const cat of FAQ_CATEGORIES) {
      assert.ok(faqCats.has(cat.id), `Missing FAQ category ${cat.id}`);
    }
    assert.ok(getPublishedFaqs().length >= 18);
    assert.equal(getPublishedBusinessResources().length, 4);
  });

  it('ensures unique IDs and slugs across all resources', () => {
    const ids = new Set<string>();
    const slugs = new Set<string>();
    for (const item of allItems) {
      assert.ok(!ids.has(item.id), `Duplicate ID: ${item.id}`);
      assert.ok(!slugs.has(item.slug), `Duplicate slug: ${item.slug}`);
      ids.add(item.id);
      slugs.add(item.slug);
    }
  });

  it('references only real approved SERVICE_DIVISIONS IDs', () => {
    for (const item of allItems) {
      assert.ok(item.relatedServiceIds.length > 0, `No related services for ${item.id}`);
      for (const divId of item.relatedServiceIds) {
        assert.ok(validDivisionIds.has(divId), `Invalid division ID "${divId}" in ${item.id}`);
      }
    }
  });

  it('provides complete bilingual EN/AR titles, summaries, and bodies with no placeholders or fake PDF links', () => {
    const forbidden = /\b(lorem ipsum|TBD|TODO|placeholder|OFFICE_HOURS)\b|\.pdf\b/i;
    for (const item of allItems) {
      assert.ok(item.title_en.trim().length > 5, `Empty title_en in ${item.id}`);
      assert.ok(item.title_ar.trim().length > 5, `Empty title_ar in ${item.id}`);
      assert.ok(item.summary_en.trim().length > 10, `Empty summary_en in ${item.id}`);
      assert.ok(item.summary_ar.trim().length > 10, `Empty summary_ar in ${item.id}`);
      assert.ok(item.body_en.trim().length > 20, `Empty body_en in ${item.id}`);
      assert.ok(item.body_ar.trim().length > 20, `Empty body_ar in ${item.id}`);
      assert.equal(item.publishedAt, null, `Evergreen item ${item.id} must not fabricate a publication date`);
      const blob = `${item.title_en} ${item.title_ar} ${item.summary_en} ${item.summary_ar} ${item.body_en} ${item.body_ar} ${item.sourceUrl || ''}`;
      assert.ok(!forbidden.test(blob), `Forbidden placeholder or .pdf reference in ${item.id}`);
    }
  });

  it('excludes draft, review, and archived records from public search', () => {
    const samplePool: BaseResourceRecord[] = [
      ...getAllPublishedResources(),
      {
        id: 'test-draft',
        slug: 'secret-draft-item',
        contentType: 'knowledge_topic',
        category: 'tax_compliance',
        title_en: 'Internal Confidential Tax Draft',
        title_ar: 'مسودة داخلية سرية',
        summary_en: 'Unpublished draft',
        summary_ar: 'مسودة غير منشورة',
        body_en: 'Should never appear publicly.',
        body_ar: 'يجب ألا تظهر للعامة.',
        sourceUrl: null,
        publishedAt: null,
        lastReviewedAt: '2026-12-23',
        relatedServiceIds: ['tax-services'],
        status: 'draft',
      },
      {
        id: 'test-review',
        slug: 'internal-review-item',
        contentType: 'tax_guide',
        category: 'tax_compliance',
        title_en: 'Internal Review Tax Draft',
        title_ar: 'دليل قيد المراجعة',
        summary_en: 'Pending review',
        summary_ar: 'قيد المراجعة',
        body_en: 'Should never appear publicly.',
        body_ar: 'يجب ألا تظهر للعامة.',
        sourceUrl: null,
        publishedAt: null,
        lastReviewedAt: '2026-12-23',
        relatedServiceIds: ['tax-services'],
        status: 'review',
      },
      {
        id: 'test-archived',
        slug: 'archived-item',
        contentType: 'faq',
        category: 'general',
        title_en: 'Archived Tax Draft Item',
        title_ar: 'عنصر مؤرشف',
        summary_en: 'Archived',
        summary_ar: 'مؤرشف',
        body_en: 'Should never appear publicly.',
        body_ar: 'يجب ألا تظهر للعامة.',
        sourceUrl: null,
        publishedAt: null,
        lastReviewedAt: '2026-12-23',
        relatedServiceIds: ['tax-services'],
        status: 'archived',
      },
    ];

    const matches = searchPublishedResources({ query: 'Draft' }, samplePool);
    assert.equal(matches.some((m) => ['test-draft', 'test-review', 'test-archived'].includes(m.id)), false);
  });

  it('supports bilingual English and normalized Arabic search queries', () => {
    const enVat = searchPublishedResources({ query: 'electronic invoicing' });
    assert.ok(enVat.length >= 1);

    const arVat = searchPublishedResources({ query: 'الفاتوره الالكترونيه' });
    assert.ok(arVat.length >= 1, 'Arabic normalization should match الفاتورة الإلكترونية');

    const guideOnly = searchPublishedResources({ contentType: 'tax_guide' });
    assert.equal(guideOnly.length, 5);
    assert.ok(guideOnly.every((g) => getResourceHref(g).startsWith('/resources/tax-guides/')));
  });
});
