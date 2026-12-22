import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'crypto';
import {
  buildNotificationEmailHtml,
  buildNotificationEmailText,
  buildNotificationSubject,
  chooseAttachmentDeliveryMode,
  computeBackoffMs,
  escapeHtml,
  formatCairoTimestamp,
  MAX_INLINE_EMAIL_BYTES,
  parseNotificationRecipients,
  signFileDownloadToken,
  verifyFileDownloadToken,
  verifyResendWebhookSignature,
  type EmailNotificationJob,
} from './emailService';

const SAMPLE_JOB: EmailNotificationJob = {
  id: 'job_test_1',
  referenceId: 'ETC-RFP-20261219-ABCD1234',
  idempotencyKey: 'idem_12345678',
  requestType: 'rfp',
  customerName: 'Nadia <script>alert(1)</script>',
  companyName: 'Delta Manufacturing',
  customerEmail: 'nadia@example.com',
  phoneNumber: '01004549800',
  serviceTitle: 'Social Insurance File Opening',
  projectDetails: 'Need support opening a new establishment file <b>ASAP</b>.',
  locale: 'en',
  recipient: 'etc@etc-et.com',
  status: 'pending',
  attempts: 0,
  maxAttempts: 3,
  createdAt: '2026-12-19T10:30:00.000Z',
  updatedAt: '2026-12-19T10:30:00.000Z',
};

test('formatCairoTimestamp formats ISO timestamps in Africa/Cairo timezone', () => {
  const formatted = formatCairoTimestamp('2026-12-19T10:30:00.000Z');
  assert.match(formatted, /Africa\/Cairo/);
  assert.match(formatted, /12:30:00/);
});

test('escapeHtml neutralizes HTML special characters', () => {
  assert.equal(escapeHtml('<script>"x"&\'y\''), '&lt;script&gt;&quot;x&quot;&amp;&#39;y&#39;');
});

test('computeBackoffMs follows 5s / 30s / 120s retry schedule', () => {
  assert.equal(computeBackoffMs(1), 5_000);
  assert.equal(computeBackoffMs(2), 30_000);
  assert.equal(computeBackoffMs(3), 120_000);
  assert.equal(computeBackoffMs(5), 120_000);
});

test('signed file download tokens verify valid tokens and reject expired or tampered ones', () => {
  const future = Date.now() + 60_000;
  const sig = signFileDownloadToken('file-uuid-1', future);
  assert.equal(verifyFileDownloadToken('file-uuid-1', String(future), sig), true);
  assert.equal(verifyFileDownloadToken('file-uuid-2', String(future), sig), false);
  assert.equal(verifyFileDownloadToken('file-uuid-1', String(Date.now() - 1_000), sig), false);
});

test('verifyResendWebhookSignature validates Svix HMAC-SHA256 signatures and rejects tampering or stale timestamps', () => {
  const rawSecret = crypto.randomBytes(24);
  const secret = `whsec_${rawSecret.toString('base64')}`;
  const rawBody = JSON.stringify({ type: 'email.delivered', data: { email_id: 're_123' } });
  const svixId = 'msg_abc';
  const nowTs = String(Math.floor(Date.now() / 1000));
  const sigB64 = crypto
    .createHmac('sha256', rawSecret)
    .update(`${svixId}.${nowTs}.${rawBody}`)
    .digest('base64');

  assert.equal(
    verifyResendWebhookSignature(
      rawBody,
      { svixId, svixTimestamp: nowTs, svixSignature: `v1,${sigB64}` },
      secret
    ),
    true
  );

  // Tampered body
  assert.equal(
    verifyResendWebhookSignature(
      rawBody + ' ',
      { svixId, svixTimestamp: nowTs, svixSignature: `v1,${sigB64}` },
      secret
    ),
    false
  );

  // Expired timestamp (> 5 minutes)
  const oldTs = String(Math.floor(Date.now() / 1000) - 600);
  const oldSig = crypto
    .createHmac('sha256', rawSecret)
    .update(`${svixId}.${oldTs}.${rawBody}`)
    .digest('base64');
  assert.equal(
    verifyResendWebhookSignature(
      rawBody,
      { svixId, svixTimestamp: oldTs, svixSignature: `v1,${oldSig}` },
      secret
    ),
    false
  );
});

test('chooseAttachmentDeliveryMode attaches small files and links oversized files', () => {
  assert.equal(chooseAttachmentDeliveryMode(500_000, 0), 'attached');
  assert.equal(chooseAttachmentDeliveryMode(MAX_INLINE_EMAIL_BYTES, 0), 'attached');
  assert.equal(chooseAttachmentDeliveryMode(1_024, MAX_INLINE_EMAIL_BYTES), 'secure_link');
  assert.equal(chooseAttachmentDeliveryMode(0, 0), 'secure_link');
});

test('email subject, text, and HTML builders match required format and escape untrusted input', () => {
  assert.equal(
    buildNotificationSubject(SAMPLE_JOB),
    'New ETC Client Request | RFP | ETC-RFP-20261219-ABCD1234'
  );
  const html = buildNotificationEmailHtml(SAMPLE_JOB);
  assert.equal(html.includes('<script>'), false);
  assert.equal(html.includes('ETC International'), false);
  assert.ok(html.includes('ETC – New Client Request'));
  assert.ok(html.includes('Request Reference'));
  assert.ok(html.includes('Request Status'));
  assert.ok(html.includes('NEW'));
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.ok(html.includes('01004549800'));
  assert.ok(html.includes('01027766844'));
  assert.ok(html.includes('etc@etc-et.com'));
  assert.ok(html.includes('mohamed@etc-et.com'));

  const text = buildNotificationEmailText(SAMPLE_JOB);
  assert.equal(text.includes('ETC International'), false);
  assert.ok(text.includes('ETC – New Client Request'));
  assert.ok(text.includes('Request Status: NEW'));
  assert.ok(text.includes('ETC-RFP-20261219-ABCD1234'));
  assert.ok(text.includes('Africa/Cairo'));
});

test('parseNotificationRecipients defaults to both etc@etc-et.com and mohamed@etc-et.com and deduplicates lists', () => {
  assert.deepEqual(parseNotificationRecipients(''), ['etc@etc-et.com', 'mohamed@etc-et.com']);
  assert.deepEqual(
    parseNotificationRecipients('etc@etc-et.com, mohamed@etc-et.com, ETC@etc-et.com'),
    ['etc@etc-et.com', 'mohamed@etc-et.com']
  );
  assert.deepEqual(parseNotificationRecipients('single@etc-et.com'), ['single@etc-et.com']);
});
