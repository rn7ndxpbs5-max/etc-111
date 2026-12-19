import { useEffect, useState } from 'react';
import { LogOut, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  fetchAllServiceOverrides,
  fetchContactMessages,
  fetchRfpRequests,
  recordAuditLog,
  updateContactStatus,
  updateRfpStatus,
} from '../firebase/repository';
import type { ContactMessageRecord, RfpRequestRecord } from '../types/domain';
import {
  canAdministerSite,
  canEditContent,
  canManageRequests,
  formatLocalizedDate,
} from '../utils/catalogHelpers';
import { ServicesManager } from './admin/ServicesManager';
import {
  ArticlesManager,
  AuditLogsViewer,
  CareersManager,
  SettingsManager,
} from './admin/ContentManagers';
import { EmailNotificationsManager } from './admin/EmailNotificationsManager';
import { SeoHead } from '../components/SeoHead';

type AdminTab =
  | 'overview'
  | 'services'
  | 'rfps'
  | 'messages'
  | 'emails'
  | 'articles'
  | 'careers'
  | 'settings'
  | 'audit';

export function AdminPage() {
  const {
    locale,
    t,
    user,
    authReady,
    staffRole,
    signInWithGoogle,
    logout,
    services,
    applyServiceOverrideLocal,
    firebaseConnected,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [rfps, setRfps] = useState<RfpRequestRecord[]>([]);
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    if (!user || !staffRole) return;
    fetchRfpRequests().then(setRfps).catch(() => {});
    fetchContactMessages().then(setMessages).catch(() => {});
    fetchAllServiceOverrides()
      .then((overrides) => overrides.forEach(applyServiceOverrideLocal))
      .catch(() => {});
  }, [user, staffRole, applyServiceOverrideLocal]);

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithGoogle();
    } catch {
      setAuthError('Sign-in was cancelled or failed. Please try again.');
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-sm text-slate-500">
        Verifying session…
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[75vh] bg-[#F5F7FA] flex items-center justify-center px-4 py-16">
        <SeoHead title={t.admin.signInTitle} description={t.admin.subtitle} />
        <div className="max-w-md w-full bg-white border border-slate-200 p-8 sm:p-10">
          <ShieldCheck className="w-8 h-8 text-[#174A8B] mb-4" strokeWidth={1.6} />
          <h1 className="text-2xl font-semibold text-[#0B1F3A] mb-3">{t.admin.signInTitle}</h1>
          <p className="text-sm text-slate-600 leading-relaxed mb-7">{t.admin.signInBody}</p>
          {authError && <p className="text-xs text-red-700 mb-4">{authError}</p>}
          <button
            type="button"
            onClick={handleSignIn}
            className="w-full py-3 bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#174A8B] transition-colors cursor-pointer"
          >
            {t.admin.signInButton}
          </button>
          <p className="text-[11px] text-slate-500 mt-5 leading-relaxed">
            No demo credentials or guest admin accounts are enabled. Firestore connection:{' '}
            {firebaseConnected ? 'reachable' : 'offline'}.
          </p>
        </div>
      </div>
    );
  }

  if (!staffRole) {
    return (
      <div className="min-h-[70vh] bg-[#F5F7FA] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-white border border-slate-200 p-8">
          <h1 className="text-xl font-semibold text-[#0B1F3A] mb-2">{t.admin.unauthorizedTitle}</h1>
          <p className="text-sm text-slate-600 leading-relaxed mb-4">{t.admin.unauthorizedBody}</p>
          <p className="text-xs text-slate-500 mb-6 font-mono">{user.email}</p>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 px-5 py-2.5 border border-slate-300 text-sm font-medium text-[#0B1F3A] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>{t.admin.signOut}</span>
          </button>
        </div>
      </div>
    );
  }

  const publishedServicesCount = services.filter((s) => s.status === 'published').length;
  const draftServicesCount = services.filter((s) => s.status === 'draft').length;
  const pendingReviewCount = services.filter((s) => s.status === 'pending_review').length;

  const tabs: Array<{ id: AdminTab; label: string }> = [
    { id: 'overview', label: t.admin.tabs.overview },
    { id: 'services', label: t.admin.tabs.services },
    { id: 'rfps', label: t.admin.tabs.rfps },
    { id: 'messages', label: t.admin.tabs.messages },
    { id: 'emails', label: t.admin.tabs.emails },
    { id: 'articles', label: t.admin.tabs.articles },
    { id: 'careers', label: t.admin.tabs.careers },
    { id: 'settings', label: t.admin.tabs.settings },
    { id: 'audit', label: t.admin.tabs.audit },
  ];

  return (
    <div className="bg-[#F5F7FA] min-h-[85vh] text-[#172033]">
      <SeoHead title={t.admin.title} description={t.admin.subtitle} />

      <div className="bg-[#0B1F3A] text-white border-b border-white/10">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs text-[#93C5FD] mb-1">
              {user.email} · {staffRole}
            </p>
            <h1 className="text-2xl sm:text-3xl font-semibold">{t.admin.title}</h1>
          </div>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 px-4 py-2 border border-white/30 text-sm text-white hover:bg-white/10 self-start sm:self-auto cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>{t.admin.signOut}</span>
          </button>
        </div>

        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 flex gap-1 overflow-x-auto">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-4 py-3 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                tab === item.id
                  ? 'border-[#2563EB] text-white'
                  : 'border-transparent text-slate-300 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-10">
        {tab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="bg-white border border-slate-200 p-6">
                <p className="text-xs text-slate-500 mb-2">Published Services</p>
                <p className="text-3xl font-semibold text-[#0B1F3A] tabular-nums">{publishedServicesCount}</p>
              </div>
              <div className="bg-white border border-slate-200 p-6">
                <p className="text-xs text-slate-500 mb-2">Draft / Pending Review</p>
                <p className="text-3xl font-semibold text-[#0B1F3A] tabular-nums">
                  {draftServicesCount + pendingReviewCount}
                </p>
              </div>
              <div className="bg-white border border-slate-200 p-6">
                <p className="text-xs text-slate-500 mb-2">RFP Requests</p>
                <p className="text-3xl font-semibold text-[#0B1F3A] tabular-nums">{rfps.length}</p>
              </div>
              <div className="bg-white border border-slate-200 p-6">
                <p className="text-xs text-slate-500 mb-2">Contact Messages</p>
                <p className="text-3xl font-semibold text-[#0B1F3A] tabular-nums">{messages.length}</p>
              </div>
            </div>

            <div className="bg-white border border-slate-200 p-6 text-sm text-slate-600 leading-relaxed">
              <p className="font-semibold text-[#0B1F3A] mb-1">Publication & Governance Notice</p>
              <p>
                All newly proposed accounting, audit, financial advisory, cost accounting, payroll, and ERP services remain in Draft status until reviewed and published in the Services tab. Regulated audit services should only be published after formal licensing verification.
              </p>
            </div>
          </div>
        )}

        {tab === 'services' && <ServicesManager canEdit={canEditContent(staffRole)} />}

        {tab === 'rfps' && (
          <div className="bg-white border border-slate-200 overflow-x-auto">
            {rfps.length === 0 ? (
              <p className="p-10 text-center text-sm text-slate-500">
                No RFP submissions recorded yet. Real submissions appear here once confirmed in Firestore.
              </p>
            ) : (
              <table className="w-full text-sm text-start">
                <thead className="bg-[#F5F7FA] border-b border-slate-200 text-xs text-slate-600">
                  <tr>
                    <th className="py-3 px-4 text-start font-semibold">Reference</th>
                    <th className="py-3 px-4 text-start font-semibold">Client</th>
                    <th className="py-3 px-4 text-start font-semibold">Service</th>
                    <th className="py-3 px-4 text-start font-semibold">Date</th>
                    <th className="py-3 px-4 text-start font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rfps.map((r) => (
                    <tr key={r.id || r.referenceId}>
                      <td className="py-3 px-4 font-mono text-xs tabular-nums">{r.referenceId}</td>
                      <td className="py-3 px-4">
                        <p className="font-medium text-[#0B1F3A]">{r.companyName}</p>
                        <p className="text-xs text-slate-500">{r.firstName} {r.lastName} · {r.businessEmail}</p>
                      </td>
                      <td className="py-3 px-4 text-xs">{r.serviceTitle}</td>
                      <td className="py-3 px-4 text-xs whitespace-nowrap">{formatLocalizedDate(r.createdAt, locale)}</td>
                      <td className="py-3 px-4 text-xs">
                        {canManageRequests(staffRole) && r.id ? (
                          <select
                            value={r.status}
                            onChange={async (e) => {
                              const next = e.target.value as RfpRequestRecord['status'];
                              await updateRfpStatus(r.id!, next);
                              setRfps((prev) =>
                                prev.map((x) => (x.id === r.id ? { ...x, status: next } : x))
                              );
                              await recordAuditLog('rfp_status_changed', 'rfp_request', r.id!, `${r.referenceId} → ${next}`);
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
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {tab === 'messages' && (
          <div className="bg-white border border-slate-200 overflow-x-auto">
            {messages.length === 0 ? (
              <p className="p-10 text-center text-sm text-slate-500">
                No contact inquiries recorded yet.
              </p>
            ) : (
              <table className="w-full text-sm text-start">
                <thead className="bg-[#F5F7FA] border-b border-slate-200 text-xs text-slate-600">
                  <tr>
                    <th className="py-3 px-4 text-start font-semibold">Ref</th>
                    <th className="py-3 px-4 text-start font-semibold">Sender</th>
                    <th className="py-3 px-4 text-start font-semibold">Message</th>
                    <th className="py-3 px-4 text-start font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {messages.map((m) => (
                    <tr key={m.id || m.referenceId}>
                      <td className="py-3 px-4 font-mono text-xs tabular-nums">{m.referenceId}</td>
                      <td className="py-3 px-4">
                        <p className="font-medium text-[#0B1F3A]">{m.fullName}</p>
                        <p className="text-xs text-slate-500">{m.email}</p>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-700 max-w-md">{m.message}</td>
                      <td className="py-3 px-4 text-xs">
                        {canManageRequests(staffRole) && m.id ? (
                          <select
                            value={m.status}
                            onChange={async (e) => {
                              const next = e.target.value as ContactMessageRecord['status'];
                              await updateContactStatus(m.id!, next);
                              setMessages((prev) =>
                                prev.map((x) => (x.id === m.id ? { ...x, status: next } : x))
                              );
                            }}
                            className="border border-slate-300 px-2 py-1 text-xs bg-white"
                          >
                            <option value="new">New</option>
                            <option value="responded">Responded</option>
                            <option value="archived">Archived</option>
                          </select>
                        ) : (
                          m.status
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {tab === 'emails' && <EmailNotificationsManager canManage={canManageRequests(staffRole)} />}
        {tab === 'articles' && <ArticlesManager canEdit={canEditContent(staffRole)} />}
        {tab === 'careers' && <CareersManager canEdit={canEditContent(staffRole)} />}
        {tab === 'settings' && <SettingsManager canAdmin={canAdministerSite(staffRole)} />}
        {tab === 'audit' && <AuditLogsViewer />}
      </div>
    </div>
  );
}
