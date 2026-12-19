import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { EmailConfigStatus, EmailDeliveryStatus, EmailNotificationJob } from '../../types/domain';
import {
  fetchAdminEmailNotifications,
  fetchAdminEmailStatus,
  retryAdminEmailNotification,
} from '../../utils/emailClient';

function formatCairoDate(iso: string): string {
  try {
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return iso;
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Africa/Cairo',
      dateStyle: 'medium',
      timeStyle: 'short',
      hour12: false,
    }).format(dt);
  } catch {
    return iso;
  }
}

const STATUS_STYLE: Record<EmailDeliveryStatus, string> = {
  pending: 'bg-slate-100 text-slate-700 border-slate-200',
  queued: 'bg-blue-50 text-blue-800 border-blue-200',
  sent: 'bg-amber-50 text-amber-800 border-amber-200',
  delivered: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  failed: 'bg-red-50 text-red-800 border-red-200',
};

export function EmailNotificationsManager({ canManage }: { canManage: boolean }) {
  const { locale } = useApp();
  const [status, setStatus] = useState<EmailConfigStatus | null>(null);
  const [jobs, setJobs] = useState<EmailNotificationJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryingId, setRetryingId] = useState('');
  const [feedback, setFeedback] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [cfg, list] = await Promise.all([
        fetchAdminEmailStatus(),
        fetchAdminEmailNotifications(),
      ]);
      setStatus(cfg);
      setJobs(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load email notification status.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleRetry = async (jobId: string) => {
    setRetryingId(jobId);
    setFeedback('');
    setError('');
    try {
      const updated = await retryAdminEmailNotification(jobId);
      setJobs((prev) => prev.map((j) => (j.id === jobId ? updated : j)));
      setFeedback(
        updated.status === 'sent'
          ? `Retry accepted by Resend (ID: ${updated.providerMessageId || 'pending'}). Final delivery is confirmed via webhook.`
          : updated.lastError || `Retry finished with status: ${updated.status}`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Retry request failed.');
    } finally {
      setRetryingId('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Configuration Health (booleans only, zero secrets) */}
      <div className="bg-white border border-slate-200 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="text-lg font-semibold text-[#0B1F3A]">
              {locale === 'ar' ? 'حالة إعداد خدمة Resend للبريد الإلكتروني' : 'Resend Email Delivery Configuration'}
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              {locale === 'ar'
                ? 'المستلم الرسمي:'
                : 'Official notification recipient:'}{' '}
              <span className="font-mono font-medium text-[#0B1F3A]">
                {status?.notificationRecipient || 'etc@etc-et.com'}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => void load()}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 border border-slate-300 text-xs font-medium text-[#0B1F3A] hover:border-[#0B1F3A] disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{locale === 'ar' ? 'تحديث' : 'Refresh'}</span>
          </button>
        </div>

        {status && (
          <>
            <dl className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div className="border border-slate-200 bg-[#F5F7FA] p-3.5">
                <dt className="text-slate-500 mb-1">RESEND_API_KEY</dt>
                <dd className={`font-semibold ${status.resendConfigured ? 'text-emerald-700' : 'text-red-700'}`}>
                  {status.resendConfigured ? 'Configured' : 'Missing'}
                </dd>
              </div>
              <div className="border border-slate-200 bg-[#F5F7FA] p-3.5">
                <dt className="text-slate-500 mb-1">ETC_EMAIL_FROM</dt>
                <dd className={`font-semibold ${status.senderConfigured ? 'text-emerald-700' : 'text-red-700'}`}>
                  {status.senderConfigured ? 'Configured' : 'Missing'}
                </dd>
              </div>
              <div className="border border-slate-200 bg-[#F5F7FA] p-3.5">
                <dt className="text-slate-500 mb-1">ETC_EMAIL_REPLY_TO</dt>
                <dd className={`font-semibold ${status.replyToConfigured ? 'text-emerald-700' : 'text-slate-700'}`}>
                  {status.replyToConfigured ? 'Configured' : 'Optional (uses sender)'}
                </dd>
              </div>
              <div className="border border-slate-200 bg-[#F5F7FA] p-3.5">
                <dt className="text-slate-500 mb-1">RESEND_WEBHOOK_SECRET</dt>
                <dd className={`font-semibold ${status.webhookSecretConfigured ? 'text-emerald-700' : 'text-amber-700'}`}>
                  {status.webhookSecretConfigured ? 'Configured' : 'Not set (no delivery receipts)'}
                </dd>
              </div>
            </dl>

            {status.missing.length > 0 && (
              <div className="mt-4 border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 leading-relaxed">
                Live email sending is currently inactive because the following server environment variables are not configured:{' '}
                <span className="font-mono font-semibold">{status.missing.join(', ')}</span>.
                Customer submissions are still saved safely in Firestore and recorded below as failed for later retry.
              </div>
            )}
          </>
        )}
      </div>

      {error && (
        <div role="alert" className="border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
          {error}
        </div>
      )}
      {feedback && (
        <div className="border border-blue-200 bg-blue-50 px-4 py-3 text-xs text-[#0B1F3A]">
          {feedback}
        </div>
      )}

      {/* Delivery Logs Table */}
      <div className="bg-white border border-slate-200 overflow-x-auto">
        {loading && jobs.length === 0 ? (
          <p className="p-10 text-center text-sm text-slate-500">Loading email notification queue…</p>
        ) : jobs.length === 0 ? (
          <p className="p-10 text-center text-sm text-slate-500">
            No email notifications queued yet. Real RFP, Contact, and Career submissions appear here with their true Resend status.
          </p>
        ) : (
          <table className="w-full text-xs text-start min-w-[920px]">
            <thead className="bg-[#F5F7FA] border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-3 px-4 text-start font-semibold">Request ID</th>
                <th className="py-3 px-4 text-start font-semibold">Customer</th>
                <th className="py-3 px-4 text-start font-semibold">Type</th>
                <th className="py-3 px-4 text-start font-semibold">Submitted (Cairo)</th>
                <th className="py-3 px-4 text-start font-semibold">Status</th>
                <th className="py-3 px-4 text-start font-semibold">Attempts</th>
                <th className="py-3 px-4 text-start font-semibold">Resend Message ID</th>
                <th className="py-3 px-4 text-start font-semibold">Last Error</th>
                <th className="py-3 px-4 text-start font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {jobs.map((job) => (
                <tr key={job.id} className="align-top">
                  <td className="py-3 px-4 font-mono tabular-nums whitespace-nowrap text-[#0B1F3A]">
                    {job.referenceId}
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-medium text-[#0B1F3A]">{job.customerName}</p>
                    <p className="text-slate-500">{job.customerEmail}</p>
                  </td>
                  <td className="py-3 px-4 uppercase font-medium text-slate-700">{job.requestType}</td>
                  <td className="py-3 px-4 whitespace-nowrap tabular-nums text-slate-600">
                    {formatCairoDate(job.createdAt)}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className={`inline-block border px-2 py-0.5 font-medium uppercase ${STATUS_STYLE[job.status]}`}>
                      {job.status}
                    </span>
                    {job.status === 'sent' && (
                      <p className="text-[10px] text-slate-500 mt-1">API accepted (awaiting webhook)</p>
                    )}
                  </td>
                  <td className="py-3 px-4 tabular-nums text-slate-700">
                    {job.attempts} / {job.maxAttempts}
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-slate-600 break-all max-w-[160px]">
                    {job.providerMessageId || '—'}
                  </td>
                  <td className="py-3 px-4 text-red-700 max-w-[220px] leading-snug">
                    {job.lastError || '—'}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    {canManage && job.status !== 'delivered' ? (
                      <button
                        type="button"
                        disabled={retryingId === job.id}
                        onClick={() => void handleRetry(job.id)}
                        className="px-3 py-1.5 bg-[#0B1F3A] text-white text-[11px] font-medium hover:bg-[#174A8B] disabled:opacity-50 cursor-pointer"
                      >
                        {retryingId === job.id ? 'Retrying…' : 'Retry'}
                      </button>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
