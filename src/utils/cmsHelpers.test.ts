import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createLogoClickState,
  HIDDEN_LOGIN_CLICK_COUNT,
  HIDDEN_LOGIN_WINDOW_MS,
  MAX_CONTENT_VERSIONS,
  pushContentVersion,
  registerLogoClick,
  resolveSiteContentImage,
  resolveSiteContentValue,
} from './cmsHelpers.ts';
import type { SiteContentBlock } from '../types/domain.ts';

test('hidden login detector ignores 1-2 clicks and triggers on 3rd within 2000ms', () => {
  assert.equal(HIDDEN_LOGIN_CLICK_COUNT, 3);
  assert.equal(HIDDEN_LOGIN_WINDOW_MS, 2000);

  let state = createLogoClickState();
  const r1 = registerLogoClick(state, 1000);
  assert.equal(r1.triggered, false);
  assert.equal(r1.count, 1);
  state = r1.nextState;

  const r2 = registerLogoClick(state, 1600);
  assert.equal(r2.triggered, false);
  assert.equal(r2.count, 2);
  state = r2.nextState;

  const r3 = registerLogoClick(state, 2800);
  assert.equal(r3.triggered, true);
  assert.equal(r3.nextState.timestamps.length, 0);
});

test('hidden login detector resets counter after 2000ms pause', () => {
  let state = createLogoClickState();
  state = registerLogoClick(state, 1000).nextState;
  state = registerLogoClick(state, 1400).nextState;
  // Wait > 2000ms after first clicks
  const rAfter = registerLogoClick(state, 3501);
  assert.equal(rAfter.triggered, false);
  assert.equal(rAfter.count, 1);
});

test('pushContentVersion keeps newest first and caps history length', () => {
  let versions = pushContentVersion([], { savedBy: 'moezat11', valueEn: 'v0', valueAr: 'ن0' }, '2026-01-01T00:00:00Z');
  for (let i = 1; i <= 15; i++) {
    versions = pushContentVersion(versions, { savedBy: 'moezat11', valueEn: `v${i}`, valueAr: `ن${i}` });
  }
  assert.equal(versions.length, MAX_CONTENT_VERSIONS);
  assert.equal(versions[0].valueEn, 'v15');
});

test('site content resolvers keep drafts hidden from public visitors', () => {
  const blocks: Record<string, SiteContentBlock> = {
    hero_headline: {
      key: 'hero_headline',
      status: 'published',
      valueEn: 'Live Title',
      valueAr: 'عنوان منشور',
      draftEn: 'Unpublished Draft Title',
      draftAr: 'مسودة غير منشورة',
      updatedAt: '2026-12-20T00:00:00Z',
    },
    hero_image: {
      key: 'hero_image',
      status: 'published',
      valueEn: '',
      valueAr: '',
      imageUrl: 'https://etc-et.com/live.jpg',
      draftImageUrl: 'javascript:alert(1)',
      updatedAt: '2026-12-20T00:00:00Z',
    },
  };

  assert.equal(resolveSiteContentValue(blocks, 'hero_headline', 'en', 'Fallback', false), 'Live Title');
  assert.equal(resolveSiteContentValue(blocks, 'hero_headline', 'en', 'Fallback', true), 'Unpublished Draft Title');
  assert.equal(resolveSiteContentValue(blocks, 'hero_headline', 'ar', 'بديل', false), 'عنوان منشور');
  assert.equal(resolveSiteContentImage(blocks, 'hero_image', 'fallback.jpg', false), 'https://etc-et.com/live.jpg');
  // Unsafe javascript: URL in draft is ignored even in preview mode
  assert.equal(resolveSiteContentImage(blocks, 'hero_image', 'fallback.jpg', true), 'https://etc-et.com/live.jpg');
});
