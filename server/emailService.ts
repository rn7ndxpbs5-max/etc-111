import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { Resend } from 'resend';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export type EmailDeliveryStatus = 'pending' | 'queued' | 'sent' | 'delivered' | 'failed';

export interface SecureFileLinkMeta {
  originalName: string;
  url: string;
  fileId?: string;
  size?: number;
  deliveryMode?: 'attached' | 'secure_link';
}

export interface EmailNotificationJob {
  id: string;
  referenceId: string;
  idempotencyKey: string;
  requestType: 'rfp' | 'contact' | 'consultation' | 'career' | 'inquiry';
  customerName: string;
  companyName?: string;
  customerEmail: string;
  phoneNumber?: string;
  serviceTitle?: string;
  projectDetails: string;
  locale: 'en' | 'ar';
  recipient: string;
  status: EmailDeliveryStatus;
  attempts: number;
  maxAttempts: number;
  providerMessageId?: string;
  lastError?: string;
  nextRetryAt?: string;
  secureFileLinks?: SecureFileLinkMeta[];
  createdAt: string;
  updatedAt: string;
  deliveredAt?: string;
  adminAlertTriggered?: boolean;
  adminAlertAt?: string;
}

export const MAX_INLINE_EMAIL_BYTES = 4 * 1024 * 1024; // 4 MB total direct attachments cap

export function chooseAttachmentDeliveryMode(fileSize: number, cumulativeAttachedBytes: number): 'attached' | 'secure_link' {
  if (!Number.isFinite(fileSize) || fileSize <= 0) return 'secure_link';
  return cumulativeAttachedBytes + fileSize <= MAX_INLINE_EMAIL_BYTES ? 'attached' : 'secure_link';
}

export interface EmailConfigStatus {
  resendConfigured: boolean;
  senderConfigured: boolean;
  replyToConfigured: boolean;
  webhookSecretConfigured: boolean;
  notificationRecipient: string;
  missing: string[];
}

const storageFallbackLabels = new Set<string>();

export function getStorageFallbackStatus(): {
  fallbackActive: boolean;
  dataFallbackActive: boolean;
  uploadsFallbackActive: boolean;
} {
  return {
    fallbackActive: storageFallbackLabels.size > 0,
    dataFallbackActive: storageFallbackLabels.has('data'),
    uploadsFallbackActive: storageFallbackLabels.has('uploads'),
  };
}

export function ensureWritableDirectory(preferredDir: string | undefined, fallbackDir: string, label: string): string {
  const candidates = preferredDir ? [path.resolve(preferredDir), path.resolve(fallbackDir)] : [path.resolve(fallbackDir)];
  for (const dir of candidates) {
    try {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
      }
      try {
        fs.chmodSync(dir, 0o700);
      } catch {
        // Ignore chmod errors on filesystems that do not support POSIX permissions
      }
      fs.accessSync(dir, fs.constants.W_OK);
      if (preferredDir && dir !== path.resolve(preferredDir)) {
        storageFallbackLabels.add(label);
        process.stderr.write(
          `${JSON.stringify({
            ts: new Date().toISOString(),
            level: 'warn',
            event: 'private_storage_dir_fallback',
            label,
            fallbackUsed: true,
          })}\n`
        );
      } else {
        storageFallbackLabels.delete(label);
      }
      return dir;
    } catch {
      // Try fallback directory if configured directory is not writable
    }
  }
  storageFallbackLabels.add(label);
  return path.resolve(fallbackDir);
}

function resolvePrivateDataDir(): string {
  const configured = process.env.DATA_DIR?.trim() || process.env.STORAGE_DIR?.trim();
  const fallback = path.resolve(__dirname, '..', '.private_data');
  return ensureWritableDirectory(configured, fallback, 'data');
}

export const PRIVATE_DATA_DIR = resolvePrivateDataDir();
const JOBS_FILE = path.join(PRIVATE_DATA_DIR, 'email_notifications.json');

// Ephemeral fallback signing key when FILE_LINK_SECRET is not configured.
const FALLBACK_LINK_SECRET = crypto.randomBytes(32).toString('hex');

function getLinkSecret(): string {
  return process.env.FILE_LINK_SECRET?.trim() || FALLBACK_LINK_SECRET;
}

