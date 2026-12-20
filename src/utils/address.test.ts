import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getOfficeAddress,
  OFFICIAL_OFFICE_ADDRESS,
  toGoogleMapsSearchHref,
} from './address';

test('OFFICIAL_OFFICE_ADDRESS matches exact approved English and Arabic strings', () => {
  assert.equal(
    OFFICIAL_OFFICE_ADDRESS.en,
    '41 Al Batal Ahmed Abdel Aziz Street, El Agouza, Giza, Egypt.'
  );
  assert.equal(
    OFFICIAL_OFFICE_ADDRESS.ar,
    '41 شارع البطل أحمد عبد العزيز، العجوزة، الجيزة، مصر.'
  );
});

test('getOfficeAddress falls back to official address when settings are blank', () => {
  assert.equal(
    getOfficeAddress('en', { officeAddressEn: '', officeAddressAr: '' }),
    OFFICIAL_OFFICE_ADDRESS.en
  );
  assert.equal(
    getOfficeAddress('ar', { officeAddressEn: '   ', officeAddressAr: '   ' }),
    OFFICIAL_OFFICE_ADDRESS.ar
  );
  assert.equal(
    getOfficeAddress('en', { officeAddressEn: 'Custom Override Street' }),
    'Custom Override Street'
  );
  assert.equal(
    getOfficeAddress('ar', { officeAddressAr: 'عنوان مخصص' }),
    'عنوان مخصص'
  );
});

test('toGoogleMapsSearchHref creates encoded search URLs with no coordinates', () => {
  const enUrl = toGoogleMapsSearchHref(OFFICIAL_OFFICE_ADDRESS.en);
  assert.equal(
    enUrl,
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(OFFICIAL_OFFICE_ADDRESS.en)}`
  );
  assert.ok(enUrl.startsWith('https://www.google.com/maps/search/?api=1&query='));
  assert.doesNotMatch(enUrl, /\d+\.\d+,\s*\d+\.\d+/);

  const arUrl = toGoogleMapsSearchHref(OFFICIAL_OFFICE_ADDRESS.ar);
  assert.equal(
    arUrl,
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(OFFICIAL_OFFICE_ADDRESS.ar)}`
  );
  assert.equal(toGoogleMapsSearchHref('   '), '');
});
