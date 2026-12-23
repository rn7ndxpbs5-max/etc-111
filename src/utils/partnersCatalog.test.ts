import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  PARTNERS_CATALOG,
  PARTNER_INDUSTRIES,
  getPublishedPartners,
  getFeaturedPartners,
  getActivePartnerIndustries,
} from '../data/partnersCatalog';

test('PARTNERS_CATALOG has unique IDs and unique normalized names', () => {
  const ids = new Set<string>();
  const names = new Set<string>();
  for (const partner of PARTNERS_CATALOG) {
    const idKey = partner.id.trim().toLowerCase();
    const nameKey = partner.name.trim().toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ');
    assert.ok(!ids.has(idKey), `Duplicate partner id: ${partner.id}`);
    assert.ok(!names.has(nameKey), `Duplicate partner name: ${partner.name}`);
    ids.add(idKey);
    names.add(nameKey);
  }
});

test('getPublishedPartners enforces verified AND approvedForPublication gating', () => {
  const published = getPublishedPartners();
  assert.equal(published.length, 27);
  for (const partner of published) {
    assert.equal(partner.verified, true);
    assert.equal(partner.approvedForPublication, true);
    assert.ok(partner.logo, `Missing logo on published partner: ${partner.id}`);
  }
  const unpublishedIds = published.map((p) => p.id);
  assert.ok(!unpublishedIds.includes('cts'));
  assert.ok(!unpublishedIds.includes('efpa'));
  assert.ok(!unpublishedIds.includes('egec'));
});

test('every published partner logo exists in public/images/partners/ and no URLs are fabricated', () => {
  const published = getPublishedPartners();
  for (const partner of published) {
    assert.ok(partner.logo?.startsWith('/images/partners/'), `Unexpected logo path: ${partner.logo}`);
    const diskPath = path.join(process.cwd(), 'public', partner.logo!);
    assert.ok(fs.existsSync(diskPath), `Logo file missing on disk: ${diskPath}`);
    const stat = fs.statSync(diskPath);
    assert.ok(stat.size > 500, `Logo file unexpectedly small: ${diskPath}`);
    assert.equal(partner.website, undefined, `Unexpected website URL on ${partner.id}`);
  }
});

test('featured partners are a non-empty subset of published partners', () => {
  const publishedIds = new Set(getPublishedPartners().map((p) => p.id));
  const featured = getFeaturedPartners();
  assert.ok(featured.length >= 12);
  for (const partner of featured) {
    assert.ok(publishedIds.has(partner.id));
  }
});

test('PARTNER_INDUSTRIES provide complete EN/AR labels and active filter subset is valid', () => {
  for (const ind of PARTNER_INDUSTRIES) {
    assert.ok(ind.label.en.trim().length > 0);
    assert.ok(ind.label.ar.trim().length > 0);
  }
  const active = getActivePartnerIndustries();
  assert.ok(active.length > 0);
  assert.ok(active.length <= PARTNER_INDUSTRIES.length);
});
