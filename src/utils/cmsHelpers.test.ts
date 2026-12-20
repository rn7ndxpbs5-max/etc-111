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

test('hidden login detector ignores 1-4 clicks and triggers on 5th within 3000ms', () => {
  assert.equal(HIDDEN_LOGIN_CLICK_COUNT, 5);
  assert.equal(HIDDEN_LOGIN_WINDOW_MS, 3000);

  let state = createLogoClickState();
  for (let i = 1; i <= 4; i++) {
    const res = registerLogoClick(state, 1000 + i * 400);
    assert.equal(res.triggered, false);
    assert.equal(res.count, i);
    state = res.nextState;
  }

  const r5 = registerLogoClick(state, 3500);
  assert.equal(r5.triggered, true);
  assert.equal(r5.nextState.timestamps.length, 0);
});

test('hidden login detector resets counter after 3000ms pause', () => {
  let state = createLogoClickState();
  for (let i = 0; i < 4; i++) {
    state = registerLogoClick(state, 1000 + i * 200).nextState;
  }
  // Wait > 3000ms after first click
  const rAfter = registerLogoClick(state, 4601);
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
