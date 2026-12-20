import { useEffect, useMemo, useState } from 'react';
import { Download, FileDown, Paperclip, RefreshCw, Search } from 'lucide-react';
import type { EmailNotificationJob, RfpRequestRecord } from '../../types/domain';
import { recordAuditLog, updateRfpStatus } from '../../firebase/repository';
import {
  downloadAdminAttachment,
  fetchAdminEmailNotifications,
  retryAdminEmailNotification,
} from '../../utils/emailClient';

function formatCairo(iso: string): string {
  try {
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return iso;
    return (
      new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Africa/Cairo',
        dateStyle: 'medium',
        timeStyle: 'short',
        hour12: false,
      }).format(dt) + ' (Cairo)'
    );
  } catch {
    return iso;
  }
}

// Neutralize CSV formula injection (Excel/Sheets)
function csvCell(value: unknown): string {
  const raw = String(value ?? '').replace(/\r?\n/g, ' ');
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

interface RfpRequestsManagerProps {
  rfps: RfpRequestRecord[];
  onStatusUpdated: (id: string, status: RfpRequestRecord['status']) => void;
  canManage: boolean;
}

export function RfpRequestsManager({ rfps, onStatusUpdated, canManage }: RfpRequestsManagerProps) {
  const [query, setQuery] = useState('');
  const [serviceFilter, setServiceFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedRef, setSelectedRef] = useState<string>('');
  const [emailJobs, setEmailJobs] = useState<EmailNotificationJob[]>([]);
  const [downloadingId, setDownloadingId] = useState('');
  const [retryingJobId, setRetryingJobId] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAdminEmailNotifications()
      .then(setEmailJobs)
      .catch(() => {});
  }, []);

  const emailByRef = useMemo(() => {
    const map = new Map<string, EmailNotificationJob>();
    for (const job of emailJobs) {
      if (!map.has(job.referenceId)) {
        map.set(job.referenceId, job);
      }
    }
    return map;
  }, [emailJobs]);

  const serviceOptions = useMemo(() => {
    const set = new Set<string>();
    for (const r of rfps) {
      if (r.serviceTitle) set.add(r.serviceTitle);
    }
    return Array.from(set).sort();
  }, [rfps]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rfps.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (serviceFilter !== 'all' && r.serviceTitle !== serviceFilter) return false;
      if (!q) return true;
      const haystack = [
        r.referenceId,
        r.firstName,
        r.lastName,
        r.companyName,
        r.businessEmail,
        r.phoneNumber,
        r.serviceTitle,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [rfps, query, serviceFilter, statusFilter]);

  const selectedRequest = useMemo(
    () => filtered.find((r) => r.referenceId === selectedRef) || null,
    [filtered, selectedRef]
  );

  const handleExportCsv = () => {
    const headers = [
      'Request ID',
      'Status',
      'Submitted (Cairo)',
      'First Name',
      'Last Name',
      'Company',
      'Email',
      'Phone',
      'Country',
      'Service',
      'Email Status',
      'Attachments',
      'Project Description',
    ];
    const rows = filtered.map((r) => {
      const emailStatus = emailByRef.get(r.referenceId)?.status || 'untracked';
      const attNames = (r.attachments || []).map((a) => a.originalName).join('; ');
      return [
        csvCell(r.referenceId),
        csvCell(r.status),
        csvCell(formatCairo(r.createdAt)),
        csvCell(r.firstName),
        csvCell(r.lastName),
        csvCell(r.companyName),
        csvCell(r.businessEmail),
        csvCell(r.phoneNumber || ''),
        csvCell(r.country),
        csvCell(r.serviceTitle),
        csvCell(emailStatus),
        csvCell(attNames),
        csvCell(r.projectDescription),
      ].join(',');
    });
    const csv = [headers.map(csvCell).join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `etc-client-requests-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    void recordAuditLog('rfp_exported_csv', 'rfp_request', 'bulk', `Exported ${filtered.length} client requests`);
  };

  const handleDownload = async (fileId: string, originalName: string) => {
    setError('');
    setDownloadingId(fileId);
    try {
      await downloadAdminAttachment(fileId, originalName);
      await recordAuditLog('attachment_downloaded', 'private_file', fileId, originalName);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to download attachment.');
    } finally {
      setDownloadingId('');
    }
  };

  const handleRetryEmail = async (jobId: string) => {
    setError('');
    setNotice('');
    setRetryingJobId(jobId);
    try {
      const updated = await retryAdminEmailNotification(jobId);
      setEmailJobs((prev) => prev.map((j) => (j.id === jobId ? updated : j)));
      setNotice(
        updated.status === 'sent'
          ? `Retry accepted by Resend (${updated.providerMessageId || 'pending webhook confirmation'}).`
          : updated.lastError || `Retry finished with status: ${updated.status}`
      );
      await recordAuditLog('email_notification_retried', 'email_job', jobId, `Status: ${updated.status}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Retry failed.');
    } finally {
      setRetryingJobId('');
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white border border-slate-200 p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by client name, company, email, or Request ID…"
            className="w-full ps-9 pe-3 py-2 border border-slate-300 text-xs focus:outline-none focus:border-[#174A8B]"
          />
        </div>

        <select
          value={serviceFilter}
          onChange={(e) => setServiceFilter(e.target.value)}
          className="px-3 py-2 border border-slate-300 text-xs bg-white min-w-[160px]"
          aria-label="Filter by requested service"
        >
          <option value="all">All Services</option>
          {serviceOptions.map((srv) => (
            <option key={srv} value={srv}>
              {srv}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 border border-slate-300 text-xs bg-white"
          aria-label="Filter by request status"
        >
          <option value="all">All Statuses</option>
          <option value="new">New</option>
          <option value="in_review">In Review</option>
          <option value="proposal_sent">Proposal Sent</option>
          <option value="closed">Closed</option>
        </select>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={filtered.length === 0}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-300 text-xs font-medium text-[#0B1F3A] hover:border-[#0B1F3A] disabled:opacity-50 cursor-pointer"
        >
          <FileDown className="w-3.5 h-3.5" />
          <span>Export CSV ({filtered.length})</span>
        </button>
      </div>

      {error && (
        <div role="alert" className="border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800">
          {error}
        </div>
      )}
      {notice && (
        <div className="border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs text-[#0B1F3A]">
          {notice}
        </div>
      )}

      {/* Table */}
      <div className="bg-white border border-slate-200 overflow-x-auto">
        {filtered.length === 0 ? (
          <p className="p-10 text-center text-sm text-slate-500">
            {rfps.length === 0
              ? 'No RFP submissions recorded yet. Real submissions appear here once confirmed in Firestore.'
              : 'No client requests match the active search or filter criteria.'}
          </p>
        ) : (
          <table className="w-full text-sm text-start min-w-[820px]">
            <thead className="bg-[#F5F7FA] border-b border-slate-200 text-xs text-slate-600">
              <tr>
                <th className="py-3 px-4 text-start font-semibold">Reference</th>
                <th className="py-3 px-4 text-start font-semibold">Client</th>
                <th className="py-3 px-4 text-start font-semibold">Service</th>
                <th className="py-3 px-4 text-start font-semibold">Submitted (Cairo)</th>
                <th className="py-3 px-4 text-start font-semibold">Email</th>
                <th className="py-3 px-4 text-start font-semibold">Files</th>
                <th className="py-3 px-4 text-start font-semibold">Status</th>
                <th className="py-3 px-4 text-start font-semibold">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((r) => {
                const job = emailByRef.get(r.referenceId);
                const attCount = r.attachments?.length || 0;
                const isSelected = selectedRef === r.referenceId;
                return (
                  <tr key={r.id || r.referenceId} className={isSelected ? 'bg-[#F0F6FF]' : undefined}>
                    <td className="py-3 px-4 font-mono text-xs tabular-nums whitespace-nowrap text-[#0B1F3A]">
                      {r.referenceId}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-[#0B1F3A]">{r.companyName}</p>
                      <p className="text-xs text-slate-500">
                        {r.firstName} {r.lastName} · {r.businessEmail}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-xs">{r.serviceTitle}</td>
                    <td className="py-3 px-4 text-xs whitespace-nowrap tabular-nums text-slate-600">
                      {formatCairo(r.createdAt)}
                    </td>
                    <td className="py-3 px-4 text-xs whitespace-nowrap">
                      {job ? (
                        <span
                          className={`inline-block border px-2 py-0.5 text-[11px] font-medium uppercase ${
                            job.status === 'delivered'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : job.status === 'sent'
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : job.status === 'failed'
                                  ? 'bg-red-50 text-red-800 border-red-200'
                                  : 'bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          {job.status}
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs tabular-nums text-slate-600">
                      {attCount > 0 ? (
                        <span className="inline-flex items-center gap-1 text-[#174A8B] font-medium">
                          <Paperclip className="w-3.5 h-3.5" />
                          {attCount}
                        </span>
                      ) : (
                        '0'
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs">
                      {canManage && r.id ? (
                        <select
                          value={r.status}
                          onChange={async (e) => {
                            const next = e.target.value as RfpRequestRecord['status'];
                            await updateRfpStatus(r.id!, next);
                            onStatusUpdated(r.id!, next);
                            await recordAuditLog(
                              'rfp_status_changed',
                              'rfp_request',
                              r.id!,
                              `${r.referenceId} → ${next}`
                            );
                          }}
                          className="border border-slate-300 px-2 py-1 text-xs bg-white"
                        >
                          <option value="new">New</option>
                          <option value="in_review">In Review</option>
                          <option value="proposal_sent">Proposal Sent</option>
                          <option value="closed">Closed</option>
                        </select>
                      ) : (
                        r.status
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <button
                        type="button"
                        onClick={() => setSelectedRef(isSelected ? '' : r.referenceId)}
                        className="text-[#174A8B] font-medium underline underline-offset-4 cursor-pointer"
                      >
                        {isSelected ? 'Hide' : 'View'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Selected Request Detail Drawer */}
      {selectedRequest && (() => {
        const job = emailByRef.get(selectedRequest.referenceId);
        return (
          <div className="bg-white border border-slate-300 p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <p className="text-xs font-mono text-[#174A8B]">{selectedRequest.referenceId}</p>
                <h3 className="text-lg font-semibold text-[#0B1F3A] mt-0.5">
                  {selectedRequest.companyName} — {selectedRequest.firstName} {selectedRequest.lastName}
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  {selectedRequest.businessEmail}
                  {selectedRequest.phoneNumber ? ` · ${selectedRequest.phoneNumber}` : ''}
                  {selectedRequest.country ? ` · ${selectedRequest.country}` : ''}
                </p>
              </div>
              <p className="text-xs text-slate-500 tabular-nums">
                {formatCairo(selectedRequest.createdAt)}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
              <div className="space-y-3">
                <div>
                  <p className="font-semibold text-[#0B1F3A] mb-1">Requested Service</p>
                  <p className="text-slate-700">{selectedRequest.serviceTitle}</p>
                </div>
                <div>
                  <p className="font-semibold text-[#0B1F3A] mb-1">Project Description</p>
                  <p className="text-slate-700 whitespace-pre-wrap leading-relaxed bg-[#F5F7FA] border border-slate-200 p-3">
                    {selectedRequest.projectDescription}
                  </p>
                </div>
                {selectedRequest.businessRequirements && (
                  <div>
                    <p className="font-semibold text-[#0B1F3A] mb-1">Business Requirements</p>
                    <p className="text-slate-700 whitespace-pre-wrap leading-relaxed bg-[#F5F7FA] border border-slate-200 p-3">
                      {selectedRequest.businessRequirements}
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <div className="border border-slate-200 p-4 space-y-2">
                  <p className="font-semibold text-[#0B1F3A]">Email Notification Status</p>
                  {job ? (
                    <>
                      <p className="text-slate-700">
                        Status: <span className="font-semibold uppercase">{job.status}</span> · Attempts:{' '}
                        {job.attempts}/{job.maxAttempts}
                      </p>
                      {job.providerMessageId && (
                        <p className="text-slate-500 font-mono text-[11px] break-all">
                          Provider ID: {job.providerMessageId}
                        </p>
                      )}
                      {job.lastError && <p className="text-red-700">{job.lastError}</p>}
                      {canManage && job.status !== 'delivered' && (
                        <button
                          type="button"
                          disabled={retryingJobId === job.id}
                          onClick={() => void handleRetryEmail(job.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0B1F3A] text-white text-[11px] font-medium hover:bg-[#174A8B] disabled:opacity-50 cursor-pointer mt-1"
                        >
                          <RefreshCw className={`w-3 h-3 ${retryingJobId === job.id ? 'animate-spin' : ''}`} />
                          <span>{retryingJobId === job.id ? 'Retrying…' : 'Retry Notification'}</span>
                        </button>
                      )}
                    </>
                  ) : (
                    <p className="text-slate-500">No email job recorded for this reference yet.</p>
                  )}
                </div>

                <div className="border border-slate-200 p-4 space-y-2">
                  <p className="font-semibold text-[#0B1F3A]">
                    Uploaded Documents ({selectedRequest.attachments?.length || 0})
                  </p>
                  {selectedRequest.attachments && selectedRequest.attachments.length > 0 ? (
                    <ul className="divide-y divide-slate-100">
                      {selectedRequest.attachments.map((att) => (
                        <li key={att.fileId} className="py-2 flex items-center justify-between gap-3">
                          <span className="truncate text-slate-700">
                            {att.originalName}{' '}
                            <span className="text-slate-400 tabular-nums">
                              ({Math.max(1, Math.round(att.size / 1024))} KB)
                            </span>
                          </span>
                          <button
                            type="button"
                            disabled={downloadingId === att.fileId}
                            onClick={() => void handleDownload(att.fileId, att.originalName)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 border border-slate-300 text-[#0B1F3A] hover:border-[#0B1F3A] text-[11px] font-medium cursor-pointer shrink-0 disabled:opacity-50"
                          >
                            <Download className="w-3 h-3" />
                            <span>{downloadingId === att.fileId ? 'Loading…' : 'Download'}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-slate-500">No supporting documents attached.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
