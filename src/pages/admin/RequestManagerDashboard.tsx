import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Download,
  FileSpreadsheet,
  FileText,
  History,
  Mail,
  MessageSquarePlus,
  RefreshCw,
  Search,
  Send,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type {
  ClientRequestRecord,
  EmailDeliveryStatus,
  UnifiedRequestStatus,
} from '../../types/domain';
import { getAdminBearerHeader } from '../../utils/emailClient';
import { formatCairoDateShort, formatCairoDateTime } from '../../utils/requestHelpers';
import { OwnerSecurityCard } from './OwnerSecurityCard';
import { PasswordChangeCard } from './AccountsManagerCard';

interface RequestManagerDashboardProps {
  showAccountSecurity?: boolean;
}

const STATUS_OPTIONS: UnifiedRequestStatus[] = [
  'new',
  'in_review',
  'proposal_sent',
  'responded',
  'completed',
  'closed',
];

const STATUS_BADGE: Record<UnifiedRequestStatus, string> = {
  new: 'bg-blue-50 text-[#174A8B] border-blue-200',
  in_review: 'bg-amber-50 text-amber-800 border-amber-200',
  proposal_sent: 'bg-purple-50 text-[#5B21B6] border-purple-200',
  responded: 'bg-teal-50 text-teal-800 border-teal-200',
  completed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  closed: 'bg-slate-100 text-slate-700 border-slate-300',
};

const DELIVERY_BADGE: Record<EmailDeliveryStatus, string> = {
  pending: 'bg-slate-100 text-slate-700 border-slate-200',
  queued: 'bg-amber-50 text-amber-800 border-amber-200',
  sent: 'bg-blue-50 text-[#174A8B] border-blue-200',
  delivered: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  failed: 'bg-red-50 text-red-800 border-red-200',
};

