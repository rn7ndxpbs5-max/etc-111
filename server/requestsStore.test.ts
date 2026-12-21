import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  addClientRequestNote,
  applyWebhookEventToReplies,
  configureRequestsDataDir,
  findReplyByIdempotencyKey,
  getClientRequestByRef,
  isFileAuthorizedForRequests,
  listClientRequests,
  recordClientRequestReply,
  updateClientRequestStatus,
  upsertClientRequestFromSubmission,
} from './requestsStore.ts';
import type { EmailNotificationJob } from '../src/types/domain.ts';

test('requestsStore merges notification jobs, manages notes/statuses/replies, enforces idempotency, and scopes attachments', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'etc-requests-store-test-'));
  try {
    configureRequestsDataDir(tmpDir);

    const legacyJob: EmailNotificationJob = {
      id: 'job_1',
      referenceId: 'ETC-LEGACY-1',
      idempotencyKey: 'idem_leg_1',
      requestType: 'contact',
      customerName: 'Nadia Hassan',
      customerEmail: 'nadia@example.com',
      serviceTitle: 'Tax Advisory',
      projectDetails: 'Legacy contact inquiry',
      locale: 'en',
      recipient: 'etc@etc-et.com',
      status: 'delivered',
      attempts: 1,
      maxAttempts: 3,
      secureFileLinks: [
        { originalName: 'brief.pdf', url: '/api/admin/files/file_legacy_1', fileId: 'file_legacy_1', size: 1200 },
      ],
      createdAt: '2026-10-01T10:00:00.000Z',
      updatedAt: '2026-10-01T10:00:00.000Z',
    };

    upsertClientRequestFromSubmission({
      referenceId: 'ETC-NEW-100',
      requestType: 'rfp',
      customerName: 'Karim Adel',
      companyName: 'Nile Trading',
      customerEmail: 'karim@niletrading.example',
      phoneNumber: '+201001112223',
      serviceTitle: 'Corporate Tax Compliance',
      projectDetails: 'Annual corporate income tax filing review.',
      locale: 'en',
      attachments: [{ fileId: 'file_rfp_100', originalName: 'statements.pdf', size: 4096 }],
      notificationStatus: 'sent',
      notificationMessageId: 'msg_notif_100',
    });

    const all = listClientRequests([legacyJob]);
    assert.equal(all.length, 2);
    assert.ok(getClientRequestByRef('ETC-LEGACY-1', [legacyJob]));

    // Attachment scoping: only files tied to requests are authorized
    assert.equal(isFileAuthorizedForRequests('file_rfp_100', [legacyJob]), true);
    assert.equal(isFileAuthorizedForRequests('file_legacy_1', [legacyJob]), true);
    assert.equal(isFileAuthorizedForRequests('file_unrelated_secret', [legacyJob]), false);

    // Notes & status update
    const noteRes = addClientRequestNote('ETC-NEW-100', 'etc.requests', 'Called client to confirm scope.', [legacyJob]);
    assert.ok(noteRes);
    assert.equal(noteRes.record.notes.length, 1);

    const statusRes = updateClientRequestStatus('ETC-NEW-100', 'in_review', [legacyJob]);
    assert.equal(statusRes?.status, 'in_review');

    // Reply recording + duplicate idempotency lookup + webhook delivery upgrade
    recordClientRequestReply('ETC-NEW-100', {
      id: 'rep_1',
      idempotencyKey: 'idem_reply_abc123',
      to: 'karim@niletrading.example',
      subject: 'Proposal Review',
      body: 'Thank you for reaching out to ETC.',
      sentBy: 'etc.requests',
      status: 'sent',
      providerMessageId: 're_provider_123',
      createdAt: '2026-12-20T12:00:00.000Z',
      updatedAt: '2026-12-20T12:00:00.000Z',
    });

    assert.equal(findReplyByIdempotencyKey('ETC-NEW-100', 'idem_reply_abc123')?.providerMessageId, 're_provider_123');
    assert.equal(findReplyByIdempotencyKey('ETC-NEW-100', 'other_key'), null);

    // Webhook upgrades status from sent -> delivered honestly
    assert.equal(
      applyWebhookEventToReplies({ type: 'email.delivered', data: { email_id: 're_provider_123' } }),
      true
    );
    assert.equal(getClientRequestByRef('ETC-NEW-100')?.replies[0].status, 'delivered');

    // Mark completed
    assert.equal(updateClientRequestStatus('ETC-NEW-100', 'completed')?.status, 'completed');

    const finalRec = getClientRequestByRef('ETC-NEW-100');
    assert.ok(finalRec?.history && finalRec.history.length >= 4);
    assert.equal(finalRec.history[0].event, 'status_changed');
    assert.ok(finalRec.history.some((h) => h.event === 'submitted'));
    assert.ok(finalRec.history.some((h) => h.event === 'note_added'));
    assert.ok(finalRec.history.some((h) => h.event === 'reply_sent'));
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
