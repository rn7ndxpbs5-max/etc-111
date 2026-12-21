import test from 'node:test';
import assert from 'node:assert/strict';
import {
  contactSchema,
  generateIdempotencyKey,
  generateReferenceId,
  inferCanonicalMimeType,
  isSafeHttpUrl,
  rfpStep1Schema,
  rfpStep2Schema,
  sanitizeSlug,
  validateUploadFile,
} from './validation';

test('rfpStep1Schema validates valid contact info and rejects invalid email', () => {
  const ok = rfpStep1Schema.safeParse({
    firstName: 'Tariq',
    lastName: 'Hassan',
    businessEmail: 'tariq@company.com',
    country: 'Egypt',
    companyName: 'Nile Holdings',
    existingClient: false,
  });
  assert.equal(ok.success, true);

  const bad = rfpStep1Schema.safeParse({
    firstName: 'Tariq',
    lastName: 'Hassan',
    businessEmail: 'not-an-email',
    country: 'Egypt',
    companyName: 'Nile Holdings',
    existingClient: false,
  });
  assert.equal(bad.success, false);
});

test('rfpStep2Schema enforces minimum description length', () => {
  const shortDesc = rfpStep2Schema.safeParse({
    serviceId: 'indirect-tax-vat',
    serviceTitle: 'Indirect Tax (GST–VAT)',
    projectDescription: 'too short',
    preferredContactMethod: 'email',
  });
  assert.equal(shortDesc.success, false);

  const valid = rfpStep2Schema.safeParse({
    serviceId: 'indirect-tax-vat',
    serviceTitle: 'Indirect Tax (GST–VAT)',
    projectDescription: 'We need a quarterly VAT compliance review and reconciliation.',
    preferredContactMethod: 'meeting',
  });
  assert.equal(valid.success, true);
});

test('contactSchema requires explicit privacy acknowledgement', () => {
  const res = contactSchema.safeParse({
    fullName: 'Sara Ali',
    email: 'sara@example.com',
    message: 'Requesting information on tax ruling support.',
    privacyAccepted: false,
  });
  assert.equal(res.success, false);
});

test('validateUploadFile accepts allowed types under 10MB and blocks unsafe or mismatched files', () => {
  assert.equal(validateUploadFile({ name: 'brief.pdf', type: 'application/pdf', size: 1024 }).valid, true);
  assert.equal(validateUploadFile({ name: 'contract.docx', type: '', size: 2048 }).valid, true);
  assert.equal(
    validateUploadFile({ name: 'schedule.xlsx', type: 'application/octet-stream', size: 4096 }).valid,
    true
  );
  assert.equal(validateUploadFile({ name: 'fake.pdf', type: 'text/html', size: 512 }).valid, false);
  assert.equal(
    validateUploadFile({ name: 'script.exe', type: 'application/octet-stream', size: 512 }).valid,
    false
  );
  assert.equal(
    validateUploadFile({ name: 'huge.pdf', type: 'application/pdf', size: 15 * 1024 * 1024 }).valid,
    false
  );
  assert.equal(
    inferCanonicalMimeType('memo.docx', ''),
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  );
  assert.equal(
    inferCanonicalMimeType('data.xlsx', 'application/octet-stream'),
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  );
  assert.equal(inferCanonicalMimeType('fake.pdf', 'text/html'), 'text/html');
});

test('reference IDs and idempotency keys follow safe Firestore patterns', () => {
  const ref = generateReferenceId('RFP');
  assert.match(ref, /^ETC-RFP-\d{8}-[A-F0-9]{8}$/);
  const idem = generateIdempotencyKey();
  assert.match(idem, /^[a-zA-Z0-9_-]{8,64}$/);
});

test('isSafeHttpUrl blocks javascript: and protocol-relative URLs', () => {
  assert.equal(isSafeHttpUrl('https://example.com'), true);
  assert.equal(isSafeHttpUrl('/services/tax-services'), true);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('//evil.com'), false);
});

test('sanitizeSlug produces clean lowercase hyphenated slugs', () => {
  assert.equal(sanitizeSlug('Corporate Tax Advisory & M&A!'), 'corporate-tax-advisory-ma');
});
