import test from 'node:test';
import assert from 'node:assert/strict';
import { formatEgyptPhoneIntl, normalizeDigits, toTelHref } from './phone';

test('normalizeDigits keeps only digits and leading plus', () => {
  assert.equal(normalizeDigits('+20 100 454-9800'), '+201004549800');
});

test('toTelHref formats local and international Egyptian numbers into tel URIs', () => {
  assert.equal(toTelHref('01004549800'), 'tel:+201004549800');
  assert.equal(toTelHref('01027766844'), 'tel:+201027766844');
  assert.equal(toTelHref('+20 100 454 9800'), 'tel:+201004549800');
  assert.equal(toTelHref(''), '');
});

test('formatEgyptPhoneIntl produces spaced E.164 format for Egyptian mobiles', () => {
  assert.equal(formatEgyptPhoneIntl('01004549800'), '+20 100 454 9800');
  assert.equal(formatEgyptPhoneIntl('01027766844'), '+20 102 776 6844');
  assert.equal(formatEgyptPhoneIntl('+201004549800'), '+20 100 454 9800');
});
