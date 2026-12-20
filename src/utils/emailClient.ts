import { auth } from '../firebase/config';
import type { EmailConfigStatus, EmailNotificationJob, Locale } from '../types/domain';

export interface NotificationTriggerPayload {
  referenceId: string;
  idempotencyKey: string;
  requestType: EmailNotificationJob['requestType'];
  customerName: string;
  companyName?: string;
  customerEmail: string;
  phoneNumber?: string;
  serviceTitle?: string;
  projectDetails: string;
  locale: Locale;
  attachments?: Array<{ fileId: string; originalName: string }>;
  honeypot?: string;
}

export interface NotificationTriggerResult {
  jobId?: string;
  status: EmailNotificationJob['status'];
  providerMessageId?: string;
  configured: boolean;
  missing?: string[];
  duplicate?: boolean;
  lastError?: string;
}

export async function triggerEmailNotification(
  payload: NotificationTriggerPayload
): Promise<NotificationTriggerResult> {
  try {
    const res = await fetch('/api/notifications/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        status: 'failed',
        configured: Boolean(data?.configured),
        missing: Array.isArray(data?.missing) ? data.missing : undefined,
        lastError: data?.error || `HTTP ${res.status}`,
      };
    }
    return {
      jobId: data.jobId,
      status: data.status || 'failed',
      providerMessageId: data.providerMessageId,
      configured: Boolean(data.configured),
      missing: Array.isArray(data.missing) ? data.missing : undefined,
      duplicate: Boolean(data.duplicate),
      lastError: data.lastError,
    };
  } catch (err) {
    return {
      status: 'failed',
      configured: false,
      lastError: err instanceof Error ? err.message : 'Network error calling email notification API.',
    };
  }
}

let activeOwnerToken: string | null = null;

export function setActiveOwnerBearerToken(token: string | null) {
  activeOwnerToken = token;
}

export async function getAdminBearerHeader(): Promise<Record<string, string>> {
  if (activeOwnerToken) {
    return { Authorization: `Bearer ${activeOwnerToken}` };
  }
  const user = auth.currentUser;
  if (!user) throw new Error('Not signed in');
  const token = await user.getIdToken();
  return { Authorization: `Bearer ${token}` };
}

async function getBearerHeader(): Promise<Record<string, string>> {
  return getAdminBearerHeader();
}

export async function fetchAdminEmailStatus(): Promise<EmailConfigStatus> {
  const headers = await getBearerHeader();
  const res = await fetch('/api/admin/email-status', { headers });
  if (!res.ok) throw new Error(`Status check failed (${res.status})`);
  return res.json();
}

export async function fetchAdminEmailNotifications(): Promise<EmailNotificationJob[]> {
  const headers = await getBearerHeader();
  const res = await fetch('/api/admin/email-notifications', { headers });
  if (!res.ok) throw new Error(`Could not load notification logs (${res.status})`);
  const data = await res.json();
  return Array.isArray(data?.jobs) ? data.jobs : [];
}

export async function retryAdminEmailNotification(jobId: string): Promise<EmailNotificationJob> {
  const headers = await getBearerHeader();
  const res = await fetch(`/api/admin/email-notifications/${encodeURIComponent(jobId)}/retry`, {
    method: 'POST',
    headers,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Retry failed (${res.status})`);
  }
  return data.job;
}

export async function downloadAdminAttachment(fileId: string, originalName: string): Promise<void> {
  const headers = await getBearerHeader();
  const res = await fetch(`/api/admin/files/${encodeURIComponent(fileId)}`, { headers });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data?.error || `Unable to download file (${res.status})`);
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = originalName || `attachment-${fileId}`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