export const DEFAULT_NOTIFICATION_RECIPIENTS = [
  'etc@etc-et.com',
  'mohamed@etc-et.com',
] as const;

export function parseNotificationRecipients(raw?: string): string[] {
  const source = (raw || DEFAULT_NOTIFICATION_RECIPIENTS.join(',')).trim();
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of source.split(/[,;\s]+/)) {
    const email = part.trim().toLowerCase();
    if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || seen.has(email)) continue;
    seen.add(email);
    out.push(email);
  }
  return out.length > 0 ? out : [...DEFAULT_NOTIFICATION_RECIPIENTS];
}

export function getEmailConfigStatus(): EmailConfigStatus {
  const resendConfigured = Boolean(process.env.RESEND_API_KEY?.trim());
  const senderConfigured = Boolean(process.env.ETC_EMAIL_FROM?.trim());
  const replyToConfigured = Boolean(process.env.ETC_EMAIL_REPLY_TO?.trim());
  const webhookSecretConfigured = Boolean(process.env.RESEND_WEBHOOK_SECRET?.trim());
  const recipients = parseNotificationRecipients(process.env.ETC_NOTIFICATION_EMAIL);
  const notificationRecipient = recipients.join(', ');
  const missing: string[] = [];
  if (!resendConfigured) missing.push('RESEND_API_KEY');
  if (!senderConfigured) missing.push('ETC_EMAIL_FROM (verified sender domain)');
  return {
    resendConfigured,
    senderConfigured,
    replyToConfigured,
    webhookSecretConfigured,
    notificationRecipient,
    missing,
  };
}

export function formatCairoTimestamp(isoDate: string): string {
  try {
    const dt = new Date(isoDate);
    if (Number.isNaN(dt.getTime())) return isoDate;
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Africa/Cairo',
      dateStyle: 'medium',
      timeStyle: 'medium',
      hour12: false,
    }).format(dt) + ' (Africa/Cairo)';
  } catch {
    return isoDate;
  }
}

export function escapeHtml(input: string): string {
  return String(input || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function computeBackoffMs(attempts: number): number {
  const schedule = [5_000, 30_000, 120_000];
  return schedule[Math.min(Math.max(attempts - 1, 0), schedule.length - 1)];
}

export function signFileDownloadToken(fileId: string, expiresAtMs: number): string {
  const payload = `${fileId}.${expiresAtMs}`;
  return crypto.createHmac('sha256', getLinkSecret()).update(payload).digest('hex');
}

export function verifyFileDownloadToken(fileId: string, expiresRaw: string, sig: string): boolean {
  if (!fileId || !expiresRaw || !sig) return false;
  const expiresAtMs = Number(expiresRaw);
  if (!Number.isFinite(expiresAtMs) || Date.now() > expiresAtMs) return false;
  const expected = signFileDownloadToken(fileId, expiresAtMs);
  try {
    const a = Buffer.from(expected, 'hex');
    const b = Buffer.from(sig, 'hex');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export function buildSecureFileLink(baseUrl: string, fileId: string, ttlHours = 72): string {
  const expiresAtMs = Date.now() + ttlHours * 60 * 60 * 1000;
  const sig = signFileDownloadToken(fileId, expiresAtMs);
  const cleanBase = baseUrl.replace(/\/+$/, '');
  return `${cleanBase}/api/files/${encodeURIComponent(fileId)}?expires=${expiresAtMs}&sig=${sig}`;
}

export function verifyResendWebhookSignature(
  rawBody: string,
  headers: {
    svixId?: string;
    svixTimestamp?: string;
    svixSignature?: string;
  },
  secret: string
): boolean {
  if (!secret || !headers.svixId || !headers.svixTimestamp || !headers.svixSignature) {
    return false;
  }
  const ts = Number(headers.svixTimestamp);
  if (!Number.isFinite(ts)) return false;
  // Reject stale timestamps (> 5 minutes skew)
  const nowSec = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSec - ts) > 300) return false;

  const secretKey = secret.startsWith('whsec_')
    ? Buffer.from(secret.slice('whsec_'.length), 'base64')
    : Buffer.from(secret, 'utf8');

  const signedContent = `${headers.svixId}.${headers.svixTimestamp}.${rawBody}`;
  const expectedBase64 = crypto
    .createHmac('sha256', secretKey)
    .update(signedContent)
    .digest('base64');

  const candidates = headers.svixSignature
    .split(' ')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const [, value] = part.split(',');
      return value || part;
    });

  return candidates.some((candidate) => {
    try {
      const a = Buffer.from(expectedBase64, 'utf8');
      const b = Buffer.from(candidate, 'utf8');
      return a.length === b.length && crypto.timingSafeEqual(a, b);
    } catch {
      return false;
    }
  });
}

