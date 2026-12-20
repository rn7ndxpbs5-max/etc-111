import { useEffect, useState } from 'react';
import { Eye, LogOut, Pencil, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  fetchAllServiceOverrides,
  fetchContactMessages,
  fetchRfpRequests,
  updateContactStatus,
} from '../firebase/repository';
import type { ContactMessageRecord, RfpRequestRecord } from '../types/domain';
import {
  canAdministerSite,
  canEditContent,
  canManageRequests,
} from '../utils/catalogHelpers';
import { ServicesManager } from './admin/ServicesManager';
import {
  AuditLogsViewer,
  CareersManager,
  SettingsManager,
} from './admin/ContentManagers';
import { ArticlesKnowledgeManager } from './admin/ArticlesKnowledgeManager';
import { HomepageCmsManager } from './admin/HomepageCmsManager';
import { OwnerSecurityCard } from './admin/OwnerSecurityCard';
import { AccountsManagerCard } from './admin/AccountsManagerCard';
import { RequestManagerDashboard } from './admin/RequestManagerDashboard';
import { EmailNotificationsManager } from './admin/EmailNotificationsManager';
import { RfpRequestsManager } from './admin/RfpRequestsManager';
import { SeoHead } from '../components/SeoHead';

type AdminTab =
  | 'overview'
  | 'cms'
  | 'articles'
  | 'services'
  | 'rfps'
  | 'messages'
  | 'emails'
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
    ownerSession,
    isAuthenticatedAdmin,
    activeAdminRole,
    setLoginModalOpen,
    setEditWebsiteMode,
    navigate,
    logout,
    services,
    applyServiceOverrideLocal,
    firebaseConnected,
  } = useApp();

  const isAr = locale === 'ar';
  const [tab, setTab] = useState<AdminTab>('overview');
  const [rfps, setRfps] = useState<RfpRequestRecord[]>([]);
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);

  useEffect(() => {
    if (!user || !staffRole) return;
    fetchRfpRequests().then(setRfps).catch(() => {});
    fetchContactMessages().then(setMessages).catch(() => {});
    fetchAllServiceOverrides()
      .then((overrides) => overrides.forEach(applyServiceOverrideLocal))
      .catch(() => {});
  }, [user, staffRole, applyServiceOverrideLocal]);

  if (!authReady && !ownerSession) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-sm text-slate-500">
        Verifying session…
      </div>
    );
  }

  if (!isAuthenticatedAdmin) {
    // Do not render public admin details on /admin; prompt hidden auth modal cleanly
    return (
      <div className="min-h-[70vh] bg-[#F5F7FA] flex items-center justify-center px-4 py-16">
        <SeoHead title="ETC" description="" />
        <div className="max-w-md w-full bg-white border border-slate-200 p-8 sm:p-10 text-center space-y-5">
          <ShieldCheck className="w-8 h-8 text-[#174A8B] mx-auto" strokeWidth={1.6} />
          <h1 className="text-xl font-semibold text-[#0B1F3A]">
            {isAr ? 'وصول مقيد' : 'Restricted Access'}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            {isAr
              ? 'هذه المنطقة مخصصة للمسؤولين المعتمدين فقط.'
              : 'This area is restricted to authorized administrators.'}
          </p>
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => setLoginModalOpen(true)}
              className="w-full py-3 bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#174A8B] transition-colors cursor-pointer"
            >
              {isAr ? 'تسجيل الدخول الآمن' : 'Authorized Sign In'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="w-full py-2.5 border border-slate-300 text-xs font-medium text-[#0B1F3A] cursor-pointer"
            >
              {isAr ? 'العودة إلى الصفحة الرئيسية' : 'Return to Homepage'}
            </button>
          </div>
          {!firebaseConnected && (
            <p className="text-[11px] text-amber-700">
              Note: Firebase connection currently unreachable; owner password mode persists locally to server storage.
            </p>
          )}
        </div>
      </div>
    );
  }

  const effectiveRole = activeAdminRole || 'viewer';
  const isManagerOnly = effectiveRole === 'request_manager';
  const actorEmail = ownerSession ? ownerSession.username : user?.email || 'admin';
  const publishedServicesCount = services.filter((s) => s.status === 'published').length;
  const draftServicesCount = services.filter((s) => s.status === 'draft').length;
  const pendingReviewCount = services.filter((s) => s.status === 'pending_review').length;

  // Strictly isolated workspace for etc.requests (REQUEST_MANAGER): NO CMS, Articles, Services, Settings, Accounts, or Audit logs
  if (isManagerOnly) {
    return (
      <div className="bg-[#F5F7FA] min-h-[85vh] text-[#172033] pb-20">
        <SeoHead
          title={isAr ? 'لوحة إدارة الطلبات | ETC' : 'Client Requests Dashboard | ETC'}
          description={
            isAr
              ? 'متابعة طلبات العملاء والمرفقات المصرح بها والردود الرسمية.'
              : 'Manage client requests, authorized attachments, and official email replies.'
          }
        />

        <div className="bg-[#0B1F3A] text-white border-b border-white/10">
          <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-9 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <p className="text-xs text-[#D8B4FE] font-semibold mb-1">
                {actorEmail} · {ownerSession?.displayName || 'ETC Requests Manager'} · REQUEST_MANAGER
              </p>
              <h1 className="text-2xl sm:text-3xl font-semibold">
                {isAr ? 'لوحة إدارة طلبات العملاء' : 'Client Requests Dashboard'}
              </h1>
              <p className="text-xs text-slate-300 mt-1">
                {isAr
                  ? 'عرض الطلبات والاستشارات والمرفقات المصرح بها وتحديث الحالات والرد على العملاء عبر البريد الرسمي.'
                  : 'Review RFPs, inquiries, and authorized attachments, update statuses, and reply to clients via official email.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="inline-flex items-center gap-1.5 px-4 py-2 border border-white/30 text-xs font-medium text-white hover:bg-white/10 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{isAr ? 'عرض الموقع' : 'Website View'}</span>
              </button>
              <button
                type="button"
                onClick={() => void logout()}
                className="inline-flex items-center gap-1.5 px-4 py-2 border border-white/30 text-xs font-medium text-white hover:bg-white/10 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t.admin.signOut}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-10">
          <RequestManagerDashboard showAccountSecurity />
        </div>
      </div>
    );
  }

  const tabs: Array<{ id: AdminTab; label: string }> = [
    { id: 'overview', label: t.admin.tabs.overview },
    { id: 'articles', label: isAr ? 'مركز المعرفة' : 'Tax Knowledge' },
    { id: 'cms', label: isAr ? 'محتوى الموقع' : 'Website CMS' },
    { id: 'services', label: t.admin.tabs.services },
    { id: 'rfps', label: isAr ? 'طلبات العملاء' : 'Client Requests' },
    { id: 'messages', label: t.admin.tabs.messages },
    { id: 'emails', label: t.admin.tabs.emails },
    { id: 'careers', label: t.admin.tabs.careers },
    { id: 'settings', label: t.admin.tabs.settings },
    { id: 'audit', label: t.admin.tabs.audit },
  ];

  return (
    <div className="bg-[#F5F7FA] min-h-[85vh] text-[#172033] pb-20">
      <SeoHead title={t.admin.title} description={t.admin.subtitle} />

      <div className="bg-[#0B1F3A] text-white border-b border-white/10">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-xs text-[#D8B4FE] font-semibold mb-1">
              {actorEmail} · {effectiveRole}
              {ownerSession ? ' · WEBSITE_OWNER' : ' · Google Account Mode'}
            </p>
            <h1 className="text-2xl sm:text-3xl font-semibold">{t.admin.title}</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-white/30 text-xs font-medium text-white hover:bg-white/10 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{isAr ? 'عرض الموقع' : 'Website View'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setEditWebsiteMode(true);
                navigate('/');
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-xs font-semibold text-white cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>{isAr ? 'تعديل الموقع' : 'Edit Website'}</span>
            </button>
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-white/30 text-xs font-medium text-white hover:bg-white/10 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t.admin.signOut}</span>
            </button>
          </div>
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
                <p className="text-xs text-slate-500 mb-2">Draft / Pending Services</p>
                <p className="text-3xl font-semibold text-[#0B1F3A] tabular-nums">
                  {draftServicesCount + pendingReviewCount}
                </p>
              </div>
              <div className="bg-white border border-slate-200 p-6">
                <p className="text-xs text-slate-500 mb-2">RFP Requests (Firestore)</p>
                <p className="text-3xl font-semibold text-[#0B1F3A] tabular-nums">{rfps.length}</p>
              </div>
              <div className="bg-white border border-slate-200 p-6">
                <p className="text-xs text-slate-500 mb-2">Contact Messages (Firestore)</p>
                <p className="text-3xl font-semibold text-[#0B1F3A] tabular-nums">{messages.length}</p>
              </div>
            </div>

            {ownerSession && !user && (
              <div className="bg-blue-50 border border-blue-200 p-5 text-xs text-[#0B1F3A] leading-relaxed">
                <strong>Unified Owner Session Active:</strong> Tax Knowledge Center articles, Website CMS sections, Contact/Settings overrides, Email notification logs, and Security settings persist durably on the server. To view/manage Firestore client RFP records and Contact messages directly from the browser, you may also sign in with your authorized Google account inside the login modal.
              </div>
            )}

            <div className="bg-white border border-slate-200 p-6 text-sm text-slate-600 leading-relaxed">
              <p className="font-semibold text-[#0B1F3A] mb-1">Unified Administration & Publication Notice</p>
              <p>
                Use <strong>Tax Knowledge</strong> to import, review, approve, and publish verified Egyptian and OECD tax articles. Use <strong>Website CMS</strong> or the <strong>Edit Website</strong> button to update homepage text, announcement banners, hero imagery, About Us statements, and footer details with full draft preview and version rollback.
              </p>
            </div>
          </div>
        )}

        {tab === 'articles' && (
          <ArticlesKnowledgeManager
            canEdit={canEditContent(effectiveRole)}
            canAdmin={canAdministerSite(effectiveRole)}
          />
        )}

        {tab === 'cms' && <HomepageCmsManager canEdit={canEditContent(effectiveRole)} />}

        {tab === 'services' && <ServicesManager canEdit={canEditContent(effectiveRole)} />}

        {tab === 'rfps' && (
          <div className="space-y-8">
            <RequestManagerDashboard />
            {rfps.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-[#0B1F3A]">
                  {isAr ? 'سجلات Firestore المباشرة' : 'Firestore RFP Records'}
                </h3>
                <RfpRequestsManager
                  rfps={rfps}
                  canManage={canManageRequests(effectiveRole)}
                  onStatusUpdated={(id, next) =>
                    setRfps((prev) => prev.map((x) => (x.id === id ? { ...x, status: next } : x)))
                  }
                />
              </div>
            )}
          </div>
        )}

        {tab === 'messages' && (
          <div className="bg-white border border-slate-200 overflow-x-auto">
            {messages.length === 0 ? (
              <p className="p-10 text-center text-sm text-slate-500">
                No contact inquiries loaded.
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
                        {canManageRequests(effectiveRole) && m.id && user ? (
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

        {tab === 'emails' && <EmailNotificationsManager canManage={canManageRequests(effectiveRole)} />}
        {tab === 'careers' && <CareersManager canEdit={canEditContent(effectiveRole)} />}
        {tab === 'settings' && (
          <div className="space-y-6">
            <SettingsManager canAdmin={canAdministerSite(effectiveRole)} />
            {canAdministerSite(effectiveRole) && <AccountsManagerCard />}
            <OwnerSecurityCard />
          </div>
        )}
        {tab === 'audit' && <AuditLogsViewer />}
      </div>
    </div>
  );
}
