import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ARTICLE_DISCLAIMER,
  ARTICLE_STATUS_OPTIONS,
  buildSitemapXml,
  estimateReadingTimeMinutes,
  evaluateArticleFreshness,
  hasDuplicateArticleSlug,
  normalizeArticleCategory,
  TAX_KNOWLEDGE_CATEGORIES,
} from './articleHelpers.ts';
import { VERIFIED_TAX_KNOWLEDGE_LIBRARY } from '../data/taxKnowledgeArticles.ts';
import { isSafeHttpUrl } from './validation.ts';

test('defines all 14 required Tax Knowledge Center categories and 6 workflow statuses', () => {
  assert.equal(TAX_KNOWLEDGE_CATEGORIES.length, 14);
  assert.equal(ARTICLE_STATUS_OPTIONS.length, 6);
  const statusIds = ARTICLE_STATUS_OPTIONS.map((s) => s.id);
  assert.deepEqual(statusIds, [
    'draft',
    'source_verification_required',
    'pending_review',
    'approved',
    'published',
    'archived',
  ]);
});

test('normalizes legacy article categories to the 14-category taxonomy', () => {
  assert.equal(normalizeArticleCategory('tax_updates'), 'egyptian_tax_updates');
  assert.equal(normalizeArticleCategory('business_advisory'), 'tax_planning');
  assert.equal(normalizeArticleCategory('regulatory_developments'), 'tax_legislation');
  assert.equal(normalizeArticleCategory('financial_insights'), 'financial_accounting_insights');
  assert.equal(normalizeArticleCategory('transfer_pricing'), 'transfer_pricing');
});

test('verified tax library contains rich bilingual articles and NEVER auto-publishes', () => {
  assert.ok(VERIFIED_TAX_KNOWLEDGE_LIBRARY.length >= 18);
  const seenSlugs = new Set<string>();
  for (const art of VERIFIED_TAX_KNOWLEDGE_LIBRARY) {
    assert.ok(!seenSlugs.has(art.slug), `Duplicate slug: ${art.slug}`);
    seenSlugs.add(art.slug);
    assert.notEqual(art.status, 'published', `Article ${art.slug} must not be auto-published`);
    assert.notEqual(art.status, 'approved', `Article ${art.slug} must not be pre-approved`);
    assert.ok(art.titleEn.length > 5);
    assert.ok(art.titleAr.length > 5);
    assert.ok((art.bodyEn || '').length > 50);
    assert.ok((art.bodyAr || '').length > 50);
    assert.ok(art.sourceUrl && isSafeHttpUrl(art.sourceUrl), `Invalid sourceUrl on ${art.slug}`);
    assert.ok(estimateReadingTimeMinutes(art, 'en') >= 2);
  }
});

test('freshness checker flags missing source, verification_required, amendment flags, and stale dates', () => {
  const now = Date.parse('2026-12-20T00:00:00Z');
  const fresh = evaluateArticleFreshness(
    { status: 'published', sourceUrl: 'https://www.eta.gov.eg/', lastVerifiedAt: '2026-12-01' },
    now
  );
  assert.equal(fresh.needsReview, false);

  const stale = evaluateArticleFreshness(
    { status: 'published', sourceUrl: 'https://www.eta.gov.eg/', lastVerifiedAt: '2025-01-01' },
    now
  );
  assert.equal(stale.needsReview, true);
  assert.ok(stale.reasons.includes('stale_verification'));

  const flagged = evaluateArticleFreshness(
    {
      status: 'source_verification_required',
      sourceUrl: 'javascript:alert(1)',
      lastVerifiedAt: '2026-12-01',
      needsAmendmentReview: true,
    },
    now
  );
  assert.ok(flagged.reasons.includes('missing_source'));
  assert.ok(flagged.reasons.includes('verification_required'));
  assert.ok(flagged.reasons.includes('amendment_flag'));
});

test('dynamic sitemap appends ONLY published articles with valid slugs', () => {
  const base = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>https://etc-et.com/</loc></url>\n</urlset>\n';
  const result = buildSitemapXml(
    base,
    [
      { slug: 'published-guide', status: 'published', updatedAt: '2026-12-20T00:00:00Z' },
      { slug: 'secret-draft', status: 'draft', updatedAt: '2026-12-20T00:00:00Z' },
      { slug: 'pending-item', status: 'pending_review', updatedAt: '2026-12-20T00:00:00Z' },
    ],
    'https://etc-et.com'
  );
  assert.ok(result.includes('https://etc-et.com/insights/published-guide'));
  assert.ok(!result.includes('secret-draft'));
  assert.ok(!result.includes('pending-item'));
});

test('exact mandatory disclaimer matches bilingual compliance wording', () => {
  assert.equal(
    ARTICLE_DISCLAIMER.en,
    'The information in this article is provided for general informational purposes and does not replace professional advice tailored to individual circumstances.'
  );
  assert.equal(
    ARTICLE_DISCLAIMER.ar,
    'المعلومات الواردة في هذا المقال لأغراض التوعية العامة، ولا تُعد بديلاً عن الاستشارة المهنية المتخصصة وفقًا لظروف كل حالة.'
  );
});

test('detects duplicate slugs correctly', () => {
  const list = [{ id: '1', slug: 'vat-guide' }];
  assert.equal(hasDuplicateArticleSlug(list, 'vat-guide'), true);
  assert.equal(hasDuplicateArticleSlug(list, 'VAT-GUIDE'), true);
  assert.equal(hasDuplicateArticleSlug(list, 'vat-guide', '1'), false);
  assert.equal(hasDuplicateArticleSlug(list, 'cit-guide'), false);
});
