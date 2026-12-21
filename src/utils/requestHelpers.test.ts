import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildClientRequestsCsv,
  csvCell,
  formatCairoDateShort,
  formatCairoDateTime,
} from './requestHelpers.ts';
import type { ClientRequestRecord } from '../types/domain.ts';

test('formatCairoDateTime formats ISO dates in Africa/Cairo timezone', () => {
  const en = formatCairoDateTime('2026-12-21T10:15:00.000Z', 'en');
  assert.match(en, /12:15/);
  assert.match(en, /Cairo/);
  assert.equal(formatCairoDateShort('2026-12-21T23:30:00.000Z'), '2026-12-22');
});

test('csvCell neutralizes spreadsheet formulas and escapes quotes/newlines', () => {
  assert.equal(csvCell('=SUM(A1:A2)'), `"'=SUM(A1:A2)"`);
  assert.equal(csvCell('+cmd'), `"'+cmd"`);
  assert.equal(csvCell('-10'), `"'-10"`);
  assert.equal(csvCell('@evil'), `"'@evil"`);
  assert.equal(csvCell('He said "hello"'), `"He said ""hello"""`);
});

test('buildClientRequestsCsv prepends UTF-8 BOM and exports authorized fields safely', () => {
  const sample: ClientRequestRecord = {
    id: 'ETC-RFP-20261221-1234',
    referenceId: 'ETC-RFP-20261221-1234',
    requestType: 'rfp',
    status: 'new',
    customerName: 'شركة النيل',
    companyName: '=HYPERLINK("https://evil.test")',
    customerEmail: 'client@example.com',
    phoneNumber: '01004549800',
    serviceTitle: 'Tax Services',
    projectDetails: 'Line 1\nLine 2',
    locale: 'ar',
    attachments: [{ fileId: 'f1', originalName: 'brief.pdf' }],
    notes: [{ id: 'n1', author: 'moezat11', text: 'Note', createdAt: '2026-12-21T10:00:00.000Z' }],
    replies: [],
    notificationStatus: 'sent',
    notificationMessageId: 're_123',
    createdAt: '2026-12-21T10:00:00.000Z',
    updatedAt: '2026-12-21T10:30:00.000Z',
  };

  const csv = buildClientRequestsCsv([sample]);
  assert.ok(csv.startsWith('\uFEFF"Reference ID"'));
  assert.ok(csv.includes('شركة النيل'));
  assert.ok(csv.includes(`"'=HYPERLINK(""https://evil.test"")"`));
  assert.ok(csv.includes('"brief.pdf"'));
  assert.ok(csv.includes('"re_123"'));
});
