import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {
  ClientRequestAttachment,
  ClientRequestHistoryEvent,
  ClientRequestNote,
  ClientRequestRecord,
  ClientRequestReply,
  EmailDeliveryStatus,
  EmailNotificationJob,
  UnifiedRequestStatus,
} from '../src/types/domain.ts';

let dataDir = path.resolve(process.cwd(), '.private_data');

export function configureRequestsDataDir(dir: string) {
  dataDir = path.resolve(dir);
}

function getRequestsFilePath(): string {
  return path.join(dataDir, 'client_requests.json');
}

function ensureDir() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true, mode: 0o700 });
  }
}

function readRequestsFile(): ClientRequestRecord[] {
  try {
    const fp = getRequestsFilePath();
    if (!fs.existsSync(fp)) return [];
    const parsed = JSON.parse(fs.readFileSync(fp, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeRequestsFile(items: ClientRequestRecord[]): void {
  ensureDir();
  const fp = getRequestsFilePath();
  const tmp = `${fp}.tmp.${process.pid}.${crypto.randomBytes(4).toString('hex')}`;
  fs.writeFileSync(tmp, JSON.stringify(items.slice(0, 2000), null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tmp, fp);
}

function jobToRequestRecord(job: EmailNotificationJob): ClientRequestRecord {
  return {
    id: job.referenceId,
    referenceId: job.referenceId,
    requestType: job.requestType,
    status: 'new',
    customerName: job.customerName,
    companyName: job.companyName,
    customerEmail: job.customerEmail,
    phoneNumber: job.phoneNumber,
    serviceTitle: job.serviceTitle,
    projectDetails: job.projectDetails,
    locale: job.locale,
    attachments: (job.secureFileLinks || [])
      .filter((l) => Boolean(l.fileId))
      .map((l) => ({
        fileId: l.fileId!,
        originalName: l.originalName,
        size: l.size,
        deliveryMode: l.deliveryMode,
      })),
    notes: [],
    replies: [],
    history: [
      {
        id: `hist_${job.referenceId}_created`,
        event: 'submitted',
        actor: job.customerEmail,
        summary: `Request submitted (${job.requestType.toUpperCase()}).`,
        createdAt: job.createdAt,
      },
    ],
    notificationStatus: job.status,
    notificationMessageId: job.providerMessageId,
    notificationJobId: job.id,
    notificationLastError: job.lastError,
    notificationAdminAlert: Boolean(job.adminAlertTriggered),
    createdAt: job.createdAt,
    updatedAt: job.updatedAt,
  };
}

/**
 * Merges durable client_requests.json with any legacy email notification jobs so historical
 * requests remain visible in the Request Manager dashboard without duplicate entries.
 */
export function listClientRequests(notificationJobs: EmailNotificationJob[] = []): ClientRequestRecord[] {
  const stored = readRequestsFile();
  const byRef = new Map<string, ClientRequestRecord>();
  const notifByRef = new Map<string, EmailNotificationJob>();

  for (const job of notificationJobs) {
    if (!notifByRef.has(job.referenceId)) {
      notifByRef.set(job.referenceId, job);
    }
  }

  for (const rec of stored) {
    const job = notifByRef.get(rec.referenceId);
    byRef.set(rec.referenceId, {
      ...rec,
      attachments: rec.attachments || [],
      notes: rec.notes || [],
      replies: rec.replies || [],
      history: rec.history || [
        {
          id: `hist_${rec.referenceId}_created`,
          event: 'submitted',
          actor: rec.customerEmail,
          summary: `Request submitted (${rec.requestType.toUpperCase()}).`,
          createdAt: rec.createdAt,
        },
      ],
      notificationStatus: job?.status ?? rec.notificationStatus,
      notificationMessageId: job?.providerMessageId ?? rec.notificationMessageId,
      notificationJobId: job?.id ?? rec.notificationJobId,
      notificationLastError: job?.lastError ?? rec.notificationLastError,
      notificationAdminAlert: job?.adminAlertTriggered ?? rec.notificationAdminAlert,
    });
  }

  for (const job of notificationJobs) {
    if (!byRef.has(job.referenceId)) {
      byRef.set(job.referenceId, jobToRequestRecord(job));
    }
  }

  return Array.from(byRef.values()).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}

export function getClientRequestByRef(
  referenceId: string,
  notificationJobs: EmailNotificationJob[] = []
): ClientRequestRecord | null {
  const target = String(referenceId || '').trim();
  if (!target) return null;
  return listClientRequests(notificationJobs).find((r) => r.referenceId === target) || null;
}

export function upsertClientRequestFromSubmission(input: {
  referenceId: string;
  requestType: ClientRequestRecord['requestType'];
  customerName: string;
  companyName?: string;
  customerEmail: string;
  phoneNumber?: string;
  serviceTitle?: string;
  projectDetails: string;
  locale: 'en' | 'ar';
  attachments?: ClientRequestAttachment[];
  notificationStatus?: EmailDeliveryStatus;
  notificationMessageId?: string;
}): ClientRequestRecord {
  const items = readRequestsFile();
  const now = new Date().toISOString();
  const idx = items.findIndex((r) => r.referenceId === input.referenceId);

  if (idx >= 0) {
    const existing = items[idx];
    const updated: ClientRequestRecord = {
      ...existing,
      notificationStatus: input.notificationStatus ?? existing.notificationStatus,
      notificationMessageId: input.notificationMessageId ?? existing.notificationMessageId,
      attachments:
        existing.attachments && existing.attachments.length > 0
          ? existing.attachments
          : input.attachments || [],
      updatedAt: now,
    };
    items[idx] = updated;
    writeRequestsFile(items);
    return updated;
  }

  const record: ClientRequestRecord = {
    id: input.referenceId,
    referenceId: input.referenceId,
    requestType: input.requestType,
    status: 'new',
    customerName: input.customerName,
    companyName: input.companyName,
    customerEmail: input.customerEmail,
    phoneNumber: input.phoneNumber,
    serviceTitle: input.serviceTitle,
    projectDetails: input.projectDetails,
    locale: input.locale,
    attachments: input.attachments || [],
    notes: [],
    replies: [],
    history: [
      {
        id: `hist_${crypto.randomUUID()}`,
        event: 'submitted',
        actor: input.customerEmail,
        summary: `Request submitted (${input.requestType.toUpperCase()})${input.serviceTitle ? ` — ${input.serviceTitle}` : ''}.`,
        createdAt: now,
      },
    ],
    notificationStatus: input.notificationStatus,
    notificationMessageId: input.notificationMessageId,
    createdAt: now,
    updatedAt: now,
  };
  items.unshift(record);
  writeRequestsFile(items);
  return record;
}

function ensureRecordInStore(
  referenceId: string,
  notificationJobs: EmailNotificationJob[]
): { items: ClientRequestRecord[]; idx: number } | null {
  const items = readRequestsFile();
  let idx = items.findIndex((r) => r.referenceId === referenceId);
  if (idx >= 0) return { items, idx };
  const job = notificationJobs.find((j) => j.referenceId === referenceId);
  if (!job) return null;
  items.unshift(jobToRequestRecord(job));
  idx = 0;
  return { items, idx };
}

export function updateClientRequestStatus(
  referenceId: string,
  status: UnifiedRequestStatus,
  notificationJobs: EmailNotificationJob[] = [],
  actor = 'moezat11'
): ClientRequestRecord | null {
  const located = ensureRecordInStore(referenceId, notificationJobs);
  if (!located) return null;
  const now = new Date().toISOString();
  const current = located.items[located.idx];
  const prevStatus = current.status;
  const nextHistory: ClientRequestHistoryEvent[] = [
    {
      id: `hist_${crypto.randomUUID()}`,
      event: 'status_changed' as const,
      actor,
      summary: `Status changed from ${prevStatus} to ${status}.`,
      createdAt: now,
    },
    ...(current.history || []),
  ].slice(0, 150);
  located.items[located.idx] = {
    ...current,
    status,
    history: nextHistory,
    updatedAt: now,
  };
  writeRequestsFile(located.items);
  return located.items[located.idx];
}

export function addClientRequestNote(
  referenceId: string,
  author: string,
  text: string,
  notificationJobs: EmailNotificationJob[] = []
): { record: ClientRequestRecord; note: ClientRequestNote } | null {
  const located = ensureRecordInStore(referenceId, notificationJobs);
  if (!located) return null;
  const now = new Date().toISOString();
  const note: ClientRequestNote = {
    id: `note_${crypto.randomUUID()}`,
    author,
    text: text.trim().slice(0, 2000),
    createdAt: now,
  };
  const current = located.items[located.idx];
  const nextHistory: ClientRequestHistoryEvent[] = [
    {
      id: `hist_${crypto.randomUUID()}`,
      event: 'note_added' as const,
      actor: author,
      summary: 'Added an internal follow-up note.',
      createdAt: now,
    },
    ...(current.history || []),
  ].slice(0, 150);
  const updated: ClientRequestRecord = {
    ...current,
    notes: [note, ...(current.notes || [])].slice(0, 100),
    history: nextHistory,
    updatedAt: now,
  };
  located.items[located.idx] = updated;
  writeRequestsFile(located.items);
  return { record: updated, note };
}

export function findReplyByIdempotencyKey(
  referenceId: string,
  idempotencyKey: string
): ClientRequestReply | null {
  const items = readRequestsFile();
  const rec = items.find((r) => r.referenceId === referenceId);
  if (!rec) return null;
  return (rec.replies || []).find((rep) => rep.idempotencyKey === idempotencyKey) || null;
}

export function recordClientRequestReply(
  referenceId: string,
  reply: ClientRequestReply,
  notificationJobs: EmailNotificationJob[] = [],
  autoSetResponded = true
): ClientRequestRecord | null {
  const located = ensureRecordInStore(referenceId, notificationJobs);
  if (!located) return null;
  const current = located.items[located.idx];
  const existingIdx = (current.replies || []).findIndex((r) => r.idempotencyKey === reply.idempotencyKey);
  const nextReplies = [...(current.replies || [])];
  if (existingIdx >= 0) {
    nextReplies[existingIdx] = reply;
  } else {
    nextReplies.unshift(reply);
  }
  const nextStatus: UnifiedRequestStatus =
    autoSetResponded && (reply.status === 'sent' || reply.status === 'delivered') && current.status === 'new'
      ? 'responded'
      : current.status;

  const now = new Date().toISOString();
  const nextHistory: ClientRequestHistoryEvent[] = [
    {
      id: `hist_${crypto.randomUUID()}`,
      event: reply.status === 'failed' ? ('reply_failed' as const) : ('reply_sent' as const),
      actor: reply.sentBy,
      summary:
        reply.status === 'failed'
          ? `Reply to ${reply.to} failed (${reply.subject}).`
          : `Reply accepted for ${reply.to} (${reply.subject}).`,
      createdAt: now,
    },
    ...(current.history || []),
  ].slice(0, 150);

  const updated: ClientRequestRecord = {
    ...current,
    status: nextStatus,
    replies: nextReplies.slice(0, 100),
    history: nextHistory,
    updatedAt: now,
  };
  located.items[located.idx] = updated;
  writeRequestsFile(located.items);
  return updated;
}

export function applyWebhookEventToReplies(payload: {
  type?: string;
  data?: { email_id?: string; reason?: string };
}): boolean {
  const emailId = payload?.data?.email_id;
  const eventType = payload?.type;
  if (!emailId || !eventType) return false;

  const items = readRequestsFile();
  let changed = false;
  const now = new Date().toISOString();

  for (const rec of items) {
    for (const rep of rec.replies || []) {
      if (rep.providerMessageId !== emailId) continue;
      if (eventType === 'email.sent' && rep.status !== 'delivered') {
        rep.status = 'sent';
      } else if (eventType === 'email.delivered') {
        rep.status = 'delivered';
        rep.deliveredAt = now;
        rep.lastError = undefined;
      } else if (eventType === 'email.bounced' || eventType === 'email.failed' || eventType === 'email.complained') {
        rep.status = 'failed';
        rep.lastError = payload.data?.reason || `Webhook event: ${eventType}`;
      }
      rep.updatedAt = now;
      changed = true;
    }
  }

  if (changed) writeRequestsFile(items);
  return changed;
}

export function isFileAuthorizedForRequests(
  fileId: string,
  notificationJobs: EmailNotificationJob[] = []
): boolean {
  const target = String(fileId || '').trim();
  if (!target) return false;
  return listClientRequests(notificationJobs).some((req) =>
    (req.attachments || []).some((att) => att.fileId === target)
  );
}