function ensureStoreDir() {
  if (!fs.existsSync(PRIVATE_DATA_DIR)) {
    fs.mkdirSync(PRIVATE_DATA_DIR, { recursive: true, mode: 0o700 });
  }
}

export function isDataDirWritable(): boolean {
  try {
    ensureStoreDir();
    fs.accessSync(PRIVATE_DATA_DIR, fs.constants.W_OK);
    return true;
  } catch {
    return false;
  }
}

export function loadJobs(): EmailNotificationJob[] {
  ensureStoreDir();
  if (!fs.existsSync(JOBS_FILE)) return [];
  try {
    const raw = fs.readFileSync(JOBS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistJobs(jobs: EmailNotificationJob[]) {
  ensureStoreDir();
  const tmpFile = `${JOBS_FILE}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(jobs, null, 2), { mode: 0o600 });
  fs.renameSync(tmpFile, JOBS_FILE);
}

export function formatRequestTypeLabel(requestType: EmailNotificationJob['requestType']): string {
  switch (requestType) {
    case 'rfp':
      return 'RFP';
    case 'contact':
      return 'Contact';
    case 'consultation':
      return 'Consultation';
    case 'career':
      return 'Career Application';
    default:
      return 'Inquiry';
  }
}

export function buildNotificationSubject(job: EmailNotificationJob): string {
  return `New ETC Client Request | ${formatRequestTypeLabel(job.requestType)} | ${job.referenceId}`;
}

export function buildNotificationEmailHtml(job: EmailNotificationJob): string {
  const cairoTime = formatCairoTimestamp(job.createdAt);
  const linksHtml =
    job.secureFileLinks && job.secureFileLinks.length > 0
      ? `<ul style="margin:8px 0 0;padding-left:20px;">${job.secureFileLinks
          .map((l) => {
            const sizeLabel = l.size ? ` · ${Math.max(1, Math.round(l.size / 1024))} KB` : '';
            const modeLabel =
              l.deliveryMode === 'attached'
                ? 'Attached directly to this email'
                : 'Secure expiring download link (expires in 72 hours)';
            return `<li style="margin-bottom:6px;"><a href="${escapeHtml(l.url)}" style="color:#174A8B;text-decoration:underline;">${escapeHtml(l.originalName)}</a><span style="color:#64748B;font-size:12px;"> (${escapeHtml(modeLabel)}${escapeHtml(sizeLabel)})</span></li>`;
          })
          .join('')}</ul>`
      : '<span style="color:#64748B;">No attachments provided</span>';

  const isAr = job.locale === 'ar';
  const dir = isAr ? 'rtl' : 'ltr';
  const row = (label: string, value: string, forceLtr = false) => `
    <tr>
      <td style="padding:10px 14px;border-bottom:1px solid #E2E8F0;font-weight:600;color:#0B1F3A;width:190px;vertical-align:top;font-size:13px;text-align:${isAr ? 'right' : 'left'};">${escapeHtml(label)}</td>
      <td style="padding:10px 14px;border-bottom:1px solid #E2E8F0;color:#172033;font-size:13px;line-height:1.5;text-align:${isAr ? 'right' : 'left'};${forceLtr ? 'direction:ltr;unicode-bidi:embed;' : ''}">${escapeHtml(value)}</td>
    </tr>`;

  return `
  <div style="font-family:'Plus Jakarta Sans',Arial,sans-serif;background:#F5F7FA;padding:24px;color:#172033;direction:${dir};">
    <div style="max-width:660px;margin:0 auto;background:#FFFFFF;border:1px solid #CBD5E1;">
      <div style="background:#0B1F3A;color:#FFFFFF;padding:24px 28px;">
        <p style="margin:0 0 6px;font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#93C5FD;">ETC — Egyptian Tax for Consultation · Established 2009</p>
        <h1 style="margin:0;font-size:20px;font-weight:600;">ETC – New Client Request</h1>
      </div>
      <div style="padding:24px 28px;">
        <table style="width:100%;border-collapse:collapse;border:1px solid #E2E8F0;">
          ${row('Request Reference', job.referenceId, true)}
          ${row('Request Type', formatRequestTypeLabel(job.requestType))}
          ${row('Request Status', 'NEW')}
          ${row('Client Name', job.customerName)}
          ${row('Company', job.companyName || '—')}
          ${row('Email', job.customerEmail, true)}
          ${row('Phone', job.phoneNumber || '—', true)}
          ${row('Requested Service', job.serviceTitle || 'General Inquiry')}
          ${row('Submission Date', cairoTime)}
          ${row('Language', job.locale === 'ar' ? 'Arabic (AR)' : 'English (EN)')}
        </table>
        <div style="margin-top:20px;">
          <p style="margin:0 0 6px;font-size:12px;font-weight:600;color:#0B1F3A;text-transform:uppercase;letter-spacing:0.04em;">Request Details</p>
          <div style="background:#F5F7FA;border:1px solid #E2E8F0;padding:14px;font-size:13px;line-height:1.65;white-space:pre-wrap;direction:${job.locale === 'ar' ? 'rtl' : 'ltr'};">${escapeHtml(job.projectDetails)}</div>
        </div>
        <div style="margin-top:20px;">
          <p style="margin:0 0 4px;font-size:12px;font-weight:600;color:#0B1F3A;text-transform:uppercase;letter-spacing:0.04em;">Attachments</p>
          <div style="font-size:13px;">${linksHtml}</div>
        </div>
      </div>
      <div style="background:#F5F7FA;padding:14px 28px;border-top:1px solid #E2E8F0;font-size:12px;color:#475569;">
        <p style="margin:0;">ETC (المصرية للاستشارات الضريبية) · General Manager: Mohamed Abdel Ghany</p>
        <p style="margin:4px 0 0;">01004549800 · 01027766844 · etc@etc-et.com · mohamed@etc-et.com</p>
      </div>
    </div>
  </div>`;
}

export function buildNotificationEmailText(job: EmailNotificationJob): string {
  const cairoTime = formatCairoTimestamp(job.createdAt);
  const links =
    job.secureFileLinks && job.secureFileLinks.length > 0
      ? job.secureFileLinks
          .map((l) => {
            const mode = l.deliveryMode === 'attached' ? 'Attached' : 'Secure link (72h)';
            return `- ${l.originalName} [${mode}]: ${l.url}`;
          })
          .join('\n')
      : 'No attachments provided';
  return [
    'ETC – New Client Request',
    buildNotificationSubject(job),
    '',
    `Request Reference: ${job.referenceId}`,
    `Request Type: ${formatRequestTypeLabel(job.requestType)}`,
    'Request Status: NEW',
    `Client Name: ${job.customerName}`,
    `Company: ${job.companyName || '—'}`,
    `Email: ${job.customerEmail}`,
    `Phone: ${job.phoneNumber || '—'}`,
    `Requested Service: ${job.serviceTitle || 'General Inquiry'}`,
    `Submission Date: ${cairoTime}`,
    `Language: ${job.locale}`,
    '',
    'Request Details:',
    job.projectDetails,
    '',
    'Attachments:',
    links,
    '',
    '---',
    'ETC (Egyptian Tax for Consultation / المصرية للاستشارات الضريبية)',
    '01004549800 | 01027766844 | etc@etc-et.com | mohamed@etc-et.com',
  ].join('\n');
}

const pendingTimers = new Map<string, NodeJS.Timeout>();

function scheduleRetry(jobId: string, delayMs: number) {
  if (pendingTimers.has(jobId)) return;
  const timer = setTimeout(() => {
    pendingTimers.delete(jobId);
    void attemptSendJob(jobId);
  }, delayMs);
  pendingTimers.set(jobId, timer);
}

const UUID_FILE_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function loadResendAttachments(
  secureFileLinks: SecureFileLinkMeta[] | undefined,
  uploadDir?: string
): Array<{ filename: string; content: Buffer }> {
  if (!secureFileLinks || !secureFileLinks.length || !uploadDir) return [];
  const resolvedBase = path.resolve(uploadDir);
  if (!fs.existsSync(resolvedBase)) return [];

  const files = fs.readdirSync(resolvedBase);
  const result: Array<{ filename: string; content: Buffer }> = [];
  let cumulativeBytes = 0;

  for (const link of secureFileLinks) {
    if (link.deliveryMode !== 'attached' || !link.fileId || !UUID_FILE_REGEX.test(link.fileId)) {
      continue;
    }
    const match = files.find((name) => name.startsWith(`${link.fileId}.`));
    if (!match) continue;
    const target = path.resolve(resolvedBase, match);
    if (!target.startsWith(resolvedBase + path.sep)) continue;
    try {
      const stat = fs.statSync(target);
      if (cumulativeBytes + stat.size > MAX_INLINE_EMAIL_BYTES) continue;
      result.push({
        filename: link.originalName,
        content: fs.readFileSync(target),
      });
      cumulativeBytes += stat.size;
    } catch {
      // Skip unreadable file; expiring secure link remains included in email body
    }
  }
  return result;
}

let configuredUploadDir = '';
export function setUploadDirForEmailAttachments(dir: string) {
  configuredUploadDir = dir;
}

export async function attemptSendJob(jobId: string): Promise<EmailNotificationJob | null> {
  const jobs = loadJobs();
  const idx = jobs.findIndex((j) => j.id === jobId);
  if (idx === -1) return null;
  const job = jobs[idx];

  const config = getEmailConfigStatus();
  if (!config.resendConfigured || !config.senderConfigured) {
    // Keep job pending (never discard or claim delivered) while provider credentials are missing
    job.status = 'pending';
    job.lastError = `Resend email delivery is not configured yet. Missing: ${config.missing.join(', ')}.`;
    job.updatedAt = new Date().toISOString();
    jobs[idx] = job;
    persistJobs(jobs);
    return job;
  }

  job.status = 'queued';
  job.attempts += 1;
  job.updatedAt = new Date().toISOString();
  jobs[idx] = job;
  persistJobs(jobs);

  const apiKey = process.env.RESEND_API_KEY!.trim();
  const fromAddress = process.env.ETC_EMAIL_FROM!.trim();
  const replyTo = process.env.ETC_EMAIL_REPLY_TO?.trim() || job.customerEmail;
  const inlineAttachments = loadResendAttachments(job.secureFileLinks, configuredUploadDir);

  try {
    const resend = new Resend(apiKey);
    const response = await resend.emails.send(
      {
        from: fromAddress,
        to: parseNotificationRecipients(job.recipient),
        replyTo: [replyTo],
        subject: buildNotificationSubject(job),
        html: buildNotificationEmailHtml(job),
        text: buildNotificationEmailText(job),
        ...(inlineAttachments.length > 0 ? { attachments: inlineAttachments } : {}),
      },
      {
        idempotencyKey: `etc-notif-${job.idempotencyKey}`,
      }
    );

    const freshJobs = loadJobs();
    const freshIdx = freshJobs.findIndex((j) => j.id === jobId);
    if (freshIdx === -1) return job;

    if (response.error) {
      const errMsg = response.error.message || 'Resend rejected the email request.';
      const nowIso = new Date().toISOString();
      freshJobs[freshIdx].status = 'failed';
      freshJobs[freshIdx].lastError = errMsg;
      freshJobs[freshIdx].updatedAt = nowIso;
      if (freshJobs[freshIdx].attempts < freshJobs[freshIdx].maxAttempts) {
        const delay = computeBackoffMs(freshJobs[freshIdx].attempts);
        freshJobs[freshIdx].nextRetryAt = new Date(Date.now() + delay).toISOString();
        scheduleRetry(jobId, delay);
      } else {
        freshJobs[freshIdx].adminAlertTriggered = true;
        freshJobs[freshIdx].adminAlertAt = nowIso;
        process.stderr.write(
          `${JSON.stringify({
            ts: nowIso,
            level: 'error',
            event: 'email_notification_repeated_failure_alert',
            jobId,
            referenceId: freshJobs[freshIdx].referenceId,
            attempts: freshJobs[freshIdx].attempts,
          })}\n`
        );
      }
      persistJobs(freshJobs);
      return freshJobs[freshIdx];
    }

    freshJobs[freshIdx].status = 'sent';
    freshJobs[freshIdx].providerMessageId = response.data?.id || undefined;
    freshJobs[freshIdx].lastError = undefined;
    freshJobs[freshIdx].nextRetryAt = undefined;
    freshJobs[freshIdx].adminAlertTriggered = false;
    freshJobs[freshIdx].updatedAt = new Date().toISOString();
    persistJobs(freshJobs);
    return freshJobs[freshIdx];
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected Resend transport error.';
    const freshJobs = loadJobs();
    const freshIdx = freshJobs.findIndex((j) => j.id === jobId);
    if (freshIdx === -1) return job;
    const nowIso = new Date().toISOString();
    freshJobs[freshIdx].status = 'failed';
    freshJobs[freshIdx].lastError = message;
    freshJobs[freshIdx].updatedAt = nowIso;
    if (freshJobs[freshIdx].attempts < freshJobs[freshIdx].maxAttempts) {
      const delay = computeBackoffMs(freshJobs[freshIdx].attempts);
      freshJobs[freshIdx].nextRetryAt = new Date(Date.now() + delay).toISOString();
      scheduleRetry(jobId, delay);
    } else {
      freshJobs[freshIdx].adminAlertTriggered = true;
      freshJobs[freshIdx].adminAlertAt = nowIso;
      process.stderr.write(
        `${JSON.stringify({
          ts: nowIso,
          level: 'error',
          event: 'email_notification_repeated_failure_alert',
          jobId,
          referenceId: freshJobs[freshIdx].referenceId,
          attempts: freshJobs[freshIdx].attempts,
        })}\n`
      );
    }
    persistJobs(freshJobs);
    return freshJobs[freshIdx];
  }
}

export async function enqueueAndSendNotification(input: {
  referenceId: string;
  idempotencyKey: string;
  requestType: EmailNotificationJob['requestType'];
  customerName: string;
  companyName?: string;
  customerEmail: string;
  phoneNumber?: string;
  serviceTitle?: string;
  projectDetails: string;
  locale: 'en' | 'ar';
  secureFileLinks?: SecureFileLinkMeta[];
}): Promise<{ job: EmailNotificationJob; duplicate: boolean; config: EmailConfigStatus }> {
  const jobs = loadJobs();
  const existing = jobs.find((j) => j.idempotencyKey === input.idempotencyKey);
  if (existing) {
    return { job: existing, duplicate: true, config: getEmailConfigStatus() };
  }

  const now = new Date().toISOString();
  const config = getEmailConfigStatus();
  const job: EmailNotificationJob = {
    id: `job_${crypto.randomUUID()}`,
    referenceId: input.referenceId,
    idempotencyKey: input.idempotencyKey,
    requestType: input.requestType,
    customerName: input.customerName,
    companyName: input.companyName,
    customerEmail: input.customerEmail,
    phoneNumber: input.phoneNumber,
    serviceTitle: input.serviceTitle,
    projectDetails: input.projectDetails,
    locale: input.locale,
    recipient: config.notificationRecipient,
    status: 'pending',
    attempts: 0,
    maxAttempts: 3,
    secureFileLinks: input.secureFileLinks,
    createdAt: now,
    updatedAt: now,
  };

  jobs.unshift(job);
  persistJobs(jobs.slice(0, 1000));

  const result = await attemptSendJob(job.id);
  return { job: result || job, duplicate: false, config };
}

export function applyWebhookEvent(payload: {
  type?: string;
  data?: { email_id?: string; reason?: string };
}): boolean {
  const emailId = payload?.data?.email_id;
  const eventType = payload?.type;
  if (!emailId || !eventType) return false;

  const jobs = loadJobs();
  const idx = jobs.findIndex((j) => j.providerMessageId === emailId);
  if (idx === -1) return false;

  const now = new Date().toISOString();
  if (eventType === 'email.sent') {
    if (jobs[idx].status !== 'delivered') jobs[idx].status = 'sent';
  } else if (eventType === 'email.delivered') {
    jobs[idx].status = 'delivered';
    jobs[idx].deliveredAt = now;
    jobs[idx].lastError = undefined;
  } else if (eventType === 'email.bounced' || eventType === 'email.failed' || eventType === 'email.complained') {
    jobs[idx].status = 'failed';
    jobs[idx].lastError = payload.data?.reason || `Webhook event: ${eventType}`;
  }
  jobs[idx].updatedAt = now;
  persistJobs(jobs);
  return true;
}

export function resumePendingRetries() {
  const jobs = loadJobs();
  const config = getEmailConfigStatus();
  if (!config.resendConfigured || !config.senderConfigured) return;
  for (const job of jobs) {
    if (job.status === 'failed' && job.attempts < job.maxAttempts && job.nextRetryAt) {
      const remaining = new Date(job.nextRetryAt).getTime() - Date.now();
      scheduleRetry(job.id, Math.max(remaining, 1_500));
    }
  }
}

export async function sendCustomerReply(input: {
  referenceId: string;
  idempotencyKey: string;
  to: string;
  customerName: string;
  subject: string;
  body: string;
  locale: 'en' | 'ar';
}): Promise<{
  status: EmailDeliveryStatus;
  providerMessageId?: string;
  lastError?: string;
  configured: boolean;
}> {
  const config = getEmailConfigStatus();
  if (!config.resendConfigured || !config.senderConfigured) {
    return {
      status: 'failed',
      lastError: `Email delivery is not configured yet. Missing: ${config.missing.join(', ')}.`,
      configured: false,
    };
  }

  const apiKey = process.env.RESEND_API_KEY!.trim();
  const fromAddress = process.env.ETC_EMAIL_FROM!.trim();
  const replyTo = process.env.ETC_EMAIL_REPLY_TO?.trim() || 'etc@etc-et.com';
  const dir = input.locale === 'ar' ? 'rtl' : 'ltr';

  const html = `
  <div style="font-family:'Plus Jakarta Sans',Arial,sans-serif;background:#F5F7FA;padding:24px;color:#172033;direction:${dir};">
    <div style="max-width:640px;margin:0 auto;background:#FFFFFF;border:1px solid #CBD5E1;">
      <div style="background:#0B1F3A;color:#FFFFFF;padding:20px 24px;">
        <p style="margin:0 0 4px;font-size:11px;letter-spacing:0.06em;text-transform:uppercase;color:#93C5FD;">ETC — Egyptian Tax for Consultation</p>
        <h1 style="margin:0;font-size:17px;font-weight:600;">${escapeHtml(input.subject)}</h1>
      </div>
      <div style="padding:24px;font-size:14px;line-height:1.7;white-space:pre-wrap;">${escapeHtml(input.body)}</div>
      <div style="background:#F5F7FA;padding:14px 24px;border-top:1px solid #E2E8F0;font-size:12px;color:#475569;">
        <p style="margin:0;">Reference: ${escapeHtml(input.referenceId)}</p>
        <p style="margin:4px 0 0;">ETC (المصرية للاستشارات الضريبية) · 01004549800 · 01027766844 · etc@etc-et.com · mohamed@etc-et.com</p>
      </div>
    </div>
  </div>`;

  const text = `${input.body}\n\n---\nReference: ${input.referenceId}\nETC (Egyptian Tax for Consultation)\n01004549800 | 01027766844 | etc@etc-et.com | mohamed@etc-et.com`;

  try {
    const resend = new Resend(apiKey);
    const response = await resend.emails.send(
      {
        from: fromAddress,
        to: [input.to],
        replyTo: [replyTo],
        subject: input.subject,
        html,
        text,
      },
      {
        idempotencyKey: `reply-${input.idempotencyKey}`,
      }
    );

    if (response.error) {
      return {
        status: 'failed',
        lastError: response.error.message || 'Email provider rejected the reply.',
        configured: true,
      };
    }

    // Honest status: 'sent' means provider accepted the message; 'delivered' requires verified webhook
    return {
      status: 'sent',
      providerMessageId: response.data?.id || undefined,
      configured: true,
    };
  } catch (err) {
    return {
      status: 'failed',
      lastError: err instanceof Error ? err.message : 'Unexpected email transport error.',
      configured: true,
    };
  }
}