function makeIdempotencyKey(): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '')
      : `${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
  return `rep_${rand}`.slice(0, 64);
}

export function RequestManagerDashboard({
  showAccountSecurity = false,
}: RequestManagerDashboardProps) {
  const { locale, ownerSession } = useApp();
  const isAr = locale === 'ar';

  const statusLabel = useCallback(
    (status: UnifiedRequestStatus) => {
      const map: Record<UnifiedRequestStatus, { en: string; ar: string }> = {
        new: { en: 'New', ar: 'جديد' },
        in_review: { en: 'In Review', ar: 'قيد المراجعة' },
        proposal_sent: { en: 'Proposal Sent', ar: 'تم إرسال العرض' },
        responded: { en: 'Responded', ar: 'تم الرد' },
        completed: { en: 'Completed', ar: 'مكتمل' },
        closed: { en: 'Closed', ar: 'مغلق' },
      };
      return isAr ? map[status].ar : map[status].en;
    },
    [isAr]
  );

  const typeLabel = useCallback(
    (type: ClientRequestRecord['requestType']) => {
      const map: Record<ClientRequestRecord['requestType'], { en: string; ar: string }> = {
        rfp: { en: 'RFP', ar: 'طلب عرض سعر' },
        contact: { en: 'Contact', ar: 'تواصل' },
        consultation: { en: 'Consultation', ar: 'استشارة' },
        career: { en: 'Career', ar: 'توظيف' },
        inquiry: { en: 'Inquiry', ar: 'استفسار' },
      };
      return isAr ? map[type].ar : map[type].en;
    },
    [isAr]
  );

  const deliveryLabel = useCallback(
    (status: EmailDeliveryStatus) => {
      const map: Record<EmailDeliveryStatus, { en: string; ar: string }> = {
        pending: { en: 'Pending', ar: 'قيد الانتظار' },
        queued: { en: 'Queued', ar: 'في قائمة الإرسال' },
        sent: { en: 'Accepted by Mail Provider (Sent)', ar: 'مقبول من مزود البريد (مرسل)' },
        delivered: { en: 'Confirmed Delivered', ar: 'مؤكد التسليم' },
        failed: { en: 'Failed', ar: 'فشل الإرسال' },
      };
      return isAr ? map[status].ar : map[status].en;
    },
    [isAr]
  );

  const [requests, setRequests] = useState<ClientRequestRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | UnifiedRequestStatus>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | ClientRequestRecord['requestType']>('all');
  const [serviceFilter, setServiceFilter] = useState('all');

  const [selectedRef, setSelectedRef] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');
  const [noteBusy, setNoteBusy] = useState(false);
  const [statusBusy, setStatusBusy] = useState(false);

  const [replySubject, setReplySubject] = useState('');
  const [replyBody, setReplyBody] = useState('');
  const [replyConfirmed, setReplyConfirmed] = useState(false);
  const [replyKey, setReplyKey] = useState<string>(makeIdempotencyKey);
  const [replyBusy, setReplyBusy] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [exportingCsv, setExportingCsv] = useState(false);
  const [retryingNotif, setRetryingNotif] = useState(false);
  const [activeSubView, setActiveSubView] = useState<'requests' | 'security'>('requests');

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const headers = await getAdminBearerHeader();
      const res = await fetch('/api/admin/requests', { headers, credentials: 'same-origin' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || (isAr ? 'تعذر تحميل الطلبات.' : 'Failed to load client requests.'));
      }
      const list = Array.isArray(data.requests) ? (data.requests as ClientRequestRecord[]) : [];
      setRequests(list);
    } catch (e) {
      setError(e instanceof Error ? e.message : isAr ? 'تعذر تحميل الطلبات.' : 'Failed to load requests.');
    } finally {
      setLoading(false);
    }
  }, [isAr]);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  const serviceOptions = useMemo(() => {
    const set = new Set<string>();
    for (const r of requests) {
      if (r.serviceTitle && r.serviceTitle.trim()) set.add(r.serviceTitle.trim());
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [requests]);

  const filteredRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return requests.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (typeFilter !== 'all' && r.requestType !== typeFilter) return false;
      if (serviceFilter !== 'all' && (r.serviceTitle || '') !== serviceFilter) return false;
      if (q) {
        const hay = [
          r.referenceId,
          r.customerName,
          r.companyName,
          r.customerEmail,
          r.phoneNumber,
          r.serviceTitle,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [requests, searchQuery, statusFilter, typeFilter, serviceFilter]);

  const selectedRequest = useMemo(
    () => requests.find((r) => r.referenceId === selectedRef) || null,
    [requests, selectedRef]
  );

  const openRequest = (rec: ClientRequestRecord) => {
    setSelectedRef(rec.referenceId);
    setFeedback(null);
    setError(null);
    setNoteText('');
    setReplySubject(
      isAr
        ? `بخصوص طلبكم لدى ETC — رقم المرجع ${rec.referenceId}`
        : `Regarding your ETC request — Ref ${rec.referenceId}`
    );
    setReplyBody('');
    setReplyConfirmed(false);
    setReplyKey(makeIdempotencyKey());
  };

  const replaceUpdatedRecord = (updated: ClientRequestRecord) => {
    setRequests((prev) =>
      prev.map((item) => (item.referenceId === updated.referenceId ? updated : item))
    );
  };

  const handleStatusChange = async (refId: string, nextStatus: UnifiedRequestStatus) => {
    setStatusBusy(true);
    setError(null);
    setFeedback(null);
    try {
      const headers = await getAdminBearerHeader();
      const res = await fetch(`/api/admin/requests/${encodeURIComponent(refId)}/status`, {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Could not update status.');
      if (data.request) replaceUpdatedRecord(data.request as ClientRequestRecord);
      setFeedback(isAr ? 'تم تحديث حالة الطلب بنجاح.' : 'Request status updated.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Status update failed.');
    } finally {
      setStatusBusy(false);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRequest || !noteText.trim()) return;
    setNoteBusy(true);
    setError(null);
    setFeedback(null);
    try {
      const headers = await getAdminBearerHeader();
      const res = await fetch(
        `/api/admin/requests/${encodeURIComponent(selectedRequest.referenceId)}/notes`,
        {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json', ...headers },
          body: JSON.stringify({ text: noteText.trim() }),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Could not save internal note.');
      if (data.request) replaceUpdatedRecord(data.request as ClientRequestRecord);
      setNoteText('');
      setFeedback(isAr ? 'تمت إضافة الملاحظة الداخلية.' : 'Internal follow-up note added.');
    } catch (ex) {
      setError(ex instanceof Error ? ex.message : 'Could not save note.');
    } finally {
      setNoteBusy(false);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRequest) return;
    if (!replyConfirmed) {
      setError(
        isAr
          ? 'يرجى تأكيد إرسال البريد الإلكتروني للعميل قبل المتابعة.'
          : 'Please confirm sending this email to the client before proceeding.'
      );
      return;
    }
    setReplyBusy(true);
    setError(null);
    setFeedback(null);
    try {
      const headers = await getAdminBearerHeader();
      const res = await fetch(
        `/api/admin/requests/${encodeURIComponent(selectedRequest.referenceId)}/reply`,
        {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json', ...headers },
          body: JSON.stringify({
            idempotencyKey: replyKey,
            subject: replySubject.trim(),
            body: replyBody.trim(),
            confirmed: true,
          }),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (data.request) replaceUpdatedRecord(data.request as ClientRequestRecord);
      if (!res.ok) {
        throw new Error(
          data?.reply?.lastError ||
            data?.error ||
            (isAr
              ? 'تعذر إرسال البريد الإلكتروني حاليًا. تحقق من إعدادات Resend.'
              : 'Email delivery failed or mail provider is not yet configured.')
        );
      }
      if (data.duplicate) {
        setFeedback(
          isAr
            ? 'تم رصد إرسال مسبق بنفس المفتاح؛ لم يُكرر إرسال الرسالة.'
            : 'Duplicate send prevented — this reply was already submitted.'
        );
      } else if (data.reply?.status === 'sent') {
        setFeedback(
          isAr
            ? `تم قبول الرسالة من مزود البريد (مرسل). رقم التتبع: ${data.reply.providerMessageId || '—'}`
            : `Reply accepted by mail provider (sent). Message ID: ${data.reply.providerMessageId || '—'}`
        );
        setReplyBody('');
        setReplyConfirmed(false);
        setReplyKey(makeIdempotencyKey());
      } else {
        setError(
          data.reply?.lastError ||
            (isAr ? 'لم يؤكد مزود البريد الإرسال.' : 'Mail provider did not accept the message.')
        );
      }
    } catch (ex) {
      setError(ex instanceof Error ? ex.message : 'Reply failed.');
    } finally {
      setReplyBusy(false);
    }
  };

  const handleRetryNotification = async (jobId: string) => {
    setRetryingNotif(true);
    setError(null);
    setFeedback(null);
    try {
      const headers = await getAdminBearerHeader();
      const res = await fetch(`/api/admin/email-notifications/${encodeURIComponent(jobId)}/retry`, {
        method: 'POST',
        credentials: 'same-origin',
        headers,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Retry failed.');
      await loadRequests();
      setFeedback(
        isAr
          ? `تمت إعادة محاولة الإشعار البريدي. الحالة الحالية: ${data?.job?.status || 'pending'}`
          : `Notification retry completed. Current status: ${data?.job?.status || 'pending'}`
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Retry failed.');
    } finally {
      setRetryingNotif(false);
    }
  };

  const handleDownloadAttachment = async (fileId: string, originalName: string) => {
    setDownloadingId(fileId);
    setError(null);
    try {
      const headers = await getAdminBearerHeader();
      const res = await fetch(`/api/admin/files/${encodeURIComponent(fileId)}`, {
        headers,
        credentials: 'same-origin',
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || (isAr ? 'تعذر تنزيل المرفق.' : 'Unable to download attachment.'));
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = originalName || 'attachment';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Download failed.');
    } finally {
      setDownloadingId(null);
    }
  };

  const handleExportCsv = async () => {
    setExportingCsv(true);
    setError(null);
    setFeedback(null);
    try {
      const headers = await getAdminBearerHeader();
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.set('q', searchQuery.trim());
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (typeFilter !== 'all') params.set('type', typeFilter);
      if (serviceFilter !== 'all') params.set('service', serviceFilter);
      const qs = params.toString();
      const res = await fetch(`/api/admin/requests/export${qs ? `?${qs}` : ''}`, {
        headers,
        credentials: 'same-origin',
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || (isAr ? 'تعذر تصدير الطلبات.' : 'Failed to export client requests.'));
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `etc-client-requests-${formatCairoDateShort(new Date().toISOString())}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setFeedback(
        isAr
          ? 'تم تصدير سجلات الطلبات المصرح بها بصيغة CSV بنجاح.'
          : 'Authorized client request records exported to CSV.'
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : 'CSV export failed.');
    } finally {
      setExportingCsv(false);
    }
  };

  const stats = useMemo(() => {
    const total = requests.length;
    const isNew = requests.filter((r) => r.status === 'new').length;
    const active = requests.filter(
      (r) => r.status === 'in_review' || r.status === 'proposal_sent'
    ).length;
    const done = requests.filter(
      (r) => r.status === 'responded' || r.status === 'completed' || r.status === 'closed'
    ).length;
    return { total, isNew, active, done };
  }, [requests]);

  return (
    <div className="space-y-6">
      {showAccountSecurity && ownerSession && (
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
          <button
            type="button"
            onClick={() => setActiveSubView('requests')}
            className={`px-4 py-2 text-xs font-semibold border cursor-pointer transition-colors ${
              activeSubView === 'requests'
                ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                : 'bg-white text-[#0B1F3A] border-slate-300 hover:bg-slate-50'
            }`}
          >
            {isAr ? 'طلبات العملاء والردود' : 'Client Requests & Replies'}
          </button>
          <button
            type="button"
            onClick={() => setActiveSubView('security')}
            className={`px-4 py-2 text-xs font-semibold border cursor-pointer transition-colors ${
              activeSubView === 'security'
                ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                : 'bg-white text-[#0B1F3A] border-slate-300 hover:bg-slate-50'
            }`}
          >
            {isAr ? 'أمان الحساب وكلمة المرور' : 'Account Security & Password'}
          </button>
        </div>
      )}

      {showAccountSecurity && activeSubView === 'security' ? (
        <div className="space-y-6">
          <PasswordChangeCard />
          <OwnerSecurityCard />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 p-5">
              <p className="text-xs text-slate-500 mb-1">
                {isAr ? 'إجمالي الطلبات' : 'Total Requests'}
              </p>
              <p className="text-3xl font-semibold text-[#0B1F3A] tabular-nums">{stats.total}</p>
            </div>
            <div className="bg-white border border-slate-200 p-5">
              <p className="text-xs text-slate-500 mb-1">
                {isAr ? 'طلبات جديدة' : 'New Requests'}
              </p>
              <p className="text-3xl font-semibold text-[#174A8B] tabular-nums">{stats.isNew}</p>
            </div>
            <div className="bg-white border border-slate-200 p-5">
              <p className="text-xs text-slate-500 mb-1">
                {isAr ? 'قيد المراجعة / عرض مرسل' : 'In Review / Proposal Sent'}
              </p>
              <p className="text-3xl font-semibold text-amber-700 tabular-nums">{stats.active}</p>
            </div>
            <div className="bg-white border border-slate-200 p-5">
              <p className="text-xs text-slate-500 mb-1">
                {isAr ? 'تم الرد / مكتمل' : 'Responded / Completed'}
              </p>
              <p className="text-3xl font-semibold text-emerald-700 tabular-nums">{stats.done}</p>
            </div>
          </div>

          {feedback && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{feedback}</span>
            </div>
          )}
          {error && (
            <div className="p-3.5 bg-red-50 border border-red-200 text-xs text-red-900" role="alert">
              {error}
            </div>
          )}

          {/* Filters toolbar */}
          <div className="bg-white border border-slate-200 p-4 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center">
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isAr
                    ? 'بحث برقم الطلب، اسم العميل، الشركة، أو البريد الإلكتروني...'
                    : 'Search by Request ID, client name, company, or email...'
                }
                className="w-full ps-9 pe-3 py-2 border border-slate-300 text-xs sm:text-sm focus:outline-none focus:border-[#174A8B]"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as 'all' | ClientRequestRecord['requestType'])}
                aria-label={isAr ? 'تصفية حسب النوع' : 'Filter by request type'}
                className="border border-slate-300 bg-white px-3 py-2 text-xs text-[#0B1F3A]"
              >
                <option value="all">{isAr ? 'كل الأنواع' : 'All Types'}</option>
                <option value="rfp">{typeLabel('rfp')}</option>
                <option value="contact">{typeLabel('contact')}</option>
                <option value="consultation">{typeLabel('consultation')}</option>
                <option value="career">{typeLabel('career')}</option>
                <option value="inquiry">{typeLabel('inquiry')}</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | UnifiedRequestStatus)}
                aria-label={isAr ? 'تصفية حسب الحالة' : 'Filter by status'}
                className="border border-slate-300 bg-white px-3 py-2 text-xs text-[#0B1F3A]"
              >
                <option value="all">{isAr ? 'كل الحالات' : 'All Statuses'}</option>
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {statusLabel(s)}
                  </option>
                ))}
              </select>

              {serviceOptions.length > 0 && (
                <select
                  value={serviceFilter}
                  onChange={(e) => setServiceFilter(e.target.value)}
                  aria-label={isAr ? 'تصفية حسب الخدمة' : 'Filter by service'}
                  className="border border-slate-300 bg-white px-3 py-2 text-xs text-[#0B1F3A] max-w-[200px]"
                >
                  <option value="all">{isAr ? 'كل الخدمات' : 'All Services'}</option>
                  {serviceOptions.map((srv) => (
                    <option key={srv} value={srv}>
                      {srv}
                    </option>
                  ))}
                </select>
              )}

              <button
                type="button"
                onClick={() => void handleExportCsv()}
                disabled={exportingCsv || filteredRequests.length === 0}
                className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#174A8B] bg-white hover:bg-[#174A8B] hover:text-white text-xs font-semibold text-[#174A8B] cursor-pointer disabled:opacity-50"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>{exportingCsv ? (isAr ? 'جاري التصدير...' : 'Exporting...') : (isAr ? 'تصدير CSV' : 'Export CSV')}</span>
              </button>

              <button
                type="button"
                onClick={() => void loadRequests()}
                disabled={loading}
                className="inline-flex items-center gap-1.5 px-3 py-2 border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0B1F3A] cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span>{isAr ? 'تحديث' : 'Refresh'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* Requests table */}
            <div className={`${selectedRequest ? 'xl:col-span-6' : 'xl:col-span-12'} bg-white border border-slate-200 overflow-x-auto`}>
              {loading ? (
                <div className="p-10 text-center text-sm text-slate-500">
                  {isAr ? 'جاري تحميل طلبات العملاء...' : 'Loading client requests...'}
                </div>
              ) : filteredRequests.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-500">
                  {isAr
                    ? 'لا توجد طلبات مطابقة للبحث أو التصفية الحالية.'
                    : 'No client requests match the current filters.'}
                </div>
              ) : (
                <table className="w-full text-sm text-start">
                  <thead className="bg-[#F5F7FA] border-b border-slate-200 text-xs text-slate-600">
                    <tr>
                      <th className="py-3 px-4 text-start font-semibold whitespace-nowrap">
                        {isAr ? 'المرجع' : 'Ref'}
                      </th>
                      <th className="py-3 px-4 text-start font-semibold">
                        {isAr ? 'العميل' : 'Client'}
                      </th>
                      <th className="py-3 px-4 text-start font-semibold hidden md:table-cell">
                        {isAr ? 'الخدمة / النوع' : 'Service / Type'}
                      </th>
                      <th className="py-3 px-4 text-start font-semibold whitespace-nowrap">
                        {isAr ? 'الحالة' : 'Status'}
                      </th>
                      <th className="py-3 px-4 text-start font-semibold whitespace-nowrap hidden sm:table-cell">
                        {isAr ? 'التاريخ' : 'Date'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredRequests.map((rec) => {
                      const active = selectedRequest?.referenceId === rec.referenceId;
                      return (
                        <tr
                          key={rec.referenceId}
                          onClick={() => openRequest(rec)}
                          className={`cursor-pointer transition-colors ${
                            active ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                          }`}
                        >
                          <td className="py-3 px-4 font-mono text-xs text-[#0B1F3A] whitespace-nowrap">
                            <div>{rec.referenceId}</div>
                            {rec.attachments.length > 0 && (
                              <span className="inline-flex items-center gap-1 text-[10px] text-slate-500 mt-0.5">
                                <FileText className="w-3 h-3" />
                                {rec.attachments.length}
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 min-w-[140px]">
                            <p className="font-medium text-[#0B1F3A] text-xs sm:text-sm break-words">
                              {rec.customerName}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate max-w-[180px]">
                              {rec.companyName || rec.customerEmail}
                            </p>
                          </td>
                          <td className="py-3 px-4 text-xs text-slate-700 hidden md:table-cell">
                            <p className="font-medium">{rec.serviceTitle || '—'}</p>
                            <p className="text-[11px] text-slate-500">{typeLabel(rec.requestType)}</p>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span
                              className={`inline-flex px-2 py-0.5 border text-[11px] font-semibold ${STATUS_BADGE[rec.status]}`}
                            >
                              {statusLabel(rec.status)}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-[11px] text-slate-500 font-mono whitespace-nowrap hidden sm:table-cell">
                            {formatCairoDateShort(rec.createdAt)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>

            {/* Selected Request Detail Drawer */}
            {selectedRequest && (
              <div className="xl:col-span-6 bg-white border border-slate-200 divide-y divide-slate-200">
                <div className="p-5 flex items-start justify-between gap-4 bg-[#F8FAFC]">
                  <div className="min-w-0">
                    <p className="font-mono text-xs text-[#174A8B] font-semibold">
                      {selectedRequest.referenceId} · {typeLabel(selectedRequest.requestType)}
                    </p>
                    <h3 className="text-lg font-semibold text-[#0B1F3A] mt-0.5 break-words">
                      {selectedRequest.customerName}
                    </h3>
                    {selectedRequest.companyName && (
                      <p className="text-xs text-slate-600">{selectedRequest.companyName}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedRef(null)}
                    aria-label={isAr ? 'إغلاق التفاصيل' : 'Close details'}
                    className="w-8 h-8 inline-flex items-center justify-center border border-slate-300 bg-white text-slate-600 hover:text-[#0B1F3A] cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Contact details & status update */}
                <div className="p-5 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <p className="text-slate-500">{isAr ? 'البريد الإلكتروني' : 'Client Email'}</p>
                      <a
                        href={`mailto:${selectedRequest.customerEmail}`}
                        dir="ltr"
                        className="font-medium text-[#174A8B] hover:underline break-all"
                      >
                        {selectedRequest.customerEmail}
                      </a>
                    </div>
                    <div>
                      <p className="text-slate-500">{isAr ? 'رقم الهاتف' : 'Phone Number'}</p>
                      {selectedRequest.phoneNumber ? (
                        <a
                          href={`tel:${selectedRequest.phoneNumber.replace(/\s+/g, '')}`}
                          dir="ltr"
                          className="font-medium text-[#0B1F3A] hover:underline"
                        >
                          {selectedRequest.phoneNumber}
                        </a>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </div>
                    <div>
                      <p className="text-slate-500">{isAr ? 'الخدمة المطلوبة' : 'Requested Service'}</p>
                      <p className="font-medium text-[#0B1F3A]">{selectedRequest.serviceTitle || '—'}</p>
                    </div>
                    <div>
                      <p className="text-slate-500">{isAr ? 'تاريخ الاستلام (القاهرة)' : 'Submitted On (Cairo)'}</p>
                      <p className="font-mono text-[#0B1F3A]">
                        {formatCairoDateTime(selectedRequest.createdAt, locale)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                    <label className="text-xs font-semibold text-[#0B1F3A]">
                      {isAr ? 'تحديث الحالة:' : 'Update Status:'}
                    </label>
                    <select
                      value={selectedRequest.status}
                      disabled={statusBusy}
                      onChange={(e) =>
                        void handleStatusChange(
                          selectedRequest.referenceId,
                          e.target.value as UnifiedRequestStatus
                        )
                      }
                      className="border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-[#0B1F3A]"
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {statusLabel(s)}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Email notification status & retry */}
                  {selectedRequest.notificationStatus && (
                    <div className="space-y-2 p-3 bg-slate-50 border border-slate-200 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2 min-w-0">
                          <span className="font-semibold text-[#0B1F3A]">
                            {isAr ? 'حالة إشعار البريد:' : 'Email Notification:'}
                          </span>
                          <span
                            className={`inline-flex px-2 py-0.5 border text-[10px] font-semibold uppercase ${DELIVERY_BADGE[selectedRequest.notificationStatus]}`}
                          >
                            {deliveryLabel(selectedRequest.notificationStatus)}
                          </span>
                          {selectedRequest.notificationAdminAlert && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 border border-red-300 bg-red-50 text-red-800 text-[10px] font-semibold">
                              <AlertTriangle className="w-3 h-3" />
                              {isAr ? 'تنبيه تكرار الفشل' : 'Repeated Failure Alert'}
                            </span>
                          )}
                          {selectedRequest.notificationMessageId && (
                            <span className="font-mono text-[10px] text-slate-500">
                              ID: {selectedRequest.notificationMessageId}
                            </span>
                          )}
                        </div>
                        {selectedRequest.notificationJobId &&
                          (selectedRequest.notificationStatus === 'failed' ||
                            selectedRequest.notificationStatus === 'pending') && (
                            <button
                              type="button"
                              disabled={retryingNotif}
                              onClick={() => void handleRetryNotification(selectedRequest.notificationJobId!)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#174A8B] text-[#174A8B] hover:bg-[#174A8B] hover:text-white text-[11px] font-semibold cursor-pointer disabled:opacity-50"
                            >
                              <RefreshCw className={`w-3 h-3 ${retryingNotif ? 'animate-spin' : ''}`} />
                              <span>{isAr ? 'إعادة الإرسال' : 'Retry Notification'}</span>
                            </button>
                          )}
                      </div>
                      {selectedRequest.notificationLastError && (
                        <p className="text-[11px] text-amber-800 leading-snug">
                          {selectedRequest.notificationLastError}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-700 leading-relaxed whitespace-pre-wrap break-words">
                    {selectedRequest.projectDetails || '—'}
                  </div>

                  {selectedRequest.attachments.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-[#0B1F3A]">
                        {isAr ? 'المرفقات المصرح بها' : 'Authorized Attachments'}
                      </p>
                      <ul className="space-y-1.5">
                        {selectedRequest.attachments.map((att) => (
                          <li
                            key={att.fileId}
                            className="flex items-center justify-between gap-2 p-2.5 border border-slate-200 bg-white text-xs"
                          >
                            <div className="min-w-0 flex items-center gap-2">
                              <FileText className="w-4 h-4 text-[#174A8B] shrink-0" />
                              <span className="truncate font-medium text-[#0B1F3A]">
                                {att.originalName}
                              </span>
                            </div>
                            <button
                              type="button"
                              disabled={downloadingId === att.fileId}
                              onClick={() =>
                                void handleDownloadAttachment(att.fileId, att.originalName)
                              }
                              className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 border border-[#174A8B] text-[#174A8B] hover:bg-[#174A8B] hover:text-white text-[11px] font-semibold cursor-pointer disabled:opacity-60"
                            >
                              <Download className="w-3 h-3" />
                              <span>{isAr ? 'تنزيل' : 'Download'}</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Reply to Customer via verified Resend email */}
                <form onSubmit={handleSendReply} className="p-5 space-y-3 bg-[#F8FAFC]">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-[#174A8B]" />
                    <h4 className="text-sm font-semibold text-[#0B1F3A]">
                      {isAr ? 'إرسال رد رسمي للعميل' : 'Reply to Client via Official Email'}
                    </h4>
                  </div>
                  <p className="text-[11px] text-slate-600">
                    {isAr
                      ? `الإرسال إلى البريد المسجل للعميل (${selectedRequest.customerEmail}) عبر البريد الرسمي etc@etc-et.com.`
                      : `Sent strictly to the verified client email (${selectedRequest.customerEmail}) with reply-to etc@etc-et.com.`}
                  </p>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#0B1F3A] mb-1">
                      {isAr ? 'عنوان الرسالة' : 'Subject'}
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={200}
                      value={replySubject}
                      onChange={(e) => setReplySubject(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-300 text-xs focus:outline-none focus:border-[#174A8B]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#0B1F3A] mb-1">
                      {isAr ? 'نص الرد' : 'Message Body'}
                    </label>
                    <textarea
                      required
                      rows={4}
                      minLength={2}
                      maxLength={8000}
                      value={replyBody}
                      onChange={(e) => setReplyBody(e.target.value)}
                      placeholder={
                        isAr
                          ? 'اكتب ردًا مهنيًا واضحًا للعميل...'
                          : 'Write a clear, professional reply to the client...'
                      }
                      className="w-full px-3 py-2 bg-white border border-slate-300 text-xs focus:outline-none focus:border-[#174A8B]"
                    />
                  </div>
                  <label className="flex items-start gap-2 text-[11px] text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={replyConfirmed}
                      onChange={(e) => setReplyConfirmed(e.target.checked)}
                      className="mt-0.5 accent-[#174A8B]"
                    />
                    <span>
                      {isAr
                        ? 'أؤكد مراجعة محتوى الرد وأرغب في إرساله فورًا إلى العميل.'
                        : 'I have reviewed this message and confirm sending it directly to the client.'}
                    </span>
                  </label>
                  <button
                    type="submit"
                    disabled={replyBusy || !replyConfirmed}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0B1F3A] hover:bg-[#174A8B] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>
                      {replyBusy
                        ? isAr
                          ? 'جاري الإرسال...'
                          : 'Sending...'
                        : isAr
                          ? 'إرسال الرد للعميل'
                          : 'Send Email Reply'}
                    </span>
                  </button>
                </form>

                {/* Communication History */}
                <div className="p-5 space-y-3">
                  <h4 className="text-sm font-semibold text-[#0B1F3A]">
                    {isAr ? 'سجل المراسلات والردود' : 'Communication History'} ({selectedRequest.replies.length})
                  </h4>
                  {selectedRequest.replies.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      {isAr ? 'لم يتم إرسال ردود بريدية بعد.' : 'No email replies sent yet.'}
                    </p>
                  ) : (
                    <ul className="space-y-2.5 max-h-60 overflow-y-auto">
                      {selectedRequest.replies.map((rep) => (
                        <li key={rep.id} className="border border-slate-200 p-3 text-xs space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-[#0B1F3A]">{rep.subject}</span>
                            <span
                              className={`inline-flex px-2 py-0.5 border text-[10px] font-semibold ${DELIVERY_BADGE[rep.status]}`}
                            >
                              {deliveryLabel(rep.status)}
                            </span>
                          </div>
                          <p className="text-slate-700 whitespace-pre-wrap break-words">{rep.body}</p>
                          <div className="flex flex-wrap items-center gap-3 text-[10px] text-slate-500 font-mono">
                            <span>{formatCairoDateTime(rep.createdAt, locale)}</span>
                            <span>{rep.sentBy}</span>
                            {rep.providerMessageId && <span>ID: {rep.providerMessageId}</span>}
                          </div>
                          {rep.lastError && (
                            <p className="text-[11px] text-red-700">{rep.lastError}</p>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Internal Follow-up Notes */}
                <div className="p-5 space-y-3">
                  <h4 className="text-sm font-semibold text-[#0B1F3A] inline-flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-[#5B21B6]" />
                    <span>
                      {isAr ? 'ملاحظات المتابعة الداخلية' : 'Internal Follow-up Notes'} ({selectedRequest.notes.length})
                    </span>
                  </h4>
                  <form onSubmit={handleAddNote} className="space-y-2">
                    <textarea
                      rows={2}
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      placeholder={
                        isAr
                          ? 'أضف ملاحظة داخلية (لا تُرسل للعميل)...'
                          : 'Add an internal note (never emailed to client)...'
                      }
                      className="w-full px-3 py-2 border border-slate-300 text-xs focus:outline-none focus:border-[#5B21B6]"
                    />
                    <button
                      type="submit"
                      disabled={noteBusy || !noteText.trim()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 border border-[#5B21B6] text-[#5B21B6] hover:bg-[#5B21B6] hover:text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                    >
                      <MessageSquarePlus className="w-3.5 h-3.5" />
                      <span>{isAr ? 'حفظ الملاحظة' : 'Add Note'}</span>
                    </button>
                  </form>

                  {selectedRequest.notes.length > 0 && (
                    <ul className="space-y-2 max-h-48 overflow-y-auto pt-2">
                      {selectedRequest.notes.map((n) => (
                        <li key={n.id} className="bg-slate-50 border border-slate-200 p-2.5 text-xs">
                          <p className="text-[#0B1F3A] whitespace-pre-wrap break-words">{n.text}</p>
                          <p className="text-[10px] text-slate-500 font-mono mt-1">
                            {n.author} · {formatCairoDateTime(n.createdAt, locale)}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Request History Timeline */}
                <div className="p-5 space-y-3">
                  <h4 className="text-sm font-semibold text-[#0B1F3A] inline-flex items-center gap-1.5">
                    <History className="w-4 h-4 text-[#174A8B]" />
                    <span>
                      {isAr ? 'سجل تاريخ الطلب' : 'Request History'} ({(selectedRequest.history || []).length})
                    </span>
                  </h4>
                  {(selectedRequest.history || []).length === 0 ? (
                    <p className="text-xs text-slate-500">
                      {isAr ? 'لا توجد أحداث مسجلة بعد.' : 'No history events recorded yet.'}
                    </p>
                  ) : (
                    <ul className="space-y-2 max-h-48 overflow-y-auto">
                      {(selectedRequest.history || []).map((ev) => (
                        <li key={ev.id} className="border-s-2 border-[#174A8B] ps-3 py-1 text-xs">
                          <p className="text-[#0B1F3A] font-medium">{ev.summary}</p>
                          <p className="text-[10px] text-slate-500 font-mono">
                            {ev.actor} · {formatCairoDateTime(ev.createdAt, locale)}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
