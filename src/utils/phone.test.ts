import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatEgyptPhoneIntl,
  normalizeDigits,
  toTelHref,
  toWhatsAppHref,
  WHATSAPP_PREFILL,
} from './phone';

test('normalizeDigits keeps only digits and leading plus', () => {
  assert.equal(normalizeDigits('+20 100 454-9800'), '+201004549800');
});

test('toTelHref formats local and international Egyptian numbers into tel URIs', () => {
  assert.equal(toTelHref('01004549800'), 'tel:+201004549800');
  assert.equal(toTelHref('01027766844'), 'tel:+201027766844');
  assert.equal(toTelHref('+20 100 454 9800'), 'tel:+201004549800');
  assert.equal(toTelHref(''), '');
});

test('toWhatsAppHref builds encoded wa.me links for both official numbers in EN and AR', () => {
  assert.equal(toWhatsAppHref('01004549800'), 'https://wa.me/201004549800');
  assert.equal(toWhatsAppHref('01027766844'), 'https://wa.me/201027766844');
  assert.equal(toWhatsAppHref('+20 100 454 9800'), 'https://wa.me/201004549800');
  assert.equal(
    toWhatsAppHref('01004549800', WHATSAPP_PREFILL.en),
    `https://wa.me/201004549800?text=${encodeURIComponent(WHATSAPP_PREFILL.en)}`
  );
  assert.equal(
    toWhatsAppHref('01027766844', WHATSAPP_PREFILL.ar),
    `https://wa.me/201027766844?text=${encodeURIComponent(WHATSAPP_PREFILL.ar)}`
  );
  assert.equal(toWhatsAppHref(''), '');
});

test('formatEgyptPhoneIntl produces spaced E.164 format for Egyptian mobiles', () => {
  assert.equal(formatEgyptPhoneIntl('01004549800'), '+20 100 454 9800');
  assert.equal(formatEgyptPhoneIntl('01027766844'), '+20 102 776 6844');
  assert.equal(formatEgyptPhoneIntl('+201004549800'), '+20 100 454 9800');
});
